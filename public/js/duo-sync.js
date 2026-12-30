// O estado de uma partida em dupla em forma de dados (docs/coop-p2p.md): o anfitrião tira a foto (`snapshot`), envia só a diferença (`diff`),
// e o convidado a aplica na cópia dele (`patch`) e refaz o G (`hydrate`). Funções sem tela e sem rede.
// Inimigos, heróis, lobos e aliados viajam uma vez só, em `units`, com um número; onde o jogo aponta para eles (quem segura o herói, a
// presa do arpão), vai { $: número }. Assim, do outro lado, quem aponta continua apontando para o mesmo objeto.
import { HERO, sheet } from './party.js';

const SHARED = ['mode', 'trial', 'cy', 'cur', 'arc', 'turn', 't', 'k', 'es', 'obs', 'spk', 'traps', 'zones', 'statues', 'kegs', 'embers', 'planted', 'drops', 'done', 'over', 'seal', 'end', 'doors', 'want', 'watch', 'cleared', 'heat', 'runId']; // o que é da sala
const LOCAL = new Set(['modal', 'back']), sheetKeys = () => [...HERO.filter((k) => !LOCAL.has(k)), 'down', 'nick', 'dmg'], EASE = new Set(['vx', 'vy']); // janela aberta e posição da animação são de cada aparelho
const ROOM = ['t', 'dim', 'look', 'plan', 'mini', 'cleared', 'visited', 'o', 'o2', 'used', 'stocks', 'rested'], MAP = ['t', 'mini', 'cleared', 'visited', 'lock']; // da sala atual, tudo; das outras, o que o mapa mostra

let ids = new WeakMap(), next = 1;
const idOf = (o) => ids.get(o) || (ids.set(o, 'u' + next++), ids.get(o));
// `live`: quem está no tabuleiro agora. Um apontador para quem já saiu vira null; num efeito (`any`), vale mesmo assim.
function enc(v, live, any) {
  if (v === undefined || typeof v === 'function') return null; if (v === null || typeof v !== 'object') return v;
  if (live.has(v) || (any && ids.has(v))) return { $: idOf(v) }; if (ids.has(v)) return null;
  if (v instanceof Set) return { S: [...v] }; if (Array.isArray(v)) return v.map((x) => enc(x, live, any));
  const o = {}; for (const k in v) if (v[k] !== undefined && typeof v[k] !== 'function') o[k] = enc(v[k], live, any); return o;
}
export const encodeEvent = (e) => enc(e, new Set(), true);
export function snapshot(g, rolls = []) {
  const live = new Set(g.es); for (const i of [0, 1]) { live.add(sheet(i, 'h')); if (sheet(i, 'pet')) live.add(sheet(i, 'pet')); for (const a of sheet(i, 'allies')) live.add(a); } for (const u of live) idOf(u);
  const units = {}; for (const u of live) { const o = {}; for (const k in u) if (!EASE.has(k) && u[k] !== undefined) o[k] = enc(u[k], live); units[idOf(u)] = o; }
  const room = {}, r = g.rooms[g.cur]; for (const k of ROOM) if (r[k] !== undefined) room[k] = enc(r[k], live);
  const map = {}; for (const k in g.rooms) { const q = g.rooms[k], o = (map[k] = {}); for (const f of MAP) if (q[f] !== undefined) o[f] = q[f]; if (q.t === 'boss') o.plan = [...(q.plan || [])]; }
  const all = {}; for (const k of SHARED) if (g[k] !== undefined) all[k] = enc(g[k], live);
  const one = (i) => Object.fromEntries(sheetKeys().map((k) => [k, HERO.includes(k) ? sheet(i, k) : g.party[i][k]]).filter(([, v]) => v !== undefined).map(([k, v]) => [k, enc(v, live)]));
  return { units, room, map, g: all, heroes: [one(0), one(1)], rolls: rolls.map(({ key, ...r2 }) => enc(r2, live, true)) };
}

// ---- a diferença: [[caminho, valor], ...]; sem valor, o campo sumiu ----
const plain = (v) => v !== null && typeof v === 'object';
export function diff(a, b, path = [], out = []) {
  if (a === b) return out;
  if (!plain(a) || !plain(b) || Array.isArray(a) !== Array.isArray(b) || (Array.isArray(a) && a.length !== b.length) || '$' in a || '$' in b || 'S' in a || 'S' in b) { if (JSON.stringify(a) !== JSON.stringify(b)) out.push([path, b]); return out; }
  for (const k in b) if (k in a) diff(a[k], b[k], [...path, k], out); else out.push([[...path, k], b[k]]);
  for (const k in a) if (!(k in b)) out.push([[...path, k]]);
  return out;
}
export function patch(m, ops) {
  for (const [path, ...v] of ops) { let o = m; for (const k of path.slice(0, -1)) o = o[k]; const k = path.at(-1); if (v.length) o[k] = v[0]; else delete o[k]; }
  return m;
}

// ---- do outro lado: `units` guarda os objetos já feitos, para cada um continuar sendo o mesmo de uma foto para a outra ----
export function decode(v, units) {
  if (!plain(v)) return v; if ('$' in v) return units.get(v.$) || null; if ('S' in v) return new Set(v.S); if (Array.isArray(v)) return v.map((x) => decode(x, units));
  const o = {}; for (const k in v) o[k] = decode(v[k], units); return o;
}
export function hydrate(g, m, units, me) {
  for (const id in m.units) if (!units.has(id)) units.set(id, {});
  for (const id in m.units) {
    const u = units.get(id), was = m.units[id]; for (const k in u) if (!(k in was) && !EASE.has(k)) delete u[k]; for (const k in was) u[k] = decode(was[k], units);
    if (u.vx == null || u.x < 0 || u.vx < 0) { u.vx = u.x; u.vy = u.y; } // quem chega, ou volta de baixo da terra, aparece no lugar; os outros deslizam
  }
  for (const k of SHARED) if (k in m.g) g[k] = decode(m.g[k], units); else delete g[k];
  g.rooms = decode(m.map, units); g.rooms[g.cur] = { ...decode(m.room, units), drops: g.drops };
  const mine = { modal: g.modal ?? null, back: g.back ?? null }; g.party = m.heroes.map((s) => decode(s, units)); g.who = g.me = me; for (const k of HERO) if (!LOCAL.has(k)) g[k] = g.party[me][k]; Object.assign(g.party[me], mine); Object.assign(g, mine);
  return g;
}
export const forget = () => { ids = new WeakMap(); };
