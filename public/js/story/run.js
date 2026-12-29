// Modo História: começo de um arco, derrota, fim de arco, checkpoint e status acumulados.
// No aparelho, a gaveta "historia" do save guarda:
//   run        = a viagem em andamento (mesma regra de gravação do Arcade);
//   status     = o que sobrevive à morte: classe, nível, experiência e melhorias de nível;
//   arrived    = último arco em que o jogador já chegou (a cena de chegada toca só na primeira vez);
//   checkpoint = o que o jogador leva de um arco concluído para o próximo: cartas de habilidade, itens, dobrões, poções e o dado.
import { CONFIG_ARCS, CONFIG_MAP, CONFIG_STORY } from '../config.js';
import { gearNow } from '../cards.js';
import { CARDS, cardFits } from '../data/cards.js';
import { CLASSES } from '../data/classes.js';
import { SUBS } from '../data/subclasses.js';
import { DICE } from '../dice.js';
import { MINI_IDS, XABLAU_IDS } from '../data/foes.js';
import { levelThen } from '../level.js';
import { bossLootHTML } from '../loot.js';
import { enter } from '../map.js';
import { setFL, setFX } from '../render.js';
import { playCutscene } from '../screens/cutscene.js';
import { readStore, useChar, writeStore } from '../save.js';
import { R } from '../screens/hud.js';
import { nickConfirmed, showNickPrompt } from '../screens/nick.js';
import { app } from '../screens/shop.js';
import { backToVila } from '../screens/vila.js';
import { G, freshState, placeText, setG } from '../state.js';
import { rnd } from '../util.js';
import { arcConf, storyEnemyCount, tierFraction } from './difficulty.js';
import { genStoryMap } from './map.js';

// Arcos que já existem no jogo. Com um arco concluído e nenhum seguinte, a tela inicial mostra "em breve".
export const STORY_ARCS = 2;

export const storyData = () => readStore().historia;
// Próximo arco a jogar: o seguinte ao último concluído.
export const nextArc = (data) => (data.checkpoint ? (Number(data.checkpoint.arc) || 0) + 1 : 1);

// O jogador concluiu um arco e ainda não pôs os pés no seguinte?
export const needsArrival = (data) => { const arc = nextArc(data); return arc > 1 && arc <= STORY_ARCS && data.arrived !== arc; };

function statusOf(g) {
  const h = g.h;
  return { classId: h.classId, sub: h.sub || null, level: h.level, xp: h.xp, xpNext: h.xpNext, ups: { ...h.ups }, pendingUps: g.pendingUps, pendingLv: [...g.pendingLv] };
}
function applyStatus(g, s) {
  const h = g.h, ups = { atk: 0, max: 0, attacks: 0, mov: 0, ...(s.ups || {}) };
  h.level = s.level || 1; h.xp = s.xp || 0; h.xpNext = s.xpNext || h.xpNext; h.ups = ups;
  h.atk += ups.atk; h.max += ups.max; h.hp = h.max; h.attacks = 1 + ups.attacks; h.mov += ups.mov;
  g.attacksLeft = h.attacks; g.mvLeft = h.mov;
  g.pendingUps = s.pendingUps || 0; g.pendingLv = [...(s.pendingLv || [])];
  if (SUBS[s.sub] && SUBS[s.sub].cls === h.classId) { h.sub = s.sub; g.hand.skills[0] = SUBS[s.sub].main; } // a principal da subclasse fica no lugar da de classe
}
function checkpointOf(g) {
  return { arc: g.arc, skills: g.own.filter((id) => CARDS[id] && CARDS[id].t === 'skill'), hand: [...g.hand.skills],
    inv: [...g.inv], eq: { ...g.h.eq }, gold: g.gold, pots: { ...g.pots }, die: g.h.die };
}
function applyCheckpoint(g, cp) {
  const h = g.h, known = (id) => id && CARDS[id] && CARDS[id].t === 'skill' && !CARDS[id].cls && !CARDS[id].main && cardFits(id, h);
  g.own = (cp.skills || []).filter(known);
  const hand = (cp.hand || []).filter((id, i) => i > 0 && known(id) && g.own.includes(id)).slice(0, h.sub ? 3 : 2);
  g.hand.skills = [g.hand.skills[0], hand[0] || null, hand[1] || null, hand[2] || null]; // a carta principal fica sempre na primeira posição; o quarto espaço só existe com a subclasse
  g.inv = (cp.inv || []).map(gearNow);
  for (const [slot, item] of Object.entries(cp.eq || {})) if (item && item.m) { const it = gearNow(item); app(h, it.m, 1); h.eq[slot] = it; }
  h.hp = h.max;
  if (DICE.includes(cp.die)) h.die = cp.die; // o dado do herói é o do último arco concluído
  g.gold = cp.gold || 0; g.pots = { hp: 1, mp: 1, ...(cp.pots || {}) };
}

// Começa (ou recomeça, depois de uma derrota) o arco atual do personagem. `boat`: ele partiu da vila, no barquinho.
export function startArc(classId, { boat = false } = {}) {
  if (!nickConfirmed) return showNickPrompt();
  if (CLASSES[classId]) useChar(classId);
  const store = readStore(), data = store.historia, arc = nextArc(data);
  if (arc > STORY_ARCS) return backToVila('porto', 'praca');
  const cls = data.status && CLASSES[data.status.classId] ? data.status.classId : CLASSES[classId] ? classId : 'warrior';
  setFL([]); setFX([]);
  const g = freshState(cls);
  g.mode = 'historia'; g.arc = arc;
  if (data.status) applyStatus(g, data.status);
  if (data.checkpoint) applyCheckpoint(g, data.checkpoint);
  const map = genStoryMap(rnd, CONFIG_STORY, arc > 1 ? XABLAU_IDS : MINI_IDS);
  g.rooms = map.rooms; g.cur = map.start; g.tier = 0; g.maxTier = map.combat;
  if (!data.status) { data.status = statusOf(g); writeStore(store); } // fixa a classe da história desde o primeiro passo
  const arriving = needsArrival(data);
  if (arriving) { data.arrived = arc; writeStore(store); }
  setG(g);
  enter(g.cur, 'w');
  if (arriving) playCutscene(boat ? 'barquinho' : 'ilha');
  if (g.pendingUps > 0) levelThen(null); // níveis ganhos na sala em que o herói caiu
}

// Inimigos de uma sala do História, decididos na primeira visita. É aqui que o tier sobe.
export function storyPlan(r, crew) {
  const S = arcConf(CONFIG_STORY, CONFIG_ARCS, G.arc);
  if (r.t === 'boss') { r.tier = G.maxTier; return G.arc > 1 ? ['fenix'] : ['capitao', ...Array.from({ length: S.bossMinions }, () => 'marujo')]; } // a Fênix luta sozinha
  if (r.t !== 'fight' && r.t !== 'double' && r.t !== 'mini') return [];
  r.tier = G.tier; G.tier++;
  if (r.t === 'mini') return [r.mini]; // o miniboss luta sozinho e conta como uma sala de combate
  const f = tierFraction(r.tier, G.maxTier); return crew(storyEnemyCount(r.t, f, S, CONFIG_MAP), f, r.t === 'double');
}

// Derrota: nada vai para o ranking. O herói volta ao início do arco só com o que o status e o checkpoint guardam.
export function storyLose() {
  G.turn = 'e'; G.over = 1;
  const store = readStore();
  store.historia.status = statusOf(G); store.historia.run = null; writeStore(store);
  G.modal = `<h2>Você caiu</h2><p>${G.h.n} ${placeText().fall}, mas a história continua.</p><p><small>Você volta ao início do Arco ${G.arc} com o nível e as melhorias que conquistou. Cartas, itens e dobrões ganhos neste arco se perdem.</small></p><button onclick="amuletHome()">Voltar à vila</button>`;
  R();
}
// Também é o botão "Seguir para a ilha": startArc sabe em que arco a história está e se a cena de chegada já tocou.
export function retryArc() { startArc(); }
// "Voltar à vila" no fim do Arco 1: o navio encalha na ilha e o amuleto traz o herói. O Arco 2 passa a sair do porto, no barquinho.
export function leaveShip() { G.modal = null; R(); playCutscene('volta', () => backToVila('porto', 'praca')); }

// Fim de arco: grava o checkpoint e encerra a viagem. As cartas de equipamento não entram: elas se desfazem na troca de arco.
export function storyArcDone() {
  const store = readStore(), arc = G.arc;
  store.historia.status = statusOf(G); store.historia.checkpoint = checkpointOf(G); store.historia.run = null; writeStore(store);
  G.over = 1;
  G.modal = `<h2>Arco ${arc} concluído!</h2><p>Um portal se abre sob o CAPITÃO!! Vesbend e o arrasta para longe do navio.</p>${bossLootHTML()}<p><small>Progresso guardado: nível, melhorias, cartas de habilidade, itens, dobrões, poções e o dado.${arc >= STORY_ARCS ? ` O Arco ${arc + 1} está em preparo.` : ''}</small></p>${arc < STORY_ARCS ? '<button onclick="retryArc()">Seguir para a ilha</button>' : ''}<button onclick="leaveShip()">Voltar à vila</button>`;
  R();
}

// Fim da história (por enquanto): a Fênix chegou ao limite de vida e o evento final começou. Grava o progresso como um arco
// concluído e encerra a viagem; `answer` é a opção escolhida na pergunta final, guardada para os próximos arcos.
export function storyFinish(answer) {
  const store = readStore();
  store.historia.status = statusOf(G); store.historia.checkpoint = checkpointOf(G); store.historia.run = null;
  if (answer != null) store.historia.answer = answer;
  writeStore(store);
}

// "Recomeçar a história do zero": apaga viagem, checkpoint e status, e libera a escolha de classe.
export function resetStory() {
  const store = readStore();
  store.historia = { run: null, checkpoint: null, status: null };
  writeStore(store);
}
