// Tela cheia do PC: o mapa vai de ponta a ponta e as informações ficam num bloco central, que para de abrir em BOX e, em monitor
// grande, cresce inteiro (`k`). As peças da tela do celular (vida, poções, minimapa) mudam de lugar e voltam se a janela encolher.
// As regras são as mesmas: o mouse chama step, atkA, skill e tapCard, como os botões do console.
import { drawHero, spriteURL } from '../art/canvas.js';
import { atkA, step, tgt, wait } from '../combat.js';
import { CARDS } from '../data/cards.js';
import { CLASSES } from '../data/classes.js';
import { SUBS } from '../data/subclasses.js';
import { isPC, onPC } from '../device.js';
import { keyLabel, onKeys } from '../keys.js';
import { H, T, W, spikeAt } from '../map.js';
import { boardCam, doorBox, pcView, resizeBoard } from '../render.js';
import { aiming, canAim, cardCooldown, cardCost, previewCells, previewTarget, skill, tapCard } from '../skills.js';
import { G, atkNow, cmv, doorLocked, foeAt, free, heroMov, objAt, skillSlots } from '../state.js';
import { $, sizeOf, sleep, toward } from '../util.js';
import { hidden } from '../isle.js';
import { V, interact, thingAt, verbOf, vilaBusy, vilaStep, walkable } from '../vila.js';
import { toggleDeck } from './deck.js';
import { elHTML } from './hand.js';
import { R } from './hud.js';
import { openEq, openMenu } from './menu.js';

const BOX = [1600, 900], SIDE = 250, HAND = 190, TOP = 16; // bloco das informações; espaço dos lados, das cartas e do alto, que o tabuleiro evita
const VILA = [256, 192], PLACE_PANEL = 196; // o desenho da vila e a largura do painel com o nome do lugar
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const body = document.body;
let on = false, built = false, slots = [], phone = null, k = 1;

// ---- montagem ----
const kbd = (id) => `<kbd data-k="${id}">${keyLabel(id)}</kbd>`;
function build() {
  built = true; const add = (parent, html, first) => parent.insertAdjacentHTML(first ? 'afterbegin' : 'beforeend', html);
  add($('main'), `<div id="pcHud">
<aside id="pcL"><div class="pcHero"><canvas id="pcFace" width="24" height="24"></canvas><div><b id="pcName"></b><small id="pcSub"></small></div></div><div data-slot="hl"></div><dl id="pcStats"></dl><div data-slot="itens"></div></aside>
<canvas id="pcOrb" width="45" height="74" aria-hidden="true"></canvas>
<aside id="pcR"><div data-slot="mapa"></div><h4>Na mira</h4><div id="pcFoe"></div><h4>Diário de bordo</h4><div id="pcLog"></div></aside>
<section id="pcHand" aria-label="Cartas e comandos"><div id="pcCards"></div><div id="pcBtns"></div></section></div>
<header id="pcVila"><div data-slot="vila"></div><button type="button" id="pcVMenu">Menu <kbd>Esc</kbd></button></header><footer id="pcTips"></footer>`);
  add($('#play'), '<canvas id="pcBack" width="48" height="36" aria-hidden="true"></canvas>', true);
  add($('#play'), '<div id="pcSel" hidden></div><div id="pcTip" hidden></div>');
  slots = [['#hl', 'hl'], ['#quickItems', 'itens'], ['#mmw', 'mapa'], ['#vlHud', 'vila']].map(([q, s]) => { const el = $(q), mark = document.createComment(q); el.after(mark); return { el, mark, slot: $(`[data-slot="${s}"]`) }; });
  $('#pcHud').addEventListener('mousedown', (e) => { if (e.target.closest('button,[data-i]')) e.preventDefault(); }); // sem foco no botão, senão o espaço o apertaria de novo
  $('#pcBtns').addEventListener('click', (e) => { const b = e.target.closest('[data-b]'); if (b && G) ({ atk: atkA, fim: wait, bar: toggleDeck, eq: openEq, menu: openMenu })[b.dataset.b](); });
  $('#pcCards').addEventListener('click', (e) => { const c = e.target.closest('[data-i]'); if (c && G) tapCard(+c.dataset.i); });
  $('#pcVMenu').addEventListener('click', (e) => { e.currentTarget.blur(); openMenu(); });
}
function labels() { // as teclas escritas na tela acompanham a escolha do jogador
  if (!built) return; const b = (id, name, key, small) => `<button type="button" data-b="${id}"${small ? ' class="p"' : ''}><span>${name}</span>${key}</button>`;
  $('#pcBtns').innerHTML = b('atk', 'Atacar', kbd('atk')) + b('fim', 'Pular turno', kbd('wait')) + b('bar', 'Baralho', kbd('deck'), 1) + b('eq', 'Equip', kbd('eq'), 1) + b('menu', 'Menu', '<kbd>Esc</kbd>', 1);
  $('#pcTips').innerHTML = `<span>${['up', 'left', 'down', 'right'].map(kbd).join('')} ou clique: andar</span><span>${kbd('use')} ou clique: falar e usar</span>`;
  for (const [q, id] of [['#quickItems [data-k="itemHP"]', 'hp'], ['#quickItems [data-k="itemMP"]', 'mp'], ['#mmw', 'map']]) $(q).dataset.key = keyLabel(id);
  if (G) R(); // o treino escreve as teclas no texto dele
}
function layout() {
  on = isPC(); if (on && !built) { build(); labels(); } if (!built) return;
  body.toggleAttribute('data-pc', on); for (const s of slots) if (on) s.slot.append(s.el); else s.mark.before(s.el);
  pcView.on = on; stop++; mouse = vmouse = over = null; hover(); size(); if (G) R(); paint();
}
function size() {
  if (!built) return; const w = innerWidth, h = innerHeight; phone ||= [$('#b').width, $('#b').height]; if (!on) return resizeBoard(...phone);
  const fit = Math.min(w / BOX[0], h / BOX[1]); k = fit >= 2 ? 2 : fit >= 1.5 ? 1.5 : 1;
  const bw = Math.min(BOX[0], w / k), bh = Math.min(BOX[1], h / k), x = (w - bw * k) / 2, y = (h - bh * k) / 2, z = Math.max(1, Math.floor(Math.min(w / VILA[0], h / VILA[1])));
  const sx = (w - VILA[0] * z) / 2, sy = (h - VILA[1] * z) / 2, beside = sx >= (PLACE_PANEL + 12) * k; // na vila, o nome do lugar fica ao lado do desenho quando cabe
  const vars = { k, x: x + 'px', y: y + 'px', w: bw + 'px', h: bh + 'px', vz: z, vx: (beside ? sx - (PLACE_PANEL + 8) * k : 14) + 'px', vy: Math.max(14, sy + 4) + 'px' };
  for (const n in vars) body.style.setProperty('--pc-' + n, vars[n]);
  Object.assign(pcView, { max: 2 * k, l: x + SIDE * k, r: x + SIDE * k, t: y + TOP * k, b: y + HAND * k }); resizeBoard(w, h);
}

// ---- painéis ----
const STATE = { burn: 'queimando', bleed: 'sangrando', slow: 'lento', blind: 'cego', root: 'preso', stun: 'atordoado', mark: 'marcado', vuln: 'vulnerável', cow: 'acuado' };
const visible = (x, y) => { const e = foeAt(x, y); return e && !e.under && !hidden(e) ? e : null; }; // quem está debaixo da terra ou no ar não se entrega ao mouse
let over = null; // inimigo sob o mouse
function foeHTML(e) {
  if (!e) return `<p class="none">${G.es.length ? 'Ninguém ao alcance. Passe o mouse sobre um inimigo.' : 'Nenhum inimigo por perto.'}</p>`;
  const st = Object.keys(STATE).filter((s) => e[s]).map((s) => STATE[s]).join(', ');
  return `<div class="foe"><img src="${spriteURL(e.s)}" alt=""><div><b>${e.n}</b><i class="bar"><i style="width:${Math.max(0, e.hp / e.max * 100)}%"></i></i><small>PV ${Math.max(0, e.hp)}/${e.max} · ATQ ${e.atk} · D${e.die || 4}</small><small>Anda ${e.mov} · alcança ${e.rng}${st ? ' · ' + st : ''}</small></div></div>`;
}
function cardsHTML() {
  const fight = G.es.length > 0; let s = '';
  for (let i = 0; i < 4; i++) {
    const id = i < skillSlots() ? G.hand.skills[i] : null, c = id && CARDS[id];
    if (!c) { s += `<div class="cd empty"><b>${i < skillSlots() ? 'vazio' : 'SUB'}</b></div>`; continue; }
    const back = fight && G.cd[id] > 0 ? G.cd[id] : 0, cd = cardCooldown(id), state = fight && (G.used[id] || back) ? ' used' : fight && G.h.mp < cardCost(id) ? ' bad' : '', sel = G.skillPreview && (G.cardSel || 0) === i ? ' sel' : '';
    s += `<div class="cd skill r${c.rar || 0}${state}${sel}" data-i="${i}" role="button" aria-label="${c.n}, custo ${cardCost(id)}${back ? `, volta em ${back} turno${back > 1 ? 's' : ''}` : ''}">${kbd('c' + (i + 1))}<b class="cn">${c.n}</b><i class="cc">${cardCost(id)}</i><span class="ci">${c.ic}</span>${elHTML(c)}<small class="cx${c.desc.length > 85 ? ' longer' : c.desc.length > 62 ? ' long' : ''}">${c.desc}</small><small class="cr">${cd ? `↻ ${cd} turno${cd > 1 ? 's' : ''}` : 'todo turno'}</small>${back ? `<b class="back">${back}</b>` : ''}</div>`;
  }
  for (const id of G.hand.equips) { const c = CARDS[id]; s += c ? `<div class="cd equip mini r${c.rar || 0}"><b class="cn">${c.n}</b><span class="ci">${c.ic}</span><small class="pr">+ ${c.pro}</small><small class="cv">− ${c.con}</small></div>` : '<div class="cd empty mini"><b>equip</b></div>'; }
  return s;
}
const put = (q, html) => { const el = $(q); if (el._html !== html) { el._html = html; el.innerHTML = html; } };
function paint() {
  if (!on) return; body.classList.toggle('noRun', !G || !!V); if (!G || V) return; const h = G.h, sub = SUBS[h.sub], c = CLASSES[h.classId], fight = G.es.length > 0, mine = G.turn === 'p' && !G.modal;
  const face = $('#pcFace').getContext('2d'); face.clearRect(0, 0, 24, 24); drawHero(face, h, 4, 10, 16); // retrato: a cabeça e o peito, com a ponta da arma
  put('#pcName', sub ? sub.n : c.n); put('#pcSub', sub ? sub.passive.n : c.skill);
  put('#pcStats', [['ATQ', atkNow()], ['DEF', h.red + cmv('red')], ['MOV', heroMov()], ['DADO', 'D' + h.die]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''));
  put('#pcCards', cardsHTML()); put('#pcFoe', foeHTML((over && G.es.includes(over) && !over.under && over) || (fight && mine && (G.skillPreview ? previewTarget() : tgt())) || null));
  put('#pcLog', G.log.slice(-14).reverse().map((t) => `<p>${t}</p>`).join(''));
  $('#pcBtns [data-b="atk"]').disabled = !mine || !fight || G.attacksLeft <= 0 || !tgt(); $('#pcBtns [data-b="fim"]').disabled = !mine || !fight; body.classList.toggle('foesTurn', fight && G.turn !== 'p');
  const orb = $('#pcOrb').getContext('2d'); orb.clearRect(0, 0, 45, 74); if ($('#ctl').width === 180) orb.drawImage($('#ctl'), 70, 36, 45, 74, 0, 0, 45, 74); // o orbe e o fantasminha são do console, que segue desenhando fora da tela
}
setInterval(() => { if (!on || document.hidden) return; paint(); hover(); if (V) $('#pcBack').getContext('2d').drawImage($('#vl'), 0, 0, 48, 36); }, 100);

// ---- mouse no tabuleiro ----
let mouse = null, vmouse = null, stop = 0; // casa sob o mouse, no tabuleiro e na vila; `stop` muda para interromper uma caminhada
const doorAt = (x, y) => G.doors.find((d) => d.x === x && d.y === y);
function cellAt(e) { const cam = boardCam(), r = $('#b').getBoundingClientRect(); if (!cam || !G) return null; const px = (e.clientX - r.left - cam.x) / cam.z, py = (e.clientY - r.top - cam.y) / cam.z, x = Math.floor(px / T), y = Math.floor(py / T); if (x >= 0 && y >= 0 && x < W && y < H) return [x, y]; const d = G.doors.find((o) => { const b = doorBox(o); return px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h; }); return d ? [d.x, d.y] : null; } // a porta vale inteira, mesmo onde o desenho passa da casa dela
// Caminho mais curto até uma casa, desviando de espinhos quando dá. A última casa pode ser uma porta ou algo para usar.
function route(tx, ty) {
  const h = G.h, cost = { [h.x + ',' + h.y]: 0 }, from = {}, q = [[h.x, h.y]], calm = !G.es.length;
  while (q.length) {
    q.sort((a, b) => cost[a] - cost[b]); const p = q.shift(); if (p[0] === tx && p[1] === ty) break;
    for (const [dx, dy] of D4) { const x = p[0] + dx, y = p[1] + dy, id = x + ',' + y, v = cost[p] + 1 + (spikeAt(x, y) ? 4 : 0), end = x === tx && y === ty && (objAt(x, y) || (calm && doorAt(x, y))); if (!(free(x, y) || end) || (id in cost && cost[id] <= v)) continue; cost[id] = v; from[id] = p; q.push([x, y]); }
  }
  if (!(tx + ',' + ty in from)) return null; const out = [[tx, ty]]; for (let p = from[out[0]]; p && !(p[0] === h.x && p[1] === h.y); p = from[p]) out.unshift(p); return out;
}
// Vira o herói para o inimigo e diz se o ataque (ou a carta em prévia) o acertaria. Sem `keep`, desfaz a virada: era só uma consulta.
function aims(e, keep) {
  const was = G.face; G.face = toward(G.h, e); let ok = (G.skillPreview ? previewTarget() : tgt()) === e;
  if (!ok && G.skillPreview) { const cells = previewCells(), z = sizeOf(e); for (let i = 0; i < z * z && !ok; i++) ok = cells.has((e.x + i % z) + ',' + (e.y + Math.floor(i / z))) && !previewTarget(); }
  if (!keep || !ok) G.face = was; return ok;
}
function plan(c) { // o que um clique nesta casa faria: {kind: 'atk' | 'go' | 'no', tip, path}
  if (!c || !G || G.modal || G.turn !== 'p') return null; if (aiming()) return canAim(...c) ? { kind: 'atk', c, aim: true, tip: 'Disparar aqui' } : { kind: 'no', c, tip: 'Longe demais' };
  const e = visible(...c), fight = G.es.length > 0, door = doorAt(...c);
  if (e) { if (!aims(e)) return { kind: 'no', c, tip: 'Fora do alcance' }; return G.skillPreview ? { kind: 'atk', c, e, tip: 'Usar a carta' } : G.attacksLeft > 0 ? { kind: 'atk', c, e, tip: 'Atacar' } : { kind: 'no', c, tip: 'Sem ataque neste turno' }; }
  if (door && fight) return { kind: 'no', c, tip: 'Fechada durante a luta' }; if (c[0] === G.h.x && c[1] === G.h.y) return null;
  const path = route(...c); if (!path) return null; if (fight && path.length > G.mvLeft) return { kind: 'no', c, tip: G.mvLeft > 0 && !G.blocked ? 'Longe demais' : 'Sem movimento' };
  return { kind: 'go', c, path, tip: fight ? `Andar ${path.length}` : door ? (doorLocked(door.to) ? 'Trancada' : 'Passar') : '' };
}
async function walk(path) {
  const me = ++stop, g = G, room = G.cur;
  for (const [x, y] of path) {
    const h = g.h, ox = h.x, oy = h.y; if (me !== stop || G !== g || g.cur !== room || g.modal || g.turn !== 'p' || Math.abs(x - ox) + Math.abs(y - oy) !== 1) return;
    step(x - ox, y - oy); await sleep(g.es.length ? 150 : 95); for (let i = 0; i < 10 && g.guest && h.x === ox && h.y === oy; i++) await sleep(50); // em dupla, o passo do convidado vai e volta pela rede
    if (h.x === ox && h.y === oy) return; // bloqueado, porta ou algo que abriu
  }
}
const board = $('#b');
board.addEventListener('pointermove', (e) => { if (on) { mouse = cellAt(e); hover(); } });
board.addEventListener('pointerleave', () => { mouse = null; });
board.addEventListener('click', (e) => {
  if (!on) return; const a = plan(cellAt(e)); if (!a || a.kind === 'no') return; stop++;
  if (a.aim) { G.aim = a.c; return skill(); }
  if (a.kind === 'go') return walk(a.path); aims(a.e, true); if (G.skillPreview) skill(); else atkA();
});
board.addEventListener('contextmenu', (e) => { if (!on) return; e.preventDefault(); if (G && G.skillPreview) { G.skillPreview = false; R(); } }); // o botão direito desiste da carta

// ---- mouse na vila ----
function vilaCell(e) { const r = $('#vl').getBoundingClientRect(), z = r.width / VILA[0] * 16, x = Math.floor((e.clientX - r.left) / z), y = Math.floor((e.clientY - r.top) / z); return x >= 0 && y >= 0 && x < 16 && y < 12 ? [x, y] : null; }
function vilaRoute(done) {
  const from = { [V.x + ',' + V.y]: null }, q = [[V.x, V.y]];
  while (q.length) { const p = q.shift(); if (done(p)) { const out = []; for (let c = p; from[c]; c = from[c]) out.unshift(c); return out; } for (const [dx, dy] of D4) { const n = [p[0] + dx, p[1] + dy]; if (n in from || !walkable(...n)) continue; from[n] = p; q.push(n); } }
  return null;
}
function vilaPlan(c) {
  if (!c || vilaBusy()) return null; const t = thingAt(...c);
  if (!t) { const path = walkable(...c) ? vilaRoute((p) => p[0] === c[0] && p[1] === c[1]) : null; return path && path.length ? { kind: 'go', c, path } : null; }
  const beside = (p) => D4.map(([dx, dy]) => [p[0] + dx, p[1] + dy]).find((n) => thingAt(...n) === t); // vale encostar em qualquer casa da mesma coisa: o mercador fica atrás do balcão
  const path = vilaRoute((p) => !!beside(p)); return path && { kind: 'use', c, path, at: beside(path[path.length - 1] || [V.x, V.y]), tip: verbOf(t) };
}
let talked = false; // o toque que passa a última fala não pode virar um passo
const vila = $('#vila');
vila.addEventListener('pointerdown', () => { talked = !!(V && V.talk); }, true);
vila.addEventListener('pointermove', (e) => { if (on) { vmouse = vilaCell(e); hover(); } });
vila.addEventListener('pointerleave', () => { vmouse = null; });
vila.addEventListener('click', async (e) => {
  if (!on || !V || talked || e.target.closest('#vlAct,#vlBox')) return; const a = vilaPlan(vilaCell(e)); if (!a) return; const me = ++stop, v = V, place = V.place, same = () => me === stop && V === v && V.place === place && !vilaBusy();
  for (const [x, y] of a.path) { if (!same()) return; vilaStep(x - V.x, y - V.y); for (let i = 0; i < 30 && V === v && (V.px !== V.x * 16 || V.py !== V.y * 16); i++) await sleep(16); }
  if (a.kind === 'use' && same()) { V.face = [a.at[0] - V.x, a.at[1] - V.y]; interact(); }
});
addEventListener('keydown', () => { stop++; }); // qualquer tecla interrompe a caminhada do clique

// ---- casa sob o mouse ----
function hover() {
  if (!built) return; const sel = $('#pcSel'), tip = $('#pcTip'), cam = boardCam(), a = !on ? null : V ? vilaPlan(vmouse) : cam ? plan(mouse) : null; over = on && G && !V && !G.modal && mouse ? visible(...mouse) : null;
  sel.hidden = !a; tip.hidden = !a || !a.tip || !!V; board.style.cursor = !on ? '' : a ? (a.kind === 'no' ? 'not-allowed' : 'pointer') : 'default'; vila.style.cursor = on && a ? 'pointer' : ''; if (!a) return;
  let x, y, z; if (V) { const r = $('#vl').getBoundingClientRect(); z = r.width / 16; x = r.left + a.c[0] * z; y = r.top + a.c[1] * z; } else { z = T * cam.z; x = cam.x + a.c[0] * z; y = cam.y + a.c[1] * z; }
  sel.className = a.kind; sel.style.cssText = `left:${x}px;top:${y}px;width:${z}px;height:${z}px`; tip.textContent = a.tip || ''; tip.style.cssText = `left:${x + z / 2}px;top:${y - 6}px`;
}

onPC(layout); onKeys(labels); addEventListener('resize', size); layout();
