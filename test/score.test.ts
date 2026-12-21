/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nickKey, normalizeNickname, rankScore, scoreSchema } from '../src/score.js';

const valid = {
  nickname: 'Capitão Vesbend',
  classId: 'mage',
  cycle: 2,
  rooms: 7,
  level: 4,
  runId: '3F2504E0-4F89-41D3-9A0C-0305E82C3301',
};

test('normalizeNickname aceita 2 a 16 caracteres e normaliza espaços', () => {
  assert.equal(normalizeNickname('  Ana   Maria '), 'Ana Maria');
  assert.equal(normalizeNickname('Jo'), 'Jo');
  assert.equal(normalizeNickname('Ação_1.2-3'), 'Ação_1.2-3');
  assert.equal(normalizeNickname('x'), null);
  assert.equal(normalizeNickname('a'.repeat(17)), null);
  assert.equal(normalizeNickname('<script>'), null);
  assert.equal(normalizeNickname(42), null);
});

test('scoreSchema aceita um resultado válido e normaliza runId', () => {
  const parsed = scoreSchema.parse(valid);
  assert.equal(parsed.runId, valid.runId.toLowerCase());
  assert.equal(parsed.nickname, 'Capitão Vesbend');
});

test('scoreSchema rejeita classe, limites e runId inválidos', () => {
  const invalids = [
    { classId: 'pirate' },
    { cycle: 0 },
    { cycle: 10000 },
    { cycle: 1.5 },
    { cycle: '2' },
    { rooms: -1 },
    { rooms: 1000 },
    { level: 0 },
    { runId: 'not-a-uuid' },
    { runId: undefined },
  ];
  for (const change of invalids) {
    assert.equal(scoreSchema.safeParse({ ...valid, ...change }).success, false, JSON.stringify(change));
  }
});

test('nickKey ignora maiúsculas e rankScore ordena por andar, salas e nível', () => {
  assert.equal(nickKey('CapITÃO'), nickKey('capitão'));
  assert.ok(rankScore({ cycle: 2, rooms: 0, level: 1 }) > rankScore({ cycle: 1, rooms: 999, level: 999 }));
  assert.ok(rankScore({ cycle: 1, rooms: 5, level: 1 }) > rankScore({ cycle: 1, rooms: 4, level: 999 }));
  assert.ok(rankScore({ cycle: 1, rooms: 5, level: 2 }) > rankScore({ cycle: 1, rooms: 5, level: 1 }));
});
