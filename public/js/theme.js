// Tema do tabuleiro (Fase 4): as cores do cenário, calculadas a partir de um nível de maldição que vai de
// 0 (navio são) a 1 (máximo, a sala do chefe). Funções puras (sem tela e sem estado), para poderem ser testadas.
// O que o tema NÃO muda: herói, inimigos, barris, itens, cartas, minimapa e as marcações de alcance e de ameaça.

// Mistura duas cores '#rrggbb'; t = 0 devolve a primeira e t = 1, a segunda.
export function mix(a, b, t) {
  const ch = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('');
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');

// As duas pontas do Arco 1. SANE é o navio como sempre foi (o piso é o da proa); CURSED é o navio fantasma:
// a madeira esfria para um roxo azulado, o mar vira um violeta quase preto e as luzes são em ciano.
export const SANE = {
  sea: '#07121b', waves: ['#102631', '#16323c', '#24434a'],
  hull: ['#21160f', '#805b35', '#2b1b11', '#0b1218'],          // contorno, madeira, sombra e vão da moldura da sala
  floor: ['#7d5a36', '#6f4f2f'],
  doorWood: '#6a4524', doorIron: '#3a3a44', doorOpen: '#10242e', doorArrow: '#88ffff',
  spike: '#a9b3be', spikeIdle: '#2a1a14',
  glow: '#5ae6dc',                                               // brilho em volta do tabuleiro
};
export const CURSED = {
  sea: '#0a0616', waves: ['#1a1038', '#261a4e', '#3a2a6a'],
  hull: ['#100a1c', '#54427e', '#1a1230', '#07050f'],
  floor: ['#54467c', '#473a6c'],
  doorWood: '#4a3a6c', doorIron: '#2c2c48', doorOpen: '#160c2c', doorArrow: '#8ff0ff',
  spike: '#c2b8e8', spikeIdle: '#1c1430',
  glow: '#9a5ae6',
};
const FOG = '#b9a6e8', LIGHT = '#7ff0f0', AURA = '#e98aff'; // a aura é um lilás claro, para aparecer sobre o piso roxo

// Estágio dos efeitos: 0 = nenhum (primeiro terço), 1 = leves (segundo terço), 2 = fortes (último terço).
export const stageOf = (level) => (level < 1 / 3 ? 0 : level < 2 / 3 ? 1 : 2);

// Tema completo para um nível. As cores mudam em linha reta entre as duas pontas; os efeitos entram por estágio.
export function themeAt(level) {
  const t = Math.min(1, Math.max(0, level || 0)), stage = stageOf(t), th = { level: t, stage };
  for (const k in SANE) th[k] = Array.isArray(SANE[k]) ? SANE[k].map((c, i) => mix(c, CURSED[k][i], t)) : mix(SANE[k], CURSED[k], t);
  th.glowRGB = rgb(th.glow);
  th.fog = { rgb: rgb(FOG), alpha: [0, 0.1, 0.17][stage], count: [0, 4, 7][stage] };       // névoa rasteira, dentro da sala
  th.lights = { rgb: rgb(LIGHT), count: [0, 6, 14][stage] };                                 // luzes fantasma, sobre o mar
  th.auraRGB = rgb(AURA);
  return th;
}
