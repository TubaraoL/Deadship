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
