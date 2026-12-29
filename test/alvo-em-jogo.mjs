// Conferência do X (trocar de alvo) e do painel dos dados no jogo de verdade (tools/balanceamento/jogo.mjs roda public/js sem navegador). Chamado por alvo.test.ts.
import assert from 'node:assert/strict';
import { carrega, espera, semear } from '../tools/balanceamento/jogo.mjs';
import { monta } from '../tools/balanceamento/cenarios.mjs';

const M = await carrega(), { S, C, Mapa } = M, G = () => S.G, Sk = await import('../public/js/skills.js');
function luta(classe, mao, foes, [hx, hy] = [4, 4]) {
  semear(11); monta(M, classe, 'inicio', { mao }); const g = G(), k = Object.keys(g.rooms).find((r) => g.rooms[r].t === 'fight'), r = g.rooms[k];
  Object.assign(r, { plan: ['marujo'], dim: [10, 8], obs: [], spikes: [] }); Mapa.enter(k, 'w'); g.es = []; const h = g.h; h.x = h.vx = hx; h.y = h.vy = hy; h.hp = h.max = 500; g.face = [1, 0]; g.skillPreview = false;
  for (const [id, x, y] of foes) { const e = Mapa.mk(id, x, y); e.vx = x; e.vy = y; e.hp = e.max = 300; g.es.push(e); } return { g, h, es: g.es };
}

{ // Arqueiro com movimento sobrando: X passa pelos três da linha, sem andar nem gastar nada, e o ataque vai em quem está marcado
  const { g, h, es: [a, b, c] } = luta('archer', [], [['marujo', 6, 4], ['marujo', 4, 2], ['marujo', 2, 4]]), mov = g.mvLeft, atk = g.attacksLeft;
  assert.ok(mov > 0); assert.equal(C.tgt(), a); const vistos = []; for (let i = 0; i < 3; i++) { Sk.nextTarget(); vistos.push(C.tgt()); }
  assert.deepEqual(new Set(vistos), new Set([a, b, c])); assert.equal(vistos[2], a, 'dá a volta'); assert.deepEqual([h.x, h.y, g.mvLeft, g.attacksLeft, g.turn], [4, 4, mov, atk, 'p']);
  while (C.tgt() !== b) Sk.nextTarget(); g.log.length = 0; C.atkA(); await espera(() => g.turn === 'p'); assert.ok(b.hp < 300 || g.log.some((l) => /ERROU|= 0/.test(l))); assert.equal(a.hp, 300); assert.equal(c.hp, 300);
}
{ // Guerreiro entre dois encostados; virado para uma casa vazia, o próximo alvo é mesmo outro
  const { g, es: [a, b] } = luta('warrior', [], [['marujo', 5, 4], ['craca', 4, 5]]); g.face = [0, -1]; const antes = C.tgt(); Sk.nextTarget(); assert.notEqual(C.tgt(), antes); assert.ok([a, b].includes(C.tgt()));
}
{ // Um alvo só, ou nenhum: não vira
  const { g } = luta('warrior', [], [['marujo', 5, 4]]); g.face = [0, 1]; Sk.nextTarget(); assert.deepEqual(g.face, [0, 1]); g.es[0].x = 9; Sk.nextTarget(); assert.deepEqual(g.face, [0, 1]); assert.equal(Sk.targetSides().list.length, 0);
}
{ // Carta em prévia: troca o alvo dela e a prévia continua aberta
  const { g, es: [a, b] } = luta('mage', ['faisca'], [['marujo', 6, 4], ['marujo', 4, 6]]); Sk.tapCard(g.hand.skills.indexOf('faisca')); assert.equal(Sk.previewTarget(), a); Sk.nextTarget(); assert.equal(Sk.previewTarget(), b); assert.equal(g.skillPreview, true);
}
{ // Carta de direção (Parede de Fogo): X gira os quatro lados
  const { g, h } = luta('mage', ['parede_fogo'], [['marujo', 9, 7]]); h.sub = h.sub || null; Sk.tapCard(g.hand.skills.indexOf('parede_fogo')); const casas = new Set(); for (let i = 0; i < 4; i++) { casas.add([...Sk.previewCells()].join(' ')); Sk.nextTarget(); } assert.equal(casas.size, 4);
}
{ // Painel dos dados: um duelo por golpe, um só para o golpe que acerta vários, e no máximo dois na lista
  const R = await import('../public/js/rolls.js'), { g, h, es: [a, b] } = luta('mage', ['faisca'], [['marujo', 6, 4], ['marujo', 4, 6]]), atk = { die: 6, rolls: [5, 2], pick: 0 }, def = { die: 4, v: 2, none: false };
  const first = R.showRoll({ a: h, atk, b: a, def }); R.resultHit(first, 7); assert.equal(first.text, '7 DE DANO'); assert.equal(first.tone, 'hit');
  const same = R.showRoll({ a: h, atk, b, def }); assert.equal(same, first); R.resultHit(same, 4); assert.equal(first.text, '2 ALVOS: 11');
  const back = R.showRoll({ a, atk: { die: 4, rolls: [3], pick: 0 }, b: h, def }); assert.notEqual(back, first); R.resultHit(back, 5); assert.equal(back.tone, 'hurt', 'golpe do inimigo'); R.resultDodge(R.showRoll({ a: h, atk: { die: 6, rolls: [2], pick: 0, ok: false } }), false); assert.deepEqual(R.rolls().map((r) => r.text), ['5 DE DANO', 'BLOQUEADO']);
  const text = (v, o) => { const r = R.showRoll({ a: {}, atk: { die: 20, rolls: [20], pick: 0 }, b, def }); R.resultHit(r, v, o); return r.text; };
  assert.deepEqual([text(38, { crit: true, none: true }), text(9, { none: true }), text(0), text(0, { absorbed: 5 })], ['CRÍTICO! 38', 'SEM DEFESA! 9', 'DEFENDEU', 'NO ESCUDO']);
  const pv = a.hp; Sk.tapCard(g.hand.skills.indexOf('faisca')); Sk.tapCard(g.hand.skills.indexOf('faisca')); await espera(() => a.hp < pv); const r = R.rolls().at(-1); assert.equal(r.b, a); assert.equal(r.atk, null); assert.equal(r.ic, '✶', 'a carta aparece no lugar do dado de ataque'); assert.ok(r.text.includes(String(pv - a.hp)));
  await espera(() => g.turn === 'p'); const antes = a.hp; C.atkA(); await espera(() => g.turn === 'p'); assert.ok(R.rolls().some((o) => o.atk && o.text)); assert.ok(a.hp <= antes);
}
console.log('alvo em jogo: ok');
