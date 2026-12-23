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

  // toda cor é um '#rrggbb' válido em qualquer ponto do caminho
  for (const level of [0, 0.13, 0.5, 0.77, 1]) {
    const th = themeAt(level);
    for (const key of Object.keys(SANE)) for (const color of [th[key]].flat()) assert.match(color, /^#[0-9a-f]{6}$/, `${key} em ${level}`);
  }
});
