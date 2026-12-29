// Cartas de ação do Arqueiro: as base e as das subclasses Caçador (com o lobo) e Patrulheiro (com as armadilhas).
// `FX[id](c)` faz o efeito e devolve true se a carta foi usada; `CAN[id]()` diz se ela pode ser usada agora.
import { afterAction, lineCells, slideUnit } from '../combat.js';
import { CONFIG_STATES } from '../config.js';
import { armTrap, inflict, springTrap, trapSpot } from '../effects.js';
import { H, W } from '../map.js';
import { petAct, petAdjFoe, petAlpha, petBasic, petBite, petCallBack, petHeal, petNear, petTrade } from '../pet.js';
import { fl, fx } from '../render.js';
import { hitAt } from '../shots.js';
import { G, L, foeAt, free, heroRange, petUp } from '../state.js';
import { hindered } from '../status.js';
import { man, toward } from '../util.js';
import { throwsTraps, trapMax } from '../weapons.js';
import { around8, beside, body, cardTarget, cells8, cellsNear, foes, lineTarget, none, pay, push, strike, sweep, within } from './kit.js';

const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// Flecha Perfurante: as casas de uma linha reta de até `n` casas, numa direção (a flecha atravessa inimigos e para em
// obstáculo), e os inimigos que estão nelas.
function pierceCells(dx, dy, n) {
  const h = G.h, cells = [];
  for (let i = 1; i <= n; i++) {
    const x = h.x + dx * i, y = h.y + dy * i;
    if (x < 0 || y < 0 || x >= W || y >= H || G.obs.has(x + ',' + y)) break;
    cells.push([x, y]);
  }
  return cells;
}
function lineFoes(dx, dy, n) {
  const list = [];
  for (const [x, y] of pierceCells(dx, dy, n)) { const e = foeAt(x, y); if (e && !e.under && !list.includes(e)) list.push(e); }
  return list;
}
// A direção da frente, se houver alguém nela; senão, a que acerta mais inimigos.
function pierceLine(n) {
  const front = lineFoes(G.face[0], G.face[1], n); if (front.length) return { dir: G.face, list: front };
  const best = D4.map((d) => ({ dir: d, list: lineFoes(d[0], d[1], n) })).sort((a, b) => b.list.length - a.list.length)[0];
  return best.list.length ? best : null;
}
// Tiro em Leque: os 3 inimigos mais próximos dentro do alcance.
const fanFoes = () => within(G.h, heroRange()).sort((a, b) => man(G.h, a) - man(G.h, b) || a.hp - b.hp).slice(0, 3);
// Campo Minado: até 3 casas livres encostadas no herói, a começar pelas mais perto dos inimigos.
function mineCells() {
  if (G.aim && throwsTraps()) { const [ax, ay] = G.aim; return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [ax + dx, ay + dy]).filter(([x, y], i) => !i || free(x, y)).slice(0, 3); }
  const h = G.h, list = foes();
  const near = (c) => Math.min(...list.map((e) => man({ x: c[0], y: c[1] }, e)), 99);
  return [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([dx, dy]) => [h.x + dx, h.y + dy])
    .filter(([x, y]) => free(x, y) && !G.traps.some((t) => t.x === x && t.y === y)).sort((a, b) => near(a) - near(b)).slice(0, 3);
}
const trapCard = (k, text) => (c) => { pay(c); const [x, y] = armTrap(k); fx({ k: 'dust', x, y, d: 320 }); L(G.aim && throwsTraps() ? `${c.n}: disparada.` : `${c.n}: armada ${x === G.h.x && y === G.h.y ? 'onde você está' : 'à sua frente'}. ${text}`); return true; };
const shot = (c) => { const e = lineTarget(c.range); if (!e) none(c, 'nenhum alvo na linha e no alcance.'); return e; };
const wolfGone = (c) => none(c, 'o lobo não está na luta.');

export const FX = {
  // ---- base ----
  passo_rapido(c) { if (G.blocked) return none(c, 'você está Bloqueado até o fim do turno.'); pay(c); G.mvLeft += 2; fl(G.h, '+2 MOV', '#9cf'); L(`${c.n}: +2 de movimento neste turno.`); return true; },
  tiro_certeiro(c) { const e = shot(c); if (!e) return false; pay(c); strike(e, 2, c.n, true); return true; },
  olho_aguia(c) { pay(c); G.eagle = CONFIG_STATES.eagleTurns; fl(G.h, `+${CONFIG_STATES.eagleRange} ALCANCE`, '#9cf'); L(`${c.n}: +${CONFIG_STATES.eagleRange} de alcance por ${G.eagle} rodadas.`); return true; },
  flecha_perfurante(c) {
    const t = pierceLine(5); if (!t) return none(c, 'nenhum inimigo em linha reta a até 5 casas.');
    pay(c); G.face = t.dir;
    sweep(t.list, 1, c.n); return true;
  },
  // ---- Caçador ----
  marcar_presa(c) { const e = shot(c); if (!e) return false; pay(c); inflict(e, 'mark', { turns: 3 }); return true; },
  atacar(c) { if (!petUp()) return wolfGone(c); pay(c); L(`${c.n}: o lobo avança!`); const g = G; G.turn = 'r'; petAct().then(() => { if (G === g && !G.over) afterAction(); }); return 'wait'; },
  uivo(c) {
    const w = petUp(); if (!w) return wolfGone(c);
    const list = beside(w); if (!list.length) return none(c, 'nenhum inimigo ao lado do lobo.');
    pay(c); fl(w, 'AUUU!', '#d8b48a'); for (const e of list) inflict(e, 'cow', { turns: 1 }); return true;
  },
  trocar_lugar(c) { if (!petUp()) return wolfGone(c); pay(c); petTrade(); L(`${c.n}: você e o lobo trocam de lugar.`); return true; },
  cuidar_lobo(c) {
    const w = G.pet; if (!w) return wolfGone(c);
    if (w.down) { if (w.back) return none(c, 'o lobo já está voltando.'); pay(c); petCallBack(); L(`${c.n}: o lobo volta na próxima rodada.`); return true; }
    if (!petNear(G.h)) return none(c, 'encoste no lobo para cuidar dele.');
    if (w.hp >= w.max) return none(c, 'o lobo está com a vida cheia.');
    pay(c); const v = petHeal(); L(`${c.n}: o lobo recupera ${v} de vida.`); return true;
  },
  mordida_feroz(c) { if (!petUp()) return wolfGone(c); const e = petAdjFoe(); if (!e) return none(c, 'nenhum inimigo ao lado do lobo.'); pay(c); petBite(e, 3, c.n); inflict(e, 'root', { turns: 1 }); return true; },
  flecha_sangrenta(c) { const e = shot(c); if (!e) return false; pay(c); strike(e, 1.5, c.n, true); inflict(e, 'bleed', { turns: 3 }); return true; },
  ataque_coordenado(c) { const e = shot(c); if (!e) return false; pay(c); strike(e, 1.5, c.n, true); petBasic(e); return true; },
  tiro_incapacitante(c) { const e = shot(c); if (!e) return false; pay(c); strike(e, 1, c.n, true); inflict(e, 'slow', { turns: 2 }); return true; },
  fera_alfa(c) { if (!petUp()) return wolfGone(c); pay(c); petAlpha(); L(`${c.n}: até o fim da sala, o lobo ganha +3 de ATQ e um ataque a mais.`); return true; },
  tiro_mortal(c) { const e = shot(c); if (!e) return false; pay(c); strike(e, e.mark > 0 ? 4 : 3, c.n, true); return true; },
  // ---- Patrulheiro ----
  armadilha_caca: trapCard('caca', 'Quem pisar leva dano e fica lento.'),
  armadilha_fumaca: trapCard('fumaca', 'Quem pisar e os vizinhos ficam cegos.'),
  armadilha_espinhos: trapCard('espinhos', 'Quem pisar leva dano e sangra.'),
  rede: trapCard('rede', 'Quem pisar fica preso.'),
  flecha_impacto(c) { const e = shot(c); if (!e) return false; const [dx, dy] = toward(G.h, e); pay(c); strike(e, 1, c.n, true); push(e, dx, dy, 2); return true; },
  chuva_flechas(c) { const e = shot(c); if (!e) return false; pay(c); const list = [e, ...around8(e)]; sweep(list, 1, c.n); return true; },
  tiro_leque(c) {
    const list = fanFoes();
    if (!list.length) return none(c, 'nenhum inimigo dentro do alcance.');
    pay(c); sweep(list, 1, c.n); return true;
  },
  flecha_explosiva(c) { const e = shot(c); if (!e) return false; pay(c); const near = beside(e); for (const o of near) hitAt('flechaExplosiva', o); strike(e, 1.5, c.n, true); sweep(near, 1, c.n); return true; },
  bomba_fumaca(c) { pay(c); fx({ k: 'boom', x: G.h.x, y: G.h.y, d: 420 }); for (const e of within(G.h, 2)) inflict(e, 'blind', { turns: 1 }); G.dodged = true; G.tb.free = 1; L(`${c.n}: neste turno você anda sem teste de Esquiva.`); return true; },
  campo_minado(c) {
    const cells = mineCells(); if (!cells.length) return none(c, 'sem casa livre ao redor.');
    pay(c); const keep = trapMax() - cells.length; G.traps = keep > 0 ? G.traps.slice(-keep) : []; // cabem só trapMax() na sala: as mais antigas saem
    for (const [x, y] of cells) { G.traps.push({ k: 'caca', x, y }); fx({ k: 'dust', x, y, d: 320 }); }
    if (throwsTraps()) { const e = foeAt(...cells[0]); if (e && !e.under) springTrap(e); }
    L(`${c.n}: ${cells.length} armadilha${cells.length > 1 ? 's' : ''} de caça armada${cells.length > 1 ? 's' : ''} ao redor.`); return true;
  },
  tempestade_flechas(c) { const list = foes(); if (!list.length) return none(c, 'nenhum inimigo à vista.'); pay(c); fx({ k: 'screen', d: 260 }); for (const e of list) sweep([e], hindered(e) ? 2 : 1, c.n); return true; },
};

// Caminho dos projéteis das cartas que não vão do herói a um alvo só (formato de `launch`, em shots.js). null se não há alvo.
const rain = (list, extra) => [...list.map((e, i) => ({ to: e, fall: true, delay: (i % 6) * 45 })), ...extra.map(([x, y], i) => ({ to: { x, y }, fall: true, hit: false, delay: 20 + (i * 53) % 230 }))];
const empty = ([x, y]) => !foeAt(x, y);
export const FLIGHT = {
  flecha_perfurante: () => { const t = pierceLine(5); if (!t) return null; const [x, y] = pierceCells(t.dir[0], t.dir[1], 5).pop(); return [{ to: { x, y }, hit: false, also: t.list }]; },
  tiro_leque: () => fanFoes().map((e) => ({ to: e })),
  chuva_flechas: () => { const e = cardTarget('chuva_flechas'); return e ? rain([e, ...around8(e)], cells8(e).filter(empty)) : null; },
  tempestade_flechas: () => rain(foes(), cellsNear(G.h, 99).filter((c) => empty(c) && (c[0] * 5 + c[1] * 3) % 6 === 0)),
};

// Casas que a prévia acende antes de confirmar. Sem alvo, null: a prévia volta para a de `kind` (a linha de tiro ou a casa do herói).
const onTarget = (id, cells) => () => { const e = cardTarget(id); return e ? cells(e) : null; };
const bodies = (list) => (list.length ? list.flatMap(body) : null);
export const AREA = {
  flecha_perfurante: () => { const t = pierceLine(5); return t ? pierceCells(t.dir[0], t.dir[1], 5) : [...lineCells(5)].map((k) => k.split(',').map(Number)); },
  uivo: () => { const w = petUp(); return w ? cellsNear(w, 1) : null; },
  trocar_lugar: () => { const w = petUp(); return w ? body(w) : null; },
  cuidar_lobo: () => { const w = petUp(); return w ? body(w) : null; },
  armadilha_caca: () => [trapSpot()], armadilha_fumaca: () => [trapSpot()], armadilha_espinhos: () => [trapSpot()], rede: () => [trapSpot()],
  mordida_feroz: () => { const e = petUp() && petAdjFoe(); return e ? body(e) : null; },
  chuva_flechas: onTarget('chuva_flechas', (e) => [...body(e), ...cells8(e)]),
  flecha_explosiva: onTarget('flecha_explosiva', (e) => [...body(e), ...cellsNear(e, 1)]),
  // o alvo e a casa em que o empurrão o deixa (calculada numa cópia: a prévia não mexe em ninguém)
  flecha_impacto: onTarget('flecha_impacto', (e) => { const [dx, dy] = toward(G.h, e), to = { x: e.x, y: e.y }; return !(e.size > 1) && slideUnit(to, dx, dy, 2) ? [...body(e), [to.x, to.y]] : body(e); }),
  tiro_leque: () => bodies(fanFoes()),
  bomba_fumaca: () => cellsNear(G.h, 2),
  campo_minado: () => mineCells(),
  tempestade_flechas: () => bodies(foes()),
};
// Alvo que a prévia destaca, nas cartas que escolhem o inimigo de um jeito próprio.
export const AIM = {
  mordida_feroz: () => (petUp() && petAdjFoe()) || null,
};

export const CAN = {
  passo_rapido: () => !G.blocked,
  flecha_perfurante: () => !!pierceLine(5),
  atacar: () => !!petUp(),
  uivo: () => !!petUp() && beside(G.pet).length > 0,
  trocar_lugar: () => !!petUp(),
  cuidar_lobo: () => { const w = G.pet; return !!w && (w.down ? !w.back : petNear(G.h) && w.hp < w.max); },
  mordida_feroz: () => !!petUp() && !!petAdjFoe(),
  fera_alfa: () => !!petUp() && !G.pet.alpha,
  tiro_leque: () => within(G.h, heroRange()).length > 0,
  campo_minado: () => mineCells().length > 0,
  tempestade_flechas: () => foes().length > 0,
};
