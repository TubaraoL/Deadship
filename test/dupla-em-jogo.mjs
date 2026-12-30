// Conferência dos dois heróis no jogo de verdade (tools/balanceamento/jogo.mjs roda public/js sem navegador). Chamado por dupla.test.ts.
import assert from 'node:assert/strict';
import { carrega, espera, limpaFila, semear } from '../tools/balanceamento/jogo.mjs';
import { entra, monta } from '../tools/balanceamento/cenarios.mjs';

const M = await carrega(), { S, C, Sk, Mapa } = M, P = await import('../public/js/party.js'), { CONFIG_DUO } = M.config, G = () => S.G;
const livre = () => G().over || (G().turn === 'p' && !G().pend), pv = (i) => P.sheet(i, 'h').hp, casa = (i) => { const h = P.sheet(i, 'h'); return [h.x, h.y]; };
const { ITEMS } = await import('../public/js/data/items.js');
// Dois heróis numa sala. `limpa`: sem obstáculos nem espinhos, com os heróis em (2,2) e (2,3) e o primeiro inimigo em (4,2), parado e manso.
async function dupla(ids, inimigos, { etapa = 'meio', limpa = false, armas = [], semente = 7 } = {}) {
  semear(semente); limpaFila(); const gs = ids.map((id, i) => monta(M, id, etapa, armas[i] ? { itens: [armas[i]] } : {})), g = P.joinParty(...gs); S.setG(g); g.mode = 'dupla'; g.cy = etapa === 'fim' ? 9 : 0; entra(M, 'salas', 0, 1, { inimigos });
  if (limpa) { g.obs.clear(); g.spk.clear(); poe(0, 2, 2); poe(1, 2, 3); g.es.forEach((e, i) => { e.x = e.vx = 4 + i; e.y = e.vy = 2; e.hp = e.max = 9999; e.atk = -50; e.mov = 0; }); }
  await espera(livre); return g;
}
const poe = (i, x, y) => { const h = P.sheet(i, 'h'); h.x = h.vx = x; h.y = h.vy = y; };
const faz = async (i, fn) => { const ok = P.play(i, fn); await espera(livre); return ok; };

{ // a sala: vida dos inimigos, lugares e recursos de cada um
  const g = await dupla(['warrior', 'mage'], ['marujo', 'marujo']); const a = casa(0), b = casa(1); assert.notDeepEqual(a, b);
  semear(7); limpaFila(); monta(M, 'warrior', 'meio'); G().mode = 'dupla'; entra(M, 'salas', 0, 1, { inimigos: ['marujo'] }); const so = G().es[0].max; assert.equal(g.es[0].max, Math.round(so * CONFIG_DUO.hpMult));
}
{ // turno compartilhado: em qualquer ordem, e os inimigos só jogam quando os dois encerram
  const g = await dupla(['warrior', 'archer'], ['marujo'], { limpa: true }); const t = g.t;
  assert.ok(await faz(0, () => C.step(0, -1))); assert.deepEqual(casa(0), [2, 1]); assert.ok(await faz(1, () => C.step(-1, 0))); assert.deepEqual(casa(1), [1, 3]); assert.ok(await faz(0, () => C.step(-1, 0))); assert.deepEqual(casa(0), [1, 1]);
  const mov = P.sheet(1, 'mvLeft'); assert.ok(await faz(0, C.wait)); assert.equal(g.t, t, 'o outro ainda joga'); assert.equal(P.sheet(1, 'mvLeft'), mov, 'encerrar não mexe no turno do parceiro');
  assert.equal(await faz(0, () => C.step(1, 0)), false, 'quem encerrou espera'); assert.deepEqual(casa(0), [1, 1]);
  assert.ok(await faz(1, C.wait)); assert.equal(g.t, t + 1); assert.ok(await faz(0, () => C.step(1, 0)), 'turno novo para os dois'); assert.deepEqual(P.waiting(), [0, 1]);
}
{ // passar por cima do parceiro: duas casas, dois de movimento, e nunca na mesma casa
  const g = await dupla(['warrior', 'archer'], ['marujo'], { limpa: true }); P.actAs(0); g.mvLeft = 3; assert.ok(S.reach(g.h, 3)['2,4'], 'as casas verdes contam com o salto'); assert.ok(!S.reach(g.h, 3)['2,3']);
  await faz(0, () => C.step(0, 1)); assert.deepEqual(casa(0), [2, 4]); assert.equal(P.sheet(0, 'mvLeft'), 1); assert.deepEqual(casa(1), [2, 3]);
  await faz(0, () => C.step(0, -1)); assert.deepEqual(casa(0), [2, 4], 'com 1 de movimento não passa'); assert.equal(P.sheet(0, 'mvLeft'), 1);
}
{ // o inimigo procura quem alcança, e quem cai sai da luta, que segue; vencida a sala, ele se levanta
  const g = await dupla(['warrior', 'mage'], ['marujo'], { limpa: true }), e = g.es[0]; e.x = 3; e.y = 3; e.atk = 500; P.sheet(1, 'pot');
  await faz(0, C.wait); await faz(1, C.wait); if (pv(1) > 0) { await faz(0, C.wait); await faz(1, C.wait); } // o dado 1 erra
  assert.equal(pv(1), 0); assert.ok(pv(0) > 0, 'só quem estava ao alcance apanhou'); assert.ok(!g.over); assert.deepEqual(P.living(), [0]); assert.equal(await faz(1, C.wait), false); assert.ok(S.free(2, 3), 'quem caiu não ocupa casa');
  e.hp = 1; e.atk = -50; e.x = 3; e.y = 2; const ouro = [0, 1].map((i) => P.sheet(i, 'gold')), xp = P.sheet(1, 'h').xp; for (let n = 0; n < 6 && g.es.length; n++) { await faz(0, () => C.step(1, 0)); if (g.es.length) await faz(0, C.wait); }
  assert.equal(g.es.length, 0); assert.equal(pv(1), Math.min(P.sheet(1, 'h').max, Math.ceil((P.sheet(1, 'h').max * CONFIG_DUO.risePct) / 100) + 8)); assert.deepEqual(P.living(), [0, 1]); assert.ok(P.sheet(1, 'h').xp > xp, 'a experiência é dos dois');
  const ganho = [0, 1].map((i) => P.sheet(i, 'gold') - ouro[i]); assert.ok(ganho[0] > 0); assert.equal(ganho[0], ganho[1]); assert.notDeepEqual(casa(0), casa(1));
}
{ // os dois no chão: acabou
  const g = await dupla(['warrior', 'mage'], ['marujo', 'marujo'], { limpa: true }); [[3, 2], [3, 3]].forEach(([x, y], i) => Object.assign(g.es[i], { x, y, atk: 500 }));
  for (let n = 0; n < 8 && !g.over; n++) { await faz(0, C.wait); await faz(1, C.wait); } assert.ok(g.over); assert.deepEqual(P.living(), []);
}
{ // golpe em área pega os dois, e a cura de um não gasta a do outro
  const g = await dupla(['warrior', 'mage'], ['luna'], { limpa: true, etapa: 'fim' }), e = g.es[0], antes = [pv(0), pv(1)]; Object.assign(e, { atk: 12, xablau: true, area: { k: 'tremor', cells: ['2,2', '2,3', '1,2'] }, x: 5, y: 2 });
  await faz(0, C.wait); await faz(1, C.wait); assert.ok(pv(0) < antes[0] && pv(1) < antes[1], 'os dois estavam nas casas marcadas'); assert.ok(!g.over);
}
{ // a armadilha age com os números de quem a pôs, e cada um tem o seu limite
  const g = await dupla(['patrulheiro', 'barbaro'], ['marujo'], { limpa: true, etapa: 'ilha' }), Ef = await import('../public/js/effects.js');
  P.actAs(0); g.face = [0, -1]; for (let n = 0; n < 6; n++) { g.h.x = n; Ef.armTrap('rede'); } const max = g.traps.length; g.h.x = 2; P.actAs(1); g.h.y = 5; Ef.armTrap('rede'); assert.equal(g.traps.length, max + 1); assert.equal(g.traps.filter((t) => t.by === 0).length, max);
}
// O que o convidado recebe: a cada jogada, só a diferença; aplicada, a cópia dele fica igual à foto do anfitrião, e quem aponta para um inimigo aponta para o dele.
const Sy = await import('../public/js/duo-sync.js'), igual = (a, b, m) => assert.equal(JSON.stringify(a), JSON.stringify(b), m); let maior = 0, soma = 0, envios = 0;
function espelho(g) {
  Sy.forget(); const pela = (x) => JSON.parse(JSON.stringify(x)), m = pela(Sy.snapshot(g)), units = new Map(); let antes = Sy.snapshot(g); const copia = Sy.hydrate({ log: [], guest: true }, m, units, 1);
  return () => {
    const agora = Sy.snapshot(g), d = pela(Sy.diff(antes, agora)), n = JSON.stringify(d).length; antes = agora; Sy.patch(m, d); maior = Math.max(maior, n); soma += n; envios++;
    const ordena = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, ordena(o[k])])) : Array.isArray(o) ? o.map(ordena) : o); igual(ordena(m), ordena(pela(agora)), 'a cópia ficou diferente da foto');
    const olhos = new Map(units); Sy.hydrate(copia, m, units, 1); for (const [id, u] of olhos) assert.equal(units.get(id), u, 'cada um continua sendo o mesmo objeto');
    assert.equal(copia.es.length, g.es.length); assert.equal(copia.h, copia.party[1].h); assert.equal(copia.who, 1); assert.ok(copia.obs instanceof Set); g.es.forEach((e, i) => { assert.equal(copia.es[i].hp, e.hp); assert.equal(copia.es[i].x, e.x); });
    for (const i of [0, 1]) for (const k of ['held', 'curse']) { const a = P.sheet(i, k), b = copia.party[i][k]; if (a && g.es.includes(a)) assert.equal(b, copia.es[g.es.indexOf(a)], k); }
  };
}
// Comandos embaralhados dos dois, como dois jogadores com pressa: nada trava, ninguém divide casa e quem caiu não age.
const args = process.argv.slice(2), lutas = Number(args[0] || 60), SALAS = [['marujo', 'marujo', 'atirador', 'craca'], ['barril', 'naufragado', 'sereia', 'papagaio'], ['rato', 'rato', 'rato', 'barril'], ['onca', 'mula', 'saci'], ['boitata', 'curupira', 'maeOuro'], ['colmeia', 'marujo', 'saci'], ['midna'], ['nayru'], ['luna'], ['capitao'], ['fenix']];
const CLS = ['barbaro', 'templario', 'cacador', 'patrulheiro', 'fogo', 'gelo'], base = { barbaro: 'warrior', templario: 'warrior', cacador: 'archer', patrulheiro: 'archer', fogo: 'mage', gelo: 'mage' }, epicas = ITEMS.filter((i) => i.sl === 'w' && i.tier === 'epico' && i.cls);
let quedas = 0, vitorias = 0; const arma = (id, n) => { const l = epicas.filter((i) => i.cls === base[id]); return l[n % l.length].n; };
for (let n = 0; n < lutas; n++) {
  const ids = [CLS[n % 6], CLS[(n * 5 + Math.floor(n / 6)) % 6]], sala = SALAS[n % SALAS.length], armas = [arma(ids[0], n), arma(ids[1], n * 7 + 3)], onde = `luta ${n}: ${ids} · ${armas} · ${sala}`;
  try {
    const g = await dupla(ids, sala, { etapa: 'fim', armas, semente: n + 1 }); g.es.forEach((e) => { e.hp = e.max = Math.ceil(e.max / 2); }); let parado = 0; const confere = espelho(g);
    for (let k = 0; k < 900 && !g.over && g.es.length; k++) {
      const i = S.G.t * 7 + k * 13 + n, quem = Math.floor(Math.random() * 2), acao = Math.random(), t = g.t, antes = JSON.stringify([casa(0), casa(1)]), caido = pv(quem) <= 0;
      const ok = P.play(quem, () => { if (acao < 0.45) C.step(...[[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)]); else if (acao < 0.7) C.atkA(); else if (acao < 0.92) { const c = Math.floor(Math.random() * 4); Sk.tapCard(c); Sk.tapCard(c); } else C.wait(); });
      if (caido) assert.equal(ok, false, 'quem caiu não age'); if (Math.random() < 0.7) await espera(livre); parado = ok ? 0 : parado + 1; if (parado > 25) await espera(livre); assert.ok(parado < 60, `travou em ${g.turn} ${i}`);
      if (ok) confere(); const vivos = P.living(); if (vivos.length === 2) assert.notDeepEqual(casa(0), casa(1), 'dois heróis na mesma casa'); for (const v of vivos) for (const e of g.es) if (!e.under) assert.ok(!M.U.covers(e, ...casa(v)), `herói dentro de ${e.n}`);
      for (const v of [0, 1]) { const h = P.sheet(v, 'h'); assert.ok(h.hp <= h.max && Number.isFinite(h.hp) && Number.isFinite(h.mp), 'números inteiros'); } if (g.t === t && antes) continue;
    }
    if (g.over) quedas++; else if (!g.es.length) { await espera(livre); vitorias++; assert.deepEqual(P.living(), [0, 1], 'os dois de pé depois da sala'); }
  } catch (e) { console.error(onde, '\n', G().log.slice(-6).join('\n ')); throw e; }
}
console.log(`dupla em jogo: ok (${lutas} lutas embaralhadas: ${vitorias} vencidas, ${quedas} perdidas; ${envios} envios de ${Math.round(soma / envios)} bytes, o maior com ${maior})`);
