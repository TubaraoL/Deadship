// Ferramentas comuns aos efeitos das cartas de ação (cards/warrior.js, cards/archer.js e cards/mage.js).
// Uma carta é uma função `(c) => boolean`: recebe os dados da carta, faz o efeito e devolve true se foi usada.
// Quem paga a mana é a própria carta, com `pay(c)`, depois de conferir que há alvo; assim, carta sem alvo não gasta nada.
import { CONFIG_MANA } from '../config.js';
import { areaHit, foesAdj, rangedTarget, skillHit, slideUnit } from '../combat.js';
import { hazardHit, H, W } from '../map.js';
import { fl } from '../render.js';
import { faded } from '../mana.js';
import { snd } from '../sound.js';
import { G, L, atkNow, cardReady } from '../state.js';
import { covers, man, sizeOf, toward } from '../util.js';
import { cardRange, healHero, seesThrough } from '../weapons.js';

export const pay = (c) => { G.h.mp -= c.cost; };
// Encadear, a passiva do Mago: da segunda carta do turno em diante, o multiplicador das cartas de dano sobe. A carta em uso só entra em
// G.used depois de resolvida, então a primeira do turno não conta com ela mesma.
export const chaining = () => G.h.classId === 'mage' && Object.keys(G.used).length > 0;
// Dano de uma carta: o multiplicador sobre o ATQ atual do herói, arredondado para cima.
export const dmg = (mult) => Math.max(1, Math.ceil(atkNow() * (mult + (chaining() ? CONFIG_MANA.chain : 0))));
// Carta que perde força a cada uso na mesma sala (G.uses, zerado ao entrar): devolve o valor deste uso e conta mais um.
export function fade(id, value) { const n = G.uses[id] || 0; G.uses[id] = n + 1; return faded(value, n); }
// Há outra carta da mão por usar neste turno? É o que torna útil uma carta que só dá mana.
export const moreCards = (id) => G.hand.skills.some((o) => o !== id && cardReady(o));
// A carta não pôde ser usada: avisa no registro e não gasta nada.
export const none = (c, why) => { if (G.echo) return false; snd('ui-negado'); L(`${c.n}: ${why}`); return false; };
// Inimigos que podem ser atingidos (quem está debaixo da terra ou no ar fica fora).
export const foes = () => G.es.filter((e) => !e.under);
// Inimigo encostado: o que está na frente do herói, senão o de menos vida.
export function adjTarget() {
  const list = foesAdj();
  if (!list.length) return null;
  return list.find((e) => covers(e, G.h.x + G.face[0], G.h.y + G.face[1])) || list.sort((a, b) => a.hp - b.hp)[0];
}
// Inimigo em linha reta, a até `range` casas: o que está na frente, senão o mais perto.
export const lineTarget = (range) => rangedTarget(range, seesThrough());
// O alvo de uma carta em linha reta, com o alcance que ela tem agora (a arma pode somar).
export const cardTarget = (id) => lineTarget(cardRange(id));
// Distância contando as diagonais (1 = uma das 8 casas em volta), de unidade a unidade.
const gap = (a, sa, b, sb) => (a > b + sb - 1 ? a - (b + sb - 1) : b > a + sa - 1 ? b - (a + sa - 1) : 0);
export const cheb = (a, b) => Math.max(gap(a.x, sizeOf(a), b.x, sizeOf(b)), gap(a.y, sizeOf(a), b.y, sizeOf(b)));
// Inimigos a até `r` casas (sem diagonais) e inimigos nas 8 casas em volta de uma unidade.
export const within = (u, r) => foes().filter((e) => e !== u && man(u, e) <= r);
export const around8 = (u) => foes().filter((e) => e !== u && cheb(u, e) <= 1);
export const beside = (u) => foes().filter((e) => e !== u && man(u, e) === 1);
// Casas para a prévia: as que uma unidade ocupa, as que ficam a até `r` casas dela (sem diagonais) e as 8 em volta. As duas
// últimas não contam as casas da própria unidade nem os obstáculos, e usam as mesmas distâncias de `within` e `around8`.
const cellsIf = (ok) => { const list = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!G.obs.has(x + ',' + y) && ok({ x, y })) list.push([x, y]); return list; };
export const body = (u) => cellsIf((c) => covers(u, c.x, c.y));
export const cellsNear = (u, r) => cellsIf((c) => !covers(u, c.x, c.y) && man(u, c) <= r);
export const cells8 = (u) => cellsIf((c) => !covers(u, c.x, c.y) && cheb(u, c) <= 1);
// Cura o herói, sem passar do máximo. Devolve o quanto curou.
export function heal(v, label) {
  const h = G.h, got = healHero(v);
  if (got) { snd('cura', { delay: 0.12 }); fl(h, '+' + got, '#5aff7a'); L(`${label}: +${got} de vida.`); }
  return got;
}
// Empurra um inimigo `n` casas. Quem ocupa 4 casas não é empurrado. Devolve quantas casas ele andou.
export function push(e, dx, dy, n) {
  if (!G.es.includes(e) || sizeOf(e) > 1 || (!dx && !dy)) return 0;
  const moved = slideUnit(e, dx, dy, n);
  if (moved) { fl(e, 'EMPURRÃO', '#ffe0a0'); hazardHit(e); }
  return moved;
}
// Direção do herói para um inimigo, num eixo só (o de maior distância): é para onde o empurrão vai.
export function away(e) {
  const h = G.h, [dx, dy] = toward(h, e);
  return Math.abs(e.x - h.x) >= Math.abs(e.y - h.y) ? [dx || 0, dx ? 0 : dy] : [dy ? 0 : dx, dy || 0];
}
// Golpe num alvo (com o herói investindo ou atirando) e golpe em vários de uma vez.
export const strike = (e, mult, label, ranged = false) => skillHit(e, dmg(mult), label, ranged);
export function sweep(list, mult, label) { let total = 0; for (const e of [...list]) if (G.es.includes(e)) total += areaHit(e, dmg(mult), label); return total; }
