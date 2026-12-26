// Janela "Som": ligar, desligar e o volume. Serve à viagem, à vila e à tela inicial. Quem toca e guarda a escolha é sound.js.
import { VOL_MAX, hushed, setSound, snd, soundOn, soundVol } from '../sound.js';
import { G } from '../state.js';
import { $ } from '../util.js';
import { V } from '../vila.js';
import { R } from './hud.js';
import { menu } from './menu.js';
import { showTitle } from './title.js';
import { vilaMenu } from './vila.js';

// Uma linha de volume: 'fx' (efeitos) ou 'amb' (o mar, o vento e o fogo de cada lugar).
function row(k, name) {
  const on = soundOn(), v = soundVol(k);
  return `<div class="sndRow"><span>${name}</span><button type="button" data-snd="less" data-k="${k}" data-quiet aria-label="Diminuir ${name}"${on && v > 0 ? '' : ' disabled'}>−</button><i class="sndBar" role="img" aria-label="${name}: ${v} de ${VOL_MAX}">${Array.from({ length: VOL_MAX }, (_, i) => `<i class="${on && i < v ? 'on' : ''}"></i>`).join('')}</i><button type="button" data-snd="more" data-k="${k}" data-quiet aria-label="Aumentar ${name}"${on && v < VOL_MAX ? '' : ' disabled'}>+</button></div>`;
}
function html() {
  const on = soundOn();
  return `<h2>Som</h2><button type="button" data-snd="on" aria-pressed="${on}">${on ? '🔊 Som ligado' : '🔇 Som desligado'}</button>`
    + row('fx', 'Efeitos') + row('amb', 'Ambiente')
    + '<p><small>No iPhone, o jogo também fica mudo com o aparelho no silencioso.</small></p><button type="button" data-snd="back">Voltar</button>';
}
function draw(focus, kind) {
  if (G) { G.modal = html(); R(); } else { const m = $('#m'); m.innerHTML = `<div class="card">${html()}</div>`; m.hidden = false; }
  const b = focus && $(`#m [data-snd="${focus}"]${kind ? `[data-k="${kind}"]` : ''}`); if (b) (b.disabled ? $('#m [data-snd="on"]') : b).focus();
}
export const openSound = () => draw();
$('#m').addEventListener('click', (e) => {
  const b = e.target.closest('[data-snd]'); if (!b || b.disabled) return; const k = b.dataset.snd;
  if (k === 'back') { if (G) menu(); else if (V) vilaMenu(); else showTitle(); return; }
  if (k === 'on') setSound({ on: !soundOn() }); else setSound({ [b.dataset.k]: soundVol(b.dataset.k) + (k === 'more' ? 1 : -1) });
  draw(k, b.dataset.k); if (b.dataset.k !== 'amb') snd(k === 'on' ? 'ui-toque' : 'golpe-corte'); // os efeitos se julgam com um golpe; o ambiente já está tocando
});
// Abrir e fechar janela. Só soam as que dá para fechar (com «Fechar», «Voltar», «Seguir viagem» e afins): as que pedem uma escolha chegam com o som do que
// aconteceu, e o botão que confirma já tem o dele.
if (globalThis.MutationObserver) {
  const box = $('#m'), closes = () => [...box.querySelectorAll('button')].some((b) => /^(Fechar|Voltar|Voltar à loja|Continuar aqui|Seguir viagem|Sair|Pronto)$/.test(b.textContent.trim()));
  let shown = !box.hidden, soft = false, confirmed = false;
  document.addEventListener('click', (e) => { confirmed = !!(e.target.closest && e.target.closest('[data-sound]')); }, true);
  new MutationObserver(() => {
    const was = shown; shown = !box.hidden; if (shown) soft = closes(); // o conteúdo troca com a janela aberta: vale o último
    if (was !== shown && soft && (shown || !confirmed) && hushed()) snd(shown ? 'ui-abre' : 'ui-fecha', { delay: 0.05 });
    if (!shown) confirmed = false;
  }).observe(box, { attributes: true, attributeFilter: ['hidden'], childList: true });
}
