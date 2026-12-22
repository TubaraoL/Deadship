// Arcade: sorteio do mapa de um ciclo. Funções puras (sem tela e sem estado), para poderem ser testadas.
import { DIRS, TPL } from './data/map.js';

// Todas as salas de `cells` são alcançáveis a partir de `start`?
function reachesAll(cells, start) {
  const queue = [start], seen = new Set(queue);
  while (queue.length) {
    const [c, r] = queue.shift().split(',').map(Number);
    for (const d of DIRS) { const k = `${c + d[0]},${r + d[1]}`; if (cells.has(k) && !seen.has(k)) { seen.add(k); queue.push(k); } }
  }
  return seen.size === cells.size;
}

// Salas "laterais": tirando a sala do mapa, todas as outras continuam alcançáveis. Uma sala assim nunca é passagem obrigatória.
export function sideRooms(cells, start, candidates) {
  return candidates.filter((k) => { const without = new Set(cells); without.delete(k); return reachesAll(without, start); });
}

// Mapa de 6 x 3 com 10 a 14 salas: entrada, chefe, uma loja, um descanso, sala(s) dupla(s) e combates.
// Com `mini`, uma sala de combate lateral vira a sala do miniboss do ciclo: o jogador nunca é obrigado a passar por ela.
// Se o sorteio não deixar nenhuma sala lateral livre, o mapa é sorteado de novo.
export function genArcadeMap(rnd, C, mini) {
  const start = '0,1', boss = '5,1', col = (k) => Number(k.split(',')[0]);
  for (let attempt = 0; ; attempt++) {
    let cells = new Set();
    TPL.forEach((row, r) => row.forEach((v, c) => v && cells.add(`${c},${r}`)));
    const target = 10 + rnd(5);
    for (let tries = 0; tries < 400 && cells.size > target; tries++) {
      const k = [...cells][rnd(cells.size)];
      if (k === start || k === boss) continue;
      const without = new Set(cells); without.delete(k);
      if (reachesAll(without, start)) cells = without;
    }
    const mid = [...cells].filter((k) => k !== start && k !== boss);
    for (let i = mid.length - 1; i > 0; i--) { const j = rnd(i + 1); [mid[i], mid[j]] = [mid[j], mid[i]]; }
    const shop = mid.find((k) => col(k) === 2 || col(k) === 3) || mid[0];
    const rest = mid.find((k) => k !== shop && col(k) >= 3) || mid.find((k) => k !== shop);
    const doubles = mid.filter((k) => k !== shop && k !== rest && col(k) >= 2).slice(0, C.DOUBLE_ROOMS);
    const plain = mid.filter((k) => k !== shop && k !== rest && !doubles.includes(k));
    let miniRoom = null;
    if (mini) {
      const side = sideRooms(cells, start, plain);
      if (!side.length && attempt < 60) continue;
      miniRoom = side.length ? side[rnd(side.length)] : null;
    }
    const rooms = {};
    for (const k of cells) {
      const t = k === start ? 'start' : k === boss ? 'boss' : k === shop ? 'shop' : k === rest ? 'rest' : k === miniRoom ? 'mini' : doubles.includes(k) ? 'double' : 'fight';
      rooms[k] = { t, cleared: t !== 'fight' && t !== 'boss' && t !== 'double' && t !== 'mini' };
      if (t === 'mini') rooms[k].mini = mini;
    }
    return { rooms, start, boss };
  }
}
