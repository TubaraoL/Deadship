// Calcula os sons fora da tela, para o jogo não engasgar. sound.js manda nomes; cada um volta pronto. O que é pedido por último passa na frente.
import { SOUNDS } from './data/sounds.js';
import { soundOf } from './synth.js';

const queue = []; let busy = false;
function next() {
  const id = queue.shift(); if (!id) { busy = false; return; }
  const x = soundOf(SOUNDS[id]); postMessage({ id, x }, [x.buffer]); setTimeout(next, 0); // devolve a vez, para um pedido urgente entrar
}
onmessage = ({ data }) => { if (typeof data === 'string') queue.unshift(data); else queue.push(...data); if (!busy) { busy = true; next(); } };
