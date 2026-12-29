// Modo História: dificuldade por "tier". O tier sobe 1 a cada sala de combate nova; o chefe usa o tier máximo.
// Funções puras (sem tela e sem estado). Os números vêm de CONFIG_STORY e vão do primeiro ao último tier em linha reta.
import { nextDie } from '../dice.js';

// Em que ponto do arco a sala está: 0 = primeira sala de combate, 1 = tier máximo.
export function tierFraction(tier, maxTier) {
  return maxTier > 0 ? Math.min(1, Math.max(0, tier / maxTier)) : 1;
}
// Números do arco: os do Arco 1 (S) com o que o arco muda (A = CONFIG_ARCS).
export const arcConf = (S, A, arc) => ({ ...S, ...(A[arc] || {}) });
const between = ([from, to], f) => from + (to - from) * f;

// Quantos inimigos a sala tem. Sala dupla multiplica, como no Arcade.
export function storyEnemyCount(roomType, f, S, C) {
  const n = Math.round(between(S.enemies, f));
  return roomType === 'double' ? Math.round(n * C.DOUBLE_MULT) : n;
}

// Inimigo ajustado ao ponto do arco: mais vida e dano e, no trecho final, mais movimento e um degrau de dado.
// O chefe tem bônus próprios e não ganha movimento nem dado.
export function storyFoe(base, f, S, baseHpPct) {
  const [gh, ga] = base.grow || [1, 1], hpAdd = base.boss ? S.bossHpAdd : Math.round(between(S.hpAdd, f) * gh); // `grow`: os Ratos crescem menos
  const atkAdd = base.boss ? S.bossAtkAdd : Math.round(between(S.atkAdd, f) * ga);
  const hp = Math.max(1, Math.round((base.hp + hpAdd) * (1 + baseHpPct / 100)));
  const mov = base.mov + (!base.boss && !base.fixed && f >= S.movFrom ? S.movBonus : 0);
  const die = !base.boss && f >= S.dieUpFrom ? nextDie(base.die) : base.die;
  return { ...base, hp, max: hp, atk: Math.max(1, base.atk + atkAdd), mov, die, bounty: base.bounty || 0 };
}

// Miniboss: vida e dano vêm da tabela própria (M[id]), do começo (f = 0) ao fim (f = 1); movimento e dado não mudam.
// `extraBlocks` são os blocos de andares do Arcade além do fim da tabela. Vale para os dois modos.
export function miniFoe(id, base, f, M, extraBlocks = 0) {
  const table = M[id];
  const hp = Math.round(between(table.hp, f)) + extraBlocks * M.hpPerBlock;
  const atk = Math.round(between(table.atk, f)) + Math.floor(extraBlocks / M.atkEveryBlocks);
  return { ...base, hp, max: hp, atk, bounty: base.bounty || 0 };
}
