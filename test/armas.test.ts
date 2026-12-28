/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

// Jogado sem navegador, num processo à parte (o relógio e os dados de lá são trocados).
test('armas em jogo: os oito atributos, o efeito de cada uma das 60 fortes e 42 épicas, os dois escudos, a viagem salva e a recompensa por subclasse', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./armas-em-jogo.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr + r.stdout); assert.match(r.stdout, /armas em jogo: ok/);
});

test('marcadores das cartas: 39 com elemento, 25 de dano num alvo e 12 em área, e nenhum nome errado', async () => {
  const { CARDS, ELEMENTS } = await load('data/cards.js');
  const count = (f: (c: any) => boolean) => Object.values<any>(CARDS).filter(f).length;
  assert.deepEqual(['fogo', 'gelo', 'sagrado', 'arcano', 'sangue'].map((el) => count((c) => c.el === el)), [11, 11, 7, 5, 5]);
  assert.deepEqual([count((c) => c.dano === 'um'), count((c) => c.dano === 'area')], [25, 12]);
  for (const [id, c] of Object.entries<any>(CARDS)) {
    assert.ok(c.n, `${id} não existe`); // um nome errado na lista de marcadores criaria uma carta vazia ou quebraria antes
    if (c.el) assert.ok(ELEMENTS[c.el], id);
    if (c.dano) assert.equal(c.t, 'skill', id);
  }
});
