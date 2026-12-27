// A forja do Tião e o baú de peças do personagem: sorteio, preço, venda e o que vai vestido para o pesadelo.
// Funções puras (sem tela e sem armazenamento), para poderem ser testadas. Os números ficam em CONFIG_VILA.forge.
//   me.chest = [{ n: nome do item, f: 1 se saiu da forja, on: 1 se vai no próximo pesadelo }]; me.forge = nível da forja;
//   me.bench = nome da peça que acabou de sair e espera a decisão do jogador (pegar ou vender).
import { CONFIG_VILA } from './config.js';
import { ITEMS, ITEM_BY_NAME, PENA, itemFits } from './data/items.js';

const F = CONFIG_VILA.forge;
export const TIERS = ['inicial', 'intermediario', 'forte', 'epico'];
export const TIER_NAMES = { inicial: 'inicial', intermediario: 'intermediária', forte: 'forte', epico: 'épica' };
export const forgeLevel = (me) => Math.max(0, Math.min(F.odds.length - 1, Math.floor(Number(me.forge) || 0)));
export const forgeOdds = (level) => F.odds[level];
// Preço da próxima melhoria da forja; null quando já está no máximo.
export const forgeUpCost = (me) => F.up[forgeLevel(me)] ?? null;
export function upForge(me) {
  const cost = forgeUpCost(me); if (cost == null || me.pearls < cost) return false;
  me.pearls -= cost; me.forge = forgeLevel(me) + 1; return true;
}
export const chestFull = (me) => me.chest.length >= F.chest;
// Uma peça da classe que ainda não está no baú. Primeiro a faixa, depois o espaço do corpo, depois a peça. A Pena da Fênix só vem do Selo.
export function rollPiece(classId, level, owned, random) {
  const odds = forgeOdds(level); let t = 0; for (let r = random() * 100; t < 3 && r >= odds[t]; t++) r -= odds[t];
  const free = (tier) => ITEMS.filter((i) => i.tier === tier && i.n !== PENA && !owned.has(i.n) && itemFits(i, { classId }));
  const order = [t, ...[t - 1, t - 2, t - 3, t + 1, t + 2, t + 3].filter((x) => x >= 0 && x <= 3)]; // faixa esgotada: a de baixo e, por fim, a de cima
  for (const x of order) {
    const pool = free(TIERS[x]); if (!pool.length) continue;
    const slots = [...new Set(pool.map((i) => i.sl))], sl = slots[Math.floor(random() * slots.length)], list = pool.filter((i) => i.sl === sl);
    return list[Math.floor(random() * list.length)];
  }
  return null;
}
// Paga e deixa a peça na bancada. Devolve o item, ou null se não deu.
export function forgePiece(me, classId, random) {
  if (me.bench || chestFull(me) || me.pearls < F.price) return null;
  const it = rollPiece(classId, forgeLevel(me), new Set(me.chest.map((e) => e.n)), random); if (!it) return null;
  me.pearls -= F.price; me.bench = it.n; return it;
}
export function takeBench(me) { if (!me.bench || chestFull(me)) return false; me.chest.push({ n: me.bench, f: 1 }); me.bench = null; return true; }
export function sellBench(me) { if (!me.bench) return false; me.bench = null; me.pearls += F.sell; return true; }
// Peça forjada volta pela metade do que custou; a que veio do pesadelo vale como sucata, para o baú não virar fonte de dobrões negros.
export const pieceValue = (e) => (e.f ? F.sell : F.scrap);
export function sellPiece(me, i) { const e = me.chest[i]; if (!e) return false; me.chest.splice(i, 1); me.pearls += pieceValue(e); return true; }
// Escolhe o que vai no próximo pesadelo: uma peça por espaço do corpo.
export function togglePiece(me, i) {
  const e = me.chest[i]; if (!e) return; const on = !e.on, sl = ITEM_BY_NAME[e.n].sl;
  if (on) for (const o of me.chest) if (ITEM_BY_NAME[o.n].sl === sl) delete o.on;
  if (on) e.on = 1; else delete e.on;
}
// Começo do pesadelo: tira do baú o que vai junto e devolve os itens a vestir. `b` marca o que veio de casa.
export function packUp(me) {
  const out = me.chest.filter((e) => e.on).map((e) => ({ ...ITEM_BY_NAME[e.n], b: 1, ...(e.f ? { f: 1 } : {}) }));
  me.chest = me.chest.filter((e) => !e.on); return out;
}
// Acordar por escolha: o que está vestido vai para o baú. Pode passar do limite; aí o jogador vende antes de forjar ou dormir de novo.
export function bringHome(me, eq) { const l = Object.values(eq).filter((it) => it && ITEM_BY_NAME[it.n]); for (const it of l) me.chest.push({ n: it.n, ...(it.f ? { f: 1 } : {}) }); return l; }
