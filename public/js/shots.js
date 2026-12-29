// Disparos em jogo: põe o projétil no ar (render.js desenha) e diz quando ele chega. Quem chama espera esse tempo para causar o dano.
import { SHOTS, basicShot, flightMs, foeShot } from './art/projectiles.js';
import { fx } from './render.js';
import { G } from './state.js';
import { mid, sleep } from './util.js';
import { weaponShot } from './weapons.js';
import { cannonReady } from './attack-shape.js';

const HIT_MS = 280;
export const shotOf = (u) => (u === G.h ? weaponShot() || basicShot(u) : foeShot(u));
// O choque de um projétil num alvo.
export const hitAt = (id, u, delay = 0, card) => fx({ k: 'hit', id, card, x: mid(u, 'x'), y: mid(u, 'y'), d: HIT_MS, delay });
// Dispara o projétil `id` de `from`, um para cada item de `list`: {to: unidade ou casa, fall: cai do alto, delay: atraso em ms,
// hit: false = sem choque na chegada, also: outros que levam o choque}. `card` = a carta que disparou, para o som. Devolve em quantos ms o último que causa efeito chega.
export function launch(id, from, list, card) {
  let last = 0;
  for (const o of list) {
    const x0 = mid(from, 'x'), y0 = mid(from, 'y'), x1 = mid(o.to, 'x'), y1 = mid(o.to, 'y'), delay = o.delay || 0, fall = !!(o.fall || SHOTS[id].fall), d = flightMs(Math.hypot(x1 - x0, y1 - y0), fall);
    fx({ k: 'proj', id, card, x0, y0, x1, y1, fall, d, delay, mute: o.mute });
    if (o.hit !== false) hitAt(id, o.to, delay + d, card);
    for (const u of o.also || []) hitAt(id, u, delay + d, card);
    if (o.hit !== false || o.also) last = Math.max(last, delay + d);
  }
  return last;
}
// Ataque básico a distância: o projétil de `a` voa até `d`. O choque fica para o duelo, que sabe se o golpe acertou.
// Devolve false se a viagem mudou enquanto ele voava. O tiro do Canhão de Abordagem é mudo aqui: ele soa com o pavio, em heroBasic.
export async function fly(a, d) { const g = G; launch(shotOf(a), a, [{ to: d, hit: false, mute: a === g.h && cannonReady() }]); await sleep(flightMs(Math.hypot(mid(d, 'x') - mid(a, 'x'), mid(d, 'y') - mid(a, 'y')))); return G === g && !G.over; }
// O Machado que Sempre Volta: do último alvo até a mão. Devolve false se a viagem mudou no caminho.
export async function throwBack(from) { const g = G, x = mid(from, 'x') - G.h.x, y = mid(from, 'y') - G.h.y; launch(shotOf(G.h), from, [{ to: G.h, hit: false }]); await sleep(flightMs(Math.hypot(x, y))); return G === g && !G.over; }
