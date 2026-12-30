// Teste de builds do General: as fases da viagem, a build sugerida em cada uma e as regras do que pode entrar.
// Funções puras (sem tela), para poderem ser testadas. Uma build: { cls, phase, sub, cards: [ids], gear: { w, a, t, b: nomes }, equips: [ids] }.
import { CARDS, skillPool } from './cards.js';
import { OPEN_CLASSES, classOpen } from './classes.js';
import { ITEMS, ITEM_BY_NAME, SLOTS, itemFits } from './items.js';
import { SUBS, subsOf } from './subclasses.js';

// level = nível do herói; die = dado; floor = andar do pesadelo que dá a força dos inimigos; hand = cartas além da principal.
export const PHASES = {
  comeco: { n: 'Começo', level: 1, die: 6, floor: 1, hand: 2, sub: false },
  meio: { n: 'Meio', level: 10, die: 8, floor: 6, hand: 3, sub: true },
  fim: { n: 'Fim', level: 16, die: 12, floor: 13, hand: 3, sub: true },
};
const GEAR = {
  comeco: { warrior: { w: 'Faca de Cozinha' }, archer: { w: 'Arco de Vime' }, mage: { w: 'Galho de Mangue' } },
  meio: { warrior: { w: 'Sabre Enferrujado', a: 'Cota de Escamas' }, archer: { w: 'Arco Longo de Convés', a: 'Casaco de Oficial' }, mage: { w: 'Cajado de Lampião', a: 'Túnica do Cartógrafo' } },
  fim: { warrior: { w: 'Cutelo do Capitão', a: 'Couraça de Abordagem' }, archer: { w: 'Arco de Costela', a: 'Capa de Névoa' }, mage: { w: 'Cajado do Trovão', a: 'Sobretudo do Almirante' } },
};
const COMMON = { comeco: {}, meio: { t: 'Medalhão do Imediato', b: 'Botas de Convés' }, fim: { t: 'Dobrão Amaldiçoado', b: 'Botas de Maré' } };
const HAND = {
  warrior: ['golpe_pesado', 'escudo_madeira'], archer: ['tiro_certeiro', 'passo_rapido'], mage: ['escudo_arcano', 'meditar'],
  barbaro: ['cravar_machado', 'rompante', 'pele_grossa'], templario: ['golpe_circular', 'represalia', 'martelo_justica'],
  cacador: ['atacar', 'flecha_sangrenta', 'uivo'], patrulheiro: ['armadilha_espinhos', 'rede', 'flecha_explosiva'],
  fogo: ['faisca', 'propagar', 'explosao_chamas'], gelo: ['estilhaco_gelo', 'frio_profundo', 'estilhacar'],
};
export const DUEL = { boneco: 'Boneco que não morre', sala: 'Sala comum', midna: 'Midna', nayru: 'Nayru', luna: 'Luna' };
export const ROOM = ['marujo', 'marujo', 'craca', 'atirador'];
export const DUMMY_TURNS = 10; // o boneco apanha por tantos turnos e o General dá o resultado

export function suggest(cls, phase, sub) {
  const p = PHASES[phase], s = p.sub ? (SUBS[sub]?.cls === cls ? sub : subsOf(cls)[0]) : null;
  return { cls, phase, sub: s, cards: [...HAND[s || cls]], gear: { ...COMMON[phase], ...GEAR[phase][cls] }, equips: [] };
}
// A build na fase pedida: a que o jogador montou, se for daquela fase; senão, a sugerida para a mesma classe e subclasse.
export function fitPhase(raw, phase) { const b = tidy(raw); return b.phase === phase ? b : suggest(b.cls, phase, b.sub); }
export const cardChoices = (b) => skillPool({ classId: b.cls, sub: b.sub });
export const gearChoices = (b, sl) => ITEMS.filter((i) => i.sl === sl && itemFits(i, { classId: b.cls }));
export const equipChoices = () => Object.keys(CARDS).filter((id) => CARDS[id].t === 'equip');
// Deixa só o que vale: o que estiver errado sai, e o que faltar fica vazio.
export function tidy(raw) {
  const o = raw && typeof raw === 'object' ? raw : {}, cls = classOpen(o.cls) ? o.cls : OPEN_CLASSES[0], phase = PHASES[o.phase] ? o.phase : 'comeco', b = suggest(cls, phase, o.sub);
  if (!raw) return b; const pool = cardChoices(b), uniq = (l, ok, n) => [...new Set((Array.isArray(l) ? l : []).filter(ok))].slice(0, n);
  b.cards = uniq(o.cards, (id) => pool.includes(id), PHASES[phase].hand); b.equips = uniq(o.equips, (id) => CARDS[id]?.t === 'equip', 2);
  b.gear = Object.fromEntries(SLOTS.map((sl) => [sl, o.gear?.[sl]]).filter(([sl, n]) => ITEM_BY_NAME[n]?.sl === sl && itemFits(ITEM_BY_NAME[n], { classId: cls })));
  return b;
}
