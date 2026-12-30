// O que as telas cheias (cartas, EQUIP e loja) têm em comum: a página dentro de #m, o carrossel e o arrasto com dedo ou mouse.
// Uma tela cheia é uma função guardada em G.modal: R() a chama de novo a cada mudança (screens/hud.js), e ela desenha tudo outra vez.
import { $ } from '../util.js';

export const all = (q, el) => [...el.querySelectorAll(q)];
// Sempre um elemento novo: os ouvintes do anterior somem com ele.
export function page(cls, html) {
  const m = $('#m'), el = document.createElement('div'); el.className = 'page ' + cls; el.innerHTML = html; m.replaceChildren(el); return el;
}
export const ARROWS = '<button type="button" class="arrow e" data-a="prev" data-sound="ui-aba" aria-label="Anterior">‹</button><button type="button" class="arrow d" data-a="next" data-sound="ui-aba" aria-label="Próxima">›</button>';

// Arrastar para os lados folheia: é a rolagem do próprio navegador, com encaixe. `onMove(i)` avisa qual ficou no meio.
export function carousel(row, at, onMove) {
  const items = all('.it', row); let now = -1, wheel = 0;
  const look = () => {
    const mid = row.scrollLeft + row.clientWidth / 2; let best = 0, bd = 1e9;
    items.forEach((el, i) => { const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid), k = Math.min(1, d / el.offsetWidth); if (d < bd) { bd = d; best = i; } el.style.transform = `scale(${1 - 0.14 * k})`; el.style.opacity = 1 - 0.45 * k; });
    if (best !== now) { now = best; items.forEach((el, i) => el.classList.toggle('mid', i === best)); onMove(best); }
  };
  const to = (i, smooth = true) => { const el = items[Math.max(0, Math.min(items.length - 1, i))]; if (el) row.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - row.clientWidth / 2, behavior: smooth ? 'smooth' : 'instant' }); };
  row.addEventListener('scroll', look, { passive: true });
  row.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; e.preventDefault(); if (Math.abs(e.deltaY) > 8 && !wheel) { wheel = setTimeout(() => { wheel = 0; }, 160); to(now + Math.sign(e.deltaY)); } }, { passive: false });
  if (items.length) { to(at, false); look(); }
  return { to, get at() { return now; } };
}

// Puxar uma carta ou um item até um espaço (`[data-slot]`). `src(alvo)` diz o que se pega: { what, el, any }; sem `any`, só sai puxando para cima,
// porque para os lados é o carrossel. `fits(what, espaço)` acende os espaços que servem, e `drop(what, espaço ou null, desceu)` resolve.
export function dragging(el, { row, src, fits, drop }) {
  let d = null;
  const end = (e, ok) => {
    if (!d) return; const x = d; d = null; if (x.pan) row.style.scrollSnapType = ''; if (!x.ghost) return;
    x.ghost.remove(); x.el.classList.remove('held'); all('.fits,.over', el).forEach((s) => s.classList.remove('fits', 'over')); el._dragged = Date.now(); if (ok) drop(x.what, x.over || null, e.clientY > x.y0 + 40);
  };
  el.addEventListener('pointerdown', (e) => { if (e.button) return; const s = src(e.target); d = { id: e.pointerId, x0: e.clientX, y0: e.clientY, what: s && s.what, el: s && s.el, any: s && s.any, mouse: e.pointerType === 'mouse', inRow: row.contains(e.target), left: row.scrollLeft }; });
  el.addEventListener('pointermove', (e) => {
    if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x0, dy = e.clientY - d.y0, z = el.currentCSSZoom || 1;
    if (d.pan) { row.scrollLeft = d.left - dx / z; return; }
    if (!d.ghost) {
      if (Math.hypot(dx, dy) < 9) return;
      if (d.inRow && Math.abs(dx) > Math.abs(dy)) { // o dedo rola sozinho; o mouse precisa de ajuda
        if (!d.mouse) { d = null; return; } d.pan = true; row.style.scrollSnapType = 'none'; el._dragged = Infinity; addEventListener('pointerup', () => { el._dragged = Date.now(); }, { once: true }); return;
      }
      if (!d.what || (!d.any && dy > -9)) return;
      const g = d.el.cloneNode(true); g.classList.add('ghostCard'); g.style.cssText = `width:${d.el.offsetWidth}px;height:${d.el.offsetHeight}px;zoom:${z}`; document.body.append(g); d.ghost = g; d.el.classList.add('held');
      try { el.setPointerCapture(e.pointerId); } catch { /* o dedo já saiu */ } all('[data-slot]', el).forEach((s) => s.classList.toggle('fits', !!fits(d.what, s)));
    }
    d.ghost.style.transform = `translate(${e.clientX / z - d.ghost.offsetWidth / 2}px,${e.clientY / z - d.ghost.offsetHeight * 0.6}px) scale(.62)`;
    let over = null, bd = 90; // vale soltar perto, menos em cima de um espaço que não serve
    for (const s of all('.fits', el)) { const r = s.getBoundingClientRect(), q = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (q < bd) { bd = q; over = s; } }
    const under = document.elementFromPoint(e.clientX, e.clientY), no = under && under.closest('[data-slot]'); if (no && !no.classList.contains('fits')) over = null;
    if (over !== d.over) { if (d.over) d.over.classList.remove('over'); if (over) over.classList.add('over'); d.over = over; }
  });
  el.addEventListener('touchmove', (e) => { if (d && d.ghost) e.preventDefault(); }, { passive: false });
  el.addEventListener('pointerup', (e) => end(e, true)); el.addEventListener('pointercancel', (e) => end(e, false));
}
// O clique que o navegador entrega no fim de um arrasto não vale.
export const justDragged = (el) => Date.now() - (el._dragged || 0) < 250;
