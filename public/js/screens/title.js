// Tela inicial: abas de modo, viagem salva, carrossel de classes e abandono de viagem.
import { heroSprite } from '../art/canvas.js';
import { CLASSES, CLASS_IDS } from '../data/classes.js';
import { renderInstallArea } from '../pwa.js';
import { flushPendingRuns, queueRun, renderPendingStatus } from '../ranking.js';
import { MODES, MODE_NAMES, clearRun, readStore, runPayload, saveNotice, savedRun, setSaveNotice } from '../save.js';
import { PLAYER_NICK, nickConfirmed, showNickPrompt } from './nick.js';
import { loadTitleRanking, openRanking } from './ranking.js';
import { M, continueRun, newGame, save, setG } from '../state.js';
import { $ } from '../util.js';

let carouselIndex=0;
function classInfo(id){const c=CLASSES[id]||CLASSES.warrior;$('#classInfo').innerHTML=`<b>${c.n}</b> · ${c.hp} PV · ${c.atk} ATQ · ${c.mov} mov · ${c.mana} MP<br><small>Passiva: ${c.passive}<br>Skill: ${c.skill} (${c.skillCost} MP) — ${c.desc}</small>`;ensureTitleRanking()}
function ensureTitleRanking(){if(!nickConfirmed)return;const block=$('#modeBlock'),card=block&&block.closest('.card');if(!card||$('#titleRank'))return;const panel=document.createElement('section');panel.id='titleRank';panel.className='rank-preview';panel.innerHTML=`<h2>TOP 10 GERAL</h2><div id="titleRankRows" class="rankRows"><small>Carregando ranking…</small></div><div id="titleClassStats" class="rankClassStats"><small>Carregando comparação de andares…</small></div><button id="expandRanking" type="button">Expandir ranking completo</button>`;card.append(panel);$('#expandRanking').addEventListener('click',openRanking);loadTitleRanking()}
export function shiftClass(d){carouselIndex=(carouselIndex+d+CLASS_IDS.length)%CLASS_IDS.length;renderClassCarousel()}
function setCarouselClass(id){const i=CLASS_IDS.indexOf(id);if(i>=0){carouselIndex=i;renderClassCarousel()}}
function renderClassCarousel(){const stage=$('#classStage');if(!stage)return;const ids=[CLASS_IDS[(carouselIndex+CLASS_IDS.length-1)%CLASS_IDS.length],CLASS_IDS[carouselIndex],CLASS_IDS[(carouselIndex+1)%CLASS_IDS.length]];stage.innerHTML=ids.map((id,i)=>`<div class="classCard ${i==1?'selected':''}" data-id="${id}" role="button" tabindex="0" aria-label="Selecionar ${CLASSES[id].n}"><canvas width="80" height="80"></canvas><b>${CLASSES[id].n}</b><small>${CLASSES[id].hp} PV · ${CLASSES[id].atk} ATQ<br>${CLASSES[id].mana} MP</small></div>`).join('');stage.querySelectorAll('.classCard').forEach((card,i)=>{const id=ids[i],c=card.querySelector('canvas'),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(heroSprite({classId:id,eq:{}}),0,0,80,80);card.addEventListener('click',()=>{if(stage.dataset.skipclick){delete stage.dataset.skipclick;return}setCarouselClass(id)});card.addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();setCarouselClass(id)}})});classInfo(CLASS_IDS[carouselIndex]);const stageEl=stage;let downX=null;let downCard=null;stageEl.onpointerdown=e=>{downX=e.clientX;downCard=e.target.closest?e.target.closest('.classCard'):null;stageEl.setPointerCapture(e.pointerId)};stageEl.onpointerup=e=>{if(downX==null)return;const dx=e.clientX-downX,c=downCard;downX=null;downCard=null;if(Math.abs(dx)>28){stageEl.dataset.skipclick='1';shiftClass(dx<0?1:-1);setTimeout(()=>delete stageEl.dataset.skipclick,120)}else if(c&&c.dataset.id&&!c.classList.contains('selected')){stageEl.dataset.skipclick='1';setCarouselClass(c.dataset.id);setTimeout(()=>delete stageEl.dataset.skipclick,120)}}}
// Tela inicial: um bloco só, com uma aba por modo. A aba aberta é a do último modo jogado.
let titleMode=null;
let confirmNew=false;
export function showTitle(){setG(null);if(!nickConfirmed)return showNickPrompt();if(!MODES.includes(titleMode)){const last=readStore().last;titleMode=MODES.includes(last)?last:'arcade'}confirmNew=false;
 $('#m').hidden=false;$('#m').innerHTML=`<div class="card"><p class="nickLine"><small id="nickGreeting"></small><button id="changeNick" type="button" class="mini">Trocar Nick</button></p><small id="saveNotice" hidden></small><small id="pendingRuns" hidden></small><div class="tabs modeTabs" role="tablist">${MODES.map(m=>`<button type="button" role="tab" data-mode="${m}">${MODE_NAMES[m]}</button>`).join('')}</div><div id="modeBlock"></div><div id="installArea" hidden></div></div>`;
 $('#nickGreeting').textContent=`Nick: ${PLAYER_NICK}`;$('#changeNick').addEventListener('click',showNickPrompt);
 document.querySelectorAll('.modeTabs button').forEach(b=>b.addEventListener('click',()=>{titleMode=b.dataset.mode;confirmNew=false;renderModeBlock()}));
 renderModeBlock();ensureTitleRanking();renderInstallArea();renderPendingStatus();flushPendingRuns();
 if(saveNotice){const n=$('#saveNotice');n.textContent=saveNotice;n.hidden=false;setSaveNotice('')}}
function renderModeBlock(){const el=$('#modeBlock');if(!el)return;document.querySelectorAll('.modeTabs button').forEach(b=>{const on=b.dataset.mode==titleMode;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 if(titleMode=='historia'){el.innerHTML='<p class="soon">EM BREVE</p><small>O Modo História ainda está sendo preparado.</small>';return}
 const mode=titleMode,run=savedRun(mode);
 if(run&&confirmNew){el.innerHTML='<p>Abandonar a viagem atual?</p><small>O resultado dela vai para o ranking e a viagem é apagada.</small><button type="button" id="abandonYes">Abandonar e começar outra</button><button type="button" id="abandonNo">Voltar</button>';$('#abandonYes').addEventListener('click',()=>abandonRun(mode));$('#abandonNo').addEventListener('click',()=>{confirmNew=false;renderModeBlock()});return}
 if(run){const c=CLASSES[run.h&&run.h.classId],rooms=Number(run.cleared)||0;el.innerHTML=`<button type="button" id="continueRun">Continuar viagem</button><small class="runSummary">${c?c.n:'Viagem salva'} · andar ${(Number(run.cy)||0)+1} · ${rooms} sala${rooms==1?' limpa':'s limpas'}</small><button type="button" id="newRun">Nova viagem</button>`;$('#continueRun').addEventListener('click',()=>continueRun(mode));$('#newRun').addEventListener('click',()=>{confirmNew=true;renderModeBlock()});return}
 el.innerHTML='<div id="classCarousel"><button class="carouselNav" type="button" aria-label="Personagem anterior" onclick="shiftClass(-1)">‹</button><div id="classStage"></div><button class="carouselNav" type="button" aria-label="Próximo personagem" onclick="shiftClass(1)">›</button></div><div id="classInfo"></div><button type="button" id="startRun">Zarpar</button>';renderClassCarousel();$('#startRun').addEventListener('click',()=>newGame(CLASS_IDS[carouselIndex]))}
// "Nova viagem" com viagem salva: a abandonada vai para o ranking, como se tivesse terminado ali, e é apagada.
function abandonRun(mode){const run=savedRun(mode);if(run){try{M.best=Math.max(M.best,(Number(run.cy)||0)+1);save();if(PLAYER_NICK){queueRun(runPayload(run));flushPendingRuns()}}catch(e){}}clearRun(mode);confirmNew=false;renderModeBlock()}
export const setTitleMode=v=>{titleMode=v};
