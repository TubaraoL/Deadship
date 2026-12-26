// Mana (24/12/2026): todas as classes seguem a mesma regra. Ela volta cheia no começo de cada turno do herói, o que sobra se perde, e o
// máximo cresce com o nível. Aqui ficam só as contas, sem estado nem tela; quem aplica é state.js (`syncMana` e `turnMana`).
import { CONFIG_MANA } from './config.js';

// Máximo que vem do nível: `base`, mais 1 a cada `every` níveis, até `top`.
export const levelMana = (level, C = CONFIG_MANA) => Math.min(C.top, C.base + Math.floor((level || 1) / C.every));
// Máximo do herói: nível, mais a melhoria da vila, sem passar de `cap`. Nem item nem carta mexem nele. É sempre recalculado, nunca
// somado aos poucos: por isso as partidas salvas de antes desta regra se acertam sozinhas.
export const maxMana = (h, C = CONFIG_MANA) => Math.min(C.cap, levelMana(h.level, C) + (h.manaUp || 0)); // manaUp: melhoria da vila, só no Arcade
// Recarga: a carta usada fica fora por `turns` turnos. G.cd guarda quanto falta; cada começo de turno do herói desconta 1.
export function coolDown(cd) { const l = {}; for (const id in cd) if (cd[id] > 1) l[id] = cd[id] - 1; return l; }
// Oração e Escudo da Fé rendem menos a cada uso na mesma sala. `uses` = quantas vezes a carta já foi usada nela.
export const faded = (value, uses, C = CONFIG_MANA) => Math.ceil((value * C.fade[Math.min(uses, C.fade.length - 1)]) / 100);
