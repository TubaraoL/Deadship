// As cartas da mão no celular: grandes, abaixo do controle, quando sobra altura; senão, só as pequenas da barra CARTAS.
// No PC a mão é outra (screens/pc.js).
import { spriteURL } from '../art/canvas.js';
import { CARDS, ELEMENTS } from '../data/cards.js';
import { isPC } from '../device.js';
import { TIER_NAMES } from '../forge.js';
import { cardCooldown, cardCost, nextCard, tapCard } from '../skills.js';
import { G, skillSlots } from '../state.js';
import { $ } from '../util.js';
import { V } from '../vila.js';
import { toggleDeck } from './deck.js';

// Símbolo do elemento da carta, no canto de baixo.
export const elHTML = (c) => (c.el ? `<i class="el" style="--el:${ELEMENTS[c.el][1]}" title="${ELEMENTS[c.el][0]}">${ELEMENTS[c.el][2]}</i>` : '');
export const con = (c) => c.con.replace(/^[−-]/, ''); // o sinal de menos já vem na frente
const turns = (n) => (n ? `↻ ${n} turno${n > 1 ? 's' : ''}` : 'todo turno');
// Uma carta inteira. As telas mostram dela o que cabe (css/telas.css). Nome comprido ou com palavra longa sai em letra menor.
export function cardFace(id, cls = '', attrs = '', extra = '') {
  const c = CARDS[id], n = `<b class="n${/\S{11}/.test(c.n) || c.n.length > 19 ? ' w' : ''}">${c.n}</b>`;
  if (c.t !== 'skill') return `<div class="nc equip r${c.rar || 0} ${cls}" ${attrs}>${n}<span class="i">${c.ic}</span><small class="tier">${TIER_NAMES[c.tier] || ''}</small><small class="d"><i class="up">+ ${c.pro}</i><i class="dn">− ${con(c)}</i></small>${extra}</div>`;
  const cd = cardCooldown(id); return `<div class="nc r${c.rar || 0} ${cls}" ${attrs}>${n}<i class="c">${cardCost(id)}</i><span class="i">${c.ic}</span>${elHTML(c)}<small class="d${c.desc.length > 110 ? ' xl' : ''}">${c.desc}</small><small class="t" data-s="${cd ? '↻' + cd : ''}">${turns(cd)}</small>${extra}</div>`;
}
export const lockHTML = (cls = '') => `<div class="nc lock ${cls}"><img src="${spriteURL('cadeado')}" alt=""><b class="n">SUB</b></div>`;
// A faixa tem 2 linhas; texto comprido ganha a terceira e, no limite, letra menor.
const stripSize = (c) => { const n = (c.n + c.desc).length * 390 / Math.min(innerWidth, 520); return n > 150 ? ' xl xxl' : n > 92 ? ' xl' : ''; };

const TAB = 30, NEED = 104, MOST = 200; // altura da barra fina, e o mínimo e o máximo das cartas grandes, em pixels
const deck = $('#deck'), el = $('#hand'), mini = $('#deckMini'), gb = $('#gb');
const room = () => innerHeight - (parseFloat(getComputedStyle(deck).paddingBottom) || 0) - TAB - (gb.getBoundingClientRect().bottom + scrollY);
const put = (e, html) => { if (e._html !== html) { e._html = html; e.innerHTML = html; } };
const backIn = (id) => (G.es.length && !G.used[id] && G.cd[id] > 0 ? G.cd[id] : 0);
const state = (id) => (!G.es.length ? '' : G.used[id] || G.cd[id] > 0 ? ' used' : G.h.mp < cardCost(id) ? ' bad' : '');
const label = (id) => { const back = backIn(id); return `${CARDS[id].n}, custo ${cardCost(id)}${G.es.length && G.used[id] ? ', já usada neste turno' : back ? `, volta em ${back} turno${back > 1 ? 's' : ''}` : ''}`; };

function barHTML() {
  let s = '';
  for (let i = 0; i < 4; i++) {
    const id = i < skillSlots() ? G.hand.skills[i] : null; if (i >= skillSlots()) { s += `<span class="mc lock" title="Abre com a subclasse"><img src="${spriteURL('cadeado')}" alt=""><b>SUB</b></span>`; continue; } if (!id) { s += '<span class="mc empty"></span>'; continue; }
    const back = backIn(id); s += `<button class="mc${G.cardSel === i && G.skillPreview ? ' sel' : ''}${state(id)}" data-act="tap" data-i="${i}" aria-label="${label(id)}"><em>${CARDS[id].ic}</em>${back ? `<b class="cdn">${back}</b>` : `<b>${cardCost(id)}</b>`}</button>`;
  }
  for (const id of G.hand.equips) s += id ? `<span class="mc eqm" title="${CARDS[id].n}"><em>${CARDS[id].ic}</em></span>` : '<span class="mc empty eq"></span>'; return s;
}
function handHTML() {
  const fight = G.es.length > 0, picked = G.skillPreview && G.cardSel != null, cur = picked ? G.cardSel : fight ? nextCard() : 0, c = CARDS[G.hand.skills[cur]]; let s = '';
  for (let i = 0; i < 4; i++) {
    const id = i < skillSlots() ? G.hand.skills[i] : null, back = id && backIn(id);
    s += i >= skillSlots() ? lockHTML() : !id ? '<div class="nc empty"><b class="n">vazio</b></div>' : cardFace(id, `${state(id)}${picked && G.cardSel === i ? ' sel' : ''}${fight && i === cur ? ' cur' : ''}`, `data-i="${i}" data-act="tap" role="button" aria-label="${label(id)}"`, back ? `<b class="back">${back}</b>` : '');
  }
  return `<div class="cards">${s}</div>${c ? `<p class="strip${stripSize(c)}"><b>${c.n}</b> ${c.desc}</p>` : ''}`; // a faixa conta a carta escolhida ou a próxima que o B usa
}
// Chamado por R(), a cada mudança do jogo, e quando a tela muda de tamanho.
export function paintHand() {
  if (!G) { document.body.classList.remove('bigHand'); return; }
  const free = V || isPC() || gb.classList.contains('sealOn') ? 0 : room(), big = free >= NEED; document.body.classList.toggle('bigHand', big);
  put(mini, barHTML()); if (!big) return put(el, '');
  const tall = Math.min(MOST, free); el.style.height = tall + 'px'; el.style.marginTop = (free - tall) / 2 - 4 + 'px'; put(el, handHTML()); // o desenho do controle termina uns 4 px antes da caixa dele
}
for (const [t, on] of [[window, 'resize'], [window.visualViewport, 'resize'], [window, 'pageshow']]) if (t) t.addEventListener(on, () => { if (G) paintHand(); });

// Em combate, o toque mostra o alcance e o segundo usa. Fora dele, abre o menu de cartas.
el.addEventListener('click', (e) => { const c = e.target.closest('[data-i]'); if (G && c && G.es.length) tapCard(+c.dataset.i); else toggleDeck(); });
// A barra: as cartas pequenas fazem o mesmo em combate; o resto dela, tocado ou puxado para cima, abre o menu.
let pull = null;
deck.addEventListener('pointerdown', (e) => { pull = { id: e.pointerId, y: e.clientY }; });
addEventListener('pointermove', (e) => { if (pull && e.pointerId === pull.id && e.clientY - pull.y < -24) { pull = null; toggleDeck(); } });
addEventListener('pointerup', () => { pull = null; });
deck.addEventListener('click', (e) => { const c = e.target.closest('[data-i]'); if (G && c && G.es.length) tapCard(+c.dataset.i); else toggleDeck(); });

// Segurar o dedo numa carta mostra ela inteira; soltar fecha.
let held = false;
for (const box of [el, mini]) {
  let t = 0; const stop = () => { clearTimeout(t); const p = $('#peek'); if (p) { p.remove(); setTimeout(() => { held = false; }, 60); } };
  box.addEventListener('pointerdown', (e) => { const c = e.target.closest('[data-i]'), id = G && c && G.hand.skills[+c.dataset.i]; if (id) t = setTimeout(() => { held = true; pull = null; document.body.insertAdjacentHTML('beforeend', `<div id="peek">${cardFace(id, 'full')}</div>`); }, 350); });
  box.addEventListener('contextmenu', (e) => e.preventDefault()); box.addEventListener('click', (e) => { if (held) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, stop);
}
