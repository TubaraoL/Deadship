// Regras de dados do combate (Fase 3C). Funções puras (sem tela e sem estado), para poderem ser testadas.
// `rnd(n)` devolve um inteiro de 0 a n−1; `R` é CONFIG_COMBAT.

export const DICE = [4, 6, 8, 12, 20];
// O dado `steps` degraus acima (o D20 é o teto).
export const nextDie = (die, steps = 1) => DICE[Math.min(DICE.length - 1, Math.max(0, DICE.indexOf(die)) + steps)];
const roll = (die, rnd) => 1 + rnd(die);

// Rolagem de ataque. Modos:
//   'adv' = dois dados, usa o maior; erra se o dado principal (o primeiro) der 1, mesmo com o outro maior;
//   'three' = como 'adv', com três dados (Martelo do Apostador);
//   'dis' = dois dados, usa o menor; erra se o resultado usado for 1;
//   'one' = um dado; erra com 1.
// `mod` é somado ao resultado usado depois de decidir o erro (nunca cria erro nem crítico).
// `pick` é a posição, em `rolls`, do dado usado. Crítico: só com 20 num D20.
export function rollAttack(die, mode, rnd, mod = 0) {
  const rolls = Array.from({ length: mode === 'one' ? 1 : mode === 'three' ? 3 : 2 }, () => roll(die, rnd)), best = mode === 'adv' || mode === 'three';
  const raw = best ? Math.max(...rolls) : Math.min(...rolls);
  const miss = best ? rolls[0] === 1 : raw === 1;
  const pick = miss && best ? 0 : rolls.indexOf(raw);
  return { die, mode, rolls, pick, raw, mod, used: Math.max(0, raw + mod), miss, crit: !miss && die === 20 && raw === 20 };
}

// Rolagem de defesa: um dado. Com 1, o defensor fica sem defesa.
export function rollDefense(die, rnd) {
  const v = roll(die, rnd);
  return { die, v, none: v === 1 };
}

// Dano de um ataque básico: ATQ + dado de ataque − dado de defesa − armadura, com mínimo 0.
// Defensor que tirou 1 não desconta nada e ainda concede um bônus. Crítico dobra o dano;
// contra chefe ou miniboss, o golpe crítico é limitado a uma parte da vida máxima dele.
export function basicDamage(atk, attack, defense, armor, R, target = {}) {
  if (attack.miss) return 0;
  let dmg = Math.max(0, atk + attack.used - (defense.none ? -R.noDefBonus : defense.v) - armor);
  if (attack.crit) {
    dmg *= 2;
    if (target.boss || target.mini) dmg = Math.min(dmg, Math.floor(target.max * R.critBossCapPct / 100));
  }
  return dmg;
}

// Contra-ataque: uma fração do dano do ataque básico, arredondada para baixo.
export const counterDamage = (dmg, R) => Math.floor(dmg / R.counterDiv);

// Skill com dano: acerta sempre; o defensor reduz uma fração do que tirar no dado, mais a armadura.
export const skillDamage = (base, defense, armor, R) => Math.max(0, base - Math.floor(defense.v / R.skillDefDiv) - armor);

// Teste de Esquiva. Modos: 'adv' (dois dados, usa o maior), 'dis' (dois dados, usa o menor) e 'one' (um dado).
export function rollDodge(die, mode, rnd, R) {
  const rolls = mode === 'one' ? [roll(die, rnd)] : [roll(die, rnd), roll(die, rnd)];
  const used = mode === 'adv' ? Math.max(...rolls) : Math.min(...rolls);
  return { die, mode, rolls, pick: rolls.indexOf(used), used, ok: used >= R.dodgeNeed };
}

// Modo do teste de Esquiva: quem luta à distância foge mal de quem luta corpo a corpo, e o contrário é fácil.
// `ranged` = quem tenta sair é uma unidade à distância; `blockersRanged` = lista dizendo se cada bloqueador é à distância.
export function dodgeMode(ranged, blockersRanged) {
  if (ranged && blockersRanged.some((r) => !r)) return 'dis';
  if (!ranged && blockersRanged.length && blockersRanged.every((r) => r)) return 'adv';
  return 'one';
}
