// Recompensas: cadência de cartas e itens dos dois modos e sorteio de itens por faixa.
// Funções puras (sem tela e sem estado), para poderem ser testadas.

// No História, as salas de combate comuns seguem um ciclo de 4: nada, carta de habilidade, item, carta de equipamento.
const CADENCE = [null, 'skill', 'item', 'equip'];

// O que uma sala limpa entrega. `index` é quantas salas comuns já foram limpas no arco.
// A sala dupla dá sempre uma carta de habilidade e um item e fica fora da contagem.
// Habilidade e equipamento saem de sorteios separados: quem limpa o arco inteiro acha as cartas base da classe.
export function storyLoot(roomType, index) {
  if (roomType === 'double') return { skill: true, item: true, equip: false, counts: false };
  if (roomType !== 'fight') return { skill: false, item: false, equip: false, counts: false };
  const kind = CADENCE[index % CADENCE.length];
  return { skill: kind === 'skill', item: kind === 'item', equip: kind === 'equip', counts: true };
}

// No Arcade, cai uma carta a cada `every` salas comuns limpas (a primeira não dá, a segunda dá, e assim por diante),
// alternando entre habilidade e equipamento, a começar pela habilidade.
// A sala dupla dá sempre uma carta de habilidade e fica fora da contagem. `index` é quantas salas comuns já foram limpas na viagem.
export function arcadeLoot(roomType, index, every) {
  if (roomType === 'double') return { skill: true, equip: false, counts: false };
  if (roomType !== 'fight') return { skill: false, equip: false, counts: false };
  const hit = index % every === every - 1, nth = Math.floor(index / every);
  return { skill: hit && nth % 2 === 0, equip: hit && nth % 2 === 1, counts: true };
}

// Chance de um item sorteado ser intermediário (o resto é inicial), por terço do caminho: começo, meio e fim.
export function interChance(point) {
  return point < 1 / 3 ? 0.2 : point < 2 / 3 ? 0.5 : 0.8;
}

// Sorteia uma peça de uma lista: primeiro o espaço do corpo, depois a peça. São muito mais armas que o resto; sem isso, quase só cairia arma.
export function pickPiece(pool, random) {
  if (!pool.length) return null;
  const slots = [...new Set(pool.map((it) => it.sl))], sl = slots[Math.floor(random() * slots.length)], list = pool.filter((it) => it.sl === sl);
  return list[Math.floor(random() * list.length)];
}

// Sorteia um item inicial ou intermediário que o jogador ainda não tem. Sem opção na faixa sorteada, tenta a outra;
// sem nenhuma, devolve null. Itens fortes e épicos nunca saem daqui: eles vêm de chefes e minibosses.
export function rollItem(items, taken, chanceInter, random) {
  const free = (tier) => items.filter((it) => it.tier === tier && !taken.has(it.n));
  let pool = free(random() < chanceInter ? 'intermediario' : 'inicial');
  if (!pool.length) pool = [...free('inicial'), ...free('intermediario')];
  return pickPiece(pool, random);
}


// Faixa de uma carta de equipamento. `third` é o trecho do andar ou do arco (0 = começo, 1 = meio, 2 = fim), `roll` é um
// número de 0 a 100 e `table` são as chances por trecho, na ordem inicial, intermediário, forte e épico.
export function equipTier(third, roll, table) {
  const chances = table[Math.max(0, Math.min(2, third))], names = ['inicial', 'intermediario', 'forte', 'epico'];
  let sum = 0;
  for (let i = 0; i < names.length; i++) { sum += chances[i]; if (roll < sum) return names[i]; }
  return names[0];
}
