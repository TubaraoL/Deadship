// Cartas de ação do Mago: as base e as das subclasses Fogo (queimadura que se espalha) e Gelo (dano alto em alvo lento).
// `FX[id](c)` faz o efeito e devolve true se a carta foi usada; `CAN[id]()` diz se ela pode ser usada agora.
import { foeLoses, gainMana } from '../combat.js';
import { CONFIG_CLASSES } from '../config.js';
import { addZone, inflict } from '../effects.js';
import { hazardHit, H, W, spikeAt } from '../map.js';
import { fl, fx } from '../render.js';
import { hitAt } from '../shots.js';
import { snd } from '../sound.js';
import { G, L, free } from '../state.js';
import { covers, man } from '../util.js';
import { burnUp, giveShield } from '../weapons.js';
import { away, beside, body, cardTarget, cellsNear, foes, lineTarget, moreCards, none, pay, push, strike, sweep, within } from './kit.js';

const M = CONFIG_CLASSES.mage;
const inRoom = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !G.obs.has(x + ',' + y);
const burning = () => foes().filter((e) => e.burn);
const recharging = () => Object.keys(G.cd).filter((k) => k !== 'meditar' && G.cd[k] > 0); // cartas que o Meditar adianta
const slowed = () => foes().filter((e) => e.slow);
const shot = (c) => { const e = lineTarget(c.range); if (!e) none(c, 'nenhum alvo na linha e no alcance.'); return e; };
// Piscar: a casa livre e sem espinhos mais distante, até 3 casas para o lado em que o herói está virado.
function blinkCell() {
  const h = G.h, [dx, dy] = G.face;
  for (let n = 3; n >= 1; n--) { const x = h.x + dx * n, y = h.y + dy * n; if (free(x, y) && !spikeAt(x, y)) return [x, y]; }
  return null;
}
// Parede de Fogo: as 3 casas atravessadas logo à frente do herói.
function wallCells() {
  const h = G.h, [dx, dy] = G.face, cx = h.x + dx, cy = h.y + dy;
  return [[cx, cy], [cx + dy, cy + dx], [cx - dy, cy - dx]].filter(([x, y]) => inRoom(x, y));
}
// Meteoro: as 9 casas que ficam em chamas, com o alvo no meio.
function meteorCells(e) {
  const cells = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inRoom(e.x + dx, e.y + dy)) cells.push([e.x + dx, e.y + dy]);
  return cells;
}
// Propagar: o inimigo queimando com mais vizinhos que ainda não queimam.
function spreadFrom() {
  const list = burning().map((e) => ({ e, near: beside(e).filter((o) => !o.burn) })).filter((t) => t.near.length);
  return list.sort((a, b) => b.near.length - a.near.length)[0] || null;
}
// Põe fogo no chão e já queima quem está em cima.
function ignite(cells, turns) {
  addZone('fire', cells, turns);
  for (const e of foes()) if (cells.some(([x, y]) => covers(e, x, y))) inflict(e, 'burn', { turns: 2 });
}

export const FX = {
  // ---- base ----
  escudo_arcano(c) { pay(c); const v = giveShield(6, true); fx({ k: 'guard', d: 500 }); L(`${c.n}: +${v} pontos de escudo até o fim da fase inimiga.`); return true; },
  piscar(c) {
    const cell = blinkCell(), h = G.h; if (!cell) return none(c, 'sem casa livre à frente.');
    pay(c); fx({ k: 'poof', x: h.x, y: h.y, d: 320 }); h.x = h.vx = cell[0]; h.y = h.vy = cell[1]; fx({ k: 'poof', x: h.x, y: h.y, d: 320 });
    L(`${c.n}: você reaparece adiante.`); hazardHit(h); return true;
  },
  meditar(c) { const l = recharging(); pay(c); for (const k of l) if (--G.cd[k] <= 0) delete G.cd[k]; gainMana(2, c.n); if (l.length) { fl(G.h, 'RECARGA −1', '#b4f1ff', 260); L(`${c.n}: a recarga das outras cartas adianta 1 turno.`); } return true; },
  explosao_arcana(c) {
    const list = within(G.h, 2); if (!list.length) return none(c, 'nenhum inimigo a até 2 casas.');
    pay(c); fx({ k: 'screen', d: 260 }); fx({ k: 'boom', x: G.h.x, y: G.h.y, d: 420 });
    for (const e of list.sort((a, b) => man(G.h, b) - man(G.h, a))) { const [dx, dy] = away(e); sweep([e], 1.5, c.n); push(e, dx, dy, 1); } // o mais distante primeiro
    return true;
  },
  // ---- Fogo ----
  bola_fogo(c) { const e = shot(c); if (!e) return false; pay(c); strike(e, 1.5, c.n, true); inflict(e, 'burn', { turns: 3 }); return true; },
  faisca(c) { const e = shot(c); if (!e) return false; pay(c); strike(e, 1, c.n, true); inflict(e, 'burn', { turns: 2 }); return true; },
  rastro_chamas(c) { pay(c); G.tb.trail = 2; fl(G.h, 'RASTRO', '#ff9a4a'); L(`${c.n}: as casas que você deixar neste turno ficam em chamas por 2 rodadas.`); return true; },
  aticar(c) { const list = burning(); if (!list.length) return none(c, 'nenhum inimigo queimando.'); pay(c); for (const e of list) foeLoses(e, (e.burn.dmg + burnUp()) * e.burn.turns, c.n, '#ff9a4a'); return true; },
  explosao_chamas(c) { const e = shot(c); if (!e) return false; pay(c); const list = [e, ...beside(e)]; for (const o of list.slice(1)) hitAt('explosaoChamas', o); strike(e, 1, c.n, true); sweep(list.slice(1), 1, c.n); for (const o of list) inflict(o, 'burn', { turns: 2 }); return true; },
  propagar(c) { const t = spreadFrom(); if (!t) return none(c, 'nenhum inimigo queimando com outro ao lado.'); pay(c); fx({ k: 'boom', x: t.e.x, y: t.e.y, d: 380 }); for (const o of t.near) inflict(o, 'burn', { turns: t.e.burn.turns, dmg: t.e.burn.dmg }); return true; },
  parede_fogo(c) { const cells = wallCells(); if (!cells.length) return none(c, 'sem espaço à frente.'); pay(c); ignite(cells, 3); L(`${c.n}: as casas à frente ficam em chamas por 3 rodadas.`); return true; },
  chama_viva(c) { const e = shot(c); if (!e) return false; pay(c); strike(e, 1, c.n, true); inflict(e, 'burn', { turns: 3, dmg: 4 }); return true; },
  manto_chamas(c) { pay(c); G.pb.thorn = 1; fl(G.h, 'MANTO', '#ff9a4a'); L(`${c.n}: até o fim da fase inimiga, quem atacar você corpo a corpo leva 2 de dano e fica queimando.`); return true; },
  detonar(c) { const list = burning(); if (!list.length) return none(c, 'nenhum inimigo queimando.'); pay(c); fx({ k: 'screen', d: 260 }); for (const e of list) { fx({ k: 'boom', x: e.x, y: e.y, d: 380 }); delete e.burn; sweep([e], 2, c.n); } return true; },
  meteoro(c) {
    const e = shot(c); if (!e) return false;
    pay(c); const near = beside(e), cells = meteorCells(e);
    fx({ k: 'screen', d: 320 }); for (const o of near) hitAt('fogoBola', o);
    strike(e, 2.5, c.n, true); sweep(near, 1.5, c.n); ignite(cells, 2); snd('chao-fogo', { delay: 0.6 }); return true;
  },
  // ---- Gelo ----
  lanca_gelo(c) { const e = shot(c); if (!e) return false; pay(c); strike(e, M.iceMult, c.n, true); inflict(e, 'slow', { pct: M.slowPct, turns: M.slowTurns }); return true; },
  estilhaco_gelo(c) { const e = shot(c); if (!e) return false; pay(c); strike(e, e.slow ? 1.5 : 1, c.n, true); return true; },
  toque_gelido(c) { pay(c); G.tb.chillHit = 2; fl(G.h, 'GÉLIDO', '#9fe8ff'); L(`${c.n}: o próximo ataque básico deixa o alvo lento por 2 turnos.`); return true; },
  armadura_gelo(c) { pay(c); G.cardArmor = (G.cardArmor || 0) + 3; G.pb.chill = 1; fx({ k: 'guard', d: 500 }); L(`${c.n}: +3 de armadura até o fim da fase inimiga; quem atacar você corpo a corpo fica lento.`); return true; },
  frio_profundo(c) { const list = slowed(); if (!list.length) return none(c, 'nenhum inimigo lento.'); pay(c); for (const e of list) { e.slow.turns *= 2; e.frost = 1; fl(e, 'FRIO', '#9fe8ff'); } L(`${c.n}: quem está lento fica assim pelo dobro do tempo e perde 1 de ATQ enquanto isso.`); return true; },
  prisao_gelo(c) { const e = shot(c); if (!e) return false; pay(c); inflict(e, 'ice', { turns: 1 }); return true; },
  lanca_glacial(c) { const e = shot(c); if (!e) return false; pay(c); strike(e, 3, c.n, true); return true; },
  nevasca(c) { const list = within(G.h, 3); if (!list.length) return none(c, 'nenhum inimigo a até 3 casas.'); pay(c); fx({ k: 'screen', d: 260 }); for (const e of list) inflict(e, 'slow', { turns: 2 }); return true; },
  estilhacar(c) {
    const e = shot(c); if (!e) return false; if (!e.slow) return none(c, 'o alvo precisa estar lento.');
    pay(c); const near = beside(e); strike(e, 3, c.n, true);
    if (!G.es.includes(e)) for (const o of near) inflict(o, 'slow', { turns: 2 });
    return true;
  },
  cristalizar(c) { const e = shot(c); if (!e) return false; if (!e.slow) return none(c, 'o alvo precisa estar lento.'); pay(c); inflict(e, 'vuln', { turns: 2 }); return true; },
  zero_absoluto(c) { const e = shot(c); if (!e) return false; pay(c); fx({ k: 'screen', d: 260 }); strike(e, e.slow ? 4.5 : 3, c.n, true); return true; },
};

// Casas que a prévia acende antes de confirmar. Sem alvo, null: a prévia volta para a de `kind` (a linha de tiro ou a casa do herói).
const onTarget = (id, cells) => () => { const e = cardTarget(id); return e ? cells(e) : null; };
const bodies = (list) => (list.length ? list.flatMap(body) : null);
export const AREA = {
  piscar: () => { const cell = blinkCell(); return cell ? [cell] : null; },
  explosao_arcana: () => cellsNear(G.h, 2),
  aticar: () => bodies(burning()),
  explosao_chamas: onTarget('explosao_chamas', (e) => [...body(e), ...cellsNear(e, 1)]),
  propagar: () => { const t = spreadFrom(); return t ? bodies([t.e, ...t.near]) : null; },
  parede_fogo: () => wallCells(),
  detonar: () => bodies(burning()),
  meteoro: onTarget('meteoro', meteorCells),
  frio_profundo: () => bodies(slowed()),
  nevasca: () => cellsNear(G.h, 3),
};
// Alvo que a prévia destaca, nas cartas que escolhem o inimigo de um jeito próprio.
export const AIM = {
  propagar: () => { const t = spreadFrom(); return t ? t.e : null; },
};

export const CAN = {
  prisao_gelo: () => { const e = cardTarget('prisao_gelo'); return !!e && !(e.noStun > 0); }, // quem acabou de sair do gelo está imune
  piscar: () => !!blinkCell(),
  meditar: () => moreCards('meditar') || recharging().length > 0, // precisa de carta para pagar ou de recarga para adiantar
  explosao_arcana: () => within(G.h, 2).length > 0,
  aticar: () => burning().length > 0,
  propagar: () => !!spreadFrom(),
  parede_fogo: () => wallCells().length > 0,
  detonar: () => burning().length > 0,
  frio_profundo: () => slowed().length > 0,
  nevasca: () => within(G.h, 3).length > 0,
  estilhacar: () => { const e = cardTarget('estilhacar'); return !!e && !!e.slow; },
  cristalizar: () => { const e = cardTarget('cristalizar'); return !!e && !!e.slow; },
};
