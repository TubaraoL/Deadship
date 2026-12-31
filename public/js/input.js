// Controles: botões do console, teclado e segurar para repetir.
import { atkA, step, usePotion, wait } from './combat.js';
import { dropPick, potion, swap } from './screens/console.js';
import { actionOf, keyName } from './keys.js';
import { toggleDeck } from './screens/deck.js';
import { R } from './screens/hud.js';
import { openEq, openMap, openMenu } from './screens/menu.js';
import { sealOpen } from './screens/seal.js';
import { drillPress } from './screens/ghost.js';
import { closeWin } from './screens/vila.js';
import { skill, tapCard } from './skills.js';
import { snd } from './sound.js';
import { G, ex, objAt } from './state.js';
import { cutActive } from './screens/cutscene.js';
import { $ } from './util.js';
import { V, vilaPress, vilaStep } from './vila.js';

const DK={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
// Andar, atacar, cartas e poções têm som próprio (ou ainda vão ter); os outros botões do console fazem o toque.
function press(k){if(V&&V.drill)return drillPress(k,null);if(V){if(k=='A')snd('ui-toque');return vilaPress(k)}if(!G||G.modal||cutActive())return;if(k=='start'||k=='sel')snd('ui-toque');dropPick(k);if(DK[k])step(DK[k][0],DK[k][1]);else if(k=='A')atkA();else if(k=='B')skill();else if(k=='X')swap();else if(k=='Y')potion();else if(k=='start')wait();else if(k=='sel')openEq();else if(k=='itemHP')usePotion('hp');else if(k=='itemMP')usePotion('mp')}
const TAP_MS=350; // um toque é um passo: só depois disso segurar passa a repetir (na viagem, na luta e na vila)
let hold=null;
let holdTimer=null;
let lastPointer=0;
function startHold(k){hold={k,t0:performance.now(),last:0};if(!holdTimer)holdTimer=setInterval(holdTick,16)}
export function stopHold(){hold=null;if(holdTimer){clearInterval(holdTimer);holdTimer=null}}
function holdTick(){const n=performance.now();if(!hold||n-hold.t0<TAP_MS)return;const d=DK[hold.k];if(V)return vilaStep(d[0],d[1]);if(!G||G.modal||G.turn!='p')return;
if(ex()){const h=G.h;if(Math.abs(h.x-h.vx)+Math.abs(h.y-h.vy)<=.15)step(d[0],d[1])} // o passo seguinte só sai com o herói já na casa
else if(n-hold.last>=160){hold.last=n;step(d[0],d[1])}}
const stop=stopHold;
$('#gb').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k]');if(!b)return;e.preventDefault();lastPointer=Date.now();const k=b.dataset.k,shut=$('#m').hidden;press(k);if(shut&&!$('#m').hidden)armedAt=Date.now()+WINDOW_REST;if(DK[k]){stop();startHold(k)}});
// Janela aberta por um botão do console: o clique que o celular entrega quando o dedo sai cairia no que apareceu embaixo dele (o L tirava o
// amuleto). Só vale o clique que também começou dentro da janela, e nos primeiros instantes nenhum: pega o segundo toque de quem vinha andando.
const WINDOW_REST=400;
let armedAt=0,ownTouch=true;
addEventListener('pointerdown',e=>{ownTouch=!!(e.target.closest&&e.target.closest('#m'))&&Date.now()>=armedAt},true);
addEventListener('click',e=>{const own=ownTouch;ownTouch=true;if(!own&&e.detail&&e.target.closest&&e.target.closest('#m')){e.preventDefault();e.stopImmediatePropagation()}},true); // `detail` 0 é teclado ou leitor de tela
// Click fallback for mobile WebViews or accessibility activation when pointer events are unavailable.
$('#gb').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;if(e.detail&&Date.now()-lastPointer<800)return;press(b.dataset.k)});
$('#quickItems').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)press(b.dataset.k)});
// Safari do iPhone: sem zoom de pinça na página (reforço do touch-action do CSS).
for(const t of ['gesturestart','gesturechange'])document.addEventListener(t,e=>e.preventDefault());
addEventListener('pointerup',()=>{lastPointer=Date.now();stop()});
addEventListener('pointercancel',stop);
addEventListener('blur',stop);
// ---- teclado: a tecla vira uma ação (keys.js), e a ação, um botão do console ----
const ARROWS={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right'};
const BUTTON={atk:'A',swap:'X',wait:'start',hp:'itemHP',mp:'itemMP'};
let opened=null; // 'eq', 'map' ou 'deck': a janela que a tecla abriu, para a mesma tecla fechar
let lastFocus=-1; // a janela é refeita a cada compra ou troca: o foco volta para perto de onde estava
// Esc: fecha o que estiver aberto, desiste da carta ou abre o menu. Janela sem «Fechar» ou «Voltar» pede uma escolha e não fecha.
function back(){opened=null;if(!$('#m').hidden){if(V)return closeWin();const b=$('#m [data-a="close"]')||[...document.querySelectorAll('#m button')].find(x=>/^(Fechar|Voltar|Continuar aqui)$/.test(x.textContent.trim()));if(b)b.click();return}
 if(G&&G.skillPreview){G.skillPreview=false;return R()}openMenu()}
// Janela aberta: as setas e as teclas de andar passam pelos botões. Enter e espaço já apertam o que está em foco.
function windowKey(e,act){if(document.activeElement&&document.activeElement.tagName=='SELECT')return; // a lista de escolha usa as próprias setas
 if(act&&act===opened){e.preventDefault();return back()}
 const flip=(act=='left'||act=='right')&&$(`#m [data-a="${act=='left'?'prev':'next'}"]`);if(flip){e.preventDefault();return flip.click()} // no carrossel, os lados folheiam
 const list=[...document.querySelectorAll('#m button:not(:disabled),#m [tabindex="0"]')].filter(b=>b.offsetParent&&!b.closest('.it:not(.mid)')),at=list.indexOf(document.activeElement);if(!list.length)return;
 const d=act=='down'||act=='right'?1:act=='up'||act=='left'?-1:0;
 if(d){e.preventDefault();const from=at>=0?at:Math.min(lastFocus,list.length)-(lastFocus>=0?d:0);lastFocus=at<0&&lastFocus<0?0:(from+d+list.length)%list.length;list[lastFocus].focus();return}
 if((e.key=='Enter'||e.key==' ')&&at>=0&&list[at].tagName!='BUTTON'){e.preventDefault();lastFocus=at;return list[at].click()} // carta e espaço não são botões de verdade
 if((e.key=='Enter'||e.key==' ')&&document.activeElement===document.body){e.preventDefault();lastFocus=0;list[0].focus()}}
// Interagir na viagem: usa o que estiver encostado, começando pela frente (loja, descanso, item no chão ou porta). Só sem inimigos.
function useNear(){if(!ex()||G.turn!='p')return;const h=G.h,near=([dx,dy])=>objAt(h.x+dx,h.y+dy)||G.doors.some(d=>d.x==h.x+dx&&d.y==h.y+dy),d=[G.face,...Object.values(DK)].find(near);if(d)step(d[0],d[1])}
addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||cutActive()||(e.target&&e.target.tagName=='INPUT'))return;const k=keyName(e),act=ARROWS[k]||actionOf(k);
 if(k=='escape'){e.preventDefault();if(!e.repeat)back();return}
 if(!$('#m').hidden)return windowKey(e,act);
 opened=null;lastFocus=-1;
 if(sealOpen()){const b=/^[1-9]$/.test(k)?document.querySelectorAll('#sealDice button')[k-1]:k=='enter'?$('#sealGo'):null;if(b&&!e.repeat){e.preventDefault();b.click()}return} // o Selo: 1 a 6 escolhem as brasas, Enter tenta
 if(V&&V.drill){if(/^(shift|control|alt|meta|capslock|dead|f\d+)$/.test(k))return;e.preventDefault();if(!e.repeat)drillPress(null,act,k);return} // o Fantasma quer ouvir cada tecla, inclusive as erradas
 if(V&&k=='enter'){e.preventDefault();if(!e.repeat)press('A');return}
 if(!act||(!V&&!G))return;e.preventDefault();if(e.repeat)return; // segurar só vale para andar, que repete por conta própria
 if(DK[act]){press(act);stopHold();startHold(act)}
 else if(V){if(act=='atk'||act=='use')press('A')}
 else if(BUTTON[act])press(BUTTON[act]);
 else if(act=='use')useNear();
 else if(act=='map'||act=='eq'||act=='deck'){if(act=='map')openMap();else if(act=='eq')openEq();else toggleDeck();opened=G.modal?act:null}
 else tapCard(+act[1]-1)});
addEventListener('keyup',e=>{const k=keyName(e),d=ARROWS[k]||actionOf(k);if(hold&&hold.k==d)stopHold()});
