// O que o painel dos dados mostra: o último duelo e o anterior. Só guarda; quem desenha é art/dice-panel.js. Nada aqui muda a luta.
import { G } from './state.js';
import { now } from './util.js';

export const ROLL_MS = 1900, SPIN_MS = 220; // quanto um duelo fica na tela e quanto o dado gira; o golpe não espera por nenhum dos dois
const TOGETHER_MS = 60; // golpes do mesmo ataque, ou da mesma carta, em vários alvos: um duelo só no painel
let list = [];
export const rolls = () => (list = list.filter((r) => now() - r.t < ROLL_MS));
// O convidado de uma dupla recebe os duelos prontos (duo.js): cada um começa a girar quando chega, e `id` diz quais já estavam na tela.
export function setRolls(l) { list = l.map(({ t: id, ...r }) => ({ ...r, id, t: list.find((o) => o.id === id)?.t ?? now() })); }

// `a` rolou `atk` (rollAttack ou rollDodge) contra `b`, que rolou `def` (rollDefense). Sem `atk`, foi um golpe que não rola ataque: vale o símbolo `ic`.
// Sem `b`, é um teste de um só (a Esquiva). `def` com v = 0: a defesa foi ignorada e não aparece.
export function showRoll({ a, atk = null, ic = '✦', b = null, def = null }) {
  const t = now(), last = list.at(-1), key = atk ? atk.rolls : ic;
  if (last && b && last.b !== b && last.a === a && last.key === key && t - last.t < TOGETHER_MS) { last.n++; return last; }
  const r = { a, atk, ic, b, def, key, t, n: 1, sum: 0, foe: !!G && G.es.includes(a), text: '', tone: '' };
  list = [...list.slice(-1), r]; return r;
}
export function result(r, text, tone) { r.text = text; r.tone = tone; }
// O dano que passou. Com vários alvos, a soma.
export function resultHit(r, v, { crit = false, none = false, absorbed = 0 } = {}) {
  r.sum += v; if (r.n > 1) return result(r, `${r.n} ALVOS: ${r.sum}`, r.foe ? 'hurt' : 'hit');
  if (!v) return result(r, absorbed ? 'NO ESCUDO' : 'DEFENDEU', 'held');
  result(r, crit ? `CRÍTICO! ${v}` : none ? `SEM DEFESA! ${v}` : `${v} DE DANO`, crit ? 'gold' : r.foe ? 'hurt' : 'hit');
}
export const resultMiss = (r) => { if (r.n === 1) result(r, 'ERROU', 'miss'); };
export const resultDodge = (r, ok) => result(r, ok ? 'ESQUIVOU' : 'BLOQUEADO', ok ? 'free' : 'hurt');
