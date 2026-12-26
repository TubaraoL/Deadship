// O que se faz na vila (Fase 8): a primeira visita, a cama do Arcade, o navio da História, o mercador, o caldeirão da maga, a troca de personagem e o menu.
import { CONFIG_ARCADE, CONFIG_VILA } from '../config.js';
import { CLASSES } from '../data/classes.js';
import { CORNER, FRIENDS, LINES } from '../data/vila.js';
import { SUBS } from '../data/subclasses.js';
import { flushPendingRuns, queueRun } from '../ranking.js';
import { change, clearRun, readStore, runPayload, savedRun, useChar } from '../save.js';
import { spriteURL } from '../art/canvas.js';
import { M, continueRun, newGame, save } from '../state.js';
import { STORY_ARCS, nextArc, resetStory, startArc } from '../story/run.js';
import { startTraining } from '../training.js';
import { UPGRADES, buyKit, buyUp, pearlsFor, upCost, upLevel, upMax } from '../upgrades.js';
import { $ } from '../util.js';
import { V, closeVila, curse, faceOf, go, hud, mark, openVila, say, startFog, talk } from '../vila.js';
import { openControls } from './controls.js';
import { playCutscene } from './cutscene.js';
import { toast } from './deck.js';
import { showNickPrompt } from './nick.js';
import { openRanking } from './ranking.js';
import { openSound } from './sound.js';
import { snd } from '../sound.js';
import { classHTML, showTitle } from './title.js';

const plural=(n,one,many)=>`${n} ${n==1?one:many}`;
export const pearlText=n=>plural(n,'pérola negra','pérolas negras');
const COIN='<i class="coin"></i>',PEARL='<i class="pearl"></i>';

// ---- janelas: o HTML e o que cada botão faz (data-act) ----
function win(html,acts={}){const m=$('#m');m.classList.remove('titulo');m.innerHTML=`<div class="card">${html}</div>`;m.hidden=false;
 m.querySelectorAll('[data-act]').forEach(b=>b.addEventListener('click',()=>{const f=acts[b.dataset.act];if(f)f(b.dataset.id);else closeWin()}));paintFaces(m)}
export function closeWin(){$('#m').hidden=true;$('#m').innerHTML='';if(V)hud()}
const GO=new Set(['continua','dorme','parte','treina','troca']); // botões que levam a uma viagem, ao treino ou a outro herói: soam como confirmação
const btn=(act,label,o={})=>`<button type="button" data-act="${act}"${o.id?` data-id="${o.id}"`:''}${o.off?' disabled':''}${o.cls?` class="${o.cls}"`:''}${GO.has(act)?' data-sound="ui-confirma"':''}>${label}</button>`;
const CLOSE=btn('fecha','Fechar');
const face=id=>`<canvas class="vlFace" width="80" height="80" data-face="${id}"></canvas>`;
function paintFaces(root){root.querySelectorAll('[data-face]').forEach(c=>{const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(faceOf(c.dataset.face),0,0,80,80)})}

// ---- abrir a vila ----
// Primeira vez: os sonhos da abertura, e o jogador assume quando o herói acorda.
export function enterVila(){const s=readStore();if(!s.vila.step){openVila('casa','cama');return playCutscene('abertura',()=>{mark({step:'mercador'});say('acordou')})}openVila('praca','casa');newCurse()}
// Na primeira vez que se vê a praça mais amaldiçoada, a narração avisa. Uma vez por fase.
function newCurse(){const c=curse();if(V&&V.vila.step=='livre'&&c>(V.vila.maldicao||0)){mark({maldicao:c});snd('vila-maldicao',{delay:.4});say('maldicao'+c)}}
// Volta para a vila depois de uma viagem.
export function backToVila(place='praca',from='casa'){closeWin();openVila(place,from);if(!V.vila.step)return enterVila();if(place=='praca')newCurse()}
// Fim do pesadelo: o herói acorda na cama com as pérolas.
export function wakeUp(n){const first=!readStore().vila.perolas;backToVila('casa','cama');if(!V.vila.step)return;snd('vila-acorda');if(n>0)snd('vila-perolas',{delay:1});
 say(n>0?'pesadelo':'pesadeloVazio',n>0&&first?()=>{mark({perolas:true});say('primeirasPerolas')}:null,{n:pearlText(n)})}
// Caiu na História: o amuleto traz o herói para a casa da maga.
export function amuletHome(){backToVila('maga','amuleto');if(!V.vila.step)return;playCutscene('amuleto',()=>say('magaVolta'))}
// Pérolas de um pesadelo que acabou (por queda ou abandono). Devolve quantas foram.
export function payDream(run){const end={floor:(Number(run.cy)||0)+1,rooms:Number(run.cleared)||0},n=pearlsFor(end,CONFIG_ARCADE.blockFloors);change(s=>{s.me.pearls+=n;s.me.best=Math.max(s.me.best,end.floor)});return n}

// ---- cada coisa da vila ----
export function useThing(t){const step=V.vila.step;
 if(t=='praca:H')return go('casa','porta');
 if(t=='praca:M')return step=='mercador'?(V.y=5,V.py=80,snd('porta-trancada'),say('magaTrancada')):go('maga','porta',()=>{if(step=='maga')meetMage()});
 if(t=='praca:P')return step!='livre'?(V.y=5,V.py=80,talk([['','Ainda não. Primeiro, alguém precisa explicar esse sonho.']])):V.vila.porto||nextArc(readStore().historia)>1?go('porto','praca',arrivePort):forest(); // quem já tinha concluído o Arco 1 antes da vila não encontra mais o navio
 if(t=='praca:R'){snd('vila-mural');return openRanking()}
 if(t=='praca:T')return trainWindow();
 if(t=='casa:S')return go('praca','casa',newCurse);
 if(t=='casa:B')return step=='livre'?bed():say('cedo');
 if(t=='casa:D'){snd('vila-bau');return chest()}
 if(t=='maga:S')return go('praca','maga',newCurse);
 if(t=='maga:C')return cauldron();
 if(t=='gato'){snd('vila-gato');return say('gato')}
 if(t=='maga')return step=='maga'?meetMage():say('magaDepois'+(curse()||''));
 if(t=='floresta:E'){V.escort=false;return go('praca','porto')}
 if(t=='floresta:X')return firstPort();
 if(t=='floresta:passo'){if(V.x==11&&!V.lit){V.lit=true;say('mata2')}return}
 if(t=='porto:S')return go('praca','porto',newCurse);
 if(t=='porto:N')return ship();
 if(t=='mercador')return step=='mercador'?lessonStart():step=='maga'?say('mercadorTchau'):provisions();
 if(CORNER[t]||(CLASSES[t]&&readStore().chars[t]))return heroWindow(t);
 if(LINES[t])return say(t)}

// ---- a primeira visita ----
function lessonStart(){if(V.vila.dobroes==null)return say('mercadorOi',()=>{mark({dobroes:CONFIG_VILA.lesson.gold,compras:[]});lesson()});lesson()}
function lesson(){const gold=V.vila.dobroes,has=V.vila.compras||[],P=CONFIG_VILA.lesson.price;
 const item=(id,sp,n,d)=>`<button type="button" data-act="compra" data-id="${id}"${has.includes(id)||gold<P?' disabled':''}><img class="ico" src="${spriteURL(sp)}" alt="">${n} · ${P} dobrões<br><small>${has.includes(id)?'comprada':d}</small></button>`;
 win(`<h2>Barraca do mercador<br>${COIN} Dobrões: ${gold}</h2><p><small>Compre as duas poções: toque numa de cada vez.</small></p>${item('hp','pocaoVida','Poção de vida','cura 40% da vida e gasta o turno')}${item('mp','pocaoMana','Poção de mana','dá mana extra por um turno')}${btn('sai',has.length<2?'Sair':'Pronto')}`,
 {compra:id=>{snd('compra');mark({dobroes:gold-P,compras:[...has,id]});lesson()},sai:()=>{closeWin();if((V.vila.compras||[]).length<2)return say('mercadorFalta');mark({step:'maga'});say('mercadorTchau')}})}
function meetMage(){say('magaOi',()=>playCutscene('maga',()=>say('magaConta',()=>{mark({step:'livre'});toast('Amuleto da maga','Se você cair no navio, ele traz você de volta à vila.')})))}
function forest(){go('floresta','praca',()=>{V.escort=true;V.shown=null;say('mata1')})}
function firstPort(){go('porto','praca',()=>{V.escort=true;V.shown=null;V.trail=[];playCutscene('porto',()=>say('porto1',()=>startFog(()=>{mark({porto:true});say('porto2')})))})}
function arrivePort(){if(!V.vila.porto)mark({porto:true});if(nextArc(readStore().historia)>1&&!V.vila.barco){mark({barco:true});say('barco')}}

// ---- a cama: o Arcade ----
const trainTip=()=>V.vila.treinou?'':'<p><small>Você ainda não treinou. O boneco da praça ensina a lutar em dois minutos.</small></p>';
const upsLine=me=>{const l=UPGRADES.filter(u=>upLevel(me.ups,u.id)).map(u=>u.d(upLevel(me.ups,u.id))),k=me.kit;if(k.hp)l.push(`+${plural(k.hp,'poção','poções')} de vida do mercador`);if(k.mp)l.push(`+${plural(k.mp,'poção','poções')} de mana do mercador`);return l.length?`<p><small>Você leva: ${l.join(', ')}.</small></p>`:'<p><small>Você ainda não tem melhorias. Elas vêm do caldeirão da maga e valem só no pesadelo.</small></p>'};
const start=fn=>{closeWin();closeVila();fn()};
function bed(){const s=readStore(),run=savedRun('arcade'),rooms=run?Number(run.cleared)||0:0;
 win(`<h2>Dormir</h2><p>O pesadelo é um navio sem fim. Cada andar é mais fundo que o anterior.</p>${run?btn('continua','Continuar o pesadelo')+`<small class="runSummary">andar ${(Number(run.cy)||0)+1} · ${plural(rooms,'sala limpa','salas limpas')}</small>`+btn('outro','Começar outro'):upsLine(s.me)+trainTip()+btn('dorme','Dormir')}${s.me.best?`<p><small>Seu andar mais fundo: ${s.me.best}.</small></p>`:''}${CLOSE}`,
 {continua:()=>{snd('vila-cama');start(()=>continueRun('arcade'))},dorme:()=>{snd('vila-cama');mark({dormiu:true});start(()=>newGame(readStore().char))},outro:()=>win('<h2>Começar outro pesadelo?</h2><p><small>Este acaba aqui: o resultado vai para o ranking e as pérolas dele são suas.</small></p>'+btn('sim','Acabar com este')+btn('nao','Voltar'),{sim:()=>{const n=abandonDream();closeWin();if(n)snd('vila-perolas');if(n)toast('Pérolas negras',`Você guarda ${pearlText(n)}.`);bed()},nao:bed})})}
// Pesadelo abandonado: vai para o ranking como se tivesse terminado ali, e é apagado.
export function abandonDream(){const run=savedRun('arcade');let n=0;if(run){try{M.best=Math.max(M.best,(Number(run.cy)||0)+1);save();n=payDream(run);queueRun(runPayload(run));flushPendingRuns()}catch(e){}}clearRun('arcade');return n}

// ---- o porto: a História ----
function ship(){const s=readStore(),data=s.historia,run=savedRun('historia'),st=data.status,arc=nextArc(data),boat=arc>1,lv=Number(run&&run.h?run.h.level:st&&st.level)||1;
 const reset=run||st||data.checkpoint?btn('zera','Recomeçar esta história do zero'):'';let body;
 if(run)body=btn('continua','Continuar a história')+`<small class="runSummary">Arco ${Number(run.arc)||1} · Nv ${lv} · ${plural(Number(run.cleared)||0,'sala limpa','salas limpas')}</small>`;
 else if(arc>STORY_ARCS)body=`<p>O barquinho não sai do lugar. A próxima viagem ainda não começou.</p><p class="soon">ARCO ${arc} EM BREVE</p>`;
 else body=(st?`<small class="runSummary">Arco ${arc} · Nv ${lv}${arc==1||data.arrived==arc?' · você recomeça o arco':''}</small>`:'')+trainTip()+btn('parte',boat?'Remar até a ilha':'Subir a bordo');
 win(`<h2>${boat?'O barquinho':'O navio do CAPITÃO!! Vesbend'}</h2><p>${boat?'Ele balança de leve, apontado para a ilha.':'A prancha range. Lá em cima, luzes verdes.'}</p>${body}<p><small>Aqui as melhorias do caldeirão não valem: é só você.</small></p>${reset}${CLOSE}`,
 {continua:()=>{snd(boat?'vila-rema':'vila-embarca');start(()=>continueRun('historia'))},parte:()=>{snd(boat?'vila-rema':'vila-embarca');start(()=>startArc(readStore().char,{boat}))},zera:()=>win(`<h2>Recomeçar do zero?</h2><p><small>O nível, as melhorias de nível e o caminho de ${CLASSES[V.char].n} na História são apagados. As pérolas e o caldeirão continuam.</small></p>`+btn('sim','Apagar e recomeçar')+btn('nao','Voltar'),{sim:()=>{resetStory();mark({barco:false});ship()},nao:ship})})}

// ---- o mercador e o caldeirão ----
function provisions(){const me=readStore().me,K=CONFIG_VILA.kit,item=(id,sp,n)=>`<div class="vlRow"><img class="ico" src="${spriteURL(sp)}" alt=""><span><b>${n}</b><small>na bolsa: ${me.kit[id]} de ${K.max}</small></span>${btn('compra',`${PEARL} ${K[id]}`,{id,off:me.kit[id]>=K.max||me.pearls<K[id]})}</div>`;
 win(`<h2>Provisões<br>${PEARL} ${me.pearls}</h2><p><small>Poções a mais para o próximo pesadelo. O mercador só aceita pérolas negras.</small></p>${item('hp','pocaoVida','Poção de vida')}${item('mp','pocaoMana','Poção de mana')}${CLOSE}`,{compra:id=>{snd('compra');change(s=>buyKit(s.me,id));provisions()}})}
function cauldron(){if(V.vila.step!='livre')return talk([['','Borbulha. Melhor não mexer sem a dona.']]);const me=readStore().me;
 const row=u=>{const l=upLevel(me.ups,u.id),m=upMax(u.id),c=upCost(me.ups,u.id);return`<div class="vlRow"><span><b>${u.ic} ${u.n}</b><small class="pips" aria-label="nível ${l} de ${m}">${'●'.repeat(l)}${'○'.repeat(m-l)}</small><small>${c==null?u.d(l):u.d(l+1)}</small></span>${c==null?'<small>completo</small>':btn('compra',`${PEARL} ${c}`,{id:u.id,off:me.pearls<c})}</div>`};
 win(`<h2>Caldeirão da maga<br>${PEARL} ${me.pearls}</h2><p><small>Melhorias de ${CLASSES[V.char].n}. Valem só no pesadelo; no navio de verdade, não.</small></p>${UPGRADES.map(row).join('')}${CLOSE}`,{compra:id=>{snd('vila-caldeirao');change(s=>buyUp(s.me,id));cauldron()}})}

// ---- personagens ----
function charSummary(id){const c=readStore().chars[id];if(!c)return'<small>Ainda não saiu da vila.</small>';const h=c.historia,st=h.status,arc=nextArc(h);
 return`<small>História: ${arc>STORY_ARCS?`arco ${arc-1} concluído`:st||h.run?`arco ${arc} · Nv ${Number(h.run&&h.run.h?h.run.h.level:st&&st.level)||1}${st&&SUBS[st.sub]?' · '+SUBS[st.sub].n:''}`:'não começou'}<br>Pesadelo: ${c.best||c.arcade.run?`andar ${Math.max(c.best,c.arcade.run?(Number(c.arcade.run.cy)||0)+1:0)}`:'nunca dormiu'}${c.arcade.run?' (em andamento)':''}<br>${pearlText(c.pearls)}</small>`}
function heroWindow(id){say(id,()=>win(`<h2>${CLASSES[id].n}</h2>${face(id)}<p>${charSummary(id)}</p><p><small>${classHTML(id)}</small></p>${btn('troca','Jogar com '+CLASSES[id].n)}${CLOSE}`,
 {troca:()=>{const at=CORNER[id]||FRIENDS.find(f=>f.id==id).at;useChar(id);snd('mag-salto',{rate:.9,vol:.8});const v=V;closeWin();go('praca','casa',()=>{if(V!==v)return;V.char=id;V.owned=Object.keys(readStore().chars);V.x=at[0];V.y=at[1];V.px=at[0]*16;V.py=at[1]*16;V.face=[0,1];hud();toast(CLASSES[id].n,'Agora é com você. Os outros continuam de onde pararam.')})}}))}
function chest(){const me=readStore().me;win(`<h2>Baú de ${CLASSES[V.char].n}</h2>${face(V.char)}<p>${charSummary(V.char)}</p>${upsLine(me)}${CLOSE}`)}

// ---- treino ----
function trainWindow(){win(`<h2>Boneco de treino</h2><p>Uma luta de mentira, passo a passo: andar, atacar, usar carta, encerrar o turno e beber poção.</p>${btn('treina',V.vila.treinou?'Treinar de novo':'Treinar')}${CLOSE}`,{treina:()=>start(()=>startTraining(readStore().char))})}
export function trainingDone(won){backToVila('praca','casa');if(won)snd('vila-treino-fim');if(!V.vila.step)return;V.x=4;V.y=9;V.px=64;V.py=144;V.face=[-1,0];if(won&&!V.vila.treinou){mark({treinou:true});toast('Treino concluído','O resto se aprende no navio.')}}

// ---- menu da vila ----
export function vilaMenu(){if(!V||V.talk||V.fade)return;win(`<h2>Menu</h2>${btn('rank','🏆 Ranking')}${btn('bau','Meu personagem')}${btn('som','🔊 Som')}${btn('ctl','⌨ Controles',{cls:'soPC'})}${btn('nick','Trocar Nick')}${btn('titulo','Tela inicial')}${CLOSE}`,{rank:openRanking,bau:chest,som:openSound,ctl:openControls,nick:()=>{closeVila();showNickPrompt()},titulo:()=>{closeVila();showTitle()}})}
