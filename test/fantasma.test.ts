/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);
const BUTTONS = ['up', 'down', 'left', 'right', 'A', 'B', 'X', 'Y', 'sel', 'start'];

test('o Fantasma ensina todos os botões do console e as teclas da luta, e cada passo aceita o que pede', async () => {
  const { STEPS } = await load('data/ghost.js');
  const { ACTIONS } = await load('keys.js');
  const known = ACTIONS.map((a: any) => a.id);
  for (const s of STEPS) {
    assert.ok(s.pc || s.cel, s.id);
    assert.ok(s.btns.length && s.btns.every((b: string) => BUTTONS.includes(b)), `${s.id}: botões`);
    assert.ok(s.acts.length && s.acts.every((a: string) => known.includes(a)), `${s.id}: teclas`);
    if (s.pc) assert.match(s.pc, /\{k\}/, `${s.id}: o texto do PC diz a tecla, que o jogador pode ter trocado`);
  }
  assert.deepEqual([...new Set(STEPS.filter((s: any) => s.cel).flatMap((s: any) => s.btns))].sort(), [...BUTTONS].sort());
  for (const a of ['atk', 'use', 'wait', 'c1', 'swap', 'hp', 'eq']) assert.ok(STEPS.some((s: any) => s.pc && s.acts.includes(a)), a);
});

test('o Fantasma tem o que dizer em cada momento, e as alfinetadas cabem no balão', async () => {
  const { AT_LAST, BUBBLES, GHOST_LINES, POINT, RIGHT, WRONG } = await load('data/ghost.js');
  const { GOALS, STEP_ORDER } = await load('data/vila.js');
  for (const list of [AT_LAST, POINT, RIGHT, WRONG]) assert.ok(list.length > 1 && list.every(Boolean));
  for (const t of POINT) assert.match(t, /\{k\}/);
  for (const [id, l] of Object.entries<any>(GHOST_LINES)) assert.ok(l.length && l.every(Boolean), id);
  for (const s of STEP_ORDER) { if (s !== 'fantasma') assert.ok(GHOST_LINES[s], `«o que eu faço agora?» no passo ${s}`); if (s !== 'livre') assert.ok(GOALS[s], `objetivo do passo ${s}`); }
  for (const [id, l] of Object.entries<any>(BUBBLES)) for (const t of l) assert.ok(t.length <= 60, `${id}: ${t}`);
});
