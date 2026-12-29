// Conferência das habilidades dos monstros do navio no jogo de verdade (tools/balanceamento/jogo.mjs roda public/js sem navegador). Chamado por monstros.test.ts.
import assert from 'node:assert/strict';
import { carrega, espera, semear } from '../tools/balanceamento/jogo.mjs';
import { monta } from '../tools/balanceamento/cenarios.mjs';

const M = await carrega(), { S, C, Mapa, Tripulacao: T } = M, G = () => S.G, CREW = M.config.CONFIG_CREW;
const livre = () => G().turn === 'p' && !G().pend;
// Sala vazia de 10×8 com o herói em (hx, hy) e os inimigos pedidos: [id, x, y, extras].
function luta(foes, [hx, hy] = [2, 3]) {
  semear(11); monta(M, 'warrior', 'meio', { mao: [] }); const g = G(), k = Object.keys(g.rooms).find((r) => g.rooms[r].t === 'fight'), r = g.rooms[k];
  Object.assign(r, { plan: ['marujo'], dim: [10, 8], obs: [], spikes: [] }); Mapa.enter(k, 'w'); g.es = []; const h = g.h; h.x = h.vx = hx; h.y = h.vy = hy; h.hp = h.max = 500;
  for (const [id, x, y, o] of foes) { const e = Mapa.mk(id, x, y); e.vx = x; e.vy = y; Object.assign(e, { hp: 300, max: 300 }, o); g.es.push(e); } return { g, h, es: g.es };
}
const passa = async () => { const t = G().t; C.wait(); await espera(() => G().t > t && livre()); };
const ate = async (cond, n = 12) => { for (let i = 0; i < n && !cond(); i++) await passa(); return cond(); };

{ // Barril: o golpe que fere prende; solta ao cair; e o fôlego protege na fase seguinte
  const { g, h, es: [b] } = luta([['barril', 3, 3], ['craca', 9, 7, { mov: 0 }]]); b.atk = 30;
  assert.ok(await ate(() => g.held === b)); assert.equal(g.blocked, true); assert.equal(g.mvLeft, 0); assert.equal(g.braced, true);
  const x = h.x; C.step(-1, 0); assert.equal(h.x, x, 'preso não anda');
  await passa(); assert.equal(g.held, null, 'não prende dois turnos seguidos'); assert.equal(g.blocked, false);
  assert.ok(await ate(() => g.held === b)); b.x = b.vx = 7; C.afterAction(); assert.equal(g.held, null); assert.equal(g.blocked, false); assert.ok(g.mvLeft > 0, 'afastado, devolve o movimento'); await espera(livre);
}
{ // Barril: cai no turno do herói, dá um turno inteiro para sair e explode em todos
  const { g, h, es: [b, perto, longe] } = luta([['barril', 3, 3, { hp: 1 }], ['marujo', 4, 4, { mov: 0, atk: 1 }], ['craca', 9, 7, { mov: 0 }]]);
  C.dealFoe(b, 5); assert.equal(g.kegs.length, 1); assert.ok(g.obs.has('3,3'), 'o barril aceso ocupa a casa');
  await passa(); assert.equal(g.kegs[0].t, 1); assert.equal(perto.hp, 300); const pv = h.hp;
  await passa(); assert.equal(g.kegs.length, 0); assert.ok(!g.obs.has('3,3')); assert.ok(perto.hp < 300, 'fere os inimigos também'); assert.equal(longe.hp, 300); assert.ok(h.hp < pv, 'e o herói que ficou');
}
{ // Barril: o último da sala apaga
  const { g, es: [b] } = luta([['barril', 3, 3, { hp: 1 }]]); C.dealFoe(b, 5); assert.equal(g.kegs.length, 0);
}
{ // Naufragado: puxa em linha reta, 2 casas, com aviso um turno antes; de longe, o peixe tira 1 de movimento
  const { g, h, es: [n] } = luta([['naufragado', 6, 3, { mov: 0, atk: 1 }]]); await passa(); assert.equal(n.warn, 'pull'); assert.equal(h.x, 2);
  await passa(); assert.equal(h.x, 4, 'puxado 2 casas'); assert.equal(n.rng, 1);
  n.atk = 40; n.pullCd = -9; const mov = S.heroMov(); assert.ok(await ate(() => g.hexed === 'fish')); assert.equal(g.mvLeft, Math.max(1, mov - 1)); await passa(); assert.equal(g.mvLeft, mov, 'o fôlego devolve o movimento no turno seguinte'); assert.equal(n.rng, 1);
}
{ // Ratos: encostados avisam e, na fase seguinte, viram Enxame; com mais um, a Praga; a vida se soma
  const { g } = luta([['rato', 7, 6, { hp: 5, max: 9 }], ['rato', 8, 6, { hp: 7, max: 9 }]], [1, 1]); await passa();
  assert.ok(g.es.every((e) => e.warn === 'fuse')); await passa(); assert.equal(g.es.length, 1); const e = g.es[0]; assert.equal(e.kind, 'enxame'); assert.equal(e.hp, 12); assert.equal(e.max, 18); assert.equal(e.xp, 1); assert.equal(e.bounty, 1);
  const r = Mapa.mk('rato', e.x + (e.x > 5 ? -1 : 1), e.y); r.vx = r.x; r.vy = r.y; r.hp = 4; g.es.push(r); assert.ok(await ate(() => g.es[0].kind === 'praga', 4)); assert.equal(g.es.length, 1); assert.equal(g.es[0].hp, 16);
}
{ // Praga: a Maldição tira vida por rodada até ela cair
  const { g, h, es: [p] } = luta([['praga', 3, 3], ['craca', 9, 7, { mov: 0 }]]); p.atk = 30; assert.ok(await ate(() => T.cursed() === p)); p.stun = 1; p.stunK = 'stun'; const pv = h.hp; await passa(); assert.equal(h.hp, pv - CREW.curse);
  C.dealFoe(p, 999); assert.equal(T.cursed(), null); const q = h.hp; await passa(); assert.equal(h.hp, q);
}
{ // Sereia: marca em cruz, atrai quem ficou e poupa quem saiu; se perde o turno, não canta
  const { g, h, es: [s] } = luta([['sereia', 8, 3, { mov: 0 }]]); await passa(); assert.equal(s.area.k, 'song'); assert.equal(s.area.cells.length, 5);
  const mov = S.heroMov(); await passa(); assert.equal(g.hexed, 'lure'); assert.equal(h.x, 2 + mov); assert.equal(g.mvLeft, 0); assert.ok(g.attacksLeft > 0, 'ainda pode atacar');
  assert.ok(await ate(() => s.area)); h.x = h.vx = 0; h.y = h.vy = 7; await passa(); assert.equal(g.hexed, null); assert.deepEqual([h.x, h.y], [0, 7]);
  assert.ok(await ate(() => s.area)); s.stun = 1; s.stunK = 'stun'; await passa(); assert.equal(g.hexed, null);
}
{ // Papagaio: um aliado por perto ataca de novo, e ele mesmo não ataca nem revida
  const golpes = async (comEle) => { const { g } = luta([['marujo', 3, 3, { mov: 0, atk: 1 }], ...(comEle ? [['papagaio', 4, 3, { mov: 0 }]] : [])]); g.log.length = 0; await passa(); return g.log.filter((l) => /^Marujo Esqueleto → /.test(l) && !/contra-ataque/.test(l)).length; };
  assert.equal(await golpes(false), 1); assert.equal(await golpes(true), 2);
  const { g } = luta([['papagaio', 3, 3, { mov: 0 }]]); g.log.length = 0; C.atkA(); await espera(livre); await passa(); assert.ok(!g.log.some((l) => /^Papagaio Espectral → /.test(l)));
}
{ // Sala nova: nada passa de uma para a outra
  const { g } = luta([['barril', 3, 3, { hp: 1 }], ['praga', 9, 7]]); C.dealFoe(g.es[0], 5); g.curse = g.es[0]; const k = g.cur; g.es = []; Mapa.enter(k, 'w'); assert.equal(g.kegs.length, 0); assert.equal(g.curse, null); assert.equal(g.held, null);
}
console.log('monstros em jogo: ok');
