/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

// Regras de dados do combate (Fase 3C): funções puras, carregadas direto no Node.
const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

// Sorteio combinado: devolve, em ordem, as faces pedidas (1 = menor face do dado).
const faces = (...list: number[]) => { let i = 0; return () => list[i++] - 1; };

test('ataque com vantagem usa o maior dado e erra com 1 no dado principal', async () => {
  const { rollAttack } = await load('dice.js');
  const hit = rollAttack(6, 'adv', faces(2, 5));
  assert.deepEqual([hit.rolls, hit.used, hit.pick, hit.miss], [[2, 5], 5, 1, false]);
  // 1 no dado principal: erra mesmo com o outro dado maior
  const miss = rollAttack(6, 'adv', faces(1, 6));
  assert.deepEqual([miss.miss, miss.pick], [true, 0]);
  // 1 só no segundo dado não é erro
  assert.equal(rollAttack(6, 'adv', faces(4, 1)).miss, false);
  assert.equal(rollAttack(6, 'adv', faces(4, 1)).used, 4);
});

test('ataque com desvantagem usa o menor dado e erra se o usado for 1', async () => {
  const { rollAttack } = await load('dice.js');
  const low = rollAttack(8, 'dis', faces(7, 3));
  assert.deepEqual([low.used, low.pick, low.miss], [3, 1, false]);
  assert.equal(rollAttack(8, 'dis', faces(5, 1)).miss, true);
  assert.equal(rollAttack(8, 'dis', faces(1, 5)).miss, true);
});

test('ataque com um dado só (contra-ataque) erra com 1 e aceita ajuste sem criar erro', async () => {
  const { rollAttack } = await load('dice.js');
  assert.equal(rollAttack(6, 'one', faces(1)).miss, true);
  const one = rollAttack(6, 'one', faces(4));
  assert.deepEqual([one.rolls, one.used, one.miss], [[4], 4, false]);
  // quem luta à distância e ataca encostado: um dado, com −1; tirar 2 vira 1 no dano, mas não é erro
  const close = rollAttack(6, 'one', faces(2), -1);
  assert.deepEqual([close.used, close.miss], [1, false]);
  // +1 do Barril de Rum no dado dos inimigos
  assert.equal(rollAttack(4, 'adv', faces(3, 2), 1).used, 4);
});

test('dano do ataque básico: ATQ + dado − defesa − armadura, com mínimo zero', async () => {
  const { rollAttack, rollDefense, basicDamage } = await load('dice.js');
  const { CONFIG_COMBAT: R } = await load('config.js');
  const attack = rollAttack(6, 'adv', faces(3, 5));
  assert.equal(basicDamage(5, attack, rollDefense(4, faces(2)), 0, R), 8);
  assert.equal(basicDamage(5, attack, rollDefense(4, faces(2)), 3, R), 5);
  assert.equal(basicDamage(1, rollAttack(4, 'adv', faces(2, 2)), rollDefense(6, faces(6)), 3, R), 0);
  // defensor que tira 1 fica sem defesa e ainda concede +2
  const open = rollDefense(6, faces(1));
  assert.equal(open.none, true);
  assert.equal(basicDamage(5, attack, open, 0, R), 5 + 5 + R.noDefBonus);
  // erro: zero de dano, qualquer que seja a defesa
  assert.equal(basicDamage(9, rollAttack(6, 'adv', faces(1, 6)), open, 0, R), 0);
});

test('crítico só com 20 num D20, dobra o dano e tem teto contra chefe', async () => {
  const { rollAttack, rollDefense, basicDamage } = await load('dice.js');
  const { CONFIG_COMBAT: R } = await load('config.js');
  const crit = rollAttack(20, 'adv', faces(20, 3));
  assert.equal(crit.crit, true);
  assert.equal(basicDamage(5, crit, rollDefense(4, faces(3)), 0, R), (5 + 20 - 3) * 2);
  // resultado máximo em outros dados não é crítico
  assert.equal(rollAttack(12, 'adv', faces(12, 12)).crit, false);
  assert.equal(rollAttack(20, 'adv', faces(19, 19)).crit, false);
  // 1 no dado principal é erro mesmo com 20 no outro
  assert.deepEqual([rollAttack(20, 'adv', faces(1, 20)).miss, rollAttack(20, 'adv', faces(1, 20)).crit], [true, false]);
  // contra chefe, o golpe crítico não passa de 40% da vida máxima dele
  const boss = { boss: 1, max: 64 };
  assert.equal(basicDamage(5, crit, rollDefense(12, faces(3)), 0, R, boss), Math.floor(64 * R.critBossCapPct / 100));
  // o mesmo teto protege os minibosses
  assert.equal(basicDamage(5, crit, rollDefense(12, faces(3)), 0, R, { mini: 1, max: 40 }), Math.floor(40 * R.critBossCapPct / 100));
  assert.equal(basicDamage(5, crit, rollDefense(12, faces(3)), 0, R, { max: 64 }), 44);
});

test('contra-ataque causa metade do dano e skill é reduzida por metade da defesa', async () => {
  const { counterDamage, skillDamage, rollDefense } = await load('dice.js');
  const { CONFIG_COMBAT: R } = await load('config.js');
  assert.deepEqual([counterDamage(7, R), counterDamage(1, R), counterDamage(0, R)], [3, 0, 0]);
  assert.equal(skillDamage(10, rollDefense(8, faces(5)), 0, R), 8);
  assert.equal(skillDamage(10, rollDefense(8, faces(5)), 3, R), 5);
  assert.equal(skillDamage(10, rollDefense(8, faces(1)), 0, R), 10);
  assert.equal(skillDamage(2, rollDefense(8, faces(8)), 1, R), 0);
});

test('Esquiva passa com 3 ou mais, e o modo depende de quem foge de quem', async () => {
  const { rollDodge, dodgeMode } = await load('dice.js');
  const { CONFIG_COMBAT: R } = await load('config.js');
  assert.equal(R.dodgeNeed, 3);
  assert.equal(rollDodge(6, 'one', faces(3), R).ok, true);
  assert.equal(rollDodge(6, 'one', faces(2), R).ok, false);
  assert.deepEqual([rollDodge(6, 'adv', faces(1, 4), R).used, rollDodge(6, 'adv', faces(1, 4), R).ok], [4, true]);
  assert.deepEqual([rollDodge(6, 'dis', faces(6, 2), R).used, rollDodge(6, 'dis', faces(6, 2), R).ok], [2, false]);
  // à distância fugindo de corpo a corpo: desvantagem; corpo a corpo fugindo só de unidades à distância: vantagem
  assert.equal(dodgeMode(true, [false]), 'dis');
  assert.equal(dodgeMode(true, [true, false]), 'dis');
  assert.equal(dodgeMode(false, [true, true]), 'adv');
  assert.equal(dodgeMode(false, [true, false]), 'one');
  assert.equal(dodgeMode(false, [false]), 'one');
  assert.equal(dodgeMode(true, [true]), 'one');
});

test('o dado sobe um degrau por vez e para no D20', async () => {
  const { DICE, nextDie } = await load('dice.js');
  assert.deepEqual(DICE, [4, 6, 8, 12, 20]);
  assert.deepEqual([nextDie(6), nextDie(8), nextDie(12), nextDie(20)], [8, 12, 20, 20]);
});

test('caso típico da revisão: Guerreiro contra Marujo perto de 7; Marujo contra Guerreiro perto de 2', async () => {
  const { rollAttack, rollDefense, basicDamage } = await load('dice.js');
  const { CONFIG_COMBAT: R, CONFIG_CLASSES } = await load('config.js');
  const { FOES } = await load('data/foes.js');
  let state = 11;
  const rnd = (n: number) => { state = (state * 1664525 + 1013904223) % 4294967296; return Math.floor((state / 4294967296) * n); };
  const mean = (atk: number, dieA: number, dieD: number) => {
    let sum = 0;
    for (let i = 0; i < 20000; i++) sum += basicDamage(atk, rollAttack(dieA, 'adv', rnd), rollDefense(dieD, rnd), 0, R);
    return sum / 20000;
  };
  const heroHits = mean(CONFIG_CLASSES.warrior.atk, R.heroDie, FOES.marujo.die);
  const foeHits = mean(FOES.marujo.atk, FOES.marujo.die, R.heroDie);
  assert.ok(heroHits > 5.5 && heroHits < 7.5, `Guerreiro → Marujo: ${heroHits.toFixed(2)}`);
  assert.ok(foeHits > 1 && foeHits < 2.6, `Marujo → Guerreiro: ${foeHits.toFixed(2)}`);
});
