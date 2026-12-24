/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

function seeded(seed: number) {
  let state = seed;
  return (n: number) => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return Math.floor((state / 4294967296) * n);
  };
}

test('o Selo da Fênix sempre tem solução e nunca se resolve com um dado só', async () => {
  const { rollSeal, sealBroken, sealSolution, sealSum } = await load('seal.js');
  const { CONFIG_SEAL: S } = await load('config.js');
  const { DICE } = await load('dice.js');
  assert.deepEqual([S.die, S.dice, S.tries], [12, 6, 3]);
  assert.ok(DICE.includes(S.die));

  const sizes = new Set<number>();
  for (const die of DICE) for (let seed = 1; seed <= 400; seed++) {
    const seal = rollSeal(die, seeded(seed * 7 + die), S), where = `D${die}, sorteio ${seed}`;
    assert.equal(seal.dice.length, S.dice, where);
    for (const v of seal.dice) assert.ok(Number.isInteger(v) && v >= 1 && v <= die, where);
    const solution = sealSolution(seal);
    assert.ok(solution, `${where}: sem solução`);
    assert.ok(sealBroken(seal, solution), where);
    assert.ok(!seal.dice.includes(seal.target), `${where}: um dado sozinho resolve`);
    for (let i = 0; i < S.dice; i++) assert.ok(!sealBroken(seal, [i]), where);
    sizes.add(solution.length);
  }
  assert.ok(sizes.size > 1); // a quantidade de dados da resposta varia

  // conferência da escolha: soma certa rompe; soma errada, escolha vazia e dado repetido não
  const seal = { die: 8, dice: [3, 5, 8, 1, 6, 2], target: 14 };
  assert.equal(sealSum(seal, [1, 2, 3]), 14);
  assert.ok(sealBroken(seal, [1, 2, 3]));
  assert.ok(sealBroken(seal, [2, 4]));
  assert.ok(!sealBroken(seal, [0, 1]));
  assert.ok(!sealBroken(seal, []));
  assert.ok(!sealBroken(seal, [2, 2, 4]));
  assert.equal(sealSolution({ die: 8, dice: [1, 1, 1, 1, 1, 1], target: 50 }), null);

  // o mesmo sorteio dá o mesmo enigma, e sorteios diferentes dão enigmas diferentes
  assert.deepEqual(rollSeal(8, seeded(5), S), rollSeal(8, seeded(5), S));
  assert.ok(new Set(Array.from({ length: 30 }, (_, i) => JSON.stringify(rollSeal(8, seeded(i + 1), S)))).size > 20);
});
