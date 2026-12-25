// Mana (24/12/2026): todas as classes seguem a mesma regra. Ela volta cheia no começo de cada turno do herói, o que sobra se perde, e o
// máximo cresce com o nível. Aqui ficam só as contas, sem estado nem tela; quem aplica é state.js (`syncMana` e `turnMana`).
import { CONFIG_MANA } from './config.js';

// Máximo que vem do nível: `base`, mais 1 a cada `every` níveis, até `top`.
export const levelMana = (level, C = CONFIG_MANA) => Math.min(C.top, C.base + Math.floor((level || 1) / C.every));
// Máximo do herói: nível, mais os itens equipados e as cartas de equipamento da mão, sem passar de `cap`. É sempre recalculado, nunca
// somado aos poucos: por isso as partidas salvas de antes desta regra se acertam sozinhas.
export function maxMana(h, equips, CARDS, C = CONFIG_MANA) {
  let v = levelMana(h.level, C) + (h.manaUp || 0); // manaUp: melhoria da vila, só no Arcade
  for (const it of Object.values(h.eq || {})) v += (it && it.m && it.m.maxMp) || 0;
  for (const id of equips || []) if (id && CARDS[id]) v += CARDS[id].mods.maxMp || 0;
  return Math.max(1, Math.min(C.cap, v));
}
// Oração e Escudo da Fé rendem menos a cada uso na mesma sala. `uses` = quantas vezes a carta já foi usada nela.
export const faded = (value, uses, C = CONFIG_MANA) => Math.ceil((value * C.fade[Math.min(uses, C.fade.length - 1)]) / 100);
