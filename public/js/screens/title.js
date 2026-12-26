// Tela inicial (o nome do jogo e "Jogar") e a escolha do primeiro herói, no carrossel de classes.
import { heroSprite, spriteURL } from '../art/canvas.js';
import { CLASSES, CLASS_IDS, OPEN_CLASSES, classOpen } from '../data/classes.js';
import { renderInstallArea } from '../pwa.js';
import { flushPendingRuns, renderPendingStatus } from '../ranking.js';
import { readStore, saveNotice, savedRun, setSaveNotice, useChar } from '../save.js';
import { continueRun, setG } from '../state.js';
import { $ } from '../util.js';
import { closeVila } from '../vila.js';
import { openControls } from './controls.js';
import { PLAYER_NICK, nickConfirmed, showNickPrompt } from './nick.js';
import { openSound } from './sound.js';
import { enterVila } from './vila.js';

let carouselIndex=0;
// O carrossel mostra primeiro as classes que podem ser escolhidas; as bloqueadas vêm depois, com cadeado.
const CAROUSEL=[...OPEN_CLASSES,...CLASS_IDS.filter(id=>!classOpen(id))];
// Ficha de uma classe aberta: números, passiva e carta principal.
export const classHTML=id=>{const c=CLASSES[id];return`${c.hp} PV · ${c.atk} ATQ · ${c.mov} mov · ${c.mana} MP<br>Passiva: ${c.passive}<br>Skill: ${c.skill} (${c.skillCost} MP) — ${c.desc}`};
function classInfo(id){const c=CLASSES[id]||CLASSES.warrior,open=classOpen(id),go=$('#startRun');
 $('#classInfo').innerHTML=open?`<b>${c.n}</b><br><small>${classHTML(id)}</small>`:`<b>${c.n}</b> · bloqueada<br><small>Em breve. Por enquanto, escolha Guerreiro, Arqueiro ou Mago.</small>`;
 if(go){go.disabled=!open;go.textContent=open?'Começar':'Em breve'}}
export function shiftClass(d){carouselIndex=(carouselIndex+d+CAROUSEL.length)%CAROUSEL.length;renderClassCarousel()}
function setCarouselClass(id){const i=CAROUSEL.indexOf(id);if(i>=0){carouselIndex=i;renderClassCarousel()}}
function renderClassCarousel(){const stage=$('#classStage');if(!stage)return;const N=CAROUSEL.length,ids=[CAROUSEL[(carouselIndex+N-1)%N],CAROUSEL[carouselIndex],CAROUSEL[(carouselIndex+1)%N]],lock=spriteURL('cadeado');stage.innerHTML=ids.map((id,i)=>{const open=classOpen(id);return `<div class="classCard ${i==1?'selected':''}${open?'':' locked'}" data-id="${id}" role="button" tabindex="0" aria-label="${open?'Selecionar '+CLASSES[id].n:CLASSES[id].n+', bloqueada'}"><canvas width="80" height="80"></canvas>${open?'':`<img class="lockIcon" src="${lock}" alt="">`}<b>${CLASSES[id].n}</b><small>${open?`${CLASSES[id].hp} PV · ${CLASSES[id].atk} ATQ<br>${CLASSES[id].mana} MP`:'Em breve'}</small></div>`}).join('');stage.querySelectorAll('.classCard').forEach((card,i)=>{const id=ids[i],c=card.querySelector('canvas'),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(heroSprite({classId:id,eq:{}}),0,0,80,80);card.addEventListener('click',()=>{if(stage.dataset.skipclick){delete stage.dataset.skipclick;return}setCarouselClass(id)});card.addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();setCarouselClass(id)}})});classInfo(CAROUSEL[carouselIndex]);const stageEl=stage;let downX=null;let downCard=null;stageEl.onpointerdown=e=>{downX=e.clientX;downCard=e.target.closest?e.target.closest('.classCard'):null;stageEl.setPointerCapture(e.pointerId)};stageEl.onpointerup=e=>{if(downX==null)return;const dx=e.clientX-downX,c=downCard;downX=null;downCard=null;if(Math.abs(dx)>28){stageEl.dataset.skipclick='1';shiftClass(dx<0?1:-1);setTimeout(()=>delete stageEl.dataset.skipclick,120)}else if(c&&c.dataset.id&&!c.classList.contains('selected')){stageEl.dataset.skipclick='1';setCarouselClass(c.dataset.id);setTimeout(()=>delete stageEl.dataset.skipclick,120)}}}
// Tela inicial: o nome do jogo e "Jogar", que leva à viagem em andamento ou à vila. Na primeira vez, o jogador escolhe o herói antes.
export function showTitle(){closeVila();setG(null);if(!nickConfirmed)return showNickPrompt();const s=readStore(),m=$('#m'),run=s.last!='vila'?savedRun(s.last):null,c=CLASSES[s.char];
 m.hidden=false;m.classList.add('titulo');
 m.innerHTML=`<div class="card"><h1 class="logo">O Navio Amaldiçoado do<b>CAPITÃO!! Vesbend</b></h1><small id="saveNotice" hidden></small><button type="button" id="playBtn" data-sound="ui-confirma">Jogar</button>${c?`<small class="runSummary">${c.n} · ${run?s.last=='historia'?`História, arco ${Number(run.arc)||1}`:`pesadelo, andar ${(Number(run.cy)||0)+1}`:'na vila'}</small>`:''}<small id="pendingRuns" hidden></small><p class="nickLine"><small id="nickGreeting"></small><button id="changeNick" type="button" class="mini">Trocar Nick</button> <button id="openSnd" type="button" class="mini">🔊 Som</button> <button id="openKeys" type="button" class="mini soPC">⌨ Controles</button></p><div id="installArea" hidden></div></div>`;
 $('#nickGreeting').textContent=`Nick: ${PLAYER_NICK}`;$('#changeNick').addEventListener('click',showNickPrompt);$('#playBtn').addEventListener('click',play);$('#openSnd').addEventListener('click',openSound);$('#openKeys').addEventListener('click',openControls);
 renderInstallArea();renderPendingStatus();flushPendingRuns();
 if(saveNotice){const n=$('#saveNotice');n.textContent=saveNotice;n.hidden=false;setSaveNotice('')}}
export function play(){const s=readStore();$('#m').classList.remove('titulo');if(!s.char)return chooseHero();if(s.last!='vila'&&savedRun(s.last))return continueRun(s.last);enterVila()}
function chooseHero(){$('#m').innerHTML=`<div class="card"><h2>Quem é você?</h2><p><small>Os outros heróis moram na vila: dá para trocar de personagem quando quiser.</small></p>${CAROUSEL_HTML}<button type="button" id="startRun" data-sound="ui-confirma">Começar</button></div>`;
 renderClassCarousel();$('#startRun').addEventListener('click',()=>{const id=CAROUSEL[carouselIndex];if(!classOpen(id))return;useChar(id);enterVila()})}
const CAROUSEL_HTML='<div id="classCarousel"><button class="carouselNav" data-sound="ui-aba" type="button" aria-label="Personagem anterior" onclick="shiftClass(-1)">‹</button><div id="classStage"></div><button class="carouselNav" data-sound="ui-aba" type="button" aria-label="Próximo personagem" onclick="shiftClass(1)">›</button></div><div id="classInfo"></div>';
