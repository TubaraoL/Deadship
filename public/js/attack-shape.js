// A forma do ataque básico (28/12/2026). Quase toda arma acerta um alvo só; algumas épicas acertam uma linha, um leque ou as três casas à
// frente. Aqui se decide quais casas e quais inimigos; quem rola os dados é combat.js (heroBasic), um duelo por inimigo. Só o alvo principal,
// o primeiro da lista, contra-ataca.
import { hidden } from './isle.js';
import { H, W } from './map.js';
import { G, foeAt, heroRange } from './state.js';
import { man } from './util.js';
import { armed } from './weapons.js';

const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
// Canhão de Abordagem: dispara no 2º turno da luta e depois a cada 3 (5º, 8º...), no primeiro ataque básico do turno.
export const cannonReady = () => armed('canhao') && G.t % 3 === 1 && !G.wt.fired;

// Casas em linha reta até `n`. Obstáculo barra, a menos que `thru`; inimigo nunca barra.
const line = (n, thru = false) => (at, dx, dy) => {
  const cells = [];
  for (let i = 1; i <= n; i++) { const x = at.x + dx * i, y = at.y + dy * i; if (!inside(x, y) || (!thru && G.obs.has(x + ',' + y))) break; cells.push([x, y]); }
  return cells;
};
// As três casas à frente, lado a lado.
const arc = (at, dx, dy) => [0, 1, -1].map((k) => [at.x + dx + dy * k, at.y + dy + dx * k]);
// Leque de 3 casas de fundo, que abre: 1, 3 e 5 casas de largura.
const fan = (at, dx, dy) => [1, 2, 3].flatMap((i) => Array.from({ length: i * 2 - 1 }, (_, k) => [at.x + dx * i + dy * (k - i + 1), at.y + dy * i + dx * (k - i + 1)]));
// A forma que o ataque básico tem agora, ou null para o comum.
function shape() {
  if (armed('volta', 'faroleterno')) return line(heroRange() + 2);
  if (armed('arcofantasma')) return line(heroRange(), true);
  if (cannonReady()) return line(Math.max(4, heroRange()));
  if (armed('avalanche') && G.wp.ball) return line(99);
  if (armed('ancoranavio')) return arc;
  if (armed('dragaomarinho')) return fan;
  return null;
}
const cellsOf = (s, at, d) => s(at, d[0], d[1]).filter(([x, y]) => inside(x, y) && !G.obs.has(x + ',' + y));

// Quem o ataque acerta: { dir, cells, list }, com o alvo principal primeiro; null se a arma não muda a forma ou se não há ninguém nela.
// Vale a direção da frente; sem ninguém ali, a que acerta mais. `e` exige que ele esteja na lista e o torna o principal. `at` = de onde.
export function aim(e = null, at = G.h) {
  const s = shape(); if (!s) return null;
  const all = D4.map((dir) => {
    const cells = cellsOf(s, at, dir), list = [...new Set(cells.map(([x, y]) => foeAt(x, y)))].filter((o) => o && !o.under && !hidden(o)).sort((a, b) => man(at, a) - man(at, b));
    return { dir, cells, list: e && list.includes(e) ? [e, ...list.filter((o) => o !== e)] : list };
  }).filter((t) => (e ? t.list.includes(e) : t.list.length));
  return all.find((t) => t.dir[0] === G.face[0] && t.dir[1] === G.face[1]) || all.sort((a, b) => b.list.length - a.list.length || man(at, a.list[0]) - man(at, b.list[0]))[0] || null;
}
// Todas as casas que o ataque alcança, para a marca azul do tabuleiro.
export function shapeCells() { const s = shape(); return s ? D4.flatMap((d) => cellsOf(s, G.h, d)).map(([x, y]) => x + ',' + y) : []; }
