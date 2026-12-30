// Personagens do jogador (Fase 8): um por classe, cada um com a própria viagem do Arcade, a própria história e as próprias melhorias.
// Funções puras (sem tela e sem armazenamento), para poderem ser testadas. Quem lê e grava é save.js. O baú de peças é de forge.js.
//   { v, last, char, vila, chars: { warrior: { arcade, historia, ups, pearls, kit, best }, ... } }
//   last = onde o jogador estava: 'vila', 'arcade' ou 'historia'; char = o personagem em uso (null = ainda não escolheu);
//   vila = o que já aconteceu na vila (a primeira visita), uma vez por jogador.
import { ITEM_BY_NAME } from './data/items.js';

export const emptyChar = () => ({ arcade: { run: null }, historia: { run: null, checkpoint: null, status: null }, ups: {}, pearls: 0, kit: { hp: 0, mp: 0 }, best: 0, chest: [], forge: 0, bench: null, dupla: { run: null, done: [] } });

const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : null);
const known = (n) => typeof n === 'string' && !!ITEM_BY_NAME[n]; // item que saiu do jogo some do baú
const pieces = (l) => (Array.isArray(l) ? l : []).filter((e) => obj(e) && known(e.n)).map((e) => ({ n: e.n, ...(e.f ? { f: 1 } : {}), ...(e.on ? { on: 1 } : {}) }));
const fillChar = (c) => { const b = emptyChar(), o = obj(c) || {}; return { ...b, ...o, arcade: { ...b.arcade, ...o.arcade }, historia: { ...b.historia, ...o.historia }, ups: { ...o.ups }, kit: { ...b.kit, ...o.kit }, pearls: Number(o.pearls) || 0, best: Number(o.best) || 0, chest: pieces(o.chest), forge: Number(o.forge) || 0, bench: known(o.bench) ? o.bench : null, dupla: { run: obj(o.dupla?.run), done: Array.isArray(o.dupla?.done) ? o.dupla.done : [] } }; };

// Progresso gravado antes da vila: uma viagem do Arcade e uma história por aparelho. Cada uma vai para o personagem da classe dela.
function fromSingle(old) {
  const chars = {}, run = obj(old.arcade?.run), story = obj(old.historia) || {}, arcadeClass = run?.h?.classId, storyClass = story.status?.classId || story.run?.h?.classId;
  const of = (id) => (chars[id] ||= emptyChar());
  if (arcadeClass) of(arcadeClass).arcade.run = run;
  if (storyClass) of(storyClass).historia = { ...emptyChar().historia, ...story };
  const char = (old.last === 'historia' ? storyClass || arcadeClass : arcadeClass || storyClass) || null;
  const last = old.last === 'historia' && story.run ? 'historia' : old.last === 'arcade' && run ? 'arcade' : 'vila';
  return { last, char, chars };
}
// Devolve o progresso completo a partir do que estava gravado (ou de nada), já no formato de hoje.
export function normalizeStore(raw, version) {
  const old = obj(raw) || {}, base = obj(old.chars) ? { last: old.last, char: old.char, chars: old.chars } : fromSingle(old);
  const chars = Object.fromEntries(Object.entries(base.chars).map(([id, c]) => [id, fillChar(c)]));
  return { v: version, last: ['vila', 'arcade', 'historia'].includes(base.last) ? base.last : 'vila', char: base.char || null, vila: { ...obj(old.vila) }, chars };
}
