// Tema do tabuleiro: os efeitos por cima do cenário e algumas cores, calculados a partir do lugar (1 = o navio, 2 = a ilha) e de um
// nível que vai de 0 (lugar são) a 1 (máximo, a sala do chefe). No navio o nível é a maldição (Fase 4); na ilha, a
// queimada (Fase 5). Funções puras (sem tela e sem estado), para poderem ser testadas.
// O cenário em si (piso, paredes, portas, obstáculos) é o conjunto de peças da sala, em art/sala.js, que troca de versão nos mesmos terços
// (stageOf). O que o tema NÃO muda: herói, inimigos, itens, cartas, minimapa e as marcações de alcance e de ameaça.

// Mistura duas cores '#rrggbb'; t = 0 devolve a primeira e t = 1, a segunda.
export function mix(a, b, t) {
  const ch = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('');
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');

// ---- O navio (Arco 1). SANE é o navio como sempre foi; CURSED é o navio fantasma, de luzes em ciano e brilho roxo.
// spike e spikeIdle = os espinhos, armados e parados; glow = o brilho em volta do tabuleiro.
export const SANE = { spike: '#a9b3be', spikeIdle: '#2a1a14', glow: '#5ae6dc' };
export const CURSED = { spike: '#c2b8e8', spikeIdle: '#1c1430', glow: '#9a5ae6' };
// ---- A ilha (Arco 2). ISLAND é a ilha verde e sã; BURNING é a ilha queimando.
export const ISLAND = { spike: '#a9b3be', spikeIdle: '#2a1a14', glow: '#6ae68a' };
export const BURNING = { spike: '#e0a070', spikeIdle: '#2a120c', glow: '#ff7a2a' };

// O que cada lugar tem de próprio.
// fog = faixas dentro da sala (névoa no navio, fumaça na ilha); lights = pontos que sobem sobre o fundo
// (luzes fantasma no navio, brasas na ilha); ash = cinzas caindo sobre o fundo; flames = chamas na borda da sala
// (quantas e de que tamanho); aura = cor da aura dos inimigos no trecho final; sprites = desenhos do obstáculo, da loja
// e do descanso. O obstáculo e o descanso só aparecem enquanto a folha de peças da sala não chega (depois valem os do conjunto).
// O obstáculo é uma lista por grau de queima, cada um com os quadros da animação (um só = parado).
// Os trios [a, b, c] são por estágio dos efeitos: nenhum, leves e fortes. As listas de quatro são por grau de queima.
export const PLACES = {
  1: { from: SANE, to: CURSED,
    fog: { color: '#b9a6e8', alpha: [0, 0.1, 0.17], count: [0, 4, 7] },
    lights: { color: '#7ff0f0', count: [0, 6, 14], speed: 1 },
    ash: { color: '#cfc8c0', count: [0, 0, 0] }, flames: { count: [0, 0, 0, 0], size: [0, 0, 0, 0] },
    aura: '#e98aff', // lilás claro, para aparecer sobre o piso roxo
    sprites: { obstacle: [['barril'], ['barril'], ['barril'], ['barril']], shop: 'mercador', rest: 'rede', restUsed: 'redeU' } },
  2: { from: ISLAND, to: BURNING,
    fog: { color: '#2e2a2e', alpha: [0, 0.2, 0.32], count: [0, 4, 7] },
    lights: { color: '#ffb04a', count: [0, 9, 20], speed: 2.2 },
    ash: { color: '#d8d0c8', count: [0, 0, 18] }, flames: { count: [0, 4, 10, 12], size: [0, 1, 2, 3] },
    aura: '#ffd27a', // amarelo de brasa, para aparecer sobre a terra queimada
    sprites: { obstacle: [['arvore'], ['arvoreF1', 'arvoreF1b'], ['arvoreF2', 'arvoreF2b'], ['arvoreF3', 'arvoreF3b']], shop: 'mascate', rest: 'fogueira', restUsed: 'fogueiraU' } },
};

// Estágio dos efeitos: 0 = nenhum (primeiro terço), 1 = leves (segundo terço), 2 = fortes (último terço).
export const stageOf = (level) => (level < 1 / 3 ? 0 : level < 2 / 3 ? 1 : 2);
// Grau de queima: como o estágio, mas o último décimo (a chegada ao chefe) tem um grau só dele, o mais forte.
export const burnOf = (level) => (level >= 0.9 ? 3 : stageOf(level));

// Tema completo para um nível e um lugar. As cores mudam em linha reta entre as duas pontas do lugar;
// os efeitos entram por estágio. Lugar desconhecido vale como o navio.
export function themeAt(level, place = 1) {
  const P = PLACES[place] || PLACES[1], t = Math.min(1, Math.max(0, level || 0)), stage = stageOf(t), burn = burnOf(t);
  const th = { level: t, stage, place: PLACES[place] ? place : 1, sprites: { ...P.sprites, obstacle: P.sprites.obstacle[burn] } };
  for (const k in P.from) th[k] = Array.isArray(P.from[k]) ? P.from[k].map((c, i) => mix(c, P.to[k][i], t)) : mix(P.from[k], P.to[k], t);
  th.glowRGB = rgb(th.glow);
  th.fog = { rgb: rgb(P.fog.color), alpha: P.fog.alpha[stage], count: P.fog.count[stage] };
  th.lights = { rgb: rgb(P.lights.color), count: P.lights.count[stage], speed: P.lights.speed };
  th.ash = { rgb: rgb(P.ash.color), count: P.ash.count[stage] };
  th.flames = { count: P.flames.count[burn], size: P.flames.size[burn] };
  th.auraRGB = rgb(P.aura);
  return th;
}
