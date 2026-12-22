// Modo História: dificuldade por "tier". O tier sobe 1 a cada sala de combate nova; o chefe usa o tier máximo.
// Funções puras (sem tela e sem estado). Os números vêm de CONFIG_STORY e vão do primeiro ao último tier em linha reta.

// Em que ponto do arco a sala está: 0 = primeira sala de combate, 1 = tier máximo.
export function tierFraction(tier, maxTier) {
  return maxTier > 0 ? Math.min(1, Math.max(0, tier / maxTier)) : 1;
}
const between = ([from, to], f) => from + (to - from) * f;

// Quantos inimigos a sala tem. Sala dupla multiplica, como no Arcade.
export function storyEnemyCount(roomType, f, S, C) {
  const n = Math.round(between(S.enemies, f));
  return roomType === 'double' ? Math.round(n * C.DOUBLE_MULT) : n;
}

// Inimigo ajustado ao ponto do arco: mais vida e dano, acerto subindo até S.accEnd e, no trecho final, mais movimento.
// O chefe tem bônus próprios e não ganha movimento.
export function storyFoe(base, f, S, baseHpPct) {
  const hpAdd = base.boss ? S.bossHpAdd : Math.round(between(S.hpAdd, f));
  const atkAdd = base.boss ? S.bossAtkAdd : Math.round(between(S.atkAdd, f));
  const hp = Math.max(1, Math.round((base.hp + hpAdd) * (1 + baseHpPct / 100)));
  const acc = Math.round(between([base.acc == null ? 100 : base.acc, S.accEnd], f));
  const mov = base.mov + (!base.boss && f >= S.movFrom ? S.movBonus : 0);
  return { ...base, hp, max: hp, atk: Math.max(1, base.atk + atkAdd), acc, mov, bounty: base.bounty || 0 };
}
