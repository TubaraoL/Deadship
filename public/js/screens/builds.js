// Teste de builds do General: a janela de montar, a luta e o resultado. Usa o modo 'treino' (não salva, não rende nada e não vai para o
// ranking) com G.test preenchido. As regras do que entra ficam em data/builds.js.
import { itemIconHTML, spriteURL } from '../art/canvas.js';
import { cantPayMov, equipCard } from '../cards.js';
import { CONFIG_LEVEL, CONFIG_PET } from '../config.js';
import { DUEL, DUMMY_TURNS, PHASES, ROOM, cardChoices, equipChoices, gearChoices, suggest, tidy } from '../data/builds.js';
import { CARDS } from '../data/cards.js';
import { CLASSES, OPEN_CLASSES } from '../data/classes.js';
import { ITEM_BY_NAME, SLN, SLOTS, fxHTML, mdesc } from '../data/items.js';
import { SUBS, subsOf } from '../data/subclasses.js';
import { enter } from '../map.js';
import { petSummon } from '../pet.js';
import { setFL, setFX } from '../render.js';
import { change, readStore } from '../save.js';
import { snd } from '../sound.js';
import { G, freshState, setG } from '../state.js';
import { endTraining } from '../training.js';
import { $ } from '../util.js';
import { V, closeVila } from '../vila.js';
import { toast } from './deck.js';
import { R } from './hud.js';
import { app } from './shop.js';
import { btn, closeWin, topics, win } from './vila.js';

let build = null, foe = 'boneco';
const saved = (cls) => readStore().chars[cls]?.build;
const keep = () => change((s) => { if (s.chars[build.cls]) s.chars[build.cls].build = build; if (s.char === build.cls) s.me.build = build; }); // a última build de cada personagem que o jogador já tem

// ---- montar ----
const opt = (v, label, now) => `<option value="${v}"${v === now ? ' selected' : ''}>${label}</option>`;
const TIER = [['inicial', 'Iniciais'], ['intermediario', 'Intermediários'], ['forte', 'Fortes'], ['epico', 'Épicos']];
const byTier = (list, tier, value, label, now) => TIER.map(([t, n]) => { const l = list.filter((x) => tier(x) === t); return l.length ? `<optgroup label="${n}">${l.map((x) => opt(value(x), label(x), now)).join('')}</optgroup>` : ''; }).join('');
const pick = (kind, i, name, options, note) => `<label class="bdRow"><span>${name}</span><select data-pick="${kind}" data-i="${i}">${opt('', '— vazio —', '')}${options}</select><small>${note || ''}</small></label>`;
export function openBuilds(cls) {
  if (cls || !build) { const id = cls || V.char; build = tidy(saved(id) || suggest(OPEN_CLASSES.includes(id) ? id : 'warrior', 'comeco')); }
  const b = build, P = PHASES[b.phase], seg = (act, list, now) => `<div class="seg">${list.map(([id, n]) => btn(act, n, { id, cls: id === now ? 'on' : '' })).join('')}</div>`, main = CARDS[b.sub ? SUBS[b.sub].main : 'skill_' + b.cls];
  const cards = cardChoices(b), card = (i) => { const now = b.cards[i] || '', l = cards.filter((id) => id === now || !b.cards.includes(id)); return pick('cards', i, `Carta ${i + 2}`, l.map((id) => opt(id, `${CARDS[id].n} (${CARDS[id].cost})`, now)).join(''), now && CARDS[now].desc); };
  const gear = (sl) => { const now = b.gear[sl] || ''; return pick('gear', sl, SLN[sl], byTier(gearChoices(b, sl), (i) => i.tier, (i) => i.n, (i) => `${i.n} · ${mdesc(i)}`, now), now && itemIconHTML(ITEM_BY_NAME[now]) + mdesc(ITEM_BY_NAME[now]) + fxHTML(ITEM_BY_NAME[now])); };
  const eq = (i) => { const now = b.equips[i] || ''; return pick('equips', i, `Especial ${i + 1}`, byTier(equipChoices().filter((id) => id === now || !b.equips.includes(id)), (id) => CARDS[id].tier, (id) => id, (id) => CARDS[id].n, now), now && `${CARDS[now].pro}<br>${CARDS[now].con || ''}`); };
  win(`<h2>Teste de build</h2>${seg('cls', OPEN_CLASSES.map((id) => [id, CLASSES[id].n]), b.cls)}${seg('phase', Object.entries(PHASES).map(([id, p]) => [id, p.n]), b.phase)}<p><small>Nível ${P.level}, D${P.die}, inimigos do andar ${P.floor}.</small></p>${P.sub ? seg('sub', subsOf(b.cls).map((id) => [id, `<img class="ico" src="${spriteURL(SUBS[id].emb)}" alt="">${SUBS[id].n}`]), b.sub) : '<p><small>A subclasse chega no nível 9.</small></p>'}
<h3>Cartas</h3><p><small>Principal: <b>${main.n}</b>, sempre na mão.</small></p>${Array.from({ length: P.hand }, (_, i) => card(i)).join('')}<h3>Equipamento</h3>${SLOTS.map(gear).join('')}<h3>Cartas de equipamento</h3>${eq(0)}${eq(1)}${btn('sugere', 'Voltar à build sugerida')}
<h3>Contra quem?</h3>${Object.entries(DUEL).map(([id, n]) => btn('luta', n, { id, cls: 'duel' })).join('')}<p><small>É um laboratório: não rende nada e não vai para o ranking.</small></p>${btn('volta', 'Voltar')}`, {
    cls: (id) => openBuilds(id), phase: (id) => { build = suggest(b.cls, id, b.sub); again(); }, sub: (id) => { build = suggest(b.cls, b.phase, id); again(); }, sugere: () => { build = suggest(b.cls, b.phase, b.sub); again(); },
    luta: (id) => { foe = id; keep(); fight(); }, volta: () => { keep(); topics('general'); },
  });
}
// Refaz a janela sem perder o lugar da rolagem.
function again() { const m = $('#m'), y = m.scrollTop; openBuilds(); m.scrollTop = y; }
$('#m').addEventListener('change', (e) => {
  const s = e.target.closest('[data-pick]'); if (!s || !build) return; const k = s.dataset.pick, i = s.dataset.i;
  if (k === 'gear') { if (s.value) build.gear[i] = s.value; else delete build.gear[i]; } else { const l = [...build[k]]; l[+i] = s.value; build[k] = l.filter(Boolean); }
  snd('ui-aba'); again(); const f = $(`#m [data-pick="${k}"][data-i="${i}"]`); if (f) f.focus({ preventScroll: true });
});

// ---- lutar ----
let seen = null; // vida de cada inimigo na última conferida: a diferença é o dano causado
export function heroFor(b) {
  const P = PHASES[b.phase], g = freshState(b.cls), h = g.h, L = CONFIG_LEVEL, W = CONFIG_PET.ups, wolf = b.sub === 'cacador'; g.cy = P.floor - 1;
  h.level = P.level; h.xpNext = 1e9; h.die = P.die; if (b.sub) h.sub = b.sub;
  for (let lv = 2; lv <= P.level; lv++) { // melhorias de nível meio a meio entre ataque e vida; no marco, um ataque a mais
    if (lv % L.milestone === 0) { h.ups.attacks += L.attacksUp; h.attacks += L.attacksUp; } else if (wolf && lv > L.subLevel) { if (lv % 2) { h.max += W.petHp[0]; h.ups.petHp = (h.ups.petHp || 0) + W.petHp[1]; } else { h.atk += W.atk[0]; h.ups.petAtk = (h.ups.petAtk || 0) + W.atk[1]; } } else if (lv % 2) { h.max += L.hp; h.ups.max += L.hp; } else { h.atk += L.dmg; h.ups.atk += L.dmg; }
  }
  setG(g); for (const n of Object.values(b.gear)) { const it = ITEM_BY_NAME[n]; app(h, it.m, 1); h.eq[it.sl] = it; }
  g.hand.skills = [b.sub ? SUBS[b.sub].main : 'skill_' + b.cls, ...b.cards]; while (g.hand.skills.length < (b.sub ? 4 : 3)) g.hand.skills.push(null); g.own.push(...b.cards);
  b.equips.forEach((id, i) => { if (cantPayMov(id)) return toast(CARDS[id].n, 'Ficou de fora: falta movimento para pagar o preço dela.'); g.own.push(id); equipCard(id, i); });
  h.hp = h.max; g.pots = { hp: 1, mp: 1 }; if (wolf) petSummon(); return g;
}
function fight() {
  closeWin(); if (V) closeVila(); setFL([]); setFX([]); seen = null; const g = heroFor(build), dummy = foe === 'boneco', plan = dummy ? ['marujo'] : foe === 'sala' ? [...ROOM] : [foe]; g.mode = 'treino'; g.test = { foe, turn: 0, dmg: 0, best: 0, now: 0 };
  g.rooms = { '0,0': { t: 'fight', plan, dim: dummy ? [8, 6] : [10, 8], obs: dummy ? ['6,1', '1,4'] : ['4,1', '5,6', '8,2'], spikes: [], cleared: false, look: 0 } }; g.cur = '0,0'; enter('0,0', 'w');
  if (dummy) Object.assign(g.es[0], { n: 'Boneco do General', hp: 9999, max: 9999, atk: 0, mov: 0, rng: 0, x: 5, y: 3, vx: 5, vy: 3 });
  R();
}
// Chamado por coach(), a cada mudança da tela: soma o dano e, com o boneco, encerra depois de DUMMY_TURNS turnos.
export function testCoach(el) {
  const t = G.test, now = new Map(G.es.map((e) => [e, Math.max(0, e.hp)])); if (seen) for (const [e, hp] of seen) { const d = hp - (now.get(e) ?? 0); if (d > 0) { t.dmg += d; t.now += d; } } seen = now;
  if (G.t > t.turn) { t.turn = G.t; t.best = Math.max(t.best, t.now); t.now = 0; }
  if (t.foe === 'boneco' && G.t >= DUMMY_TURNS && !G.over) { el.hidden = true; return testDone('fim'); }
  if (G.over || !G.es.length) { el.hidden = true; return; }
  const html = `${DUEL[t.foe]} · turno ${G.t + 1}${t.foe === 'boneco' ? ` de ${DUMMY_TURNS}` : ''}<small>dano neste turno: ${t.now} · no total: ${t.dmg}</small>`; if (el.dataset.s !== html) { el.innerHTML = html; el.dataset.s = html; } el.hidden = false;
}
// how: 'venceu', 'caiu' ou 'fim' (o boneco não cai).
export function testDone(how) {
  const t = G.test, h = G.h; if (G.over) return; if (seen) for (const [e, hp] of seen) if (!G.es.includes(e)) { t.dmg += hp; t.now += hp; } seen = null; $('#coach').hidden = true;
  const turns = how === 'fim' ? DUMMY_TURNS : G.t + 1, best = Math.max(t.best, t.now), row = (n, v) => `<div class="bdRes"><span>${n}</span><b>${v}</b></div>`; G.turn = 'e'; G.over = 1; G.es = how === 'fim' ? [] : G.es;
  const say = { venceu: 'Nada mal. Em geral, é assim que se faz.', caiu: 'Você caiu. Geralmente isso quer dizer alguma coisa sobre a build.', fim: 'Pronto. De modo geral, o boneco não reclamou.' }[how]; snd(how === 'caiu' ? 'derrota' : 'vila-treino-fim');
  G.modal = `<h2>${how === 'caiu' ? 'A build não aguentou' : how === 'venceu' ? 'A build venceu' : 'Resultado'}</h2><p><small>${DUEL[t.foe]} · ${CLASSES[h.classId].n}${h.sub ? ', ' + SUBS[h.sub].n : ''} · ${PHASES[build.phase].n}</small></p>${row('Dano por turno', (t.dmg / turns).toFixed(1).replace('.', ','))}${row('Melhor turno', best)}${row('Dano total', t.dmg)}${row('Turnos', turns)}${t.foe === 'boneco' ? '' : row('Vida que sobrou', `${Math.max(0, h.hp)} de ${h.max}`)}<p><small>General Lisado: «${say}»</small></p><button onclick="testAgain()">De novo</button><button onclick="testEdit()">Trocar a build</button><button onclick="testQuit()">Sair</button>`; R();
}
export function testAgain() { G.modal = null; fight(); }
export function testQuit() { endTraining(false); }
export function testEdit() { endTraining(false); openBuilds(); }
