// Itens na viagem: o que o jogador já tem, sorteio para salas e lojas, e a recompensa do chefe.
import { itemIconHTML } from './art/canvas.js';
import { blockOf } from './arcade-floors.js';
import { CONFIG_ARCADE, CONFIG_LOOT } from './config.js';
import { ITEMS, ITEM_BY_NAME, PENA, fxHTML, itemDrops, mdesc } from './data/items.js';
import { mine } from './party.js';
import { G, secOf } from './state.js';
import { tierFraction } from './story/difficulty.js';
import { interChance, pickPiece, rollItem } from './story/loot.js';

// Nomes dos itens que já estão com o jogador ou à espera dele: mochila, equipados, no chão de alguma sala e nas lojas.
// O sorteio nunca repete um desses.
export function takenItems() {
  const taken = new Set([...G.inv, ...Object.values(G.h.eq)].filter(Boolean).map((it) => it.n));
  for (const r of Object.values(G.rooms)) {
    for (const d of r.drops || []) if (d.item && (!G.party || mine(d))) taken.add(d.item);
    for (const it of (G.party ? r.stocks?.[G.who] : r.stock) || []) if (it && it.sl) taken.add(it.n);
  }
  return taken;
}

// Só entra em sorteio, loja e recompensa o que a classe do herói pode usar e, com a subclasse escolhida, o que não foi feito para a outra.
const usable = () => ITEMS.filter((i) => itemDrops(i, G.h));

// Em que ponto do caminho o jogador está: no História, o tier da sala; no Arcade, o andar (os três primeiros).
function progressPoint(r) {
  if (G.mode === 'historia' && G.arc > 1) return 1; // a ilha começa onde o navio terminou
  if (G.mode === 'historia') return r.tier == null ? secOf() / 3 + 0.01 : tierFraction(r.tier, G.maxTier);
  return Math.min(2, G.cy) / 3 + 0.01;
}

// Item para o chão de uma sala limpa (ou null, se o jogador já tem todos os que podem sair).
export function rollRoomItem(r) {
  return rollItem(usable(), takenItems(), interChance(progressPoint(r)), Math.random);
}

// Estoque de itens de uma loja: até `count` itens diferentes, só iniciais e intermediários.
export function rollShopItems(r, count) {
  const taken = takenItems(), list = [];
  for (let i = 0; i < count; i++) {
    const it = rollItem(usable(), taken, interChance(progressPoint(r)), Math.random);
    if (!it) break;
    taken.add(it.n); list.push(it);
  }
  return list;
}

// Item forte de um miniboss (ou null, se o jogador já tem todos): no chão da sala, no História; direto na mochila,
// quando o miniboss é o chefe do andar no Arcade. É a única origem dos itens fortes.
export function rollStrongItem() {
  const taken = takenItems(), pool = usable().filter((i) => i.tier === 'forte' && !taken.has(i.n));
  return pickPiece(pool, Math.random);
}

// Pilha de dobrões do chefe grande do Arcade, quando ele não tem item novo para dar. Cresce a cada bloco de andares.
const bossPile = () => CONFIG_LOOT.bossGold + CONFIG_LOOT.bossGoldPerBlock * (blockOf(G.cy + 1, CONFIG_ARCADE) - 1);

// Recompensa do chefe, direto na mochila. `plan` é a lista de inimigos da sala do chefe.
// Vesbend (História e Arcade): o item épico; no Arcade, se o jogador já o tem, uma pilha de dobrões.
// Miniboss como chefe de andar (Arcade): um item forte; sem item forte novo, a pilha do miniboss.
// Grupo de minibosses sem o Vesbend: um item forte e mais a pilha do chefe.
// Devolve { item, gold } para a tela de vitória anunciar.
export function grantBossReward(plan) {
  const reward = { item: null, gold: 0 };
  const give = (it) => { if (it) { G.inv.push(it); reward.item = it.n; } return it; };
  if (G.mode !== 'historia' && plan && plan.includes('fenix')) {
    reward.gold = bossPile(); // a Fênix do Arcade deixa só o tesouro do andar: a Pena vem do Selo
  } else if (G.mode === 'historia' || !plan || plan.includes('capitao')) {
    const taken = takenItems();
    if (!give(pickPiece(usable().filter((i) => i.tier === 'epico' && i.n !== PENA && !taken.has(i.n)), Math.random)) && G.mode !== 'historia') reward.gold = bossPile();
  } else {
    const strong = give(rollStrongItem());
    if (plan.length > 1) reward.gold = bossPile();
    else if (!strong) reward.gold = CONFIG_LOOT.miniGold;
  }
  G.gold += reward.gold;
  return reward;
}

// Trecho da tela de vitória que anuncia a recompensa do chefe e, se houve, o dado novo do herói.
export function bossLootHTML() {
  return lootHTML() + (G.dieUp ? `<p>Seu dado subiu para <b>D${G.dieUp}</b>.</p>` : '');
}
function lootHTML() {
  let loot = G.bossLoot; // viagens salvas antes dos andares guardavam só o nome do item ou a quantidade de dobrões
  if (typeof loot === 'number') loot = { gold: loot }; else if (typeof loot === 'string') loot = { item: loot };
  if (!loot) return '';
  const it = ITEM_BY_NAME[loot.item];
  return (it ? `<p>Você recebeu ${itemIconHTML(it)}<b>${it.n}</b><br><small>${mdesc(it)} · está na mochila.${fxHTML(it)}</small></p>` : '')
    + (loot.gold ? `<p>Você recebeu <b>${loot.gold} dobrões</b> do tesouro do andar.</p>` : '');
}
