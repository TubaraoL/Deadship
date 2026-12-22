// Itens na viagem: o que o jogador já tem, sorteio para salas e lojas, e a recompensa do chefe.
import { itemIconHTML } from './art/canvas.js';
import { ITEMS, ITEM_BY_NAME, mdesc } from './data/items.js';
import { G, secOf } from './state.js';
import { tierFraction } from './story/difficulty.js';
import { interChance, rollItem } from './story/loot.js';
import { rnd } from './util.js';

// Nomes dos itens que já estão com o jogador ou à espera dele: mochila, equipados, no chão de alguma sala e nas lojas.
// O sorteio nunca repete um desses.
export function takenItems() {
  const taken = new Set([...G.inv, ...Object.values(G.h.eq)].filter(Boolean).map((it) => it.n));
  for (const r of Object.values(G.rooms)) {
    for (const d of r.drops || []) if (d.item) taken.add(d.item);
    for (const it of r.stock || []) if (it && it.sl) taken.add(it.n);
  }
  return taken;
}

// Em que ponto do caminho o jogador está: no História, o tier da sala; no Arcade, o ciclo.
function progressPoint(r) {
  if (G.mode === 'historia') return r.tier == null ? secOf() / 3 + 0.01 : tierFraction(r.tier, G.maxTier);
  return Math.min(2, G.cy) / 3 + 0.01;
}

// Item para o chão de uma sala limpa (ou null, se o jogador já tem todos os que podem sair).
export function rollRoomItem(r) {
  return rollItem(ITEMS, takenItems(), interChance(progressPoint(r)), Math.random);
}

// Estoque de itens de uma loja: até `count` itens diferentes, só iniciais e intermediários.
export function rollShopItems(r, count) {
  const taken = takenItems(), list = [];
  for (let i = 0; i < count; i++) {
    const it = rollItem(ITEMS, taken, interChance(progressPoint(r)), Math.random);
    if (!it) break;
    taken.add(it.n); list.push(it);
  }
  return list;
}

// Recompensa do chefe, direto na mochila. História e primeira vitória do Arcade: o item épico.
// Vitórias seguintes do Arcade: um item forte por ciclo. Devolve o nome do item, para a tela de vitória anunciar.
export function grantBossReward() {
  const taken = takenItems();
  let it = null;
  if (G.mode === 'historia' || G.cy === 0) it = ITEMS.find((i) => i.tier === 'epico' && !taken.has(i.n)) || null;
  else { const pool = ITEMS.filter((i) => i.tier === 'forte' && !taken.has(i.n)); it = pool.length ? pool[rnd(pool.length)] : null; }
  if (it) G.inv.push(it);
  return it ? it.n : null;
}

// Trecho da tela de vitória que anuncia o item do chefe.
export function bossLootHTML() {
  const it = ITEM_BY_NAME[G.bossLoot];
  return it ? `<p>Você recebeu ${itemIconHTML(it)}<b>${it.n}</b><br><small>${mdesc(it)} · está na mochila.</small></p>` : '';
}
