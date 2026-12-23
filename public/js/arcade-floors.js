// Arcade por andares: quem é o chefe de cada andar e com que força ele vem.
// Funções puras (sem tela e sem estado), para poderem ser testadas. `A` é CONFIG_ARCADE e `M` é CONFIG_MINI.
// `floor` é o número do andar, a partir de 1.

// Bloco de andares em que o andar está (1, 2, 3...).
export const blockOf = (floor, A) => Math.ceil(floor / A.blockFloors);

// O último andar de cada bloco é o do chefe grande.
export const isBigFloor = (floor, A) => floor % A.blockFloors === 0;

// Chefe do andar: nos andares comuns, um miniboss sozinho; no último do bloco, o que a tabela bigBosses disser
// (a última linha vale para todos os blocos seguintes).
export function floorBoss(floor, A) {
  if (!isBigFloor(floor, A)) return { vesbend: false, minis: 1 };
  const b = A.bigBosses[Math.min(blockOf(floor, A), A.bigBosses.length) - 1];
  return { vesbend: !!b.vesbend, minis: b.minis };
}

// Força dos minibosses no andar: `f` é o ponto da tabela (0 = começo, 1 = fim) e `extra`, os blocos além do fim dela.
export function miniStrength(floor, A, M) {
  const done = blockOf(floor, A) - 1;
  return { f: Math.min(1, done / M.arcadeFullBlock), extra: Math.max(0, done - M.arcadeFullBlock) };
}

// Nível de maldição do andar (Fase 4), de 0 a 1: limpo no primeiro andar do bloco, máximo no andar do chefe grande.
// Vale para todas as salas do andar.
export const floorLook = (floor, A) => ((floor - 1) % A.blockFloors) / (A.blockFloors - 1);

// Vida e dano a mais do Vesbend no andar: ele cresce a cada bloco, não a cada andar.
export function bossGrowth(floor, A) {
  const done = blockOf(floor, A) - 1;
  return { hp: done * A.bossHpPerBlock, atk: Math.floor(done / A.bossAtkEveryBlocks) };
}
