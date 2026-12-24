/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

test('a mana máxima começa em 3 e sobe nos níveis 4, 8, 12 e 16, até 7', async () => {
  const { levelMana } = await load('mana.js');
  assert.deepEqual([1, 3, 4, 7, 8, 11, 12, 15, 16, 40].map((lv) => levelMana(lv)), [3, 3, 4, 4, 5, 5, 6, 6, 7, 7]);
});

test('itens e cartas de equipamento somam por cima do nível, até 10 e nunca abaixo de 1', async () => {
  const { maxMana } = await load('mana.js');
  const cards = { a: { mods: { maxMp: 4 } }, b: { mods: { maxMp: -1 } }, c: { mods: { maxMp: -9 } } };
  assert.equal(maxMana({ level: 1, eq: {} }, [null, null], cards), 3);
  assert.equal(maxMana({ level: 4, eq: { w: { m: { maxMp: 2 } }, a: { m: { max: 3 } } } }, ['b', null], cards), 5);
  assert.equal(maxMana({ level: 16, eq: { w: { m: { maxMp: 2 } } } }, ['a', null], cards), 10);
  assert.equal(maxMana({ level: 1, eq: {} }, ['c', null], cards), 1);
});

test('Oração e Escudo da Fé rendem 100%, 66%, 33% e, do quarto uso em diante, 10%', async () => {
  const { faded } = await load('mana.js');
  assert.deepEqual([0, 1, 2, 3, 4, 9].map((n) => faded(100, n)), [100, 66, 33, 10, 10, 10]);
  assert.deepEqual([0, 1, 2, 3].map((n) => faded(10, n)), [10, 7, 4, 1]);
});

// O resto é conferido no jogo de verdade, jogado sem navegador, num processo à parte (o relógio de lá é trocado).
test('mana em jogo: várias cartas por turno, mana cheia no turno seguinte, poção, Encadear e as travas', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./mana-em-jogo.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr + r.stdout); assert.match(r.stdout, /mana em jogo: ok/);
});
