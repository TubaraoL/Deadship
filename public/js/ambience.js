// O ambiente de cada lugar. Uma conferida a cada meio segundo basta: quem faz a passagem de um para o outro é sound.js.
import { cutActive } from './screens/cutscene.js';
import { finaleOpen } from './screens/finale.js';
import { G, placeOf } from './state.js';
import { stageOf } from './theme.js';
import { V, curse } from './vila.js';
import { ambience } from './sound.js';

// [som, volume] do lugar em que o jogador está; null = silêncio (derrota, fim de arco e o final).
export function placeSound() {
  if (finaleOpen()) return null;
  if (G) {
    if (G.over) return null;
    const r = G.rooms[G.cur], isle = placeOf() === 2, look = r.look || 0;
    if (r.t === 'shop') return ['amb-loja', 1];
    if (G.es.length && (r.t === 'boss' || r.t === 'mini')) return ['amb-chefe', 1];
    if (isle) return stageOf(look) ? ['amb-ilha-fogo', 0.5 + 0.5 * look] : ['amb-ilha', 1];
    return stageOf(look) ? ['amb-navio-maldito', 1] : ['amb-navio', 1];
  }
  if (V) return [['praca', 'mercado', 'patio'].includes(V.place) ? ['amb-praca', 'amb-praca-1', 'amb-praca-2'][curse()] : 'amb-' + V.place, 1];
  return ['amb-porto', 0.6]; // tela inicial
}
if (globalThis.AudioContext) setInterval(() => { const p = placeSound(); if (p) ambience(p[0], p[1] * (cutActive() ? 0.25 : 1)); else ambience(null); }, 500); // na cena, quem fala é ela
