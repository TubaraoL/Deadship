/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

test('toda build sugerida é inteira e vale: classe, fase, subclasse, cartas e itens', async () => {
  const { PHASES, cardChoices, suggest, tidy } = await load('data/builds.js');
  const { OPEN_CLASSES } = await load('data/classes.js');
  const { subsOf } = await load('data/subclasses.js');
  const { ITEM_BY_NAME, itemFits } = await load('data/items.js');
  for (const cls of OPEN_CLASSES) for (const phase of Object.keys(PHASES)) for (const sub of PHASES[phase].sub ? subsOf(cls) : [null]) {
    const b = suggest(cls, phase, sub), id = `${cls} ${phase} ${sub}`;
    assert.equal(b.sub, sub, id); assert.equal(b.cards.length, PHASES[phase].hand, id);
    for (const c of b.cards) assert.ok(cardChoices(b).includes(c), `${id}: ${c}`);
    for (const [sl, n] of Object.entries<string>(b.gear)) { assert.ok(ITEM_BY_NAME[n], `${id}: ${n}`); assert.equal(ITEM_BY_NAME[n].sl, sl, n); assert.ok(itemFits(ITEM_BY_NAME[n], { classId: cls }), n); }
    assert.deepEqual(tidy(JSON.parse(JSON.stringify(b))), b, `${id}: guardar e ler não muda nada`);
  }
});

test('build guardada com coisa errada é limpa, sem travar', async () => {
  const { suggest, tidy } = await load('data/builds.js');
  assert.deepEqual(tidy(null), suggest('warrior', 'comeco'));
  const b = tidy({ cls: 'bard', phase: 'x', sub: 'fogo', cards: ['faisca', 'golpe_pesado', 'golpe_pesado', 7], gear: { w: 'Arco de Vime', a: 'nada', t: 'Pena da Fênix' }, equips: ['perola', 'perola', 'faisca'] });
  assert.deepEqual(b, { cls: 'warrior', phase: 'comeco', sub: null, cards: ['golpe_pesado'], gear: { t: 'Pena da Fênix' }, equips: ['perola'] });
});
