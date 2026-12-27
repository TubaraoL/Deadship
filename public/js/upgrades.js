// Melhorias da vila (Fase 8): o que cada uma faz, quanto custa e como entra numa viagem do Arcade.
// Funções puras (sem tela e sem armazenamento), para poderem ser testadas. Os números ficam em CONFIG_VILA.
import { CONFIG_VILA } from './config.js';

const U = CONFIG_VILA.ups, s = (n, one, many) => `${n} ${n > 1 ? many : one}`;
// `d(n)` descreve o efeito somado de `n` níveis.
export const UPGRADES = [
  { id: 'vida', n: 'Casco Grosso', ic: '❤', d: (n) => `+${n * U.vida.step} de vida máxima` },
  { id: 'forca', n: 'Braço de Remo', ic: '⚔', d: (n) => `+${n * U.forca.step} de ATQ` },
  { id: 'mente', n: 'Olho da Tormenta', ic: '✦', d: (n) => `+${n * U.mente.step} de mana máxima` },
  { id: 'bolsos', n: 'Bolsos Fundos', ic: '⚱', d: (n) => `+${s(n * U.bolsos.step, 'poção', 'poções')} de vida no começo` },
  { id: 'bolsa', n: 'Bolsa Pesada', ic: '◉', d: (n) => `+${n * U.bolsa.step} dobrões no começo` },
  { id: 'baralho', n: 'Cartas na Manga', ic: '♠', d: (n) => `começa com ${s(n * U.baralho.step, 'carta de ação', 'cartas de ação')} da classe` },
  { id: 'folego', n: 'Último Fôlego', ic: '☠', d: (n) => `uma vez por pesadelo, levanta com ${n * U.folego.step}% da vida em vez de cair` },
];
export const upLevel = (ups, id) => Math.min(U[id].cost.length, Math.max(0, Math.floor(Number(ups && ups[id]) || 0)));
export const upMax = (id) => U[id].cost.length;
// Preço do próximo nível; null quando já está no máximo.
export const upCost = (ups, id) => U[id].cost[upLevel(ups, id)] ?? null;
// Compra um nível para o personagem `me` ({ ups, pearls }). Devolve true se deu.
export function buyUp(me, id) {
  const cost = upCost(me.ups, id);
  if (cost == null || me.pearls < cost) return false;
  me.pearls -= cost; me.ups[id] = upLevel(me.ups, id) + 1;
  return true;
}
export function buyKit(me, kind) {
  const K = CONFIG_VILA.kit;
  if (me.kit[kind] >= K.max || me.pearls < K[kind]) return false;
  me.pearls -= K[kind]; me.kit[kind]++;
  return true;
}
// Dobrões negros de um pesadelo que acabou no andar `floor` (o andar em que o herói caiu não conta como concluído).
export function pearlsFor({ floor, rooms }, blockFloors) {
  const C = CONFIG_VILA.pearls, done = Math.max(0, floor - 1);
  return Math.max(0, Math.floor(rooms) || 0) * C.room + done * C.floor + Math.floor(done / blockFloors) * C.block;
}
// Aplica as melhorias e as provisões numa viagem nova. `pool` = cartas de ação que o herói pode ter; `rnd(n)` sorteia de 0 a n-1.
export function applyUps(g, ups, kit, pool, rnd) {
  const h = g.h, v = (id) => upLevel(ups, id) * U[id].step;
  h.max += v('vida'); h.hp = h.max; h.atk += v('forca'); h.manaUp = v('mente');
  g.pots.hp += v('bolsos') + ((kit && kit.hp) || 0); g.pots.mp += (kit && kit.mp) || 0; g.gold += v('bolsa'); g.breath = v('folego');
  const left = [...pool];
  for (let i = 1; i <= v('baralho') && left.length; i++) { const id = left.splice(rnd(left.length), 1)[0]; g.own.push(id); g.hand.skills[i] = id; }
}
