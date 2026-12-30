// Estados, armadilhas e chão marcado em jogo (Fase 6.5): aqui as regras de status.js encontram o estado, a tela e o registro.
// G.traps = armadilhas do Patrulheiro na sala: [{k, x, y}], com k 'caca', 'fumaca', 'espinhos' ou 'rede'.
// G.zones = chão marcado: [{k, x, y, t}], com k 'fire' (em chamas), 'holy' (consagrado) ou 'thorn' (espinhos da Besta de Ouriços) e t = rodadas que faltam.
// As duas listas valem só para a sala: são zeradas ao entrar (map.js).
import { chaining } from './cards/kit.js';
import { foeLoses, trapHit } from './combat.js';
import { CONFIG_CLASSES, CONFIG_CREW, CONFIG_STATES, CONFIG_TRAPS } from './config.js';
import { cursed } from './crew.js';
import { anyHero, asHero, bestHero, credited, eachHero, mine, owned } from './party.js';
import { fl, fx } from './render.js';
import { snd } from './sound.js';
import { G, L, atkNow, free, missingSteps, petUp } from './state.js';
import { applyState, hindered, surrounded, tickStates } from './status.js';
import { covers, man } from './util.js';
import { bledOut, burnUp, fireStays, healHero, phaseEnd, shieldNow, stateGiven, stateMix, stateTurns, throwsTraps, trapMax, weaponEffects } from './weapons.js';

const S = CONFIG_STATES;
// Aviso que sobe do inimigo, a cor e o que vai para o registro (sem gênero: os nomes dos inimigos variam).
const TEXT = {
  burn: ['QUEIMANDO', '#ff9a4a', 'está queimando'], bleed: ['SANGRANDO', '#ff6a6a', 'está sangrando'], blind: ['CEGO', '#c9a0ff', 'não enxerga'],
  root: ['PRESO', '#d8b48a', 'não consegue andar'], stun: ['ATORDOADO', '#ffe45a', 'perde os sentidos'], ice: ['CONGELADO', '#9fe8ff', 'vira um bloco de gelo'],
  slow: ['LENTO', '#9fe8ff', 'anda mais devagar'], mark: ['MARCADO', '#ff6a5a', 'está na mira'], vuln: ['VULNERÁVEL', '#ffd27a', 'está vulnerável'],
  poison: ['ENVENENADO', '#7ddc6a', 'está sob veneno'],
  cow: ['ACUADO', '#d8b48a', 'recua, com medo'],
};
const HEARD = { burn: 'est-queima', bleed: 'est-sangra', blind: 'est-cego', root: 'est-preso', stun: 'est-atordoa', ice: 'est-congela', slow: 'est-lento', mark: 'est-marca', vuln: 'est-vulneravel', poison: 'est-veneno', cow: 'est-acua' };
const AFTER = { mark: 0.5, cow: 0.45 }; // depois do assobio e do uivo que os causam
const rounds = (n) => `${n} rodada${n > 1 ? 's' : ''}`;

// Põe um estado num inimigo, com o aviso na tela e no registro. Devolve o estado que ficou ou null, se ele é imune.
// Chefes e minibosses: imunes a atordoamento e a cego; no lugar de presos ou congelados, ficam lentos.
export function inflict(e, kind, o = {}) {
  if (!G.es.includes(e)) return null;
  o = { ...o, ...stateMix(kind), turns: stateTurns(kind, o.turns || 1) };
  // Estado posto durante a fase inimiga (uma armadilha que dispara): a contagem do fim desta mesma fase não pode comer uma rodada dele.
  // Queimadura e sangramento ficam como estão (a primeira perda de vida já acontece no fim desta fase), e o atordoamento
  // também: ele é contado no começo do turno do inimigo, não no fim.
  const late = G.turn === 'e' && !['burn', 'bleed', 'poison', 'stun', 'ice'].includes(kind);
  if (late) o = { ...o, turns: (o.turns || 1) + 1 };
  const got = applyState(e, kind, o, S); if (got && G.party) e.by = G.who;
  if (!got) { snd('est-imune', { delay: 0.2 }); fl(e, 'IMUNE', '#bbb'); L(`${e.n} é imune${e.noStun > 0 ? ': acabou de perder um turno' : ''}.`); return null; }
  const [word, color, text] = TEXT[got];
  fl(e, word, color); snd(HEARD[got], { delay: AFTER[got] || 0.2 }); // depois do golpe que o causou
  L(`${e.n} ${text}${['burn', 'bleed', 'poison'].includes(got) ? `: −${e[got].dmg + (got === 'burn' ? burnUp() : 0)} de vida por rodada, ${e[got].turns > 50 ? 'até cair' : `por ${rounds(e[got].turns)}`}` : ` por ${rounds((o.turns || 1) - (late ? 1 : 0))}`}.`);
  stateGiven(got);
  return got;
}

// ---- Armadilhas do Patrulheiro ----
// Onde a armadilha arma: na casa à frente do herói; com ela ocupada, na casa dele, e aí só pega alguém depois que ele sai.
export function trapSpot() { if (G.aim && throwsTraps()) return G.aim; const h = G.h, x = h.x + G.face[0], y = h.y + G.face[1]; return free(x, y) ? [x, y] : [h.x, h.y]; }
// Só cabem `trapMax()` por vez: a mais antiga some. Devolve a casa.
export function armTrap(k) {
  const [x, y] = trapSpot();
  G.traps = G.traps.filter((t) => t.x !== x || t.y !== y);
  G.traps.push(owned({ k, x, y }));
  for (let l = G.traps.filter(mine); l.length > trapMax(); l = G.traps.filter(mine)) G.traps.splice(G.traps.indexOf(l[0]), 1);
  const e = G.es.find((o) => !o.under && covers(o, x, y)); if (e && throwsTraps()) springTrap(e); // em cima de um inimigo, dispara na hora
  return [x, y];
}
// O inimigo pisou numa armadilha? Dispara, e a armadilha some. Vale andando, empurrado ou pousando. O herói não dispara.
// Quem ocupa quatro casas (a Fênix) dispara todas as que estiverem embaixo.
export function springTrap(e) {
  if (e === G.h || e.under) return false;
  const list = G.traps.filter((t) => covers(e, t.x, t.y));
  for (const t of list) if (G.es.includes(e)) asHero(t.by, () => spring(e, t));
  return list.length > 0;
}
function spring(e, t) {
  const T = CONFIG_TRAPS[t.k];
  G.traps = G.traps.filter((o) => o !== t);
  fx({ k: 'dust', x: t.x, y: t.y, d: 420 }); snd('arm-dispara');
  L(`${e.n} pisa numa armadilha!`);
  if (t.k === 'caca') { trapHit(e, Math.max(1, Math.ceil(atkNow() * T.mult)), 'Armadilha de Caça'); inflict(e, 'slow', { turns: T.slowTurns }); }
  else if (t.k === 'espinhos') { trapHit(e, Math.max(1, Math.ceil(atkNow() * T.mult)), 'Armadilha de Espinhos'); inflict(e, 'bleed', { turns: T.bleedTurns }); }
  else if (t.k === 'rede') inflict(e, 'root', { turns: T.rootTurns });
  else { // fumaça: quem pisou e os vizinhos ficam cegos
    fx({ k: 'boom', x: t.x, y: t.y, d: 380 });
    for (const o of [...G.es]) if (o === e || man(o, e) === 1) inflict(o, 'blind', { turns: T.blindTurns });
  }
}

// ---- Chão marcado ----
// Marca casas por `t` rodadas. Uma casa só tem uma marca: a nova substitui a antiga.
export function addZone(k, cells, t) {
  for (const [x, y] of cells) { G.zones = G.zones.filter((z) => z.x !== x || z.y !== y); G.zones.push(owned({ k, x, y, t })); }
}
const zonesUnder = (u, k) => G.zones.filter((z) => z.k === k && covers(u, z.x, z.y));
// Inimigo que entra em chão em chamas fica queimando.
export function zoneEnter(e) {
  if (e === G.h || e.under || !G.es.includes(e) || !zonesUnder(e, 'fire').length) return false;
  inflict(e, 'burn', { turns: S.zoneBurnTurns });
  return true;
}
// Espinhos deixados pela Besta de Ouriços: ferem quem passa por cima (ai.js conta as casas em `pricked`) ou termina o turno neles.
export const thornAt = (x, y) => G.zones.some((z) => z.k === 'thorn' && z.x === x && z.y === y);
const THORN = 2, prick = (e, n) => { snd('espinhos'); foeLoses(e, THORN * n, 'Espinhos no chão', '#d897ff'); };
export const fireAt = (x, y) => G.zones.some((z) => z.k === 'fire' && z.x === x && z.y === y);
// Inimigo que passou por chão em chamas no caminho, sem parar nele, também fica queimando (ai.js marca `crossed`).
export function crossFire(e) { if (e.crossed && G.es.includes(e)) inflict(e, 'burn', { turns: S.zoneBurnTurns }); e.crossed = false; if (e.pricked && G.es.includes(e)) prick(e, e.pricked); e.pricked = 0; }
// Tudo o que o chão faz a quem pisou nele agora: armadilha e chão em chamas. Devolve true se algo aconteceu.
export function groundHit(e) {
  const sprung = springTrap(e), burned = zoneEnter(e);
  return sprung || burned;
}

// ---- Fim da fase inimiga ----
// Em ordem: o chão marcado age em quem terminou o turno nele; os estados tiram vida (queimadura, sangramento e, com o Mago de
// Fogo, o calor de um vizinho queimando); as durações andam. Quem cai aqui é abatido normalmente.
export function endOfEnemyPhase() {
  let bled = 0; eachHero(phaseEnd);
  for (const e of [...G.es]) {
    if (e.under || !G.es.includes(e)) continue;
    if (zonesUnder(e, 'fire').length && !e.burn) inflict(e, 'burn', { turns: S.zoneBurnTurns });
    if (zonesUnder(e, 'thorn').length) { prick(e, 1); if (!G.es.includes(e)) continue; }
    if (zonesUnder(e, 'holy').length) { foeLoses(e, S.holyDmg, 'Chão consagrado', '#ffe9a0'); snd('chao-sagrado'); }
  }
  eachHero(() => {
    const h = G.h; if (!(h.hp > 0 && h.hp < h.max && zonesUnder(h, 'holy').length)) return;
    const heal = healHero(S.holyHeal);
    snd('chao-sagrado'); fl(h, '+' + heal, '#5aff7a'); L(`Chão consagrado: +${heal} de vida.`);
  });
  const LABEL = { burn: 'Queimadura', bleed: 'Sangramento', poison: 'Veneno', spread: 'Calor das chamas' }, COLOR = { burn: '#ff9a4a', bleed: '#ff6a6a', poison: '#7ddc6a', spread: '#ffb86a' };
  for (const hit of tickStates(G.es, S, { spread: anyHero(() => G.h.sub === 'fogo') })) if (G.es.includes(hit.e)) { if (hit.kind === 'bleed') bled += hit.dmg; hit.e.lastHurt = hit.kind; const v = hit.dmg + (hit.kind === 'burn' ? bestHero(burnUp) : 0); credited(hit.e, () => foeLoses(hit.e, v, LABEL[hit.kind], COLOR[hit.kind])); delete hit.e.lastHurt; } // lastHurt: de que ele caiu (weapons.js)
  eachHero(() => bledOut(bled));
  for (const z of G.zones) if (z.k !== 'fire' || !fireStays()) z.t--;
  G.zones = G.zones.filter((z) => z.t > 0);
}

// Chance de o Templário aparar um ataque básico inimigo, em %. 0 para quem não é Templário.
export const parryChance = () => (G.h.sub === 'templario' ? (G.parryUp ? S.parryUp : S.parry) : 0);

// O contra-ataque do herói causa dano inteiro, não metade: Guerreiro cercado ou Represália do Templário.
export const heroSurrounded = () => G.h.classId === 'warrior' && surrounded(G.h, G.es, CONFIG_CLASSES.warrior.surroundMin);
export const fullCounter = () => heroSurrounded() || !!(G.pb && G.pb.reprisal);
// Vida que o Bárbaro recupera por abate (parte da Fúria).
export const furyHeal = () => (G.h.sub === 'barbaro' ? S.furyHeal : 0);

// Dano a mais do herói contra este inimigo: alvo marcado (Caçador), Emboscada (Patrulheiro, contra quem tem estado negativo)
// e, só nas cartas, Frio Cortante (Mago de Gelo, contra quem está lento).
export function bonusVs(e, card) {
  let bonus = 0;
  if (e.mark > 0) bonus += S.markBonus;
  if (G.h.sub === 'patrulheiro' && hindered(e)) bonus += S.ambush;
  if (card && G.h.sub === 'gelo' && e.slow) bonus += S.frost;
  return bonus;
}

// O que está valendo agora para o herói, para a tela mostrar: a Fúria do Bárbaro e os efeitos de carta deste turno (G.tb) e
// até o fim da fase inimiga (G.pb). Cada item é [texto, cor].
export function heroEffects() {
  if (!G || !G.es.length) return [];
  const t = G.tb || {}, p = G.pb || {}, out = [], fury = G.h.sub === 'barbaro' ? missingSteps() : 0;
  if (fury) out.push([`FÚRIA +${fury} ATQ`, '#ff9a4a']);
  if (heroSurrounded()) out.push(['CERCADO', '#ffd27a']); // contra-ataque com dano inteiro
  if (chaining()) out.push(['ENCADEAR', '#7fd8ff']);
  if (cursed()) out.push([`MALDIÇÃO −${CONFIG_CREW.curse}`, '#c48bff']); // da Praga, enquanto ela viver
  if (G.held) out.push(['PRESO', '#c48bff']); else if (G.hexed === 'fish') out.push([`−${CONFIG_CREW.fish.mov} MOV`, '#9fe8ff']);
  if (t.atk) out.push([`+${t.atk} ATQ`, '#ffe45a']);
  if (G.eagle > 0) out.push([`+${S.eagleRange} ALCANCE (${G.eagle})`, '#9cf']);
  if (t.free) out.push(['PASSO LIVRE', '#9fe8a0']);
  if (petUp() && G.pet.alpha) out.push(['FERA ALFA', '#ffd27a']);
  if (t.leech) out.push(['SEDE DE SANGUE', '#ff6a6a']);
  if (t.pierce) out.push(['ROMPANTE', '#ffe45a']);
  if (t.chillHit) out.push(['TOQUE GÉLIDO', '#9fe8ff']);
  if (t.frenzy) out.push(['FRENESI', '#ffe45a']);
  if (t.trail) out.push(['RASTRO DE CHAMAS', '#ff9a4a']);
  if (shieldNow() > 0) out.push([`ESCUDO ${shieldNow()}`, '#5ad2ea']);
  if (G.cardArmor) out.push([`+${G.cardArmor} ARMADURA`, '#5ad2ea']);
  if (p.thick) out.push([`PELE GROSSA −${missingSteps()}`, '#d8b48a']);
  if (p.takeMore) out.push([`SOFRE +${p.takeMore}`, '#ff6a5a']);
  if (p.reprisal) out.push(['REPRESÁLIA', '#ffe45a']);
  if (G.parryUp) out.push([`APARAR ${S.parryUp}%`, '#ffe9a0']);
  if (p.thorn) out.push(['MANTO DE CHAMAS', '#ff9a4a']);
  if (p.chill) out.push(['ARMADURA DE GELO', '#9fe8ff']);
  out.push(...weaponEffects());
  return out;
}
