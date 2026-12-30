// Os efeitos das armas (28/12/2026). Cada arma forte ou épica tem um `id` curto (data/weapon-list.js), e aqui está o que ele faz, separado pelos
// momentos do combate que chamam este arquivo: quanto o golpe soma, o que acontece quando acerta, erra, abate, cura, e assim por diante.
// Os atributos simples (dano das cartas, no contra-ataque, no primeiro golpe...) são números no herói, somados por `app` (screens/shop.js).
//   G.wt = o que vale até o fim do turno (zerado em turnMana)      G.wp = o que vale até o fim da sala (zerado em enter)
// Regra geral: efeito não puxa efeito. Raio, estilhaço e espinho causam dano direto (`foeLoses`), sem dado nem armadura, e não contam como golpe.
import { addSun, addTwin, raiseGhost, raiseWolf, sun, twin } from './allies.js';
import { cannonReady } from './attack-shape.js';
import { dropArrow, foeLoses, gainMana, slideUnit } from './combat.js';
import { CONFIG_STATES } from './config.js';
import { CARDS } from './data/cards.js';
import { CLASSES } from './data/classes.js';
import { ITEM_BY_NAME } from './data/items.js';
import { addZone, inflict } from './effects.js';
import { H, W, hazardHit } from './map.js';
import { anyHero, eachHero, mine } from './party.js';
import { petBasic, petHurt, petMend } from './pet.js';
import { replay } from './skills.js';
import { fl, fx } from './render.js';
import { snd } from './sound.js';
import { G, L, atkNow, free, petUp } from './state.js';
import { tough } from './status.js';
import { covers, gearMax, man, mid } from './util.js';
import { around8, away, push } from './cards/kit.js';

const weaponId = () => { const w = G && G.h.eq && G.h.eq.w; return w ? (ITEM_BY_NAME[w.n] || {}).id : null; };
const weaponKind = () => { const w = G && G.h.eq && G.h.eq.w; return w ? (ITEM_BY_NAME[w.n] || {}).k : null; };
export const armed = (...ids) => ids.includes(weaponId());
const attr = (k) => G.h[k] || 0;
const weak = (e) => e.hp <= e.max / 2; // "ferido": metade da vida ou menos
const alive = (e) => G.es.includes(e) && e.hp > 0;
const others = (e, r) => G.es.filter((o) => o !== e && !o.under && o.hp > 0 && man(o, e) <= r);
const nearest = (e, r) => others(e, r).sort((a, b) => man(a, e) - man(b, e) || a.hp - b.hp)[0];
const half = (v) => Math.ceil(v / 2);
const boom = (u) => fx({ k: 'boom', x: mid(u, 'x'), y: mid(u, 'y'), d: 380 });
// Explosões e estilhaços das épicas: "1× ATQ" é o ATQ de agora, direto.
const blast = (list, v, label, color = '#ffb86a') => { for (const o of list) if (alive(o)) foeLoses(o, v, label, color); };

// ---- Vida e escudo do herói: toda cura e todo escudo em combate passam por aqui ----
// Dois escudos: `ward` é o do turno (Escudo Arcano), gasto primeiro e perdido no fim da fase inimiga; G.shield dura até o fim da sala.
export const shieldNow = () => (G.shield || 0) + (G.ward || 0);
const FAITH = 20; // Grimório do Santo Afogado: todo escudo dura até o fim da sala, e até quanto eles acumulam
export function giveShield(v, ward = false) { v = echoed(v); if (armed('capelao')) v += 5; if (armed('santoafogado')) { ward = false; v = Math.max(0, Math.min(v, FAITH - shieldNow())); } if (ward) G.ward = (G.ward || 0) + v; else G.shield = (G.shield || 0) + v; return v; }
const GRACE = 8; // Espada do Juramento: até quanto a cura que sobra vira escudo
export const overflows = () => armed('juramento') && (G.shield || 0) < GRACE;
export const healsWhenFull = () => overflows() || (armed('ultimovoto') && G.es.length > 0); // curar com a vida cheia ainda serve para algo
export const echoed = (v) => (G.echo ? half(v) : v); // o que a repetição de uma carta causa, cura ou protege vale metade
export function healHero(v) {
  v = echoed(v); const h = G.h; if (G.party && h.hp <= 0) return 0; if (armed('elo') && v > 0) petMend(v); if (v > 0 && armed('ultimovoto') && !G.vow) { const o = nearest(h, 99); if (o) { G.vow = 1; foeLoses(o, Math.min(20, v), 'Cura que Fere', '#ffe9a0'); G.vow = 0; } } // a cura que vier desse golpe não fere de novo
  const got = Math.max(0, Math.min(h.max - h.hp, v)), extra = v - got; h.hp += got;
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
  if (armed('megalodonte')) return G.wp.meat || 0;
  if (armed('cacadareal')) return h.trophy || 0;
  return 0;
}
// Vale para todo golpe do herói: ataque básico, contra-ataque e carta.
function anyHit(e) {
  let b = 0;
  if (weak(e)) b += attr('ferido');
  if (man(G.h, e) === 1) b += attr('perto');
  if (armed('baleeiro') && tough(e)) b += 3;
  if (armed('carrasco') && tough(e) && doomed(e)) b += 3;
  if (armed('obcecado') && prey() === e) b += Math.min(8, G.wp.whale || 0);
  return b;
}
// Arpão do Obcecado: a presa é o inimigo com mais vida da sala, até ela cair.
function prey() { if (!G.es.includes(G.wp.prey)) G.wp.prey = G.es.filter((o) => !o.under && o.hp > 0).sort((a, b) => b.hp - a.hp)[0]; return G.wp.prey; }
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
  if (armed('leviata') && !G.wt.hook && tough(e)) b += 3;
  if (armed('avalanche')) b += G.wp.ball || 0;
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
  if (armed('santoafogado')) b += Math.floor(shieldNow() / 5);
  return b;
}
export const counterBonus = () => attr('contra');
export const trapBonus = () => (armed('armadilheiro') ? 5 : 0);
export const trapMax = () => CONFIG_STATES.trapMax + (armed('armadilheiro') ? 1 : 0);
export const burnUp = () => (armed('chamuscado') ? 2 : 0);
export const wolfBonus = (e) => (armed('espinhos') && e.bleed ? 1 : 0);
// Cajado de Geleira: inimigo lento causa 2 a menos no herói. Arco de Gelo Fino: inimigo lento não contra-ataca.
export const chilledHit = (e) => (armed('geleira') && e.slow ? 2 : 0);
export const cantCounter = (e) => (armed('gelofino') && !!e.slow) || courted(e) || G.wt.pulled === e || e.kind === 'papagaio'; // o Papagaio não ataca nunca
// Cajado da Rainha do Gelo: a até 3 casas do herói, o lento não acaba, e inimigo lento não recua nem contra-ataca.
export const courted = (e) => !!e.slow && anyHero(() => armed('rainhagelo') && man(G.h, e) <= 3);
// Arco do Nevoeiro Sem Fim: dentro da névoa, só quem está encostado alcança o herói.
export const foggy = () => armed('semfim') && G.wp.fog > 0;
export const foeReach = (e) => (foggy() ? Math.min(1, e.rng) : e.rng);

// ---- Regras que a arma muda no golpe ----
const doomed = (e) => !!e.bleed && e.hp <= e.max / 4;
// Machado do Carrasco: o golpe que acerta um condenado mata. Chefes e guardiões levam só o bônus de anyHit.
export const finish = (e, v) => (armed('carrasco') && !tough(e) && doomed(e) ? Math.max(v, e.hp) : v);
export const ignoresDefense = (e) => armed('suspiro') && weak(e);
// Cutelo do Capitão: dois números iguais também são crítico, com qualquer dado (1 e 1 continua sendo erro).
// O Martelo do Apostador faz o mesmo com os três dados dele.
export const pairCrit = (r) => armed('cutelo', 'apostador') && !r.miss && new Set(r.rolls).size < r.rolls.length;
export const threeDice = () => armed('apostador');
export function critHit() { if (armed('apostador') && (G.wt.luck || 0) < 2) { G.wt.luck = (G.wt.luck || 0) + 1; G.attacksLeft++; fl(G.h, '+1 ATQ', '#ffe45a', 300); L('Tudo no Maior: o crítico dá mais 1 ataque.'); } }
// Besta do Juízo Final: o primeiro ataque básico em cada inimigo acerta e é crítico.
export function sentenced(e) { if (!armed('juizo') || e.judged) return false; e.judged = 1; return true; }
// Parte do dano que o ataque básico leva a este alvo.
export const basicMult = (e) => (armed('dragaomarinho') ? 0.5 : armed('faroleterno') && (e.blind > 0 || e.stun > 0) ? 2 : 1);
// Projétil próprio de algumas armas; as outras usam o da classe (basicShot).
export function weaponShot() {
  if (cannonReady()) return 'balaCanhao';
  if (armed('avalanche') && G.wp.ball) return 'estilhacar';
  return { barqueiro: 'ondaRemo', volta: 'machado', obcecado: 'arpao', reidosmares: 'arpao', faroleterno: 'flechaCerteira', dragaomarinho: 'fogoBola' }[weaponId()] || (weaponKind() === 'besta' ? 'virote' : undefined);
}
// Lobisomem: com metade da vida ou menos, um ataque a mais para o herói e para o lobo, e metade do dano volta como vida.
export const moonUp = () => armed('lobisomem') && weak(G.h);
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
// Um raio que fere: o risco, a descarga e o dano, sem o som comum de quem perde vida por cima.
function shock(from, e, v, label) { bolt(from, e); snd('raio-salta'); foeLoses(e, v, label, '#ffe45a', true); }
const above = (e) => ({ x: e.x, y: e.y - 2 });
function zap(e, v, label) { const o = nearest(e, 2); if (o) shock(e, o, v, label); }
const poison = (e, turns, dmg, cap) => { if (alive(e)) inflict(e, 'poison', { turns, dmg, cap }); }; // `dmg` na primeira vez; depois, mais 1 por aplicação, até `cap`
const flames = (e) => put(e, 'burn', 2);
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
  // ---- épicas ----
  vulcao: (e) => flames(e), dragaomarinho: (e) => flames(e),
  avalanche: (e) => { if (G.wp.ball) put(e, 'slow', 2); },
  hemorragia: (e) => put(e, 'bleed', 2),
  ancoranavio: (e) => put(e, tough(e) ? 'slow' : 'root', tough(e) ? 2 : 1),
  inverno: (e, was) => put(e, was.slow && !tough(e) && !(e.noStun > 0) ? 'ice' : 'slow', was.slow && !tough(e) && !(e.noStun > 0) ? 1 : 2),
  pararaios(e, was, v) { const hit = [e]; let at = e; while (--v > 0) { const o = others(at, 1).find((x) => !hit.includes(x)); if (!o) break; const from = at; hit.push(o); at = { x: o.x, y: o.y, size: o.size }; shock(from, o, v, 'Corrente'); } },
  chuvadeferro(e, was, v) { if (v > 0) blast(around8(e), half(v), 'Céu Fechado', '#c8d0d8'); },
  furacao(e, was, v) { if (v > 0) for (const o of others(e, 99).sort((a, b) => man(G.h, b) - man(G.h, a)).slice(0, 2)) if (alive(o)) shock(above(o), o, half(v), 'Raio Distante'); },
  cacadareal(e) { if (!G.wp.hunt) { G.wp.hunt = 1; put(e, 'mark', 3); } },
  setemares(e) { const n = (G.wp.wheel || 0) % 4; G.wp.wheel = n + 1; if (n === 0) flames(e); else if (n === 1) put(e, 'slow', 2); else if (n === 2) poison(e, 3, 2, 5); else zap(e, 5, 'Maré de Raios'); },
  relogio(e) { if (!alive(e)) return; e.bombs = Math.min(3, (e.bombs || 0) + 1); fl(e, `BOMBA ${e.bombs}/3`, '#ff9a4a', 260); },
  sereia(e) { if (G.wt.song || tough(e) || !alive(e) || !others(e, 99).length) return; G.wt.song = 1; e.charm = 1; fl(e, 'ENCANTADO', '#c9a0ff', 260); L(`${e.n} ouve o canto: no próximo turno ataca quem estiver mais perto.`); }, // sozinho na sala, o canto não pega
  sapo(e) { if (G.wp.frogged || !alive(e)) return; G.wp.frogged = 1; if (tough(e)) { e.atk = Math.max(1, e.atk - 2); fl(e, '-2 ATQ', '#7ddc6a', 260); return; } e.frog = 3; fx({ k: 'poof', x: e.x, y: e.y, d: 420 }); fl(e, 'VIROU SAPO', '#7ddc6a', 260); L(`${e.n} vira um sapo por 3 turnos.`); },
  leviata(e) { if (!G.wt.hook) { G.wt.hook = 1; G.wt.pull = e; } },
  tita(e) { const v = G.wp.titan; if (!v) return; G.wp.titan = 0; fx({ k: 'guard', d: 500 }); blast([e, ...around8(G.h).filter((o) => o !== e)], v, 'Devolução', '#ffe9a0'); },
};
// Vale para todo golpe do herói que acerta: ataque básico, contra-ataque e carta. `v` = o dano que ele causou.
function anyLanded(e, v) {
  if (armed('lampreia')) put(e, 'bleed', 2);
  if (armed('obcecado') && prey() === e) G.wp.whale = Math.min(8, (G.wp.whale || 0) + 1);
  if (armed('frioabsoluto') && e.slow && alive(e)) {
    e.cracks = (e.cracks || 0) + 1; fl(e, `RACHADURA ${e.cracks}/4`, '#9fe8ff', 260);
    if (e.cracks >= 4) { const near = others(e, 1), a = atkNow(); e.cracks = 0; boom(e); foeLoses(e, a * 4, 'Partiu-se', '#9fe8ff'); blast(near, a, 'Estilhaços de gelo', '#9fe8ff'); }
  }
  if (armed('sino') && (G.wp.bell = (G.wp.bell || 0) + 1) % 4 === 0) {
    snd('sino-dobra'); fx({ k: 'screen', d: 260 }); fl(G.h, 'DOOONG', '#ffe9a0'); const near = G.es.filter((o) => alive(o) && !o.under && man(G.h, o) <= 2);
    blast(near, atkNow(), 'Dobre dos Afogados', '#ffe9a0'); for (const o of near) if (!tough(o)) put(o, 'stun', 1);
  }
  if (v > 0 && moonUp()) mend(half(v), 'Lua Cheia');
}
export function basicHit(e, counter, v, extra) {
  const id = weaponId(), was = { bleed: !!e.bleed, slow: !!e.slow }; anyLanded(e, v);
  if (extra) { if (ON_HIT[id]) ON_HIT[id](e, was, v); return; } // os outros alvos do mesmo ataque: só o efeito da arma
  if (counter) { if (id === 'ferrao') poison(e, 3, 2, 5); if (id === 'santelmo') zap(e, 5, 'Fogo de Santelmo'); return; }
  G.wp.open = 1; G.wp.grudge = 0; G.wp.row = G.wp.last === e ? (G.wp.row || 0) + 1 : 1; G.wp.last = e;
  if (ON_HIT[id]) ON_HIT[id](e, was, v);
}
// Besta Siamesa: o segundo disparo, no último inimigo que o lobo mordeu; sem ele, no segundo mais próximo, com metade do dano.
export function secondShot(e) {
  if (!armed('siamesa')) return null; if (petUp() && alive(G.wp.bitten)) return { e: G.wp.bitten, mult: 1 };
  const o = G.es.filter((x) => x !== e && !x.under && x.hp > 0).sort((a, b) => man(G.h, a) - man(G.h, b) || a.hp - b.hp)[0]; return o ? { e: o, mult: 0.5 } : null;
}
// O ataque inteiro acabou (todos os alvos), antes do contra-ataque: é aqui que as armas movem os inimigos.
export function basicOver() {
  const e = G.wt.pull; G.wt.pull = G.wt.pulled = null; if (armed('avalanche')) G.wp.ball = 0;
  if (e && alive(e) && !tough(e)) { // Besta do Caça-Leviatãs: o puxado não contra-ataca
    const [dx, dy] = away(e); if (slideUnit(e, -dx, -dy, 3)) { G.wt.pulled = e; fl(e, 'FISGADO', '#ffe0a0', 260); L(`Arpão com Cabo: ${e.n} vem na sua direção.`); hazardHit(e); petBasic(e); }
  }
  if (armed('reidosmares') && !G.wt.wave) {
    const near = G.es.filter((o) => !o.under && !tough(o) && man(G.h, o) <= 2).sort((a, b) => man(G.h, b) - man(G.h, a)); if (!near.length) return; // o mais distante primeiro, para abrir espaço
    G.wt.wave = 1; snd('tridente-onda'); fx({ k: 'boom', x: G.h.x, y: G.h.y, d: 420 }); L('Maré Viva: a onda joga os inimigos para longe.');
    for (const o of near) { const [dx, dy] = away(o), moved = push(o, dx, dy, 2); if (alive(o) && moved < 2 && !free(o.x + dx, o.y + dy)) foeLoses(o, atkNow(), 'Bateu', '#9cf'); }
  }
}
// Canhão de Abordagem: no lugar do duelo, 3× ATQ em todos da linha.
export function fireCannon(list) { G.wt.fired = 1; G.wp.open = 1; snd('abordagem-choca'); fx({ k: 'screen', d: 320 }); fl(G.h, 'FOGO!', '#ffb86a'); const a = atkNow() * 3; for (const e of list) { boom(e); foeLoses(e, a, 'Canhão', '#ffb86a', true); flames(e); } }
// Fim do ataque básico, tenha acertado ou não.
export function basicDone(miss) {
  if (armed('albatroz')) G.wt.steps = 0;
  if (miss && armed('repeticao') && !G.wt.again) { G.wt.again = 1; G.attacksLeft++; fl(G.h, 'DE NOVO', '#ffe45a', 300); L('Engrenagem: o ataque que errou volta.'); }
}
// Carta de dano que acertou um alvo. A repetição de uma carta não ativa a arma.
export function cardHit(e, id, v) {
  const c = CARDS[id]; if (!c || G.echo) return;  G.wp.open = 1; G.wt.hole ||= { e, x: e.x, y: e.y, size: e.size }; anyLanded(e, v);
  if (armed('sanguessuga') && c.cost >= 2) put(e, 'bleed', 2);
  if (armed('moreia') && e.bleed) put(e, 'bleed', 3);
  if (armed('cogumelo')) poison(e, 2, 1, 3);
  if (armed('raioengarrafado') && c.dano === 'um') zap(e, 2, 'Faísca Solta');
}
// Carta usada, já com o efeito dela resolvido.
export function cardUsed(id, cost) {
  if (id !== 'meditar') G.wp.lastCard = id;
  const c = CARDS[id], hole = G.wt.hole; G.wt.hole = null; G.wt.spent = (G.wt.spent || 0) + cost;
  if (armed('cajadofantasma') && c.dano) G.wp.ghostCard = { id, e: hole && hole.e };
  if (armed('avalanche')) G.wp.ball = Math.min(12, (G.wp.ball || 0) + 2);
  if (armed('buraconegro') && c.dano && hole) {
    const near = G.es.filter((o) => o !== hole.e && !o.under && man(o, hole) <= 2).sort((a, b) => man(a, hole) - man(b, hole));
    for (const o of near) if (!tough(o) && man(o, hole) > 1) { const x = hole.x - o.x, y = hole.y - o.y, side = Math.abs(x) >= Math.abs(y); if (slideUnit(o, side ? Math.sign(x) : 0, side ? 0 : Math.sign(y), 1)) hazardHit(o); }
    blast(near.filter((o) => man(o, hole) === 1), 3, 'Horizonte', '#b48aff');
  }
  if (c.dano) {
    G.wt.shot = 1;
    if (armed('trovao') && (G.wp.storm = (G.wp.storm || 0) + 1) % 3 === 0) { const e = G.es.filter((o) => !o.under).sort((a, b) => b.hp - a.hp)[0]; if (e) shock(above(e), e, 5, 'Trovoada'); }
  }
  if (c.el === 'fogo') G.wt.fire = 1;
  if (armed('capela') && c.el === 'sagrado') mend(1, 'Ladainha');
  if (armed('capelao') && Object.keys(G.used).length === 3) mend(2, 'Bênção do Convés');
}

// ---- O inimigo contra o herói ----
// Tirou vida: o Arpão da Vingança guarda.
// Escudo do Titã Afogado: guarda o dano que o herói segurou (aparado, armadura ou escudo).
export function stored(v) { if (v > 0 && armed('tita')) G.wp.titan = Math.min(25, (G.wp.titan || 0) + v); }
// Porta do Cofre Real: o primeiro ataque básico de cada fase inimiga é aparado, e quem o deu paga.
export function vaultDoor(e) { if (!armed('cofre') || G.turn !== 'e' || G.pb.vault) return false; G.pb.vault = 1; put(e, tough(e) ? 'slow' : 'stun', tough(e) ? 2 : 1); return true; }
// Machado da Última Onda: uma vez por andar, o golpe que mataria deixa 1 de vida; até o fim do turno seguinte, dano em dobro e nada o fere.
export const undying = () => armed('ultimaonda') && G.wp.rage > 0;
export function lastStand() {
  if (!armed('ultimaonda') || G.h.wave) return false;
  G.h.wave = 1; G.wp.rage = G.turn === 'e' ? 1 : 2; fx({ k: 'cardpop', x: G.h.x, y: G.h.y, d: 700 }); fl(G.h, 'RECUSO', '#ffe45a', 200); L('Recusa a Morrer: você fica de pé com 1 de vida. Até o fim do próximo turno, seu dano dobra e nada o fere.'); return true;
}
// O que recarrega por andar. No História, a recusa volta também no descanso; os troféus duram o arco.
export function newFloor(rest) { G.h.wave = 0; if (!rest) G.h.trophy = 0; }
// Arco da Aranha-do-Mar: metade do dano num inimigo lento, preso ou cego passa para os outros assim.
const webbed = (e) => !!(e.slow || e.root > 0 || e.blind > 0);
export function shareHurt(e, v) {
  if (v < 1 || G.web || !armed('aranha') || !webbed(e)) return;
  G.web = 1; for (const o of [...G.es]) if (o !== e && !o.under && alive(o) && webbed(o)) foeLoses(o, half(v), 'Teia', '#e8e8f0'); G.web = 0;
}
// O lobo mordeu: a Besta Siamesa guarda em quem, e o Arco do Lobisomem o cura.
export function mauled(e, v) { G.wp.bitten = e; if (v > 0 && moonUp()) petMend(half(v)); }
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
export const stateMix = (kind) => (kind === 'bleed' && armed('hemorragia') ? { add: 2, cap: 8 } : kind === 'burn' && armed('proibido') ? { add: 2, cap: 9 } : null); // estados que acumulam
export const stateTurns = (kind, turns) => kind === 'bleed' && armed('lampreia') ? 99 : turns + (kind === 'burn' && armed('brasa') && G.byCard && CARDS[G.byCard].el === 'fogo' ? 1 : 0);
export function stateGiven(kind) {
  if (kind !== 'slow' || !armed('congelado')) return;
  const v = Math.min(2, 6 - (G.wt.frostShield || 0)); if (v > 0) { G.wt.frostShield = (G.wt.frostShield || 0) + v; giveShield(v); fl(G.h, `ESCUDO +${v}`, '#5ad2ea', 260); }
}
// `byWolf`: quem abateu foi o lobo. `burning`: o inimigo queimava quando caiu.
export function killed(e, { byWolf, burning }) {
  if (armed('ossoroido')) { if (byWolf) mend(2, 'Bom Garoto'); else petMend(4); }
  if (armed('fogofatuo') && burning) { const o = nearest(e, 99); if (o) { bolt(e, o); put(o, 'burn', 2); } }
  if (armed('megalodonte')) { if ((G.wp.meat || 0) < 5) { G.wp.meat = (G.wp.meat || 0) + 1; fl(G.h, '+1 ATQ', '#ffe45a', 200); } if (G.turn !== 'e' && !G.wt.devour) { G.wt.devour = 1; G.attacksLeft++; L('Devorar: o abate devolve 1 ataque.'); } }
  eachHero(() => { if (G.wp.prey === e) { G.wp.whale = Math.floor((G.wp.whale || 0) / 2); G.wp.prey = null; } });
  if (armed('cacadareal') && e.mark > 0 && (G.h.trophy || 0) < 5) { G.h.trophy = (G.h.trophy || 0) + 1; fl(G.h, 'TROFÉU', '#ffd27a', 260); L(`Troféu: +1 de ATQ até o fim do andar (${G.h.trophy} de 5).`); }
  if (armed('vulcao') && burning) { const near = others(e, 1); boom(e); for (const o of near) flames(o); blast(near, atkNow(), 'Reação em Cadeia', '#ff9a4a'); }
  if (armed('inverno') && e.stun > 0 && e.stunK === 'ice') { boom(e); blast(others(e, 1), atkNow(), 'Estátua de Gelo', '#9fe8ff'); }
  if (foggy()) G.wp.fog++;
  if (e.bombs) { const n = e.bombs; e.bombs = 0; boom(e); blast(others(e, 1), half(atkNow()) * n, 'Bomba', '#ff9a4a'); } // o alvo caiu antes da hora: explode ali mesmo
  if (armed('sabrefantasma') && !tough(e)) raiseGhost(e);
  if (armed('alcateia')) raiseWolf(e);
  if (armed('carnivora') && !(e.size > 1)) { const old = G.zones.filter((z) => z.k === 'plant' && mine(z)); if (old.length >= 3) G.zones = G.zones.filter((z) => z !== old[0]); addZone('plant', [[e.x, e.y]], G.turn === 'e' ? 4 : 3); L('Uma planta carnívora brota onde ele caiu.'); }
  if (armed('eraglacial') && e.slow && !tough(e) && !(e.size > 1) && !e.under && !G.obs.has(e.x + ',' + e.y)) { G.statues.push({ x: e.x, y: e.y, s: e.s, t: G.turn === 'e' ? 4 : 3 }); G.obs.add(e.x + ',' + e.y); L(`${e.n} vira uma estátua de gelo.`); }
  if (G.blood) { const v = G.blood; G.blood = 0; const got = healHero(v); if (got) { fl(G.h, '+' + got, '#5aff7a'); L(`Pago com Sangue: o abate devolve ${got} de vida.`); } }
  if (armed('abismo') && G.byCard && !G.wt.feast) { G.wt.feast = 1; gainMana(1, 'Fome do Fundo'); }
}
// Entrou numa sala com inimigos.
export function roomStart() {
  if (attr('escudo')) { const v = giveShield(attr('escudo')); L(`Sua arma dá ${v} de escudo.`); }
  if (armed('globoneve')) for (const e of [...G.es]) put(e, 'slow', 2);
  if (armed('gemeo')) addTwin();
  if (armed('solpoente')) addSun();
  if (armed('semfim')) { G.wp.fog = 3; L('Dentro da Névoa: só quem encostar em você consegue atacá-lo.'); }
}
export function roomCleared() {
  if (armed('coral') && (G.h.reef || 0) < 6) { G.h.reef = (G.h.reef || 0) + 1; gearMax(G.h, 1); L(`Recife: +1 de vida máxima (${G.h.reef} de 6).`); }
  if (armed('elo')) petMend(8); // a cura de sempre da sala vale para os dois
  if (attr('limpa')) { const got = healHero(attr('limpa')); if (got) L(`Sua arma recupera ${got} de vida.`); }
}
// A vida máxima que o Recife já deu entra e sai junto com a espada.
export const reefWith = (it, sign) => { if (G.h.reef && (ITEM_BY_NAME[it.n] || {}).id === 'coral') gearMax(G.h, G.h.reef * sign); };
// Começo do turno do herói (não do primeiro da sala).
export function turnStart() {
  if (armed('dozetiros') && G.wp.drum) { G.attacksLeft += G.wp.drum; L(`Tambor Cheio: ${G.wp.drum} tiro${G.wp.drum > 1 ? 's' : ''} guardado${G.wp.drum > 1 ? 's' : ''}.`); }
  if (armed('parado') && G.wp.arrows) { const l = G.wp.arrows, wait = []; G.wp.arrows = null; for (const t of l) { if (!G.es.length) break; if (alive(t) && t.under) { wait.push(t); continue; } const e = alive(t) ? t : nearest(G.h, 99); if (e) dropArrow(e); } if (wait.length) G.wp.arrows = wait; } // debaixo da terra ou no ar: a flecha espera
  if (armed('cajadofantasma') && G.wp.ghostCard) { const { id, e } = G.wp.ghostCard; G.wp.ghostCard = null; const t = e && alive(e) && !e.under ? e : nearest(G.h, 99); if (t) { fl(G.h, 'ECO', '#c9a0ff', 160); replay(id, { target: t }); } }
  if (!G.es.length) return;
  if (armed('fimdomundo')) { const n = Math.min(3, G.es.filter((e) => e.burn).length); if (n) gainMana(n, 'Combustível'); }
  if (armed('krakengelo')) {
    const h = G.h, e = G.es.filter((o) => o.slow && !o.under && !tough(o)).sort((a, b) => man(h, b) - man(h, a))[0]; if (!e) return;
    const cells = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (man({ x, y }, h) === 2 && free(x, y)) cells.push([x, y]);
    const [c] = cells.sort((a, b) => man({ x: a[0], y: a[1] }, e) - man({ x: b[0], y: b[1] }, e));
    if (man(h, e) > 2 && c) { [e.x, e.y] = c; fl(e, 'TENTÁCULO', '#9fe8ff'); L(`Tentáculo: ${e.n} é arrastado para perto.`); hazardHit(e); }
    put(e, 'root', 1);
  }
}
// O que acontece no fim da fase inimiga, antes de os estados tirarem vida. Em dupla roda por herói, e o que é da sala fica para o último.
export function phaseEnd(last) {
  const star = armed('solpoente') && sun(); if (star) for (const e of G.es.filter((o) => alive(o) && !o.under && man(star, o) <= 1)) { foeLoses(e, half(atkNow()), 'Pequeno Sol', '#ffd27a'); flames(e); }
  if (armed('relogio')) for (const e of [...G.es]) while (e.bombs > 0 && alive(e)) { const near = others(e, 1); e.bombs--; boom(e); foeLoses(e, atkNow(), 'Hora Marcada', '#ff9a4a'); blast(near, half(atkNow()), 'Hora Marcada', '#ff9a4a'); }
  if (armed('carnivora')) for (const z of G.zones.filter((o) => o.k === 'plant' && mine(o))) for (const e of [...G.es]) if (alive(e) && !e.under && (man(e, z) <= 1 || (e.passed || []).some(([x, y]) => man({ x, y }, z) <= 1))) { foeLoses(e, atkNow(), 'Semente Faminta', '#7ddc6a'); poison(e, 3, 2, 5); }
  if (last) { for (const e of G.es) delete e.passed; for (const s of G.statues) if (--s.t <= 0) crumble(s); }
  if (armed('maresanta')) { const near = around8(G.h); blast(near, 3, 'Altar que Anda', '#ffe9a0'); if (near.length && G.h.hp > 0) mend(near.length, 'Altar que Anda'); }
  if (armed('medusa')) for (const e of [...G.es]) {
    if (e.under || !alive(e) || !(covers(e, G.h.x, e.y) || covers(e, e.x, G.h.y))) { e.stare = 0; continue; }
    poison(e, 2, 2, 2); if (tough(e)) continue;
    e.stare = (e.stare || 0) + 1; if (e.stare >= 2 && !(e.stun > 0) && !(e.noStun > 0)) { e.stare = 0; put(e, 'stun', 1); fl(e, 'PEDRA', '#c8d0d8', 300); }
  }
  if (foggy() && --G.wp.fog === 0) L('A névoa se desfaz.');
}
// Lâmina da Lampreia: metade do que a sala sangrou volta como vida.
export const bledOut = (v) => { if (v > 0 && G.h.hp > 0 && armed('lampreia')) mend(Math.min(5, half(v)), 'Mar de Sangue'); };
// Orbe do Inferno Líquido: o fogo do chão não apaga, e quem queima deixa chamas nas casas por onde andou.
export const fireStays = () => anyHero(() => armed('infernoliquido'));
export const walkMatters = (e) => !!e.burn || G.zones.some((z) => z.k === 'plant');
export function leavesTrail(e, path) { e.passed = path; if (fireStays() && e.burn && path.length) addZone('fire', [[e.x, e.y], ...path.slice(0, -1)], 2); }
// Martelo da Maré Santa: as casas consagradas que andam com o herói, para o desenho do chão.
export const auraCells = () => { const c = [], h = G.h; if (armed('maresanta') && G.es.length) for (let y = h.y - 1; y <= h.y + 1; y++) for (let x = h.x - 1; x <= h.x + 1; x++) if (x >= 0 && y >= 0 && x < W && y < H && !G.obs.has(x + ',' + y)) c.push({ k: 'holy', x, y }); return c; };
// Fim do turno do herói.
export function turnEnd() {
  if (G.wp.rage > 0) G.wp.rage--;
  if (armed('dozetiros')) G.wp.drum = Math.min(6, Math.max(0, G.attacksLeft));
  if (armed('tempestadeorbe')) for (const e of G.es.filter((o) => !o.under).sort((a, b) => a.hp - b.hp).slice(0, G.wt.spent || 0)) if (alive(e)) shock(above(e), e, 3, 'Descarga');
  if (!armed('ancorademao') || G.wt.steps) return; // Âncora de Mão: firma quem não andou
  G.wt.planted = 1; G.cardArmor = (G.cardArmor || 0) + 2; fl(G.h, 'FIRME +2', '#5ad2ea'); L('Ferro no Fundo: +2 de armadura até o fim da fase inimiga.');
}

// ---- Regras próprias da terceira onda ----
// Cajado do Tempo Perdido: no fim dos turnos 4, 8, 12... da sala, o herói joga outro turno antes dos inimigos.
export function extraTurn() { if (!armed('tempoperdido') || (G.t + 1) % 4 || G.wp.extra === G.t) return false; G.wp.extra = G.t; fl(G.h, 'OUTRO TURNO', '#ffd27a'); L('Segundo Tempo: você joga outro turno antes dos inimigos.'); return true; }
// Arco do Tempo Parado: o primeiro ataque básico do turno fica no ar. Devolve true se ficou.
export function hangArrow(e) { if (!armed('parado') || G.wt.hung) return false; G.wt.hung = 1; (G.wp.arrows ||= []).push(e); fl(e, 'FLECHA NO AR', '#9fe8ff'); L(`A flecha para no ar: cai em ${e.n} no começo do próximo turno, com o dobro do dano.`); return true; }
// Livro em Branco: uma vez por turno, a última carta usada pode sair de novo, mesmo em recarga.
export const rewrites = (id) => armed('embranco') && !G.wt.rewrote && !!id && G.wp.lastCard === id;
// Espelho da Setealém: a primeira carta de cada turno acontece duas vezes, menos as que dão mana.
export const mirrors = (id) => armed('espelho') && !Object.keys(G.used).length && id !== 'sacrificio' && id !== 'meditar';
// Orbe do Gêmeo de Gelo: a carta em linha reta sai também da cópia.
export const twinShot = (id) => (armed('gemeo') && cardRange(id) > 0 ? twin() : null);
// Adaga do Pacto: vida que falta pagar por uma carta, a 4 por MP. 0 se a mana basta; -1 se a arma não paga ou se não sobraria vida.
export function bloodPrice(cost) { const miss = cost - G.h.mp; if (miss <= 0) return 0; return armed('pacto') && G.h.hp > miss * 4 ? miss * 4 : -1; }
// Besta Lança-Armadilhas: as armadilhas vão para a casa mirada (G.aim), a até 4 de distância.
export const throwsTraps = () => armed('lancaarmadilhas');
// Grimório da Era Glacial: a estátua que o herói tem à frente, sem inimigo nem obstáculo antes, dentro do alcance da carta.
export function statueAhead(id) {
  const n = armed('eraglacial') && G.statues.length && (CARDS[id] || {}).dano ? cardRange(id) : 0;
  for (let i = 1; i <= n; i++) { const x = G.h.x + G.face[0] * i, y = G.h.y + G.face[1] * i, s = G.statues.find((o) => o.x === x && o.y === y); if (s) return s; if (G.obs.has(x + ',' + y) || G.es.some((e) => covers(e, x, y))) return null; }
  return null;
}
function crumble(s) { G.statues = G.statues.filter((o) => o !== s); G.obs.delete(s.x + ',' + s.y); }
export function shatter(s) { crumble(s); fx({ k: 'boom', x: s.x, y: s.y, d: 420 }); fx({ k: 'screen', d: 260 }); L('A estátua explode!'); blast(around8(s), Math.ceil(atkNow() * 1.5), 'Estátua', '#9fe8ff'); }
// Arco do Elo: o lobo fica com a metade menor do dano. Devolve o que sobra para o herói.
export function shareWithWolf(v) { if (v < 2 || !armed('elo') || !petUp()) return v; const w = Math.floor(v / 2); petHurt(w, 'Dois Corpos, Uma Vida'); return v - w; }
// A sala acabou: some o que só existia nela.
export function roomOver() { for (const s of [...G.statues]) crumble(s); G.allies = []; G.wp = {}; G.blood = 0; G.aim = null; }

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
  if (armed('sino')) out.push([`SINO ${(p.bell || 0) % 4}/4`, '#ffe9a0']);
  if (armed('obcecado') && prey()) out.push([`PRESA: ${prey().n} +${Math.min(8, p.whale || 0)}`, '#ff9a4a']);
  if (armed('tita') && p.titan) out.push([`GUARDADO ${p.titan}`, '#ffe9a0']);
  if (armed('avalanche') && p.ball) out.push([`BOLA DE NEVE +${p.ball}`, '#9fe8ff']);
  if (armed('setemares')) out.push([`MARÉ: ${['FOGO', 'GELO', 'VENENO', 'RAIO'][(p.wheel || 0) % 4]}`, ['#ff9a4a', '#9fe8ff', '#7ddc6a', '#ffe45a'][(p.wheel || 0) % 4]]);
  if (armed('canhao')) out.push(cannonReady() ? ['CANHÃO PRONTO', '#ffb86a'] : [`CANHÃO EM ${(4 - (G.t % 3)) % 3 || 3}`, '#c8d0d8']);
  if (armed('cofre')) out.push(['TRANCADA', '#d8b48a']);
  if (armed('ultimaonda')) out.push(p.rage > 0 ? ['DANO EM DOBRO', '#ffe45a'] : [G.h.wave ? 'RECUSA GASTA' : 'RECUSA PRONTA', G.h.wave ? '#c8d0d8' : '#ffe9a0']);
  if (armed('dozetiros') && p.drum) out.push([`TAMBOR ${p.drum}/6`, '#ffe0a0']);
  if (armed('parado') && p.arrows) out.push([`FLECHA NO AR${p.arrows.length > 1 ? ' ×' + p.arrows.length : ''}`, '#9fe8ff']);
  if (armed('tempoperdido')) out.push([(G.t + 1) % 4 ? `OUTRO TURNO EM ${4 - ((G.t + 1) % 4)}` : p.extra === G.t ? 'TURNO EXTRA' : 'OUTRO TURNO DEPOIS', '#ffd27a']);
  if (armed('cajadofantasma') && p.ghostCard) out.push([`ECO: ${CARDS[p.ghostCard.id].n}`, '#c9a0ff']);
  if (rewrites(p.lastCard)) out.push([`REESCREVER: ${CARDS[p.lastCard].n}`, '#c9a0ff']);
  if (armed('espelho') && !Object.keys(G.used).length) out.push(['REFLEXO', '#c9a0ff']);
  if (moonUp()) out.push(['LUA CHEIA', '#ffe9a0']);
  if (foggy()) out.push([`NÉVOA (${p.fog})`, '#c8d0d8']);
  if (armed('tempestadeorbe') && G.wt.spent) out.push([`DESCARGA ${G.wt.spent}`, '#ffe45a']);
  return out;
}
