// Arcade por andares: quem é o chefe de cada andar e com que força ele vem.
// Funções puras (sem tela e sem estado), para poderem ser testadas. `A` é CONFIG_ARCADE e `M` é CONFIG_MINI.
// `floor` é o número do andar, a partir de 1.

// Bloco de andares em que o andar está (1, 2, 3...).
export const blockOf = (floor, A) => Math.ceil(floor / A.blockFloors);

// O último andar de cada bloco é o do chefe grande.
export const isBigFloor = (floor, A) => floor % A.blockFloors === 0;

// Depois do chefe deste andar vem um andar seguro, em que o jogador escolhe acordar ou continuar.
export const isSafeFloor = (floor, A) => floor % A.safeEvery === 0;

// Lugar do andar: o Arcade alterna os lugares em ciclos de A.placeFloors andares (1 a 20 no navio, 21 a 40 na ilha,
// 41 a 60 de volta ao navio, e assim por diante). 1 = o navio, 2 = a ilha.
export const placeOfFloor = (floor, A) => (Math.floor((floor - 1) / A.placeFloors) % 2 ? 2 : 1);
const cycleBlocks = (A) => A.placeFloors / A.blockFloors;
// Bloco do andar dentro do ciclo do lugar (0 = o primeiro).
const localBlock = (floor, A) => (blockOf(floor, A) - 1) % cycleBlocks(A);
// Quantos blocos daquele lugar já ficaram para trás, somando as visitas anteriores a ele: é o que faz os chefes crescerem.
export const placeBlocks = (floor, A) => Math.floor(Math.floor((floor - 1) / A.placeFloors) / 2) * cycleBlocks(A) + localBlock(floor, A);

// Chefe do andar: nos andares comuns, um miniboss sozinho; no último do bloco, o que a tabela bigBosses disser, e a rotação
// recomeça a cada lugar. `vesbend` diz se o chefe do lugar está na sala: o Vesbend no navio, a Fênix na ilha.
export function floorBoss(floor, A) {
  const place = placeOfFloor(floor, A);
  if (!isBigFloor(floor, A)) return { vesbend: false, minis: 1, place };
  const b = A.bigBosses[Math.min(localBlock(floor, A), A.bigBosses.length - 1)];
  return { vesbend: !!b.vesbend, minis: b.minis, place };
}

// Força dos minibosses no andar: `f` é o ponto da tabela (0 = começo, 1 = fim) e `extra`, os blocos além do fim dela.
// Cada lugar usa a tabela dos seus minibosses do começo: as XABLAU!! da ilha entram no andar 21 com o começo da tabela delas.
export function miniStrength(floor, A, M) {
  const done = placeBlocks(floor, A);
  return { f: Math.min(1, done / M.arcadeFullBlock), extra: Math.max(0, done - M.arcadeFullBlock) };
}

// O que o miniboss ganha a cada andar do Arcade, por cima da tabela. Conta todos os andares, para a ilha (21 em diante) não começar mais fraca que o navio terminou.
export const miniGrowth = (floor, M) => ({ hp: Math.round(M.hpPerFloor * (floor - 1)), atk: Math.floor(M.atkPerFloor * (floor - 1) + 1e-9) });

// Fração da vida que cada miniboss traz quando divide a sala com mais dois chefes ou mais (andares 12, 16, 20...). `n` = quantos estão na sala.
export const packShare = (n, A) => (A.packHpPct[n] || 100) / 100;

// Nível de maldição do andar (Fase 4), de 0 a 1: limpo no primeiro andar do bloco, máximo no andar do chefe grande.
// Vale para todas as salas do andar.
export const floorLook = (floor, A) => ((floor - 1) % A.blockFloors) / (A.blockFloors - 1);

// O que os inimigos comuns ganham no andar: um ritmo nos primeiros (até A.foes.slow) e outro, mais forte, dali em diante.
// `atk` e `n` vêm quebrados: quem usa soma o resto e arredonda para baixo.
export function foeGrowth(floor, A) {
  const F = A.foes, early = Math.min(floor, F.slow) - 1, late = Math.max(0, floor - F.slow), sum = ([a, b]) => early * a + late * b;
  return { hp: Math.round(sum(F.hp)), atk: sum(F.atk), n: Math.floor(sum(F.n) + 1e-9) };
}

// Vida e dano a mais do chefe do lugar no andar: ele cresce a cada bloco, não a cada andar.
export function bossGrowth(floor, A) {
  const done = placeBlocks(floor, A);
  return { hp: done * A.bossHpPerBlock, atk: Math.floor(done / A.bossAtkEveryBlocks) };
}
// O mesmo para a Fênix, que tem os seus números.
export function fenixGrowth(floor, A) {
  const done = placeBlocks(floor, A);
  return { hp: done * A.fenixHpPerBlock, atk: Math.floor(done / A.fenixAtkEveryBlocks) };
}
