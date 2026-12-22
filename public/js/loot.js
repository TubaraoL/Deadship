// Itens na viagem: o que o jogador já tem, sorteio para salas e lojas, e a recompensa do chefe.
import { itemIconHTML } from './art/canvas.js';
import { CONFIG_LOOT } from './config.js';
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

// Item forte para o chão da sala de um miniboss (ou null, se o jogador já tem todos). É a única origem dos itens fortes.
export function rollStrongItem() {
  const taken = takenItems(), pool = ITEMS.filter((i) => i.tier === 'forte' && !taken.has(i.n));
  return pool.length ? pool[rnd(pool.length)] : null;
}

// Recompensa do chefe. História e primeira vitória do Arcade: o item épico, direto na mochila.
// Vitórias seguintes do Arcade: uma pilha de dobrões que cresce com o ciclo.
// Devolve o nome do item ou a quantidade de dobrões, para a tela de vitória anunciar.
export function grantBossReward() {
  if (G.mode === 'historia' || G.cy === 0) {
    const taken = takenItems(), it = ITEMS.find((i) => i.tier === 'epico' && !taken.has(i.n));
    if (it) { G.inv.push(it); return it.n; }
    if (G.mode === 'historia') return null;
  }
  const gold = CONFIG_LOOT.bossGold + CONFIG_LOOT.bossGoldPerCycle * G.cy;
  G.gold += gold;
  return gold;
}

// Trecho da tela de vitória que anuncia a recompensa do chefe e, se houve, o dado novo do herói.
export function bossLootHTML() {
  return lootHTML() + (G.dieUp ? `<p>Seu dado subiu para <b>D${G.dieUp}</b>.</p>` : '');
}
function lootHTML() {
  if (typeof G.bossLoot === 'number') return `<p>Você recebeu <b>${G.bossLoot} dobrões</b> do tesouro do capitão.</p>`;
  const it = ITEM_BY_NAME[G.bossLoot];
  return it ? `<p>Você recebeu ${itemIconHTML(it)}<b>${it.n}</b><br><small>${mdesc(it)} · está na mochila.</small></p>` : '';
}
