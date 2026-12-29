/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

test('teclas de fábrica: cada ação tem a sua, sem repetir, e nenhuma é das fixas', async () => {
  const { ACTIONS, actionOf, bindable, keyLabel } = await load('keys.js');
  assert.equal(new Set(ACTIONS.map((a: any) => a.k)).size, ACTIONS.length);
  for (const a of ACTIONS) { assert.ok(bindable(a.k), a.id); assert.equal(actionOf(a.k), a.id); }
  for (const fixed of ['escape', 'enter', 'arrowup', 'f5', 'shift', 'control', 'dead', '']) assert.ok(!bindable(fixed), fixed);
  // pedidas pelo autor em 25/12/2026
  assert.deepEqual(['eq', 'map', 'use', 'wait'].map(keyLabel), ['Tab', 'M', 'E', 'Q']);
});

test('trocar uma tecla: se ela já tinha dono, as duas ações trocam entre si', async () => {
  const { keyOf, resetKeys, setKey } = await load('keys.js');
  assert.equal(setKey('atk', 'f'), null);
  assert.deepEqual([keyOf('atk'), keyOf('wait')], ['f', 'q']);
  assert.equal(setKey('atk', 'q'), 'wait');
  assert.deepEqual([keyOf('atk'), keyOf('wait')], ['q', 'f']);
  assert.equal(setKey('atk', 'escape'), null);
  assert.equal(keyOf('atk'), 'q');
  resetKeys();
  assert.deepEqual([keyOf('atk'), keyOf('wait')], [' ', 'q']);
});

test('teclas guardadas com defeito não estragam o jogo', async () => {
  const { ACTIONS, readKeys } = await load('keys.js');
  const standard = Object.fromEntries(ACTIONS.map((a: any) => [a.id, a.k]));
  for (const bad of [null, '', '{', '[]', '7', '{"atk":"escape"}', '{"atk":7}', '{"atk":"q"}']) assert.deepEqual(readKeys(bad), standard, String(bad));
  assert.equal(readKeys('{"atk":"f","sumiu":"g"}').atk, 'f');
  // quem salvou as teclas antes de «Trocar de alvo» existir e já usava o R continua com ele
  const { swap, ...old } = standard, kept = readKeys(JSON.stringify({ ...old, use: 'r' }));
  assert.equal(swap, 'r'); assert.equal(kept.use, 'r'); assert.equal(kept.swap, 't'); assert.equal(new Set(Object.values(kept)).size, ACTIONS.length);
});
