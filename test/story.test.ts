/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

// Módulos do Modo História que são funções puras (sem tela): carregados direto no Node.
const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

// Sorteio repetível, para o teste dar sempre o mesmo resultado.
function seeded(seed: number) {
  let state = seed;
  return (n: number) => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return Math.floor((state / 4294967296) * n);
  };
}

test('o mapa do História sempre liga a entrada ao chefe e tem as salas de apoio nas duas metades', async () => {
  const { genStoryMap } = await load('story/map.js');
  const { CONFIG_STORY } = await load('config.js');
  const half = CONFIG_STORY.COLS / 2;
  for (let seed = 1; seed <= 300; seed++) {
    const map = genStoryMap(seeded(seed), CONFIG_STORY);
    const keys = Object.keys(map.rooms);
    assert.ok(keys.length >= 2 * CONFIG_STORY.HALF_ROOMS[0] && keys.length <= 2 * CONFIG_STORY.HALF_ROOMS[1], `sorteio ${seed}: ${keys.length} salas`);
    assert.equal(map.rooms[map.start].t, 'start');
    assert.equal(map.rooms[map.boss].t, 'boss');
    assert.equal(map.start, '0,1');
    assert.equal(map.boss, `${CONFIG_STORY.COLS - 1},1`);

    // todas as salas são alcançáveis a partir da entrada
    const seen = new Set([map.start]), queue = [map.start];
    while (queue.length) {
      const [c, r] = queue.shift()!.split(',').map(Number);
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${c + dc},${r + dr}`;
        if (map.rooms[k] && !seen.has(k)) { seen.add(k); queue.push(k); }
      }
    }
    assert.equal(seen.size, keys.length, `sorteio ${seed}: sala isolada`);

    for (const first of [0, half]) {
      const types = keys.filter((k) => { const c = Number(k.split(',')[0]); return c >= first && c < first + half; }).map((k) => map.rooms[k].t);
      for (const kind of ['shop', 'rest', 'double']) assert.equal(types.filter((t) => t === kind).length, 1, `sorteio ${seed}: ${kind} na metade ${first}`);
    }
    const combat = keys.filter((k) => ['fight', 'double'].includes(map.rooms[k].t));
    assert.equal(map.combat, combat.length);
    for (const k of keys) assert.equal(map.rooms[k].cleared, !['fight', 'double', 'boss'].includes(map.rooms[k].t));
  }
});

test('a dificuldade do História começa como o início do Arcade e termina como o fim do 2º ciclo', async () => {
  const { storyEnemyCount, storyFoe, tierFraction } = await load('story/difficulty.js');
  const { CONFIG_STORY: S, CONFIG_MAP: C, CONFIG_DIFF } = await load('config.js');
  const { FOES } = await load('data/foes.js');
  const marujo = FOES.marujo;

  assert.equal(tierFraction(0, 14), 0);
  assert.equal(tierFraction(14, 14), 1);
  assert.equal(tierFraction(3, 0), 1);

  // primeira sala: 3 inimigos, vida e dano do começo do Arcade
  assert.equal(storyEnemyCount('fight', 0, S, C), 3);
  assert.equal(storyEnemyCount('double', 0, S, C), 6);
  const first = storyFoe(marujo, 0, S, CONFIG_DIFF.baseHpPct);
  assert.equal(first.hp, Math.round(marujo.hp * (1 + CONFIG_DIFF.baseHpPct / 100)));
  assert.equal(first.atk, marujo.atk);
  assert.equal(first.acc, marujo.acc);
  assert.equal(first.mov, marujo.mov);

  // última sala: 5 inimigos, +5 de vida, +1 de dano, acerto em 100% e +1 de movimento
  assert.equal(storyEnemyCount('fight', 1, S, C), 5);
  const last = storyFoe(marujo, 1, S, CONFIG_DIFF.baseHpPct);
  assert.equal(last.hp, Math.round((marujo.hp + 5) * (1 + CONFIG_DIFF.baseHpPct / 100)));
  assert.equal(last.atk, marujo.atk + 1);
  assert.equal(last.acc, 100);
  assert.equal(last.mov, marujo.mov + 1);
  assert.equal(storyFoe(marujo, 0.5, S, CONFIG_DIFF.baseHpPct).mov, marujo.mov);

  // nunca fica mais fácil conforme o arco avança
  let previous = first;
  for (let step = 1; step <= 20; step++) {
    const foe = storyFoe(marujo, step / 20, S, CONFIG_DIFF.baseHpPct);
    assert.ok(foe.hp >= previous.hp && foe.atk >= previous.atk && foe.acc >= previous.acc && foe.mov >= previous.mov);
    previous = foe;
  }

  // o chefe tem bônus próprios e não ganha movimento
  const boss = storyFoe(FOES.capitao, 1, S, CONFIG_DIFF.baseHpPct);
  assert.equal(boss.hp, Math.round((FOES.capitao.hp + S.bossHpAdd) * (1 + CONFIG_DIFF.baseHpPct / 100)));
  assert.equal(boss.mov, FOES.capitao.mov);
  assert.equal(boss.acc, 100);
});

test('a cadência do História entrega nada, carta, item e carta a cada quatro salas comuns', async () => {
  const { storyLoot, interChance, rollItem } = await load('story/loot.js');
  const cycle = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => storyLoot('fight', i));
  assert.deepEqual(cycle.map((l) => (l.card ? 'carta' : l.item ? 'item' : '-')), ['-', 'carta', 'item', 'carta', '-', 'carta', 'item', 'carta']);
  assert.ok(cycle.every((l) => l.counts));
  assert.equal(cycle.filter((l) => l.card).length, 4);
  assert.equal(cycle.filter((l) => l.item).length, 2);
  // sala dupla: carta e item, sem mexer na contagem; chefe e salas neutras não deixam nada no chão
  assert.deepEqual(storyLoot('double', 5), { card: true, item: true, counts: false });
  for (const type of ['boss', 'shop', 'rest', 'start']) assert.deepEqual(storyLoot(type, 2), { card: false, item: false, counts: false });

  assert.deepEqual([interChance(0), interChance(0.4), interChance(0.9)], [0.2, 0.5, 0.8]);

  const { ITEMS } = await load('data/items.js');
  const taken = new Set<string>();
  let state = 7;
  const random = () => { state = (state * 1664525 + 1013904223) % 4294967296; return state / 4294967296; };
  // sorteando até acabar: nunca repete, nunca entrega forte nem épico, e entrega todos os 28 que podem sair
  for (let i = 0; i < 28; i++) {
    const item = rollItem(ITEMS, taken, 0.5, random);
    assert.ok(item, `sorteio ${i}`);
    assert.ok(['inicial', 'intermediario'].includes(item.tier));
    assert.ok(!taken.has(item.n), 'item repetido');
    taken.add(item.n);
  }
  assert.equal(rollItem(ITEMS, taken, 0.5, random), null);
});
