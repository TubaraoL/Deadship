/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);
const foe = (extra: object = {}): any => ({ x: 0, y: 0, rng: 1, hp: 20, ...extra });

test('queimadura e sangramento tiram vida por rodada e renovam a duração sem somar o dano', async () => {
  const { applyState, tickStates } = await load('status.js');
  const { CONFIG_STATES: S } = await load('config.js');
  const e = foe();
  assert.equal(applyState(e, 'burn', { turns: 3 }, S), 'burn');
  assert.deepEqual(e.burn, { dmg: S.burn, turns: 3 });
  assert.deepEqual(tickStates([e], S).map((h: any) => [h.kind, h.dmg]), [['burn', S.burn]]);
  assert.equal(e.burn.turns, 2);
  // queimar de novo: a duração volta para 3, o dano continua o mesmo
  applyState(e, 'burn', { turns: 3 }, S);
  assert.deepEqual(e.burn, { dmg: S.burn, turns: 3 });
  // uma carta mais forte sobe o dano; uma mais fraca não baixa
  applyState(e, 'burn', { turns: 1, dmg: 4 }, S);
  assert.deepEqual(e.burn, { dmg: 4, turns: 3 });
  applyState(e, 'burn', { turns: 1 }, S);
  assert.deepEqual(e.burn, { dmg: 4, turns: 3 });
  // queimadura e sangramento juntos: os dois tiram vida, e cada um acaba na sua rodada
  applyState(e, 'bleed', { turns: 1 }, S);
  assert.deepEqual(tickStates([e], S).map((h: any) => h.kind), ['burn', 'bleed']);
  assert.equal(e.bleed, undefined);
  tickStates([e], S); tickStates([e], S);
  assert.equal(e.burn, undefined);
  assert.deepEqual(tickStates([e], S), []);
});

test('chefes e minibosses são imunes a atordoamento e a cego, e ficam lentos no lugar de presos ou congelados', async () => {
  const { applyState, tough } = await load('status.js');
  const { CONFIG_STATES: S } = await load('config.js');
  for (const big of [foe({ boss: 1 }), foe({ mini: 1 })]) {
    assert.ok(tough(big));
    assert.equal(applyState(big, 'stun', { turns: 1 }, S), null);
    assert.equal(applyState(big, 'blind', { turns: 2 }, S), null);
    assert.equal(big.stun, undefined);
    assert.equal(big.blind, undefined);
    assert.equal(applyState(big, 'root', { turns: 2 }, S), 'slow');
    assert.equal(big.root, undefined);
    assert.deepEqual(big.slow, { pct: S.slowPct, turns: 2 });
    assert.equal(applyState(big, 'ice', { turns: 1 }, S), 'slow');
    assert.equal(big.stun, undefined);
    // lento, queimadura, sangramento e marca valem contra eles
    assert.equal(applyState(big, 'burn', { turns: 2 }, S), 'burn');
    assert.equal(applyState(big, 'bleed', { turns: 2 }, S), 'bleed');
    assert.equal(applyState(big, 'mark', { turns: 3 }, S), 'mark');
  }
  // inimigo comum: tudo vale
  const e = foe();
  assert.equal(applyState(e, 'stun', { turns: 1 }, S), 'stun');
  assert.deepEqual([e.stun, e.stunK], [1, 'stun']);
  assert.equal(applyState(e, 'ice', { turns: 2 }, S), 'ice');
  assert.deepEqual([e.stun, e.stunK], [2, 'ice']);
  assert.equal(applyState(e, 'root', { turns: 2 }, S), 'root');
  assert.equal(e.root, 2);
});

test('cego: quem luta à distância só alcança a casa ao lado, e o alcance volta quando o estado acaba', async () => {
  const { applyState, tickStates, hindered } = await load('status.js');
  const { CONFIG_STATES: S } = await load('config.js');
  const gunner = foe({ rng: 3 });
  assert.ok(!hindered(gunner));
  applyState(gunner, 'blind', { turns: 2 }, S);
  assert.deepEqual([gunner.rng, gunner.rng0, gunner.blind], [1, 3, 2]);
  assert.ok(hindered(gunner));
  // cegar de novo não perde o alcance guardado
  applyState(gunner, 'blind', { turns: 2 }, S);
  assert.equal(gunner.rng0, 3);
  tickStates([gunner], S);
  assert.deepEqual([gunner.rng, gunner.blind], [1, 1]);
  tickStates([gunner], S);
  assert.deepEqual([gunner.rng, gunner.rng0, gunner.blind], [3, undefined, undefined]);
  assert.ok(!hindered(gunner));
  // preso, marcado e vulnerável também contam rodadas e somem
  const e = foe();
  applyState(e, 'root', { turns: 1 }, S); applyState(e, 'mark', { turns: 2 }, S); applyState(e, 'vuln', { turns: 1 }, S);
  tickStates([e], S);
  assert.deepEqual([e.root, e.mark, e.vuln], [undefined, 1, undefined]);
});

test('Combustão: quem termina o turno ao lado de um inimigo queimando leva o calor uma vez só e não pega fogo', async () => {
  const { applyState, tickStates } = await load('status.js');
  const { CONFIG_STATES: S } = await load('config.js');
  const a = foe({ x: 2, y: 2 }), b = foe({ x: 4, y: 2 }), mid = foe({ x: 3, y: 2 }), far = foe({ x: 6, y: 6 });
  applyState(a, 'burn', { turns: 2 }, S); applyState(b, 'burn', { turns: 2 }, S);
  const hits = tickStates([a, b, mid, far], S, { spread: true });
  // o do meio encosta em dois queimando e leva o calor uma vez; o distante não leva nada
  assert.deepEqual(hits.filter((h: any) => h.e === mid).map((h: any) => [h.kind, h.dmg]), [['spread', S.burnSpread]]);
  assert.equal(hits.filter((h: any) => h.e === far).length, 0);
  assert.equal(mid.burn, undefined);
  // quem já está queimando leva só a própria queimadura
  assert.deepEqual(hits.filter((h: any) => h.e === a).map((h: any) => h.kind), ['burn']);
  // sem o Mago de Fogo, não há calor para o vizinho
  applyState(a, 'burn', { turns: 2 }, S);
  assert.equal(tickStates([a, mid], S).filter((h: any) => h.e === mid).length, 0);
  // inimigo de 4 casas encostado conta como vizinho
  const big = foe({ x: 0, y: 1, size: 2 }), fire = foe({ x: 2, y: 2 });
  applyState(fire, 'burn', { turns: 1 }, S);
  assert.equal(tickStates([big, fire], S, { spread: true }).filter((h: any) => h.e === big).length, 1);
});

test('o inimigo para na primeira armadilha do caminho', async () => {
  const { pathCells, firstTrap } = await load('status.js');
  const none = () => false;
  // linha reta de (0,0) a (4,0): passa por (1,0), (2,0), (3,0) e chega
  const straight = pathCells([0, 0], [4, 0], none, 6, 3);
  assert.deepEqual(straight, [[1, 0], [2, 0], [3, 0], [4, 0]]);
  assert.equal(firstTrap(straight, [{ x: 2, y: 0 }]), 1);
  assert.equal(firstTrap(straight, [{ x: 3, y: 0 }, { x: 1, y: 0 }]), 0);
  assert.equal(firstTrap(straight, [{ x: 2, y: 2 }]), -1);
  // contorna um obstáculo e nunca pisa em casa bloqueada
  const wall = (x: number, y: number) => x === 2 && y < 2;
  const around = pathCells([0, 0], [4, 0], wall, 6, 3);
  assert.equal(around.length, 8);
  assert.ok(around.every(([x, y]: number[]) => !wall(x, y)));
  assert.deepEqual(around[around.length - 1], [4, 0]);
  // sem caminho, ou já na casa: nada a percorrer
  assert.deepEqual(pathCells([0, 0], [4, 0], (x: number) => x === 2, 6, 3), []);
  assert.deepEqual(pathCells([1, 1], [1, 1], none, 6, 3), []);
});

test('casas alcançáveis: um canto fechado por obstáculos e portas fica de fora', async () => {
  const { openCells } = await load('status.js');
  // sala 5×3: o canto (4,2) só se liga ao resto por (3,2), um obstáculo, e por (4,1), uma porta fechada
  const closed = new Set(['3,2', '4,1']);
  const cells = openCells([0, 1], (x: number, y: number) => closed.has(`${x},${y}`), 5, 3);
  assert.ok(cells.has('0,1') && cells.has('4,0') && cells.has('2,2'));
  assert.ok(!cells.has('4,2') && !cells.has('3,2') && !cells.has('4,1'));
  assert.equal(cells.size, 5 * 3 - 3);
});

test('renovar o lento guarda a fração de passo; o primeiro lento começa do zero', async () => {
  const { applyState } = await load('status.js');
  const { CONFIG_STATES } = await load('config.js');
  const foe: any = { mvCarry: 0.9 };
  applyState(foe, 'slow', { turns: 2 }, CONFIG_STATES);
  assert.equal(foe.mvCarry, 0);
  foe.mvCarry = 0.5;
  applyState(foe, 'slow', { turns: 2 }, CONFIG_STATES);
  assert.equal(foe.mvCarry, 0.5);
});

test('cercado: conta só inimigos encostados, sem diagonais e sem quem está debaixo da terra', async () => {
  const { surrounded } = await load('status.js');
  const hero = { x: 5, y: 5 };
  const foe = (x: number, y: number, o = {}) => ({ x, y, ...o });
  assert.ok(!surrounded(hero, [foe(5, 4)], 2));
  assert.ok(surrounded(hero, [foe(5, 4), foe(6, 5)], 2));
  assert.ok(!surrounded(hero, [foe(5, 4), foe(6, 6)], 2)); // diagonal
  assert.ok(!surrounded(hero, [foe(5, 4), foe(7, 5)], 2)); // longe
  assert.ok(!surrounded(hero, [foe(5, 4), foe(6, 5, { under: true })], 2));
  assert.ok(!surrounded(hero, [foe(6, 5, { size: 2 })], 2)); // a Fênix ocupa 4 casas, mas é um inimigo só
});
