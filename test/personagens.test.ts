/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = (): Promise<any> => import(new URL('../public/js/chars.js', import.meta.url).href);
const run = (classId: string) => ({ h: { classId }, cur: '0,1' });

test('progresso de antes da vila: cada viagem vai para o personagem da classe dela, sem perder nada', async () => {
  const { normalizeStore } = await load();
  const story = { run: run('mage'), checkpoint: { arc: 1, gold: 30 }, status: { classId: 'mage', level: 9 }, arrived: 2 };
  const s = normalizeStore({ v: 1, last: 'historia', arcade: { run: run('archer') }, historia: story }, 1);
  assert.equal(s.char, 'mage');
  assert.equal(s.last, 'historia');
  assert.deepEqual(s.chars.archer.arcade.run, run('archer'));
  assert.deepEqual(s.chars.mage.historia, story);
  assert.equal(s.chars.mage.arcade.run, null);
  assert.deepEqual(s.vila, {});
});

test('a mesma classe nos dois modos vira um personagem só; sem viagem, o jogo abre na vila', async () => {
  const { normalizeStore } = await load();
  const s = normalizeStore({ v: 1, last: 'arcade', arcade: { run: null }, historia: { run: null, checkpoint: null, status: { classId: 'warrior', level: 3 } } }, 1);
  assert.deepEqual(Object.keys(s.chars), ['warrior']);
  assert.equal(s.char, 'warrior');
  assert.equal(s.last, 'vila');
  const both = normalizeStore({ v: 1, last: 'arcade', arcade: { run: run('warrior') }, historia: { status: { classId: 'warrior' } } }, 1);
  assert.equal(both.last, 'arcade');
  assert.ok(both.chars.warrior.arcade.run && both.chars.warrior.historia.status);
});

test('quem nunca jogou não tem personagem, e gravar e ler de novo não muda nada', async () => {
  const { normalizeStore, emptyChar } = await load();
  const empty = normalizeStore(null, 1);
  assert.equal(empty.char, null);
  assert.deepEqual(empty.chars, {});
  const s = normalizeStore({ v: 1, last: 'vila', char: 'archer', vila: { step: 'livre' }, chars: { archer: { ...emptyChar(), pearls: 12, ups: { vida: 2 } }, mage: {} } }, 1);
  assert.equal(s.chars.archer.pearls, 12);
  assert.equal(s.chars.mage.pearls, 0); // campo que faltava recebe o valor padrão
  assert.deepEqual(normalizeStore(JSON.parse(JSON.stringify(s)), 1), s);
});
