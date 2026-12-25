/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);
const game = () => ({ h: { max: 30, hp: 30, atk: 4 } as any, pots: { hp: 1, mp: 1 }, gold: 0, own: [] as string[], hand: { skills: ['main', null, null, null] as (string | null)[] } } as any);

test('comprar uma melhoria gasta as pérolas e para no nível máximo', async () => {
  const { UPGRADES, buyUp, upCost, upLevel, upMax } = await load('upgrades.js');
  for (const u of UPGRADES) {
    const me = { ups: {} as any, pearls: 0 };
    assert.equal(buyUp(me, u.id), false);
    let spent = 0;
    for (let n = 1; n <= upMax(u.id); n++) { const cost = upCost(me.ups, u.id); assert.ok(cost > 0); me.pearls = cost; spent += cost; assert.equal(buyUp(me, u.id), true); assert.equal(me.pearls, 0); assert.equal(upLevel(me.ups, u.id), n); assert.ok(u.d(n)); }
    me.pearls = 9999;
    assert.equal(upCost(me.ups, u.id), null);
    assert.equal(buyUp(me, u.id), false);
  }
});

test('sem melhorias a viagem começa igual; com elas, só ganha', async () => {
  const { UPGRADES, applyUps, upMax } = await load('upgrades.js');
  const plain = game(); applyUps(plain, {}, { hp: 0, mp: 0 }, ['a', 'b', 'c'], () => 0);
  assert.deepEqual({ ...plain, breath: undefined, h: { ...plain.h, manaUp: undefined } }, { ...game(), breath: undefined, h: { ...game().h, manaUp: undefined } });
  assert.equal(plain.breath, 0); assert.equal(plain.h.manaUp, 0);
  const full = game(); applyUps(full, Object.fromEntries(UPGRADES.map((u: any) => [u.id, upMax(u.id)])), { hp: 2, mp: 1 }, ['a', 'b', 'c'], () => 0);
  assert.ok(full.h.max > 30 && full.h.hp === full.h.max && full.h.atk > 4 && full.h.manaUp > 0 && full.gold > 0 && full.breath > 0);
  assert.ok(full.pots.hp > 3 && full.pots.mp === 2);
  assert.equal(new Set(full.own).size, full.own.length);
  assert.deepEqual(full.hand.skills.slice(1, 1 + full.own.length), full.own);
});

test('ir mais longe no pesadelo sempre rende mais pérolas', async () => {
  const { pearlsFor } = await load('upgrades.js');
  let last = -1;
  for (let floor = 1; floor <= 30; floor++) { const n = pearlsFor({ floor, rooms: (floor - 1) * 8 }, 4); assert.ok(n > last); last = n; }
  assert.equal(pearlsFor({ floor: 1, rooms: 0 }, 4), 0);
});
