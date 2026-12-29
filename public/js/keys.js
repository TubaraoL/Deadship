// Teclas do jogo: o que cada ação usa, a escolha do jogador (salva neste navegador) e o nome que aparece na tela.
// Fixas, fora desta lista: as setas também andam, Esc volta ou abre o menu e Enter confirma nas janelas. Assim ninguém fica preso.
// Sem tela aqui: quem lê o teclado é input.js; quem deixa trocar é screens/controls.js.
export const ACTIONS = [
  { id: 'up', n: 'Para cima', k: 'w' }, { id: 'left', n: 'Para a esquerda', k: 'a' },
  { id: 'down', n: 'Para baixo', k: 's' }, { id: 'right', n: 'Para a direita', k: 'd' },
  { id: 'atk', n: 'Atacar', k: ' ' }, { id: 'use', n: 'Interagir', k: 'e' }, { id: 'wait', n: 'Pular turno', k: 'q' }, { id: 'swap', n: 'Trocar de alvo', k: 'r' },
  { id: 'c1', n: 'Carta 1', k: '1' }, { id: 'c2', n: 'Carta 2', k: '2' }, { id: 'c3', n: 'Carta 3', k: '3' }, { id: 'c4', n: 'Carta 4', k: '4' },
  { id: 'hp', n: 'Poção de vida', k: '5' }, { id: 'mp', n: 'Poção de mana', k: '6' }, // longe do WASD: a de vida gasta o turno
  { id: 'eq', n: 'Equipamentos', k: 'tab' }, { id: 'deck', n: 'Baralho', k: 'c' }, { id: 'map', n: 'Mapa', k: 'm' },
];
const STORE = 'shipdeadKeys';
const defaults = () => Object.fromEntries(ACTIONS.map((a) => [a.id, a.k]));
export const keyName = (e) => String(e.key || '').toLowerCase();
// Só entram teclas de um caractere e estas com nome. Ficam de fora as fixas, as de função e as modificadoras.
const NAMED = { ' ': 'Espaço', tab: 'Tab', backspace: 'Backspace', delete: 'Delete', insert: 'Insert', home: 'Home', end: 'End', pageup: 'Page Up', pagedown: 'Page Down' };
export const bindable = (key) => typeof key === 'string' && (key in NAMED || (key !== ' ' && [...key].length === 1));

// O que veio do navegador só vale se for inteiro: toda ação com uma tecla que serve, e nenhuma repetida.
export function readKeys(raw) {
  const map = defaults(); let saved = null; try { saved = JSON.parse(raw); } catch { /* guardado com defeito: volta ao padrão */ }
  if (saved && typeof saved === 'object') for (const a of ACTIONS) if (bindable(saved[a.id])) map[a.id] = saved[a.id];
  // «Trocar de alvo» é mais nova que as teclas de muita gente: se o R já tinha dono, ela fica com a primeira livre.
  if (saved && saved.wait && !saved.swap && ACTIONS.some((a) => a.id !== 'swap' && map[a.id] === map.swap)) map.swap = [...'tfgvbxz'].find((k) => !Object.values(map).includes(k)) || map.swap;
  return new Set(Object.values(map)).size === ACTIONS.length ? map : defaults();
}
let stored = null; try { stored = localStorage.getItem(STORE); } catch { /* sem armazenamento: vale o padrão */ }
let map = readKeys(stored);
const listeners = [];
export const onKeys = (fn) => { listeners.push(fn); };
function changed() { try { localStorage.setItem(STORE, JSON.stringify(map)); } catch { /* vale só até fechar */ } for (const fn of listeners) fn(); }

export const keyOf = (id) => map[id];
export const actionOf = (key) => { const a = ACTIONS.find((x) => map[x.id] === key); return a ? a.id : null; };
export const keyLabel = (id) => NAMED[map[id]] || map[id].toUpperCase();
// Troca a tecla de uma ação. Se ela já era de outra, as duas trocam entre si. Devolve a ação que cedeu a tecla, ou null.
export function setKey(id, key) {
  if (!bindable(key) || !(id in map) || map[id] === key) return null;
  const other = actionOf(key); if (other) map[other] = map[id];
  map[id] = key; changed(); return other;
}
export function resetKeys() { map = defaults(); changed(); }
