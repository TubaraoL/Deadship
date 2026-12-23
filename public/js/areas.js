// Ataques em área das minibosses XABLAU!! (Fase 5A): que casas cada um marca no chão.
// Funções puras (sem tela e sem estado), para poderem ser testadas. `hero` e `foe` são {x, y}; W e H são o tamanho da sala.
// As casas são escolhidas no aviso, um turno antes, e não seguem o herói.
const key = (x, y) => x + ',' + y;

// Maré (Midna): a fileira do herói e as vizinhas, `side` para cima e para baixo, na largura toda da sala.
// Junto da parede a faixa fica menor em vez de escorregar para dentro, para a saída nunca custar mais do que no meio da sala.
export function tideCells(hero, W, H, side = 1) {
  const cells = [];
  for (let y = Math.max(0, hero.y - side); y <= Math.min(H - 1, hero.y + side); y++) for (let x = 0; x < W; x++) cells.push(key(x, y));
  return cells;
}

// Rajada (Nayru): a fileira ou a coluna do herói, a que estiver mais perto dela, de parede a parede.
// As casas vêm na ordem do voo: ela entra pela ponta mais próxima e sai pela outra.
export function gustCells(foe, hero, W, H) {
  const row = Math.abs(foe.y - hero.y) <= Math.abs(foe.x - hero.x), n = row ? W : H, at = row ? foe.x : foe.y;
  const cells = Array.from({ length: n }, (_, i) => (row ? key(i, hero.y) : key(hero.x, i)));
  return at > (n - 1) / 2 ? cells.reverse() : cells;
}

// Tremor (Luna): o quadrado em volta da casa em que o herói estava quando ela mergulhou. A primeira casa é o centro.
export function tremorCells(hero, W, H, side = 1) {
  const cells = [key(hero.x, hero.y)];
  for (let y = hero.y - side; y <= hero.y + side; y++) for (let x = hero.x - side; x <= hero.x + side; x++) {
    if (x >= 0 && y >= 0 && x < W && y < H && (x !== hero.x || y !== hero.y)) cells.push(key(x, y));
  }
  return cells;
}
