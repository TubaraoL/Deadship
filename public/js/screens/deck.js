// Avisos rápidos e o menu de cartas: a mão em cima, a coleção num carrossel embaixo.
import { spriteURL } from '../art/canvas.js';
import { cantPayMov, equipCard, freeSkillSlot, movOwed, unequipCard } from '../cards.js';
import { CARDS } from '../data/cards.js';
import { SUBS } from '../data/subclasses.js';
import { isPC } from '../device.js';
import { saveRun } from '../save.js';
import { hushed, snd } from '../sound.js';
import { G, skillSlots } from '../state.js';
import { $ } from '../util.js';
import { ARROWS, carousel, dragging, justDragged, page } from './carousel.js';
import { cardFace, con, lockHTML } from './hand.js';
import { R } from './hud.js';
import { cutActive } from './cutscene.js';
import { routed, tapped } from '../wire.js';

let toastT = null;
export function toast(title, text, ms = 3200) { const el = $('#toast'); if (!el || tapped('toast', title, text, ms) === false) return; if (hushed()) snd('ui-aviso', { delay: 0.03 }); el.innerHTML = `<b>${title}</b><br><small>${text}</small>`; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, ms); }

let tab = 'skill', pick = null, spot = 0; // aba; o que está escolhido ({ id } na coleção ou { i } na mão); a carta no meio do carrossel
const LIST = { skill: 'skills', equip: 'equips' };
export function toggleDeck() {
  if (!G) return; if (G.modal === cardsPage) { G.modal = null; pick = null; snd('gaveta-fecha'); return R(); }
  if (G.modal || G.turn !== 'p' || cutActive()) return; G.skillPreview = false; pick = null; spot = 0; tab = 'skill'; G.modal = cardsPage; snd('gaveta-abre'); R();
}
const no = (t, title = 'Cartas') => { toast(title, t); return false; };
const owed = (i) => { const name = movOwed(0, i); if (name) no(`É o movimento dela que paga a carta ${name}. Devolva ${name} antes.`, CARDS[G.hand.equips[i]].n); return !!name; };
// Põe a carta no espaço `i`; a que estava lá volta para a coleção. Quem tira movimento precisa ter movimento para pagar.
export function putCard(id, i) {
  if (G.es.length) return no('Edite o baralho fora de combate.'); if (routed('poe', id, i)) return true;
  if (CARDS[id].t === 'skill') { if (i < 1) return no('A carta principal não sai da mão.'); G.hand.skills[i] = id; } else {
    const old = G.hand.equips[i]; if (old) { if (owed(i)) return false; unequipCard(i); }
    if (cantPayMov(id)) { if (old) equipCard(old, i); return no(`Esta carta tira movimento, e você não tem mais nenhum para pagar. ${CARDS[id].con}.`, CARDS[id].n); }
    equipCard(id, i);
  }
  snd('carta-encaixa'); saveRun(); return true;
}
export function takeCard(kind, i) {
  if (G.es.length) return no('Edite o baralho fora de combate.'); if (routed('solta', kind, i)) return true;
  if (kind === 'skill') { if (i < 1) return no('A carta principal não pode ser removida.'); G.hand.skills[i] = null; } else { if (owed(i)) return false; unequipCard(i); }
  snd('carta-solta'); saveRun(); return true;
}
export function swapCards(kind, a, b) {
  if (G.es.length) return no('Edite o baralho fora de combate.'); if (kind === 'skill' && (a < 1 || b < 1)) return no('A carta principal fica no primeiro espaço.'); if (routed('troca', kind, a, b)) return true;
  for (const l of [G.hand[LIST[kind]], kind === 'equip' && G.hand.life]) if (l) [l[a], l[b]] = [l[b], l[a]]; snd('carta-encaixa'); saveRun(); return true;
}

const stored = (kind) => G.own.filter((id) => (CARDS[id].t === 'skill') === (kind === 'skill') && !G.hand[LIST[kind]].includes(id));
function hintHTML(id, coll) {
  const tap = isPC() ? 'clique' : 'toque';
  if (G.es.length) return 'Em combate você só pode olhar.'; if (!pick) return coll.length ? `Puxe a carta para cima, ou ${tap} nela.` : 'As cartas que você achar aparecem aqui.';
  if (pick.id) return `Agora ${tap} no espaço da mão.`; const c = CARDS[id]; return `<b>${c.n}:</b> ${tab === 'skill' ? c.desc : `+ ${c.pro} · − ${con(c)}`}`;
}
function cardsPage() {
  const h = G.h, sub = SUBS[h.sub], hand = G.hand[LIST[tab]], fight = G.es.length > 0, coll = stored(tab), fixed = (i) => tab === 'skill' && !i;
  if (pick && pick.id && !coll.includes(pick.id)) pick = null; if (pick && pick.i != null && !hand[pick.i]) pick = null; spot = Math.max(0, Math.min(spot, coll.length - 1));
  let slots = ''; for (let i = 0; i < (tab === 'skill' ? 4 : 2); i++) {
    const cls = `mini${pick && pick.id && !fixed(i) ? ' fits' : ''}`, at = `data-slot="${i}" data-quiet role="button" tabindex="0"`;
    slots += tab === 'skill' && i >= skillSlots() ? lockHTML('mini') : hand[i] ? cardFace(hand[i], `${cls}${pick && pick.i === i ? ' sel' : ''}${fixed(i) ? ' main' : ''}`, `${at} aria-label="${CARDS[hand[i]].n}, na mão"`) : `<div class="nc ${cls} empty" ${at} aria-label="Espaço vazio"><b class="n">vazio</b></div>`;
  }
  const id = pick && (pick.id || hand[pick.i]), free = tab === 'skill' ? freeSkillSlot() : hand.indexOf(null), act = fight || !pick ? '' : pick.id ? (free >= 0 ? '<button type="button" data-a="put" data-quiet>Pôr na mão</button>' : '') : fixed(pick.i) ? '' : '<button type="button" data-a="take" data-quiet>Tirar</button>';
  const el = page('cardsPage', `<header><h2>Cartas</h2><small>MP ${h.mp}/${h.maxMp}</small></header>${sub ? `<p class="passive"><img src="${spriteURL(sub.emb)}" alt=""><span><b>${sub.passive.n}:</b> ${sub.passive.desc}</span></p>` : ''}
<nav>${[['skill', 'Ações'], ['equip', 'Equipamentos']].map(([k, n]) => `<button type="button" data-tab="${k}" data-sound="ui-aba" class="${k === tab ? 'on' : ''}">${n} <i>${stored(k).length}</i></button>`).join('')}</nav>
<h3>Na mão${tab === 'equip' ? `<i>até o fim do ${G.mode === 'historia' ? 'arco' : 'andar'}</i>` : ''}</h3><div class="slotRow n${tab === 'skill' ? 4 : 2}">${slots}</div><h3>Coleção <i class="where"></i></h3>
<div class="reel"><div class="track">${coll.map((c, i) => `<div class="it" data-n="${i}">${cardFace(c, `full${pick && pick.id === c ? ' sel' : ''}`, `data-id="${c}" data-quiet role="button" tabindex="0" aria-label="${CARDS[c].n}, guardada"`)}</div>`).join('') || '<p class="none">Nenhuma carta guardada.</p>'}</div>${coll.length > 1 ? ARROWS : ''}</div>
<footer><p>${hintHTML(id, coll)}</p>${act}<button type="button" data-a="close" data-quiet>Voltar</button></footer>`);
  const row = el.querySelector('.track'), cz = carousel(row, spot, (i) => { spot = i; el.querySelector('.where').textContent = coll.length ? `${i + 1} de ${coll.length}` : ''; });
  dragging(el, {
    row, fits: (w, s) => !fixed(+s.dataset.slot) && +s.dataset.slot !== w.i,
    src: (t) => { if (fight) return null; const c = t.closest('.it.mid [data-id]'), s = t.closest('[data-slot]'); if (c) return { what: { id: c.dataset.id }, el: c }; return s && hand[+s.dataset.slot] && !fixed(+s.dataset.slot) ? { what: { i: +s.dataset.slot }, el: s, any: true } : null; },
    drop: (w, s, down) => { pick = null; if (s) { if (w.id) putCard(w.id, +s.dataset.slot); else swapCards(tab, w.i, +s.dataset.slot); } else if (w.i != null && down) takeCard(tab, w.i); R(); },
  });
  el.onclick = (e) => {
    if (justDragged(el)) return; const a = e.target.closest('[data-a]'), t = e.target.closest('[data-tab]'), s = e.target.closest('[data-slot]'), it = e.target.closest('.it');
    if (t) { if (t.dataset.tab !== tab) { tab = t.dataset.tab; pick = null; spot = 0; } return R(); }
    if (a) { const k = a.dataset.a; if (k === 'close') return toggleDeck(); if (k === 'prev' || k === 'next') return cz.to(cz.at + (k === 'prev' ? -1 : 1)); if (k === 'put') putCard(pick.id, free); else takeCard(tab, pick.i); pick = null; return R(); }
    if (s) { const i = +s.dataset.slot; if (pick && pick.id) { if (putCard(pick.id, i)) pick = null; } else { pick = hand[i] && !(pick && pick.i === i) ? { i } : null; snd('ui-toque'); } return R(); }
    if (it) { if (!it.classList.contains('mid')) return cz.to(+it.dataset.n); if (fight) return; const c = coll[+it.dataset.n]; if (pick && pick.i != null && !fixed(pick.i)) { putCard(c, pick.i); pick = null; } else { pick = pick && pick.id === c ? null : { id: c }; snd('ui-toque'); } R(); }
  };
}
