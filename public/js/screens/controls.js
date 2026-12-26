// Janela "Controles" (só no PC): o jogador escolhe a tecla de cada ação. As regras ficam em keys.js.
import { ACTIONS, bindable, keyLabel, keyName, resetKeys, setKey } from '../keys.js';
import { G } from '../state.js';
import { $ } from '../util.js';
import { snd } from '../sound.js';
import { V } from '../vila.js';
import { R } from './hud.js';
import { menu } from './menu.js';
import { showTitle } from './title.js';
import { vilaMenu } from './vila.js';

const nameOf = (id) => ACTIONS.find((a) => a.id === id).n;
let picking = null, note = ''; // a ação que espera uma tecla e o aviso do alto da janela

function html() {
  const row = (a) => `<div class="ctlRow"><span>${a.n}</span><button type="button" data-bind="${a.id}"${picking === a.id ? ' class="pick"' : ''}>${picking === a.id ? 'aperte…' : keyLabel(a.id)}</button></div>`;
  return `<h2>Controles</h2><p id="ctlNote" aria-live="polite"><small>${note || 'Clique numa ação e aperte a tecla nova.'}</small></p><div class="ctlGrid">${ACTIONS.map(row).join('')}</div>`
    + '<p><small>Sempre valem: as setas para andar, Esc para voltar ou abrir o menu e Enter para confirmar nas janelas.</small></p>'
    + '<button type="button" data-ctl="reset">Voltar ao padrão</button><button type="button" data-ctl="back">Voltar</button>';
}
// A mesma janela serve à viagem (que redesenha G.modal), à vila e à tela inicial.
function draw(focus) {
  if (G) { G.modal = html(); R(); } else { const m = $('#m'); m.innerHTML = `<div class="card">${html()}</div>`; m.hidden = false; }
  const b = focus && $(`#m [data-bind="${focus}"]`); if (b) b.focus();
}
export function openControls() { picking = null; note = ''; draw(); }
function back() { picking = null; if (G) menu(); else if (V) vilaMenu(); else showTitle(); }

$('#m').addEventListener('click', (e) => {
  const b = e.target.closest('[data-bind],[data-ctl]'); if (!b) return;
  if (b.dataset.bind) { picking = b.dataset.bind; note = `Aperte a tecla de «${nameOf(picking)}». Esc desiste.`; return draw(picking); }
  if (b.dataset.ctl === 'back') return back();
  picking = null; resetKeys(); note = 'As teclas voltaram ao padrão.'; draw();
});
// Na captura, para a tecla escolhida não agir no jogo nem na janela.
addEventListener('keydown', (e) => {
  if (!picking) return; if (!$('#m [data-bind]')) { picking = null; return; }
  e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
  const id = picking, key = keyName(e);
  if (key === 'escape') { picking = null; note = ''; return draw(id); }
  if (['shift', 'control', 'alt', 'meta'].includes(key)) return; // esperando a tecla de verdade
  if (!bindable(key)) { note = 'Essa tecla é fixa ou não serve. Tente outra.'; return draw(id); }
  picking = null; snd('tecla-trocada'); const other = setKey(id, key);
  note = other ? `«${nameOf(id)}» ficou com ${keyLabel(id)}, e «${nameOf(other)}» passou para ${keyLabel(other)}.` : `«${nameOf(id)}» agora é ${keyLabel(id)}.`; draw(id);
}, true);
