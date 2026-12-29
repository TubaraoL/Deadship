// Quem está em cada sala, no navio e na ilha (29/12/2026). Função pura (sem tela e sem estado do jogo), para poder ser testada. `C` é CONFIG_CREW (navio) ou CONFIG_ISLE.
// Ponto do arco que um andar do Arcade imita, para os monstros aparecerem aos poucos lá também.
export const crewPoint = (floor, C) => C.floors[Math.min(floor, C.floors.length) - 1];
// Lista de inimigos de uma sala de peso `n` (quantos inimigos comuns ela teria) no ponto `f` do arco, de 0 a 1.
// No máximo um dos `special`, ou dois em sala grande (`big`), e nunca sem alguém que ataque; um de cada `heavy`, mais um em sala muito cheia; um `single`; e um grupo só de 2 ou 3 Ratos.
export function roomCrew(n, f, C, rnd, big = false) {
  const { special, heavy, single } = C, list = [], count = (ids) => list.filter((k) => ids.includes(k)).length, heavyMax = 1 + (n >= 9 ? 1 : 0);
  let left = n;
  while (left >= 1) {
    const rats = C.third && f >= C.third && left >= 3 * C.weight.rato ? 2 + rnd(2) : 2, weigh = (k) => C.weight[k] * (k === 'rato' ? rats : 1);
    const can = Object.keys(C.odds).filter((k) => f >= (C.from[k] || 0) && weigh(k) <= left && !(k === 'rato' && count(['rato'])) && !(special.includes(k) && (count(special) >= (big ? 2 : 1) || count([k]) || (list.length === count(special) && left - weigh(k) < 1))) && !(heavy.includes(k) && count([k]) >= heavyMax) && !(single.includes(k) && count([k])));
    let r = rnd(can.reduce((a, k) => a + C.odds[k], 0)), i = 0; while (r >= C.odds[can[i]]) r -= C.odds[can[i++]];
    const k = can[i]; for (let j = 0; j < (k === 'rato' ? rats : 1); j++) list.push(k); left -= weigh(k);
  }
  if (left > 0 && rnd(2)) list.push(Object.keys(C.odds)[0]); // sobrou meio peso: metade das vezes vem mais um simples, para a média bater
  return list;
}
