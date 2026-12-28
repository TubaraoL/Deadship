// Os efeitos das armas (28/12/2026). Cada arma forte ou épica tem um `id` curto (data/weapon-list.js), e aqui está o que ele faz, separado pelos
// momentos do combate que chamam este arquivo: quanto o golpe soma, o que acontece quando acerta, erra, abate, cura, e assim por diante.
// Os atributos simples (dano das cartas, no contra-ataque, no primeiro golpe...) são números no herói, somados por `app` (screens/shop.js).
//   G.wt = o que vale até o fim do turno (zerado em turnMana)      G.wp = o que vale até o fim da sala (zerado em enter)
// Regra geral: efeito não puxa efeito. Raio, estilhaço e espinho causam dano direto (`foeLoses`), sem dado nem armadura, e não contam como golpe.
import { foeLoses, gainMana } from './combat.js';
import { CONFIG_STATES } from './config.js';
import { CARDS } from './data/cards.js';
import { CLASSES } from './data/classes.js';
import { ITEM_BY_NAME } from './data/items.js';
import { addZone, inflict } from './effects.js';
import { petMend } from './pet.js';
import { fl, fx } from './render.js';
import { G, L, petUp } from './state.js';
import { tough } from './status.js';
import { gearMax, man, mid } from './util.js';
import { away, push } from './cards/kit.js';

const weaponId = () => { const w = G && G.h.eq && G.h.eq.w; return w ? (ITEM_BY_NAME[w.n] || {}).id : null; };
export const armed = (...ids) => ids.includes(weaponId());
const attr = (k) => G.h[k] || 0;
const weak = (e) => e.hp <= e.max / 2; // "ferido": metade da vida ou menos
const alive = (e) => G.es.includes(e) && e.hp > 0;
const others = (e, r) => G.es.filter((o) => o !== e && !o.under && o.hp > 0 && man(o, e) <= r);
const nearest = (e, r) => others(e, r).sort((a, b) => man(a, e) - man(b, e) || a.hp - b.hp)[0];

// ---- Vida e escudo do herói: toda cura e todo escudo em combate passam por aqui ----
// Dois escudos: `ward` é o do turno (Escudo Arcano), gasto primeiro e perdido no fim da fase inimiga; G.shield dura até o fim da sala.
export const shieldNow = () => (G.shield || 0) + (G.ward || 0);
export function giveShield(v, ward = false) { if (armed('capelao')) v += 5; if (ward) G.ward = (G.ward || 0) + v; else G.shield = (G.shield || 0) + v; return v; }
const GRACE = 8; // Espada do Juramento: até quanto a cura que sobra vira escudo
export const overflows = () => armed('juramento') && (G.shield || 0) < GRACE;
export function healHero(v) {
  const h = G.h, got = Math.max(0, Math.min(h.max - h.hp, v)), extra = v - got; h.hp += got;
  if (extra > 0 && G.es.length && overflows()) { const s = Math.min(extra, GRACE - (G.shield || 0)); G.shield = (G.shield || 0) + s; fl(h, `ESCUDO +${s}`, '#5ad2ea', 200); L(`Graça que Sobra: +${s} de escudo.`); }
  return got;
}
const mend = (v, label) => { const got = healHero(v); if (got) { fl(G.h, '+' + got, '#5aff7a'); L(`${label}: +${got} de vida.`); } };

// ---- Quanto a arma soma ----
export function weaponAtk() {
  const h = G.h;
  if (armed('raiva') && weak({ hp: h.hp, max: h.max })) return 3;
  if (armed('fornalha') && G.es.filter((e) => e.burn).length >= 2) return 3;
  if (armed('agiota')) return Math.min(3, Math.floor(G.gold / 40));
  return 0;
}
// Vale para todo golpe do herói: ataque básico, contra-ataque e carta.
function anyHit(e) {
  let b = 0;
  if (weak(e)) b += attr('ferido');
  if (man(G.h, e) === 1) b += attr('perto');
  if (armed('baleeiro') && tough(e)) b += 3;
  if (armed('carrasco') && tough(e) && doomed(e)) b += 3;
  return b;
}
const opening = () => (G.wp.open ? 0 : attr('abre'));
const streak = (e) => (G.wp.last === e ? Math.min(3, G.wp.row || 0) : 0);
export function basicBonus(e, counter) {
  let b = anyHit(e); if (counter) return b;
  b += opening();
  if (armed('serra') && e.bleed) b += 2;
  if (armed('capela') && e.stun > 0) b += 2;
  if (armed('iceberg') && e.slow) b += 3;
  if (armed('pingente') && e.slow) b += 4;
  if (armed('presalobo') && petUp() && man(G.pet, e) === 1) b += 3;
  if (armed('vinganca')) b += G.wp.grudge || 0;
  if (armed('costela')) b += streak(e);
  if (armed('artilheiro') && man(G.h, e) >= 3) b += 2;
  if (armed('albatroz') && G.wt.steps >= 2) b += 3;
  return b;
}
export function cardBonus(e, id) {
  const c = CARDS[id]; if (!c) return 0;
  let b = anyHit(e) + opening() + (c.dano === 'area' ? Math.ceil(attr('carta') / 2) : attr('carta'));
  const line = cardRange(id) > 0, nth = Object.keys(G.used).length + 1; // a carta em uso só entra em G.used depois de resolvida
  if (armed('tubaraomartelo') && line) b += 4;
  if (armed('cajadonarval') && line && e.slow) b += 4;
  if (armed('capela') && c.el === 'sagrado') b += 3;
  if (armed('orbe') && c.el === 'gelo') b += 2;
  if (armed('brasa') && c.el === 'fogo') b += 3;
  if (armed('moreia') && e.bleed) b += 3;
  if (armed('paginas') && nth > 2) b += (nth - 2) * 2;
  return b;
}
export const counterBonus = () => attr('contra');
export const trapBonus = () => (armed('armadilheiro') ? 5 : 0);
export const trapMax = () => CONFIG_STATES.trapMax + (armed('armadilheiro') ? 1 : 0);
export const burnUp = () => (armed('chamuscado') ? 2 : 0);
export const wolfBonus = (e) => (armed('espinhos') && e.bleed ? 1 : 0);
// Cajado de Geleira: inimigo lento causa 2 a menos no herói. Arco de Gelo Fino: inimigo lento não contra-ataca.
export const chilledHit = (e) => (armed('geleira') && e.slow ? 2 : 0);
export const cantCounter = (e) => armed('gelofino') && !!e.slow;

// ---- Regras que a arma muda no golpe ----
const doomed = (e) => !!e.bleed && e.hp <= e.max / 4;
// Machado do Carrasco: o golpe que acerta um condenado mata. Chefes e guardiões levam só o bônus de anyHit.
export const finish = (e, v) => (armed('carrasco') && !tough(e) && doomed(e) ? Math.max(v, e.hp) : v);
export const ignoresDefense = (e) => armed('suspiro') && weak(e);
// Cutelo do Capitão: dois números iguais também são crítico, com qualquer dado (1 e 1 continua sendo erro).
export const pairCrit = (r) => armed('cutelo') && !r.miss && r.rolls.length > 1 && r.rolls[0] === r.rolls[1];
export const sureCard = (id) => armed('estelar') && !G.wt.shot && !!(CARDS[id] || {}).dano; // a primeira carta de dano do turno

// ---- Cartas: custo, alcance e mira ----
export const cheaper = (id) => (armed('pavio') && CARDS[id].el === 'fogo' && !G.wt.fire ? 1 : 0);
// Alcance em linha reta de uma carta, com o que a arma soma; 0 em carta que não é de linha.
export function cardRange(id) {
  const c = CARDS[id], base = c.cls ? CLASSES[c.cls].skillRange || 0 : c.kind === 'line' ? c.range || 1 : 0; if (!base) return 0;
  return base + (armed('tubaraomartelo', 'cajadonarval') || sureCard(id) ? 1 : 0);
}
export const seesThrough = () => armed('tudove'); // as cartas em linha reta passam por cima de obstáculos

// ---- O que acontece depois do golpe ----
const bolt = (a, b) => fx({ k: 'bolt', x0: mid(a, 'x'), y0: mid(a, 'y'), x1: mid(b, 'x'), y1: mid(b, 'y'), d: 320 });
function zap(e, v, label) { const o = nearest(e, 2); if (!o) return; bolt(e, o); foeLoses(o, v, label, '#ffe45a'); }
const poison = (e, turns, dmg, cap) => { if (alive(e)) inflict(e, 'poison', { turns, dmg, cap }); }; // `dmg` na primeira vez; depois, mais 1 por aplicação, até `cap`
const put = (e, kind, turns) => { if (alive(e)) inflict(e, kind, { turns }); };
// Ataque básico (ou contra-ataque) do herói que acertou. Chamado antes de o alvo ser dado como abatido; `was` são os estados que ele tinha antes.
const ON_HIT = {
  serra: (e) => put(e, 'bleed', 2),
  sanguessuga: (e, was) => { if (was.bleed) mend(2, 'Ventosa'); },
  barqueiro(e) {
    if (!alive(e) || tough(e)) return; const [dx, dy] = away(e);
    if (!push(e, dx, dy, 1) && alive(e)) foeLoses(e, 4, 'Sai da Frente', '#ffe0a0');
  },
  iceberg: (e) => put(e, 'slow', 2), orbe: (e) => put(e, 'slow', 2), gelofino: (e) => put(e, 'slow', 2),
  redepesca: (e, was) => put(e, was.slow && !tough(e) ? 'root' : 'slow', was.slow && !tough(e) ? 1 : 2),
  aticador: (e) => put(e, 'burn', 2),
  espinhos: (e) => put(e, 'bleed', 2),
  baiacu: (e) => poison(e, 3, 2, 5), ferrao: (e) => poison(e, 3, 2, 5),
  rastreador(e) { if (!e.tracked) { e.tracked = 1; put(e, 'mark', 2); } },
  polvoraarco(e) { for (const o of others(e, 1)) foeLoses(o, 3, 'Estilhaços'); },
  fumacanegra(e) { if (G.wp.smoke) return; G.wp.smoke = 1; fx({ k: 'boom', x: e.x, y: e.y, d: 380 }); for (const o of [e, ...others(e, 1)]) put(o, 'blind', 2); },
  bestaouricos: (e) => addZone('thorn', [[e.x, e.y]], 2),
  enguiaarco: (e) => zap(e, 3, 'Choque'),
  santopescador() { G.wp.fish = (G.wp.fish || 0) + 1; if (G.wp.fish % 3 === 0) mend(3, 'Pesca Milagrosa'); },
  cajadofarol(e) { if (man(G.h, e) >= 3) put(e, 'blind', 1); },
};
export function basicHit(e, counter) {
  const id = weaponId(), was = { bleed: !!e.bleed, slow: !!e.slow };
  if (counter) { if (id === 'ferrao') poison(e, 3, 2, 5); if (id === 'santelmo') zap(e, 5, 'Fogo de Santelmo'); return; }
  G.wp.open = 1; G.wp.grudge = 0; G.wp.row = G.wp.last === e ? (G.wp.row || 0) + 1 : 1; G.wp.last = e;
  if (ON_HIT[id]) ON_HIT[id](e, was);
}
// Fim do ataque básico, tenha acertado ou não.
export function basicDone(miss) {
  if (armed('albatroz')) G.wt.steps = 0;
  if (miss && armed('repeticao') && !G.wt.again) { G.wt.again = 1; G.attacksLeft++; fl(G.h, 'DE NOVO', '#ffe45a', 300); L('Engrenagem: o ataque que errou volta.'); }
}
// Carta de dano que acertou um alvo.
export function cardHit(e, id) {
  const c = CARDS[id]; if (!c) return; G.wp.open = 1;
  if (armed('sanguessuga') && c.cost >= 2) put(e, 'bleed', 2);
  if (armed('moreia') && e.bleed) put(e, 'bleed', 3);
  if (armed('cogumelo')) poison(e, 2, 1, 3);
  if (armed('raioengarrafado') && c.dano === 'um') zap(e, 2, 'Faísca Solta');
}
// Carta usada, já com o efeito dela resolvido.
export function cardUsed(id) {
  const c = CARDS[id];
  if (c.dano) {
    G.wt.shot = 1;
    if (armed('trovao') && (G.wp.storm = (G.wp.storm || 0) + 1) % 3 === 0) { const e = G.es.filter((o) => !o.under).sort((a, b) => b.hp - a.hp)[0]; if (e) { bolt({ x: e.x, y: e.y - 2 }, e); foeLoses(e, 5, 'Trovoada', '#ffe45a'); } }
  }
  if (c.el === 'fogo') G.wt.fire = 1;
  if (armed('capela') && c.el === 'sagrado') mend(1, 'Ladainha');
  if (armed('capelao') && Object.keys(G.used).length === 3) mend(2, 'Bênção do Convés');
}

// ---- O inimigo contra o herói ----
// Tirou vida: o Arpão da Vingança guarda.
export function wounded() { if (armed('vinganca')) G.wp.grudge = Math.min(6, (G.wp.grudge || 0) + 3); }
// Acertou e não tirou vida nenhuma (aparado, armadura ou escudo): o Escudo do Farol cega.
export function blocked(e) { if (armed('farol') && !tough(e)) put(e, 'blind', 1); }
// Atacou corpo a corpo, acertando ou não.
export function struckBy(e) {
  if (armed('ourico')) { foeLoses(e, 3, 'Espinhos', '#d897ff'); }
  if (armed('lava')) put(e, 'burn', 2);
}

// ---- Estados, abates, turno e sala ----
// Ajusta um estado antes de ele entrar no inimigo (inflict, em effects.js).
export const stateTurns = (kind, turns) => turns + (kind === 'burn' && armed('brasa') && G.byCard && CARDS[G.byCard].el === 'fogo' ? 1 : 0);
export function stateGiven(kind) {
  if (kind !== 'slow' || !armed('congelado')) return;
  const v = Math.min(2, 6 - (G.wt.frostShield || 0)); if (v > 0) { G.wt.frostShield = (G.wt.frostShield || 0) + v; giveShield(v); fl(G.h, `ESCUDO +${v}`, '#5ad2ea', 260); }
}
// `byWolf`: quem abateu foi o lobo. `burning`: o inimigo queimava quando caiu.
export function killed(e, { byWolf, burning }) {
  if (armed('ossoroido')) { if (byWolf) mend(2, 'Bom Garoto'); else petMend(4); }
  if (armed('fogofatuo') && burning) { const o = nearest(e, 99); if (o) { bolt(e, o); put(o, 'burn', 2); } }
  if (armed('abismo') && G.byCard && !G.wt.feast) { G.wt.feast = 1; gainMana(1, 'Fome do Fundo'); }
}
// Entrou numa sala com inimigos.
export function roomStart() {
  if (attr('escudo')) { const v = giveShield(attr('escudo')); L(`Sua arma dá ${v} de escudo.`); }
  if (armed('globoneve')) for (const e of [...G.es]) put(e, 'slow', 2);
}
export function roomCleared() {
  if (armed('coral') && (G.h.reef || 0) < 6) { G.h.reef = (G.h.reef || 0) + 1; gearMax(G.h, 1); L(`Recife: +1 de vida máxima (${G.h.reef} de 6).`); }
  if (attr('limpa')) { const got = healHero(attr('limpa')); if (got) L(`Sua arma recupera ${got} de vida.`); }
}
// A vida máxima que o Recife já deu entra e sai junto com a espada.
export const reefWith = (it, sign) => { if (G.h.reef && (ITEM_BY_NAME[it.n] || {}).id === 'coral') gearMax(G.h, G.h.reef * sign); };
// Fim do turno do herói: a Âncora de Mão firma quem não andou.
export function turnEnd() {
  if (!armed('ancorademao') || G.wt.steps) return;
  G.wt.planted = 1; G.cardArmor = (G.cardArmor || 0) + 2; fl(G.h, 'FIRME +2', '#5ad2ea'); L('Ferro no Fundo: +2 de armadura até o fim da fase inimiga.');
}

// O que a arma tem pronto agora, para as etiquetas da tela (heroEffects). Cada item é [texto, cor].
export function weaponEffects() {
  const out = [], atk = weaponAtk(), p = G.wp;
  if (atk) out.push([`ARMA +${atk} ATQ`, '#ffe45a']);
  if (opening()) out.push([`1º GOLPE +${opening()}`, '#ffe0a0']);
  if (armed('vinganca') && p.grudge) out.push([`VINGANÇA +${p.grudge}`, '#ff9a4a']);
  if (armed('costela') && p.last && alive(p.last) && p.row) out.push([`OSSO DURO +${Math.min(3, p.row)}`, '#e8e8f0']);
  if (armed('albatroz') && G.wt.steps >= 2) out.push(['RASANTE +3', '#9cf']);
  if (armed('trovao')) out.push([`TROVOADA ${(p.storm || 0) % 3}/3`, '#ffe45a']);
  if (armed('santopescador')) out.push([`PESCA ${(p.fish || 0) % 3}/3`, '#ffe9a0']);
  return out;
}
