/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

test('o tema do tabuleiro vai do navio são ao amaldiçoado, com os efeitos entrando por terço', async () => {
  const { CURSED, SANE, mix, stageOf, themeAt } = await load('theme.js');

  assert.equal(mix('#000000', '#ffffff', 0), '#000000');
  assert.equal(mix('#000000', '#ffffff', 1), '#ffffff');
  assert.equal(mix('#102030', '#304050', 0.5), '#203040');

  // nível 0 é o navio de sempre e nível 1 é o máximo; fora da faixa, o nível é aparado
  const clean = themeAt(0), full = themeAt(1);
  for (const key of Object.keys(SANE)) { assert.deepEqual(clean[key], SANE[key], key); assert.deepEqual(full[key], CURSED[key], key); }
  assert.deepEqual(themeAt(-3).floor, SANE.floor);
  assert.deepEqual(themeAt(7).floor, CURSED.floor);
  assert.equal(themeAt(undefined).level, 0);

  // efeitos: nada no primeiro terço, leves no segundo, fortes no último
  assert.deepEqual([0, 0.2, 0.33, 0.34, 0.5, 0.66, 0.67, 1].map(stageOf), [0, 0, 0, 1, 1, 1, 2, 2]);
  assert.deepEqual([clean.fog.count, clean.lights.count], [0, 0]);
  const mid = themeAt(0.5);
  assert.ok(mid.fog.count > 0 && mid.lights.count > 0);
  assert.ok(full.fog.count > mid.fog.count && full.fog.alpha > mid.fog.alpha && full.lights.count > mid.lights.count);

  // a ilha tem as suas duas pontas, o seu fundo, o seu chão, os seus efeitos e os seus objetos
  const { BURNING, ISLAND, PLACES } = await load('theme.js');
  const green = themeAt(0, 2), burnt = themeAt(1, 2);
  for (const key of Object.keys(ISLAND)) { assert.deepEqual(green[key], ISLAND[key], key); assert.deepEqual(burnt[key], BURNING[key], key); }
  assert.deepEqual([green.place, green.bg, green.ground], [2, 'forest', 'ground']);
  assert.deepEqual([clean.place, clean.bg, clean.ground], [1, 'sea', 'planks']);
  assert.deepEqual(green.sprites, { obstacle: ['arvore'], shop: 'mascate', rest: 'fogueira', restUsed: 'fogueiraU' });
  assert.deepEqual(clean.sprites, { obstacle: ['barril'], shop: 'mercador', rest: 'rede', restUsed: 'redeU' });
  assert.deepEqual([green.ash.count, themeAt(0.5, 2).ash.count > 0, burnt.ash.count > 0, full.ash.count], [0, false, true, 0]);
  assert.ok(burnt.lights.speed > full.lights.speed);
  // a queimada cresce em 50%, 75% e 100%: a árvore muda de desenho e as chamas da borda aumentam
  const burning = [0, 0.5, 0.75, 1].map((level) => themeAt(level, 2));
  assert.equal(new Set(burning.map((th) => th.sprites.obstacle[0])).size, 4);
  assert.deepEqual(burning.map((th) => th.flames.size), [0, 1, 2, 3]);
  assert.deepEqual([full.flames.count, full.sprites.obstacle], [0, ['barril']]);
  // as duas pontas de cada lugar têm as mesmas chaves, e lugar desconhecido vale como o navio
  for (const place of Object.values<any>(PLACES)) assert.deepEqual(Object.keys(place.from).sort(), Object.keys(place.to).sort());
  assert.deepEqual(themeAt(0.4, 9).floor, themeAt(0.4, 1).floor);
  // todo desenho pedido pelo tema existe
  const { SP } = await load('art/sprites.js');
  for (const place of Object.values<any>(PLACES)) for (const sprite of Object.values<any>(place.sprites).flat(2)) assert.ok(SP[sprite], sprite);

  // toda cor é um '#rrggbb' válido em qualquer ponto do caminho
  for (const level of [0, 0.13, 0.5, 0.77, 1]) {
    const th = themeAt(level);
    for (const key of Object.keys(SANE)) for (const color of [th[key]].flat()) assert.match(color, /^#[0-9a-f]{6}$/, `${key} em ${level}`);
  }
});
