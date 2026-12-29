// Carrega o jogo de verdade (public/js) no Node, sem navegador, para os testes de balanceamento.
// O que é da tela vira um objeto que aceita tudo e não faz nada; as esperas usam um relógio próprio, que pula direto para o
// próximo evento. As regras são as do jogo: nada é copiado nem reescrito aqui.
import { registerHooks } from 'node:module';

// Só para velocidade: ao carregar, tira do jogo o desenho do tabuleiro e o texto da tela. O que é regra dentro de R() (o fim
// automático do turno e a sombra do Assassino) continua. Se o trecho mudar de forma no jogo, nada quebra: só fica mais lento.
const CORTES = [['/render.js', 'export function draw(){', 'export function draw(){return;'], ['/screens/hud.js', 'draw();mmap();const h=G.h', 'return;const h=G.h']];
registerHooks({ load(url, ctx, segue) {
  const r = segue(url, ctx), c = CORTES.find(([fim]) => url.includes('/public/js/') && url.endsWith(fim)); if (!c) return r;
  return { ...r, source: String(r.source).replace(c[1], c[2]) };
} });

const nada = () => {
  const guarda = {};
  const p = new Proxy(function () { return p; }, {
    get(_, k) {
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then') return undefined; // senão um `await` ficaria esperando para sempre
      if (k === 'length') return 0;
      return k in guarda ? guarda[k] : (guarda[k] = p);
    },
    set(_, k, v) { guarda[k] = v; return true; },
    has: () => true,
  });
  return p;
};
const fixa = (k, value) => Object.defineProperty(globalThis, k, { value, writable: true, configurable: true });

// ---------- relógio: os setTimeout do jogo entram numa fila ordenada pelo tempo do jogo ----------
let agora = 0, ordem = 0, fila = [];
const respira = () => new Promise((r) => setImmediate(r)); // deixa as promessas pendentes andarem
export async function espera(cond, limite = 4000) {
  for (let i = 0; i < limite; i++) {
    await respira();
    if (cond()) return true;
    if (!fila.length) return cond();
    let m = 0; for (let j = 1; j < fila.length; j++) if (fila[j].t < fila[m].t || (fila[j].t === fila[m].t && fila[j].o < fila[m].o)) m = j;
    const [ev] = fila.splice(m, 1); agora = Math.max(agora, ev.t); ev.f(...ev.a);
  }
  return false;
}
export const limpaFila = () => { fila = []; };

// ---------- sorteio repetível: a mesma semente dá sempre a mesma luta ----------
let s = 1;
export const semear = (n) => { s = (n * 2654435761 + 1) >>> 0; };
const sorteio = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// `antes` recebe os módulos de números (config.js) antes de o resto do jogo ser lido: é onde os ajustes de teste entram.
export async function carrega(antes) {
  const caixa = { shipdeadNick: 'Teste' };
  fixa('window', globalThis); fixa('document', nada()); fixa('navigator', nada()); fixa('location', nada());
  fixa('localStorage', { getItem: (k) => caixa[k] ?? null, setItem: (k, v) => { caixa[k] = String(v); }, removeItem: (k) => { delete caixa[k]; } });
  for (const k of ['matchMedia', 'requestAnimationFrame', 'cancelAnimationFrame', 'ResizeObserver', 'IntersectionObserver', 'Image', 'addEventListener', 'removeEventListener', 'caches']) fixa(k, nada());
  for (const k of ['innerWidth', 'innerHeight', 'devicePixelRatio']) fixa(k, 1);
  fixa('fetch', async () => ({ ok: false, status: 503, json: async () => ({}) })); // nada sai para a rede: o ranking não é chamado
  fixa('setTimeout', (f, ms, ...a) => { fila.push({ t: agora + (ms || 0), o: ordem++, f, a }); return ordem; });
  fixa('setInterval', () => 0); fixa('clearTimeout', () => {}); fixa('clearInterval', () => {});
  performance.now = () => agora;
  Math.random = sorteio;
  const js = (f) => import(new URL(`../../public/js/${f}.js`, import.meta.url).href);
  const config = await js('config');
  if (antes) antes(config);
  await js('main');
  const nomes = { Tripulacao: 'crew', Ilha: 'isle', S: 'state', Mapa: 'map', C: 'combat', Sk: 'skills', Cd: 'cards', Pet: 'pet', Cena: 'screens/cutscene', Loja: 'screens/shop', Cartas: 'data/cards', Classes: 'data/classes', Subs: 'data/subclasses', Foes: 'data/foes', Itens: 'data/items', MapaHist: 'story/map', Efeitos: 'effects', Forma: 'attack-shape', Armas: 'weapons', Tela: 'render', U: 'util', Dados: 'dice' };
  const M = { config };
  for (const [k, f] of Object.entries(nomes)) M[k] = await js(f);
  return M;
}
