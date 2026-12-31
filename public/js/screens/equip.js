// EQUIP: o herói com os quatro espaços em volta e a mochila num carrossel, um tipo de item por vez. Em combate, só para olhar.
import { drawHero, itemIconHTML } from '../art/canvas.js';
import { SLN, SLOTS, fxHTML, mdesc } from '../data/items.js';
import { G } from '../state.js';
import { ARROWS, carousel, dragging, justDragged, page } from './carousel.js';
import { R } from './hud.js';
import { tierOf, diffHTML } from './shelf.js';
import { eqp, onlyFor, unq } from './shop.js';

let kind = 'w', spot = 0, worn = false; // tipo de item, o que está no meio do carrossel, e se a ficha mostrada é a do item em uso
const count = (sl) => G.inv.filter((it) => it.sl === sl).length;
export function eq() { kind = SLOTS.find(count) || 'w'; spot = 0; worn = false; G.modal = equipPage; R(); }
const itemFace = (it, attrs = '') => { const fx = fxHTML(it), only = onlyFor(it), on = G.h.eq[it.sl] === it; return `<div class="nc item t-${it.tier || 'inicial'}" ${attrs}><span class="pic">${itemIconHTML(it)}</span><b class="n">${it.n}</b><small class="tier">${tierOf(it)}</small><small class="d${fx.length > 170 ? ' xl' : ''}">${mdesc(it)}${fx}</small>${only ? `<small class="diff dn">${only}${on ? ': se tirar, não volta' : ''}</small>` : on ? '' : diffHTML(it)}</div>`; };

function equipPage() {
  const h = G.h, fight = G.es.length > 0, list = G.inv.map((it, j) => [it, j]).filter(([it]) => it.sl === kind), on = h.eq[kind], own = worn && !!on; spot = Math.max(0, Math.min(spot, list.length - 1));
  const slot = (sl) => { const it = h.eq[sl]; return `<div class="gear ${sl}${sl === kind ? ' sel' : ''}${it ? '' : ' empty'}" data-slot="${sl}" data-sound="ui-aba" role="button" tabindex="0"><small>${SLN[sl]}</small>${it ? itemIconHTML(it) + `<b>${it.n}</b>` : '<b>vazio</b>'}</div>`; };
  const el = page('equipPage', `<header><h2>Equipamentos</h2><small>${h.n} · Nv ${h.level}</small></header>
<dl>${[['ATQ', Math.floor(h.atk)], ['VIDA', h.max], ['RED', h.red], ['MOV', h.mov], ['MP', h.maxMp]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
<div class="doll">${slot('w')}${slot('a')}<canvas width="28" height="32" aria-hidden="true"></canvas>${slot('t')}${slot('b')}</div>
<nav>${SLOTS.map((s) => `<button type="button" data-tab="${s}" data-sound="ui-aba" class="${s === kind ? 'on' : ''}">${SLN[s]} <i>${count(s)}</i></button>`).join('')}</nav><h3>${own ? 'Em uso' : 'Mochila <i class="where"></i>'}</h3>
<div class="reel">${own ? `<div class="worn">${itemFace(on)}</div>` : `<div class="track">${list.map(([it, j], i) => `<div class="it" data-n="${i}">${itemFace(it, `data-j="${j}"`)}</div>`).join('') || '<p class="none">Nenhum item deste tipo na mochila.</p>'}</div>${list.length > 1 ? ARROWS : ''}`}</div>
<footer>${fight ? '<p>Em combate você só pode olhar.</p>' : own ? '<button type="button" data-a="off" data-quiet>Tirar</button><button type="button" data-a="bag" data-sound="ui-aba">Mochila</button>' : list.length ? '<button type="button" data-a="on" data-quiet>Equipar</button>' : ''}<button type="button" data-a="close">Voltar</button></footer>`);
  const cv = el.querySelector('canvas').getContext('2d'); cv.imageSmoothingEnabled = false; drawHero(cv, h, 2, 12, 16); // o herói inteiro, de 16×24, com a arma
  const row = el.querySelector('.track'), cz = row && carousel(row, spot, (i) => { spot = i; el.querySelector('.where').textContent = list.length ? `${i + 1} de ${list.length}` : ''; });
  if (row) dragging(el, { row, src: (t) => { const c = !fight && t.closest('.it.mid [data-j]'); return c ? { what: +c.dataset.j, el: c } : null; }, fits: (j, s) => s.dataset.slot === kind, drop: (j, s) => { if (s) eqp(j); else R(); } });
  el.onclick = (e) => {
    if (justDragged(el)) return; const a = e.target.closest('[data-a]'), t = e.target.closest('[data-tab]'), s = e.target.closest('[data-slot]'), it = e.target.closest('.it');
    if (t || s) { const to = t ? t.dataset.tab : s.dataset.slot, same = to === kind; if (!same) { kind = to; spot = 0; } worn = !!s && !(same && own) && !!h.eq[to]; return R(); } // o espaço mostra o que está em uso; de novo, volta à mochila
    if (it && !it.classList.contains('mid')) return cz.to(+it.dataset.n); if (!a) return; const k = a.dataset.a;
    if (k === 'close') return G.back(); if (k === 'prev' || k === 'next') return cz.to(cz.at + (k === 'prev' ? -1 : 1)); if (k === 'bag') { worn = false; return R(); }
    if (k === 'on') eqp(list[cz.at][1]); else { worn = false; unq(kind); }
  };
}
