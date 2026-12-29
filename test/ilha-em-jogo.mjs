// Conferência das habilidades dos monstros da ilha no jogo de verdade (tools/balanceamento/jogo.mjs roda public/js sem navegador). Chamado por monstros.test.ts.
import assert from 'node:assert/strict';
import { carrega, espera, semear } from '../tools/balanceamento/jogo.mjs';
import { monta } from '../tools/balanceamento/cenarios.mjs';

const M = await carrega(), { S, C, Mapa, Ilha: I } = M, G = () => S.G, CFG = M.config.CONFIG_ISLE;
const livre = () => G().turn === 'p' && !G().pend, k = (x, y) => x + ',' + y;
// Sala de 11×8 na ilha, com o herói em (hx, hy), os inimigos pedidos ([id, x, y, extras]) e as árvores pedidas.
function luta(foes, [hx, hy] = [2, 3], { quem = 'barbaro', arvores = [], mao = [] } = {}) {
  semear(11); monta(M, quem, 'ilha', { mao }); const g = G(), sala = Object.keys(g.rooms).find((r) => g.rooms[r].t === 'fight'), r = g.rooms[sala];
  Object.assign(r, { plan: ['diabrete'], dim: [11, 8], obs: [...arvores], spikes: [] }); Mapa.enter(sala, 'w'); g.es = []; const h = g.h; h.x = h.vx = hx; h.y = h.vy = hy; h.hp = h.max = 900;
  for (const [id, x, y, o] of foes) { const e = Mapa.mk(id, x, y); e.vx = x; e.vy = y; Object.assign(e, { hp: 300, max: 300 }, o); g.es.push(e); } I.isleEnter(); return { g, h, es: g.es, r };
}
const passa = async () => { const t = G().t; C.wait(); await espera(() => G().t > t && livre()); };
const ate = async (cond, n = 14) => { for (let i = 0; i < n && !cond(); i++) await passa(); return cond(); };

{ // Brasa: pisar queima, sem acumular; some depois de CONFIG_ISLE.ember fases
  const { g, h } = luta([['casca', 10, 7, { mov: 0 }]]); g.embers = [{ x: 3, y: 3, t: 9 }]; C.step(1, 0); assert.equal(g.burn, CFG.emberBurn); const pv = h.hp; await passa(); assert.ok(h.hp < pv); assert.equal(g.burn, CFG.emberBurn - 1);
  await passa(); assert.equal(g.burn, CFG.emberBurn - 1, 'terminar o turno na brasa queima de novo'); g.embers[0].t = 1; await passa(); assert.equal(g.embers.length, 0);
}
{ // Onça: longe não pode ser alvo; ferida em área aparece; o bote sai com metade a mais
  const { g, es: [o] } = luta([['onca', 6, 3, { mov: 0 }]], [2, 3], { quem: 'cacador' }); assert.ok(I.hidden(o)); g.pet = null; assert.ok(!C.lineCells(9).has('99')); assert.equal(C.rangedTarget(9), null);
  C.trapHit(o, 9, 'teste'); assert.ok(!I.hidden(o)); assert.equal(C.rangedTarget(9), o); await passa(); assert.ok(!I.hidden(o), 'visível no turno seguinte'); await passa(); assert.ok(I.hidden(o));
  const b = luta([['onca', 6, 3, { mov: 5, atk: 30 }]]); b.g.log.length = 0; await passa(); assert.ok(b.g.log.some((l) => /emboscada, metade a mais|ERROU/.test(l)), b.g.log.join('\n'));
}
{ // Mula: marca, corre e atropela; com a árvore na frente, derruba-a e fica atordoada
  const { g, h, es: [m] } = luta([['mula', 7, 3, { mov: 0 }]]); await passa(); assert.equal(m.area.k, 'run'); assert.ok(m.area.cells.includes('0,3')); const pv = h.hp; await passa(); assert.ok(h.hp < pv); assert.equal(h.x, 1); assert.equal(m.x, 2);
  const b = luta([['mula', 7, 3, { mov: 0 }]], [3, 3], { arvores: ['1,3'] }); await passa(); assert.equal(b.es[0].area.cells.at(-1), '1,3'); b.h.y = b.h.vy = 5; await passa(); assert.equal(b.es[0].stun, 1); assert.equal(b.es[0].x, 2); assert.ok(!b.g.obs.has('1,3') && !b.r.obs.includes('1,3'), 'a árvore cai de vez');
  const c = luta([['mula', 7, 3, { mov: 0 }]], [2, 3], { arvores: ['4,3'] }); await passa(); assert.ok(!c.es[0].area, 'com árvore no meio ela espera');
}
{ // Colmeia: uma Vespa por golpe que fere sem matar, até o limite; a Vespa não dá XP nem dobrões
  const { g, h, es: [c] } = luta([['colmeia', 3, 3, { mov: 0, atk: -50 }]]); for (let i = 0; i < 5; i++) { C.dealFoe(c, 3); C.afterAction(); await espera(livre); } assert.equal(g.es.filter((e) => e.kind === 'vespa').length, CFG.brood);
  const v = g.es.find((e) => e.kind === 'vespa'), xp = h.xp, ouro = g.roomGold || 0; C.dealFoe(v, 99); assert.equal(h.xp, xp); assert.equal(g.roomGold || 0, ouro);
  const d = luta([['colmeia', 3, 3, { hp: 5 }], ['casca', 10, 7]]); C.dealFoe(d.es[0], 9); C.afterAction(); await espera(livre); assert.equal(d.g.es.length, 1, 'o golpe que mata não solta nada');
}
{ // Boitatá: a cauda ocupa três casas ligadas e não é alvo; deixa brasas; empurrado, a cauda se refaz; ao cair, tudo some
  const { g, h, es: [b] } = luta([['boitata', 8, 5]]); const ligada = () => [[b.x, b.y], ...b.tail].every((c, i, l) => !i || Math.abs(c[0] - l[i - 1][0]) + Math.abs(c[1] - l[i - 1][1]) === 1), limpa = () => b.tail.every((c) => g.obs.has(k(...c))) && g.obs.size === b.tail.length;
  assert.equal(b.tail.length, 3); assert.ok(ligada() && limpa()); assert.equal(S.foeAt(...b.tail[0]), undefined);
  for (let i = 0; i < 12; i++) { await passa(); assert.ok(ligada(), `cauda partida no turno ${i}`); assert.ok(limpa(), `casa esquecida no turno ${i}`); assert.ok(!b.tail.some((c) => c[0] === h.x && c[1] === h.y)); } assert.ok(g.embers.length > 0);
  b.stun = 0; const [dx, dy] = [b.x - b.tail[0][0], b.y - b.tail[0][1]]; C.slideUnit(b, dx, dy, 2); C.afterAction(); await espera(livre); assert.ok(ligada() && limpa()); C.dealFoe(b, 999); assert.equal(g.obs.size, 0);
}
{ // Boitatá sem saída: morde a cauda e perde os sentidos
  const { g, es: [b] } = luta([['boitata', 0, 0]], [5, 5]); for (const c of b.tail) g.obs.delete(k(...c)); b.tail = [[1, 0], [2, 0], [2, 1]]; for (const c of b.tail) g.obs.add(k(...c)); g.obs.add('0,1'); await passa(); assert.equal(b.stun, 1); assert.deepEqual([b.x, b.y], [0, 0]); assert.equal(b.tail.length, 2); assert.ok(!g.obs.has('2,1'), 'a ponta sai');
  // enrolado em volta da própria cabeça, sem ninguém por perto: não pode ficar trancado para sempre
  const c = luta([['boitata', 7, 5]], [1, 1], { arvores: ['8,5', '7,6'] }), s = c.es[0]; for (const p of s.tail) c.g.obs.delete(k(...p)); s.tail = [[6, 5], [6, 4], [7, 4]]; for (const p of s.tail) c.g.obs.add(k(...p)); await passa(); assert.equal(s.stun, 1); assert.ok(S.free(7, 4), 'dá para chegar à cabeça');
  assert.ok(await ate(() => s.x !== 7 || s.y !== 5, 4), 'e ele sai de lá'); assert.ok(await ate(() => s.tail.length === 3), 'a cauda cresce de novo');
}
{ // Saci: o tiro que fere esconde uma carta (nunca a principal) e ele foge; cair devolve
  const { g, h, es: [s] } = luta([['saci', 4, 3, { atk: 40 }], ['casca', 10, 7, { mov: 0 }]], [2, 3], { mao: ['escudo_madeira', 'acao_dupla'] }); assert.ok(await ate(() => s.took)); assert.notEqual(s.took, g.hand.skills[0]); assert.equal(g.cd[s.took], CFG.steal); assert.ok(!S.cardReady(s.took));
  C.dealFoe(s, 999); assert.ok(S.cardReady(s.took));
}
{ // Curupira: acorda a árvore ao lado do herói; sem nenhuma, planta; quem sai de perto escapa
  const { g, h, es: [c] } = luta([['curupira', 9, 6, { mov: 0 }]], [3, 2], { arvores: ['4,1'] }); await passa(); assert.equal(c.area.tree, '4,1'); assert.ok(c.area.cells.includes('3,2')); const pv = h.hp; await passa(); assert.ok(h.hp < pv);
  assert.ok(await ate(() => c.area)); h.x = h.vx = 0; h.y = h.vy = 7; const q = h.hp; await passa(); assert.equal(h.hp, q);
  const b = luta([['curupira', 9, 6, { mov: 0 }]], [3, 2]); await passa(); assert.ok(b.es[0].area); assert.ok(b.g.obs.has(b.es[0].area.tree)); assert.equal(b.g.planted, 1); assert.ok(b.es[0].area.cells.includes('3,2'));
}
{ // Mãe-do-Ouro: cura o mais ferido por perto e deixa dobrões ao cair
  const { g, es: [m, a] } = luta([['maeOuro', 9, 6, { mov: 0 }], ['casca', 9, 5, { mov: 0, hp: 100 }]]); await passa(); assert.equal(a.hp, 160); C.dealFoe(m, 999); assert.deepEqual(g.drops.map((d) => [d.gold, d.x, d.y]), [[CFG.heal.gold, 9, 6]]);
}
{ // Sala nova: nada passa de uma para a outra
  const { g } = luta([['boitata', 8, 5]]); await passa(); g.embers.push({ x: 0, y: 0, t: 9 }); const s = g.cur; g.es = []; Mapa.enter(s, 'w'); assert.equal(g.embers.length, 0); assert.equal(g.obs.size, 0);
}
console.log('ilha em jogo: ok');
