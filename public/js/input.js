// Controles: botões do console, teclado e segurar para repetir.
import { atkA, step, usePotion, wait } from './combat.js';
import { dropPick, potion, swapCard } from './screens/console.js';
import { toggleDeck } from './screens/deck.js';
import { openEq, openMenu } from './screens/menu.js';
import { skill } from './skills.js';
import { G, ex } from './state.js';
import { cutActive } from './screens/cutscene.js';
import { $ } from './util.js';
import { V, vilaPress, vilaStep } from './vila.js';

const DK={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function press(k){if(V)return vilaPress(k);if(!G||G.modal)return;dropPick(k);if(DK[k])step(DK[k][0],DK[k][1]);else if(k=='A')atkA();else if(k=='B')skill();else if(k=='X')swapCard();else if(k=='Y')potion();else if(k=='start')wait();else if(k=='sel')openEq();else if(k=='itemHP')usePotion('hp');else if(k=='itemMP')usePotion('mp')}
let hold=null;
let holdTimer=null;
let lastPointer=0;
function startHold(k){hold={k,t0:performance.now(),last:0};if(!holdTimer)holdTimer=setInterval(holdTick,16)}
export function stopHold(){hold=null;if(holdTimer){clearInterval(holdTimer);holdTimer=null}}
function holdTick(){if(hold&&V)return vilaStep(...DK[hold.k]);if(!hold||!G||G.modal||G.turn!='p')return;const d=DK[hold.k],n=performance.now();
if(ex()){const h=G.h;if(Math.abs(h.x-h.vx)+Math.abs(h.y-h.vy)<=.55)step(d[0],d[1])}
else if(n-hold.t0>320&&n-hold.last>=160){hold.last=n;step(d[0],d[1])}}
const stop=stopHold;
$('#gb').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k]');if(!b)return;e.preventDefault();lastPointer=Date.now();const k=b.dataset.k;press(k);if(DK[k]){stop();startHold(k)}});
// Click fallback for mobile WebViews or accessibility activation when pointer events are unavailable.
$('#gb').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;if(e.detail&&Date.now()-lastPointer<800)return;press(b.dataset.k)});
$('#quickItems').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)press(b.dataset.k)});
// Safari do iPhone: sem zoom de pinça na página (reforço do touch-action do CSS).
for(const t of ['gesturestart','gesturechange'])document.addEventListener(t,e=>e.preventDefault());
addEventListener('pointerup',()=>{lastPointer=Date.now();stop()});
addEventListener('pointercancel',stop);
addEventListener('blur',stop);
addEventListener('keydown',e=>{if(V?!$('#m').hidden||cutActive():!G||G.modal)return;const k=e.key.toLowerCase(),d={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'}[k];
if(d){e.preventDefault();if(!e.repeat){press(d);stopHold();startHold(d)}}else if(k=='z'||k==' '||k=='j'){e.preventDefault();press('A')}else if(k=='x'||k=='k')press('B');else if(k=='q')press('X');else if(k=='r')press('Y');else if(k=='1')press('itemHP');else if(k=='2')press('itemMP');else if(k=='enter'){e.preventDefault();press(V?'A':'start')}else if(k=='e')press('sel');else if(k=='m')openMenu();else if(k=='c'&&!V)toggleDeck()});
addEventListener('keyup',e=>{const d={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'}[e.key.toLowerCase()];if(d&&hold&&hold.k==d)stopHold()});
