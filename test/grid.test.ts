/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

test('distância, ocupação e direção valem para unidades de uma casa e de quatro', async () => {
  const { covers, man, mid, sizeOf, toward } = await load('util.js');
  const hero = { x: 3, y: 3 }, foe = { x: 5, y: 3 }, big = { x: 5, y: 2, size: 2 }; // a grande ocupa (5,2), (6,2), (5,3) e (6,3)
  assert.deepEqual([sizeOf(hero), sizeOf(big)], [1, 2]);

  // unidades comuns: a conta de sempre
  assert.equal(man(hero, foe), 2);
  assert.equal(man(hero, { x: 4, y: 3 }), 1);
  assert.equal(man(hero, { x: 4, y: 4 }), 2);
  assert.equal(man(hero, hero), 0);
  assert.deepEqual(toward(hero, foe), [1, 0]);
  assert.deepEqual(toward(foe, hero), [-1, 0]);

  // unidade de quatro casas: a distância conta a partir da casa mais próxima
  assert.equal(man(hero, big), 2);
  for (const cell of [[4, 2], [4, 3], [5, 1], [6, 1], [7, 2], [7, 3], [5, 4], [6, 4]]) assert.equal(man({ x: cell[0], y: cell[1] }, big), 1, `encostada em ${cell}`);
  for (const cell of [[4, 1], [7, 1], [4, 4], [7, 4]]) assert.equal(man({ x: cell[0], y: cell[1] }, big), 2, `canto ${cell}`);
  assert.equal(man(big, { x: 9, y: 3 }), 3);
  assert.equal(man(big, hero), man(hero, big));

  // ocupação: as quatro casas, e só elas
  const inside = [];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) if (covers(big, x, y)) inside.push(`${x},${y}`);
  assert.deepEqual(inside, ['5,2', '6,2', '5,3', '6,3']);
  assert.ok(covers(hero, 3, 3) && !covers(hero, 4, 3));

  // direção até a casa mais próxima dela, e o meio dela para os projéteis
  assert.deepEqual(toward({ x: 4, y: 3 }, big), [1, 0]);
  assert.deepEqual(toward({ x: 6, y: 5 }, big), [0, -1]);
  assert.deepEqual(toward({ x: 8, y: 2 }, big), [-1, 0]);
  assert.deepEqual(toward({ x: 2, y: 0 }, big), [1, 1]);
  assert.deepEqual(toward(big, { x: 5, y: 6 }), [0, 1]);
  assert.deepEqual([mid(big, 'x'), mid(big, 'y'), mid(hero, 'x')], [5.5, 2.5, 3]);
});
