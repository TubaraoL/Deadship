// Estados que as cartas põem nos inimigos (Fase 6.5): queimadura, sangramento, cego, preso, atordoado, congelado, lento,
// marcado e vulnerável. Funções puras (sem tela e sem estado do jogo), para poderem ser testadas.
// `S` é CONFIG_STATES. Um inimigo é `{x, y, size, boss, mini, rng, ...}`; os estados ficam nele:
//   burn / bleed = {dmg, turns}   dano no fim de cada fase inimiga
//   poison       = {dmg, turns}   o mesmo, mas começa em `dmg` e cada nova aplicação soma 1, até `cap` (só as armas envenenam)
//   blind        = turnos         ataca com desvantagem e, se luta à distância, só alcança a casa ao lado (`rng0` guarda o alcance)
//   root         = turnos         ataca, mas não anda
//   stun, stunK  = turnos, tipo   perde o turno; `stunK` é 'stun' (atordoado) ou 'ice' (congelado). Sem `stunK` é a dança do Bardo
//   noStun       = turnos         acabou de perder um turno assim: imune a atordoar e congelar no turno seguinte (ai.js põe 2, porque a contagem do
//                                 fim da mesma fase já tira 1)
//   slow         = {pct, turns}   movimento reduzido
//   mark, vuln   = turnos         marcado pelo Caçador; vulnerável (leva mais dano)
//   cow          = turnos         acuado pelo uivo do lobo: ataca com desvantagem
import { man } from './util.js';

// Chefes e minibosses: imunes a atordoamento e a cego; no lugar de presos ou congelados, ficam lentos.
export const tough = (e) => !!(e.boss || e.mini);

// Põe um estado no inimigo. Devolve o estado que ficou de fato ('burn', 'bleed', 'blind', 'root', 'stun', 'ice', 'slow',
// 'mark' ou 'vuln') ou null, se ele é imune. Repetir um estado renova a duração, sem somar o dano, a menos que a arma mande somar
// (`o.add` por aplicação, até `o.cap`: Arco da Hemorragia e Grimório Proibido).
export function applyState(e, kind, o, S) {
  const turns = o.turns || 1;
  if (kind === 'burn' || kind === 'bleed') {
    const dmg = o.dmg || S[kind], was = e[kind];
    e[kind] = { dmg: Math.max(dmg, was ? was.dmg : 0, was && o.add ? Math.min(o.cap, was.dmg + o.add) : 0), turns: Math.max(turns, was ? was.turns : 0) };
    return kind;
  }
  if (kind === 'poison') { e.poison = { dmg: e.poison ? Math.max(e.poison.dmg, Math.min(o.cap || 1, e.poison.dmg + 1)) : o.dmg || 1, turns: Math.max(turns, e.poison ? e.poison.turns : 0) }; return kind; }
  if (kind === 'blind') {
    if (tough(e)) return null;
    e.blind = Math.max(e.blind || 0, turns);
    if (e.rng > 1 && e.rng0 == null) { e.rng0 = e.rng; e.rng = 1; }
    return 'blind';
  }
  if ((kind === 'stun' && tough(e)) || ((kind === 'stun' || kind === 'ice') && e.noStun > 0)) return null;
  if ((kind === 'root' || kind === 'ice') && tough(e)) return applyState(e, 'slow', { turns }, S);
  if (kind === 'root') { e.root = Math.max(e.root || 0, turns); return 'root'; }
  if (kind === 'stun' || kind === 'ice') { e.stun = Math.max(e.stun || 0, turns); e.stunK = kind; return kind; }
  if (kind === 'slow') {
    const pct = o.pct || S.slowPct, was = e.slow;
    e.slow = { pct: Math.max(pct, was ? was.pct : 0), turns: Math.max(turns, was ? was.turns : 0) };
    if (!was) e.mvCarry = 0; // renovar o lento não apaga a fração de passo já guardada: senão quem tem 1 de movimento nunca mais andaria
    return 'slow';
  }
  if (kind === 'mark' || kind === 'vuln' || kind === 'cow') { e[kind] = Math.max(e[kind] || 0, turns); return kind; }
  return null;
}

// O inimigo tem algum estado negativo? (É o que a Emboscada do Patrulheiro e a Tempestade de Flechas procuram.)
export const hindered = (e) => !!(e.slow || e.blind > 0 || e.root > 0 || e.bleed || e.burn || e.poison || (e.stun > 0 && e.stunK));

// Fim da fase inimiga: o dano por rodada e a contagem das durações. Devolve os danos, na ordem em que acontecem,
// como [{e, dmg, kind}], com kind 'burn', 'bleed', 'poison' ou 'spread'; quem chama aplica e mostra.
// `spread` liga a Combustão do Mago de Fogo: quem termina o turno ao lado de um inimigo queimando leva `S.burnSpread`,
// uma vez só, e não pega fogo. Quem já está queimando não leva o dano do vizinho.
export function tickStates(es, S, { spread = false } = {}) {
  const hits = [], burning = es.filter((e) => e.burn);
  if (spread) for (const e of es) if (!e.burn && !e.under && burning.some((b) => !b.under && man(e, b) === 1)) hits.push({ e, dmg: S.burnSpread, kind: 'spread' });
  for (const e of es) {
    for (const kind of ['burn', 'bleed', 'poison']) {
      if (!e[kind]) continue;
      hits.push({ e, dmg: e[kind].dmg, kind });
      if (--e[kind].turns <= 0) delete e[kind];
    }
    if (e.blind > 0 && --e.blind <= 0) { delete e.blind; if (e.rng0 != null) { e.rng = e.rng0; delete e.rng0; } }
    for (const kind of ['root', 'mark', 'vuln', 'cow', 'noStun']) if (e[kind] > 0 && --e[kind] <= 0) delete e[kind];
    if (!(e.stun > 0)) delete e.stunK;
  }
  return hits;
}

// Caminho mais curto de `from` até `to`, casa a casa, sem a casa de partida. `blocked(x, y)` diz se uma casa não pode ser pisada.
// Devolve [] se não há caminho. Serve para saber por onde o inimigo passa e, assim, em qual armadilha ele pisa primeiro.
export function pathCells(from, to, blocked, W, H) {
  const key = (x, y) => x + ',' + y, start = key(from[0], from[1]), goal = key(to[0], to[1]);
  if (start === goal) return [];
  const prev = { [start]: null }, queue = [[from[0], from[1]]];
  while (queue.length) {
    const [x, y] = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = key(nx, ny);
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || k in prev || (k !== goal && blocked(nx, ny))) continue;
      prev[k] = key(x, y);
      if (k === goal) {
        const path = [];
        for (let c = k; c !== start; c = prev[c]) path.unshift(c.split(',').map(Number));
        return path;
      }
      queue.push([nx, ny]);
    }
  }
  return [];
}

// Casas a que se chega andando a partir de `from`, como um Set de 'x,y' (com a de partida). `blocked(x, y)` como em pathCells.
export function openCells(from, blocked, W, H) {
  const seen = new Set([from[0] + ',' + from[1]]), queue = [from];
  while (queue.length) {
    const [x, y] = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen.has(k) || blocked(nx, ny)) continue;
      seen.add(k); queue.push([nx, ny]);
    }
  }
  return seen;
}

// Posição, no caminho, da primeira casa com armadilha; -1 se o caminho não passa por nenhuma.
export const firstTrap = (path, traps) => path.findIndex(([x, y]) => traps.some((t) => t.x === x && t.y === y));

// Passiva do Guerreiro (e das subclasses dele): cercado por `min` ou mais inimigos encostados, o contra-ataque causa dano inteiro.
export const surrounded = (h, foes, min) => foes.filter((e) => !e.under && man(e, h) === 1).length >= min;
