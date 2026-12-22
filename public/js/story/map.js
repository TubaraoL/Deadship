// Modo História: sorteio do mapa de um arco. Função pura (sem tela e sem estado), para poder ser testada.
import { DIRS } from '../data/map.js';

// O navio do História é comprido: uma grade de `cols` x 3, como dois mapas do Arcade emendados.
// Entrada na proa (esquerda), chefe na popa (direita). Cada metade tem uma loja, um descanso e uma sala dupla.
// A popa é fixa e em linha: a porta trancada é a entrada da Loja final, e só por ela se chega ao chefe.
// `minis` são os minibosses do arco: um em cada terço do navio, em ordem sorteada, no lugar de uma sala de combate.
export function genStoryMap(rnd, S, minis = []) {
  const cols = S.COLS, half = cols / 2, start = '0,1', boss = `${cols - 1},1`, gate = `${cols - 2},1`;
  let cells = new Set();
  for (let r = 0; r < 3; r++) for (let c = 0; c < cols - 2; c++) if (r === 1 || c > 0) cells.add(`${c},${r}`);
  cells.add(gate); cells.add(boss);
  const fixed = new Set([start, gate, boss]);
  const col = (k) => Number(k.split(',')[0]);
  const shuffled = (list) => { for (let i = list.length - 1; i > 0; i--) { const j = rnd(i + 1); [list[i], list[j]] = [list[j], list[i]]; } return list; };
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
      if (fixed.has(k)) continue;
      const without = new Set(cells); without.delete(k);
      if (connected(without)) cells = without;
    }
  }
  const type = { [gate]: 'shop' }, miniAt = {};
  // Minibosses primeiro, para nunca faltar sala: um por terço, de preferência longe da primeira porta do jogador.
  const third = cols / 3, order = shuffled([...minis]);
  order.forEach((id, i) => {
    const mine = shuffled([...cells].filter((k) => !fixed.has(k) && !type[k] && col(k) >= i * third && col(k) < (i + 1) * third));
    const k = mine.find((x) => col(x) > 1) || mine[0];
    if (k) { type[k] = 'mini'; miniAt[k] = id; }
  });
  // Salas de apoio: uma de cada tipo por metade. Na primeira, longe da entrada quando houver escolha;
  // na segunda, a loja fica longe da Loja final.
  const prefer = [{ shop: (c) => c >= 2, rest: (c) => c >= 3, double: (c) => c >= 2 }, { shop: (c) => c <= 1, rest: (c) => c >= 2, double: (c) => c >= 1 }];
  [0, half].forEach((first, h) => {
    const free = shuffled([...cells].filter((k) => col(k) >= first && col(k) < first + half && !fixed.has(k)));
    for (const kind of ['shop', 'rest', 'double']) {
      const k = free.find((x) => !type[x] && prefer[h][kind](col(x) - first)) || free.find((x) => !type[x]);
      if (k) type[k] = kind;
    }
  });
  const rooms = {};
  let combat = 0;
  for (const k of cells) {
    const t = k === start ? 'start' : k === boss ? 'boss' : type[k] || 'fight';
    if (t === 'fight' || t === 'double' || t === 'mini') combat++;
    rooms[k] = { t, cleared: t !== 'fight' && t !== 'boss' && t !== 'double' && t !== 'mini' };
    if (t === 'mini') rooms[k].mini = miniAt[k];
    if (k === gate) rooms[k].lock = 1; // a entrada desta sala só abre com todos os minibosses derrotados
  }
  return { rooms, start, boss, gate, combat };
}
