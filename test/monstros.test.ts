/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);
let s = 7; const rnd = (n: number) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor((s / 2147483648) * n); };

test('presença na sala: o peso total fica igual ao de antes, com os limites de cada grupo e a entrada aos poucos', async () => {
  const { crewPoint, roomCrew } = await load('crew-plan.js'), { CONFIG_CREW, CONFIG_ISLE } = await load('config.js'), { FOES } = await load('data/foes.js');
  const n = (l: string[], ...ids: string[]) => l.filter((k) => ids.includes(k)).length;
  for (const C of [CONFIG_CREW, CONFIG_ISLE]) for (const f of [0, 0.4, 0.7, 1]) for (const size of [2, 3, 5, 8, 12, 19]) for (const big of [false, true]) {
    let total = 0; const seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const l: string[] = roomCrew(size, f, C, rnd, big), w = l.reduce((a, k) => a + C.weight[k], 0); total += w; l.forEach((k) => { seen.add(k); assert.ok(FOES[k], k); });
      assert.ok(Math.abs(w - size) <= 0.5, `${l}`); assert.ok(n(l, 'rato') !== 1 && n(l, 'rato') <= (f >= (C.third || 9) ? 3 : 2)); assert.ok(n(l, ...C.special) <= (big ? 2 : 1)); for (const k of [...C.special, ...C.single]) assert.ok(n(l, k) <= 1, k);
      for (const k of C.heavy) assert.ok(n(l, k) <= 2, k); assert.ok(l.length > n(l, ...C.special), 'só especiais');
    }
    assert.ok(Math.abs(total / 400 - size) < 0.12, `média ${total / 400} para ${size}`);
    for (const k of Object.keys(C.from)) if (f < C.from[k]) assert.ok(!seen.has(k), `${k} cedo demais`);
  }
  assert.deepEqual([1, 2, 3, 4, 9, 41].map((a) => crewPoint(a, CONFIG_CREW)), [0, 0.5, 0.5, 1, 1, 1]);
});

test('os Ratos crescem menos que os outros, e o Canhoneiro continua existindo para as viagens salvas', async () => {
  const { storyFoe } = await load('story/difficulty.js'), { CONFIG_STORY, CONFIG_DIFF } = await load('config.js'), { FOES } = await load('data/foes.js');
  for (const f of [0, 0.5, 1]) { const at = (k: string) => storyFoe(FOES[k], f, CONFIG_STORY, CONFIG_DIFF.baseHpPct); assert.ok(at('rato').hp < at('marujo').hp && at('rato').atk < at('marujo').atk); assert.ok(at('enxame').atk > at('rato').atk); }
  assert.equal(FOES.canh.n, 'Canhoneiro');
});

// O resto é conferido no jogo de verdade, jogado sem navegador, num processo à parte (o relógio de lá é trocado).
for (const [file, what] of [['monstros', 'Agarrão, explosão, Puxão, peixe, fusão, Maldição, Canto e Grito'], ['ilha', 'brasa, Emboscada, Investida, Vespas, cauda do Boitatá, Travessura, mata acordada e cura']]) test(`${file} em jogo: ${what}`, () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL(`./${file}-em-jogo.mjs`, import.meta.url))], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr + r.stdout); assert.match(r.stdout, new RegExp(`${file} em jogo: ok`));
});
