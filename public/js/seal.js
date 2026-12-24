// Selo da Fênix (Fase 5B): o enigma dos dados. Funções puras (sem tela e sem estado), para poderem ser testadas.
// Seis dados de doze faces (os da Fênix) rolam na entrada, e há um número no selo: o jogador escolhe os dados que somam
// exatamente o número. O painel não diz isso: descobrir a regra faz parte do enigma.
// `rnd(n)` devolve um inteiro de 0 a n−1; `S` é CONFIG_SEAL.

// Sorteia o enigma. O número é a soma de alguns dos dados, então sempre existe solução; e nunca é igual a um dado
// sozinho, para a resposta não ser tocar num dado só.
export function rollSeal(die, rnd, S) {
  const dice = Array.from({ length: S.dice }, () => 1 + rnd(die));
  const order = dice.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = rnd(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  let size = S.pick[0] + rnd(S.pick[1] - S.pick[0] + 1);
  const sum = (n) => order.slice(0, n).reduce((total, i) => total + dice[i], 0);
  while (size < dice.length && dice.includes(sum(size))) size++; // todos juntos somam mais que qualquer dado sozinho
  return { die, dice, target: sum(size) };
}

// Soma dos dados escolhidos (`picked` são as posições).
export const sealSum = (seal, picked) => picked.reduce((total, i) => total + seal.dice[i], 0);

// A escolha rompe o selo?
export const sealBroken = (seal, picked) => picked.length > 0 && new Set(picked).size === picked.length && sealSum(seal, picked) === seal.target;

// Uma solução qualquer (as posições dos dados), ou null. Serve para os testes e para mostrar a resposta depois de uma falha.
export function sealSolution(seal) {
  const n = seal.dice.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    const picked = seal.dice.map((_, i) => i).filter((i) => mask & (1 << i));
    if (sealSum(seal, picked) === seal.target) return picked;
  }
  return null;
}
