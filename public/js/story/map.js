// Modo História: sorteio do mapa de um arco. Função pura (sem tela e sem estado), para poder ser testada.
import { DIRS } from '../data/map.js';

// O navio do História é comprido: uma grade de `cols` x 3, como dois mapas do Arcade emendados.
// Entrada na proa (esquerda), chefe na popa (direita). Cada metade tem uma loja, um descanso e uma sala dupla.
export function genStoryMap(rnd, S) {
  const cols = S.COLS, half = cols / 2, start = '0,1', boss = `${cols - 1},1`;
  let cells = new Set();
  for (let r = 0; r < 3; r++) for (let c = 0; c < cols; c++) if (r === 1 || (c > 0 && c < cols - 1)) cells.add(`${c},${r}`);
  const col = (k) => Number(k.split(',')[0]);
  const connected = (set) => {
    const queue = [start], seen = new Set(queue);
    while (queue.length) {
      const [c, r] = queue.shift().split(',').map(Number);
      for (const d of DIRS) { const k = `${c + d[0]},${r + d[1]}`; if (set.has(k) && !seen.has(k)) { seen.add(k); queue.push(k); } }
    }
    return seen.size === set.size;
  };
  // Tira salas de cada metade até o tamanho sorteado, sem nunca partir o mapa em dois.
  for (const first of [0, half]) {
    const inHalf = (k) => col(k) >= first && col(k) < first + half;
    const target = S.HALF_ROOMS[0] + rnd(S.HALF_ROOMS[1] - S.HALF_ROOMS[0] + 1);
    for (let tries = 0; tries < 400; tries++) {
      const mine = [...cells].filter(inHalf);
      if (mine.length <= target) break;
      const k = mine[rnd(mine.length)];
      if (k === start || k === boss) continue;
      const without = new Set(cells); without.delete(k);
      if (connected(without)) cells = without;
    }
  }
  // Salas de apoio: uma de cada tipo por metade, longe da entrada quando houver escolha.
  const type = {};
  for (const first of [0, half]) {
    const free = [...cells].filter((k) => col(k) >= first && col(k) < first + half && k !== start && k !== boss);
    for (let i = free.length - 1; i > 0; i--) { const j = rnd(i + 1); [free[i], free[j]] = [free[j], free[i]]; }
    const take = (kind, from) => {
      const k = free.find((x) => !type[x] && col(x) - first >= from) || free.find((x) => !type[x]);
      if (k) type[k] = kind;
    };
    take('shop', 2); take('rest', 3); take('double', 2);
  }
  const rooms = {};
  let combat = 0;
  for (const k of cells) {
    const t = k === start ? 'start' : k === boss ? 'boss' : type[k] || 'fight';
    if (t === 'fight' || t === 'double') combat++;
    rooms[k] = { t, cleared: t !== 'fight' && t !== 'boss' && t !== 'double' };
  }
  return { rooms, start, boss, combat };
}
