// Recompensas: cadência de cartas e itens do Modo História e sorteio de itens por faixa.
// Funções puras (sem tela e sem estado), para poderem ser testadas.

// No História, as salas de combate comuns seguem um ciclo de 4: nada, carta, item, carta.
const CADENCE = [null, 'card', 'item', 'card'];

// O que uma sala limpa entrega. `index` é quantas salas comuns já foram limpas no arco.
// A sala dupla dá sempre uma carta e um item e fica fora da contagem.
export function storyLoot(roomType, index) {
  if (roomType === 'double') return { card: true, item: true, counts: false };
  if (roomType !== 'fight') return { card: false, item: false, counts: false };
  const kind = CADENCE[index % CADENCE.length];
  return { card: kind === 'card', item: kind === 'item', counts: true };
}

// Chance de um item sorteado ser intermediário (o resto é inicial), por terço do caminho: começo, meio e fim.
export function interChance(point) {
  return point < 1 / 3 ? 0.2 : point < 2 / 3 ? 0.5 : 0.8;
}

// Sorteia um item inicial ou intermediário que o jogador ainda não tem. Sem opção na faixa sorteada, tenta a outra;
// sem nenhuma, devolve null. Itens fortes e épicos nunca saem daqui: eles vêm de chefes e minibosses.
export function rollItem(items, taken, chanceInter, random) {
  const free = (tier) => items.filter((it) => it.tier === tier && !taken.has(it.n));
  let pool = free(random() < chanceInter ? 'intermediario' : 'inicial');
  if (!pool.length) pool = [...free('inicial'), ...free('intermediario')];
  return pool.length ? pool[Math.floor(random() * pool.length)] : null;
}
