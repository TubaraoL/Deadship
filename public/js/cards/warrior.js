// Cartas de ação do Guerreiro: as base e as das subclasses Bárbaro e Templário.
// `FX[id](c)` faz o efeito e devolve true se a carta foi usada; `CAN[id]()` diz se ela pode ser usada agora, quando o
// alvo padrão de `kind` (em data/cards.js) não basta para saber.
import { gainMana } from '../combat.js';
import { CONFIG_STATES } from '../config.js';
import { addZone, inflict } from '../effects.js';
import { hazardHit, H, W } from '../map.js';
import { fl, fx } from '../render.js';
import { G, L, foeAt, free } from '../state.js';
import { man, toward } from '../util.js';
import { cardRange, giveShield, healsWhenFull } from '../weapons.js';
import { adjTarget, around8, beside, fade, foes, heal, lineTarget, moreCards, none, pay, push, strike, sweep } from './kit.js';

// Casas de 1 a `n` à frente do herói, na direção em que ele está virado.
const ahead = (n) => Array.from({ length: n }, (_, i) => [G.h.x + G.face[0] * (i + 1), G.h.y + G.face[1] * (i + 1)]);
// Salto Selvagem: o inimigo mais próximo a até 3 casas que tenha uma casa livre ao lado, e essa casa.
function leap() {
  const h = G.h, list = foes().filter((e) => man(h, e) <= 3).sort((a, b) => man(h, a) - man(h, b) || a.hp - b.hp);
  for (const e of list) {
    if (man(h, e) === 1) return { e, cell: [h.x, h.y] };
    const cells = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (free(x, y) && man({ x, y }, e) === 1) cells.push([x, y]);
    cells.sort((a, b) => Math.abs(a[0] - h.x) + Math.abs(a[1] - h.y) - (Math.abs(b[0] - h.x) + Math.abs(b[1] - h.y)));
    if (cells.length) return { e, cell: cells[0] };
  }
  return null;
}
// Investida: o inimigo em linha reta e a casa em que o herói para, encostado nele. null se algo barra o caminho.
function charge(range) {
  const h = G.h, e = lineTarget(range); if (!e) return null;
  const [dx, dy] = toward(h, e); let x = h.x, y = h.y;
  while (man({ x, y }, e) > 1) { if (!free(x + dx, y + dy)) return null; x += dx; y += dy; }
  return { e, x, y, dx, dy };
}
// Casas dentro da sala, para a prévia: as 8 em volta do herói (com ou sem a dele) e as 4 encostadas.
const inRoom = ([x, y]) => x >= 0 && y >= 0 && x < W && y < H && !G.obs.has(x + ',' + y);
function ring(own) {
  const h = G.h, cells = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (own || dx || dy) cells.push([h.x + dx, h.y + dy]);
  return cells.filter(inRoom);
}
function jumpTo(cell) {
  const h = G.h; if (cell[0] === h.x && cell[1] === h.y) return;
  fx({ k: 'poof', x: h.x, y: h.y, d: 320 }); h.x = cell[0]; h.y = cell[1]; fx({ k: 'poof', x: h.x, y: h.y, d: 320 });
}

export const FX = {
  // ---- base ----
  golpe_pesado(c) { const e = adjTarget(); if (!e) return none(c, 'nenhum inimigo adjacente.'); pay(c); strike(e, 2, c.n); return true; },
  escudo_madeira(c) { pay(c); G.cardArmor = (G.cardArmor || 0) + 2; fx({ k: 'guard', d: 500 }); L(`${c.n}: +2 de armadura até o fim da fase inimiga.`); return true; },
  acao_dupla(c) { pay(c); G.attacksLeft = (G.attacksLeft || 0) + 1; fl(G.h, '+1 ATQ', '#ffe45a'); L(`${c.n}: +1 ataque neste turno.`); return true; },
  investida(c) {
    const h = G.h, t = charge(c.range);
    if (!t) return none(c, lineTarget(c.range) ? 'o caminho até o inimigo está bloqueado.' : 'nenhum inimigo em linha reta e no alcance.');
    pay(c); G.face = [t.dx, t.dy]; h.x = t.x; h.y = t.y;
    L(`${c.n}: você avança sobre ${t.e.n}.`);
    if (hazardHit(h) && h.hp <= 0) return true;
    strike(t.e, 1, c.n);
    return true;
  },
  // ---- Bárbaro ----
  arremesso_machado(c) { const e = lineTarget(c.range); if (!e) return none(c, 'nenhum alvo na linha e no alcance.'); pay(c); strike(e, 1.5, c.n, true); return true; },
  sede_sangue(c) { pay(c); G.tb.leech = 0.5; fl(G.h, 'SEDE', '#ff6a6a'); L(`${c.n}: o próximo ataque básico cura metade do dano.`); return true; },
  furia_cega(c) { pay(c); G.tb.atk = (G.tb.atk || 0) + 3; G.pb.takeMore = (G.pb.takeMore || 0) + 2; fl(G.h, '+3 ATQ', '#ffe45a'); L(`${c.n}: +3 de ATQ neste turno; você sofre +2 de dano por golpe até o próximo turno.`); return true; },
  sacrificio(c) { const h = G.h; pay(c); h.hp -= 5; fl(h, '-5', '#ff6a5a'); L(`${c.n}: −5 de vida.`); gainMana(2, c.n); return true; },
  rompante(c) { pay(c); G.tb.pierce = true; fl(G.h, 'ROMPANTE', '#ffe45a'); L(`${c.n}: o próximo ataque básico ignora a defesa do alvo e não sofre contra-ataque.`); return true; },
  cravar_machado(c) { const e = adjTarget(); if (!e) return none(c, 'nenhum inimigo adjacente.'); pay(c); strike(e, 1.5, c.n); inflict(e, 'bleed', { turns: 3 }); return true; },
  pele_grossa(c) { pay(c); G.pb.thick = 1; fx({ k: 'guard', d: 500 }); L(`${c.n}: até o fim da fase inimiga, cada golpe causa −1 de dano para cada 25% de vida que falta.`); return true; },
  salto_selvagem(c) { const t = leap(); if (!t) return none(c, 'nenhum inimigo a até 3 casas com espaço ao lado.'); pay(c); jumpTo(t.cell); G.face = toward(G.h, t.e); if (hazardHit(G.h) && G.h.hp <= 0) return true; strike(t.e, 1.5, c.n); return true; },
  decapitar(c) { const e = adjTarget(); if (!e) return none(c, 'nenhum inimigo adjacente.'); pay(c); strike(e, e.hp <= e.max / 2 ? 3 : 2, c.n); return true; },
  frenesi(c) { pay(c); G.tb.frenzy = true; fl(G.h, 'FRENESI', '#ffe45a'); L(`${c.n}: neste turno, cada abate devolve 1 ataque básico.`); return true; },
  tudo_ou_nada(c) { const e = adjTarget(); if (!e) return none(c, 'nenhum inimigo adjacente.'); pay(c); strike(e, G.h.hp <= G.h.max * 0.3 ? 4 : 3, c.n); return true; },
  // ---- Templário ----
  golpe_escudo(c) { const e = adjTarget(); if (!e) return none(c, 'nenhum inimigo adjacente.'); pay(c); strike(e, 1, c.n); inflict(e, 'stun', { turns: 1 }); return true; },
  oracao(c) { const h = G.h; pay(c); heal(fade('oracao', Math.ceil(h.max * 0.4)), c.n); return true; },
  golpe_circular(c) { const list = around8(G.h); if (!list.length) return none(c, 'nenhum inimigo em volta.'); pay(c); fx({ k: 'guard', d: 400 }); sweep(list, 1, c.n); return true; },
  muralha(c) { pay(c); G.cardArmor = (G.cardArmor || 0) + 4; G.mvLeft = 0; fx({ k: 'guard', d: 500 }); L(`${c.n}: +4 de armadura até o fim da fase inimiga; sem movimento neste turno.`); return true; },
  represalia(c) { pay(c); G.pb.reprisal = 1; fl(G.h, 'REPRESÁLIA', '#ffe45a'); L(`${c.n}: até o próximo turno, seus contra-ataques causam dano inteiro.`); return true; },
  punicao_divina(c) { const e = adjTarget(); if (!e) return none(c, 'nenhum inimigo adjacente.'); pay(c); const v = strike(e, 1.5, c.n); heal(Math.ceil((v * CONFIG_STATES.smiteHeal) / 100), c.n); return true; },
  escudo_fe(c) { pay(c); const v = giveShield(fade('escudo_fe', 10)); fx({ k: 'guard', d: 500 }); L(`${c.n}: +${v} ponto${v > 1 ? 's' : ''} de escudo até o fim da sala.`); return true; },
  onda_sagrada(c) {
    const cells = ahead(3), list = cells.map(([x, y]) => foeAt(x, y)).filter((e, i, a) => e && !e.under && a.indexOf(e) === i);
    if (!list.length) return none(c, 'nenhum inimigo nas 3 casas à frente.');
    pay(c); fx({ k: 'gust', cells: cells.map(([x, y]) => x + ',' + y), d: 500 });
    const [dx, dy] = G.face;
    for (const e of [...list].reverse()) { sweep([e], 1.5, c.n); push(e, dx, dy, 1); } // o mais distante primeiro, para abrir espaço
    return true;
  },
  fe_inabalavel(c) { pay(c); G.parryUp = 1; fx({ k: 'guard', d: 500 }); L(`${c.n}: 60% de chance de aparar até o fim da fase inimiga.`); return true; },
  consagrar_chao(c) {
    pay(c); addZone('holy', ring(true), 3); fx({ k: 'guard', d: 500 }); L(`${c.n}: o chão em volta fica consagrado por 3 rodadas.`); return true;
  },
  martelo_justica(c) { const list = beside(G.h); if (!list.length) return none(c, 'nenhum inimigo adjacente.'); pay(c); fx({ k: 'screen', d: 260 }); for (const e of list) { sweep([e], 1, c.n); inflict(e, 'stun', { turns: 1 }); } return true; },
};

// Casas que a prévia acende antes de confirmar, nas cartas que acertam uma área ou mudam o herói de lugar.
export const AREA = {
  investida: () => { const t = charge(cardRange('investida')); return t ? [[t.x, t.y], [t.e.x, t.e.y]] : []; },
  salto_selvagem: () => { const t = leap(); return t ? [t.cell, [t.e.x, t.e.y]] : []; },
  golpe_circular: () => ring(false),
  consagrar_chao: () => ring(true),
  martelo_justica: () => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [G.h.x + dx, G.h.y + dy]).filter(inRoom),
  onda_sagrada: () => ahead(3).filter(inRoom),
};
// Alvo que a prévia destaca, nas cartas que escolhem o inimigo de um jeito próprio.
export const AIM = {
  investida: () => { const t = charge(cardRange('investida')); return t ? t.e : null; },
  salto_selvagem: () => { const t = leap(); return t ? t.e : null; },
};

export const CAN = {
  investida: () => !!charge(cardRange('investida')),
  sacrificio: () => G.h.hp > 5 && moreCards('sacrificio'),
  oracao: () => G.h.hp < G.h.max || healsWhenFull(),
  salto_selvagem: () => !!leap(),
  golpe_circular: () => around8(G.h).length > 0,
  martelo_justica: () => beside(G.h).length > 0,
  onda_sagrada: () => ahead(3).some(([x, y]) => { const e = foeAt(x, y); return e && !e.under; }),
};
