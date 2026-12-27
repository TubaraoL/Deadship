/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);
const person = async (o: any = {}) => ({ ...(await load('chars.js')).emptyChar(), pearls: 1000, ...o });

test('a forja só entrega peça da classe, respeita as chances do nível e nunca a Pena da Fênix', async () => {
  const { forgeOdds, rollPiece, TIERS } = await load('forge.js');
  const { itemFits, PENA } = await load('data/items.js');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let level = 0; level < 4; level++) {
    assert.equal(forgeOdds(level).reduce((a: number, b: number) => a + b, 0), 100);
    const n: Record<string, number> = {}, slots = new Set();
    for (let i = 0; i < 4000; i++) { const cls = ['warrior', 'archer', 'mage'][i % 3], it = rollPiece(cls, level, new Set(), rnd); assert.ok(itemFits(it, { classId: cls }) && it.n !== PENA); n[it.tier] = (n[it.tier] || 0) + 1; slots.add(it.sl); }
    TIERS.forEach((t: string, i: number) => assert.ok(Math.abs((n[t] || 0) / 40 - forgeOdds(level)[i]) < 3, `nível ${level}, ${t}: ${(n[t] || 0) / 40}%`));
    assert.equal(slots.size, 4);
  }
});

test('insistir na forja nunca sai de graça, e o baú para em oito peças sem repetir', async () => {
  const { chestFull, forgePiece, pieceValue, sellBench, sellPiece, takeBench } = await load('forge.js');
  const { CONFIG_VILA: { forge: F } } = await load('config.js');
  assert.ok(F.sell * 2 === F.price && F.scrap < F.sell);
  const me: any = await person({ pearls: F.price * 9 + F.sell });
  assert.ok(forgePiece(me, 'mage', Math.random)); assert.equal(forgePiece(me, 'mage', Math.random), null, 'uma peça por vez na bancada');
  assert.equal(sellBench(me), true); assert.equal(me.pearls, F.price * 9);
  for (let i = 0; i < F.chest; i++) { assert.ok(forgePiece(me, 'mage', Math.random)); assert.equal(takeBench(me), true); }
  assert.ok(chestFull(me)); assert.equal(forgePiece(me, 'mage', Math.random), null); assert.equal(me.pearls, F.price);
  assert.equal(new Set(me.chest.map((e: any) => e.n)).size, F.chest);
  sellPiece(me, 0); assert.equal(me.pearls, F.price + F.sell); assert.equal(pieceValue({ n: 'x' }), F.scrap);
});

test('vai uma peça por lugar do corpo; ao acordar, o que está vestido entra no baú, mesmo passando do limite', async () => {
  const { bringHome, packUp, togglePiece } = await load('forge.js');
  const { ITEM_BY_NAME } = await load('data/items.js');
  const me: any = await person({ chest: [{ n: 'Faca de Cozinha', f: 1 }, { n: 'Sabre Enferrujado', f: 1 }, { n: 'Botas de Convés' }] });
  togglePiece(me, 0); togglePiece(me, 1); togglePiece(me, 2);
  assert.deepEqual(me.chest.map((e: any) => !!e.on), [false, true, true]);
  const out = packUp(me); assert.deepEqual(out.map((i: any) => i.n), ['Sabre Enferrujado', 'Botas de Convés']); assert.ok(out.every((i: any) => i.b === 1)); assert.deepEqual(me.chest.map((e: any) => e.n), ['Faca de Cozinha']);
  bringHome(me, { w: out[0], t: ITEM_BY_NAME['Olho da Tempestade'] });
  assert.deepEqual(me.chest, [{ n: 'Faca de Cozinha', f: 1 }, { n: 'Sabre Enferrujado', f: 1 }, { n: 'Olho da Tempestade' }]);
});

test('o andar seguro vem depois de cada chefe grande, e o baú aguenta dado estranho', async () => {
  const { isBigFloor, isSafeFloor } = await load('arcade-floors.js');
  const { CONFIG_ARCADE } = await load('config.js');
  for (let f = 1; f <= 40; f++) assert.equal(isSafeFloor(f, CONFIG_ARCADE), isBigFloor(f, CONFIG_ARCADE), `andar ${f}`);
  const { normalizeStore } = await load('chars.js');
  const s = normalizeStore({ v: 1, char: 'mage', chars: { mage: { chest: [{ n: 'Item que não existe' }, null, 'x', { n: 'Faca de Cozinha', on: 1 }], bench: 'nada', forge: 'x' } } }, 1);
  assert.deepEqual([s.chars.mage.chest, s.chars.mage.bench, s.chars.mage.forge], [[{ n: 'Faca de Cozinha', on: 1 }], null, 0]);
});
