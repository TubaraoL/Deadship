// O que se faz na vila (Fase 8): a primeira visita, a cama do Arcade, o navio da História, o Seu Oscar, o caldeirão da Setealém, as explicações do Tião e do General, a troca de personagem e o menu.
import { CONFIG_ARCADE, CONFIG_VILA } from '../config.js';
import { CLASSES } from '../data/classes.js';
import { CLASS_GUIDE, CORNER, FRIENDS, LINES, STEP_ORDER, TOPICS } from '../data/vila.js';
import { hint, usesKeys } from '../device.js';
import { keyLabel } from '../keys.js';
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
import { ITEMS, ITEM_BY_NAME, SLN, fxHTML, mdesc } from '../data/items.js';
import { TIERS, TIER_NAMES, chestFull, forgeLevel, forgeOdds, forgePiece, forgeUpCost, pieceValue, sellBench, sellPiece, takeBench, togglePiece, upForge } from '../forge.js';
import { drawHero, itemIconHTML } from '../art/canvas.js';
import { openBuilds } from './builds.js';
import { openControls } from './controls.js';
import { meetGhost, noteFall } from './ghost.js';
import { playCutscene } from './cutscene.js';
import { toast } from './deck.js';
import { showNickPrompt } from './nick.js';
import { openRanking } from './ranking.js';
import { openSound } from './sound.js';
import { pieceHTML, sheetHTML } from './shelf.js';
import { snd } from '../sound.js';
import { classHTML, showTitle } from './title.js';
import { openDream } from './duo.js';

const plural=(n,one,many)=>`${n} ${n==1?one:many}`;
export const pearlText=n=>plural(n,'dobrão negro','dobrões negros'); // no código a moeda se chama `pearls`, o nome antigo, para não perder o que já foi guardado
const COIN='<i class="coin"></i>',PEARL='<i class="pearl"></i>';

// ---- janelas: o HTML e o que cada botão faz (data-act). `foot` são os botões que ficam sempre à vista: aí só o miolo rola ----
export function win(html,acts={},foot=''){const m=$('#m'),name=()=>m.querySelector('.card.fix h2')?.firstChild.textContent,was=name(),top=was?m.querySelector('.body').scrollTop:0;m.classList.remove('titulo','full');m.innerHTML=foot?`<div class="card fix"><div class="body">${html}</div><div class="foot">${foot}</div></div>`:`<div class="card">${html}</div>`;m.hidden=false;
 if(top&&name()===was)m.querySelector('.body').scrollTop=top; // a janela se refaz a cada compra: fica onde estava
 m.querySelectorAll('[data-act]').forEach(b=>b.addEventListener('click',()=>{const f=acts[b.dataset.act];if(f)f(b.dataset.id);else closeWin()}));paintFaces(m)}
export function closeWin(){$('#m').hidden=true;$('#m').innerHTML='';if(V)hud()}
const GO=new Set(['continua','dorme','parte','treina','troca']); // botões que levam a uma viagem, ao treino ou a outro herói: soam como confirmação
export const btn=(act,label,o={})=>`<button type="button" data-act="${act}"${o.id?` data-id="${o.id}"`:''}${o.off?' disabled':''}${o.cls?` class="${o.cls}"`:''}${GO.has(act)?' data-sound="ui-confirma"':''}>${label}</button>`;
const CLOSE=btn('fecha','Fechar');
const face=id=>`<canvas class="vlFace" width="80" height="80" data-face="${id}"></canvas>`;
function paintFaces(root){root.querySelectorAll('[data-face]').forEach(c=>{const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(faceOf(c.dataset.face),0,0,80,80)})}

// ---- abrir a vila ----
// Primeira vez: os sonhos da abertura, e o jogador assume quando o herói acorda.
export function enterVila(){const s=readStore();if(!s.vila.step){openVila('casa','cama');return playCutscene('abertura',()=>{mark({step:'fantasma'});say('acordou')})}openVila('praca','casa');newCurse()}
// Na primeira vez que se vê a praça mais amaldiçoada, a narração avisa. Uma vez por fase.
function newCurse(){const c=curse();if(V&&V.vila.step=='livre'&&c>(V.vila.maldicao||0)){mark({maldicao:c});snd('vila-maldicao',{delay:.4});say('maldicao'+c)}}
// Volta para a vila depois de uma viagem.
export function backToVila(place='praca',from='casa'){closeWin();openVila(place,from);if(!V.vila.step)return enterVila();if(place=='praca')newCurse()}
// Fim do pesadelo: o herói acorda na cama com os dobrões negros.
export function wakeUp(n,woke){const first=!readStore().vila.perolas;backToVila('casa','cama');if(!woke)noteFall();if(!V.vila.step)return;snd('vila-acorda');if(n>0)snd('vila-perolas',{delay:1});
 say(n>0?'pesadelo':'pesadeloVazio',()=>{const over=()=>{if(readStore().me.chest.length>CONFIG_VILA.forge.chest)chest()};if(n>0&&first){mark({perolas:true});say('primeirasPerolas',over)}else over()},{n:pearlText(n)})}
// Caiu na História: o amuleto traz o herói para a casa da Setealém.
export function amuletHome(){backToVila('maga','amuleto');noteFall();if(!V.vila.step)return;playCutscene('amuleto',()=>say('magaVolta'))}
// Dobrões negros de um pesadelo que acabou (por queda ou abandono). Devolve quantas foram.
export function payDream(run,duo){const floor=(Number(run.cy)||0)+1,safe=run.rooms?.[run.cur]?.t=='safe',end={floor:floor+(safe?1:0),rooms:Number(run.cleared)||0}, // no andar seguro, o andar já foi vencido
 n=pearlsFor(end,CONFIG_ARCADE.blockFloors);change(s=>{s.me.pearls+=n;if(!duo)s.me.best=Math.max(s.me.best,floor)});return n}

// ---- cada coisa da vila ----
const NAME={fantasma:'o fantasma da praça',mercador:'o Seu Oscar, na Rua do Mercado',ferreiro:'o Tião Bigorna, na Rua do Mercado',general:'o General Lisado, no pátio'};
export function useThing(t){const step=V.vila.step,before=s=>STEP_ORDER.indexOf(step)<STEP_ORDER.indexOf(s); // before(s): ainda não chegou a vez de s
 if(t=='fantasma')return meetGhost();
 if(t=='praca:H')return go('casa','porta');
 if(t=='praca:M')return before('maga')?(V.y=5,V.py=80,snd('porta-trancada'),say('magaTrancada',null,{quem:NAME[step]})):go('maga','porta',()=>{if(step=='maga')meetMage()});
 if(t=='praca:P')return step!='livre'?(V.y=5,V.py=80,talk([['','Ainda não. Primeiro, alguém precisa explicar esse sonho.']])):V.vila.porto||nextArc(readStore().historia)>1?go('porto','praca',arrivePort):forest(); // quem já tinha concluído o Arco 1 antes da vila não encontra mais o navio
 if(t=='maga:R'){snd('vila-mural');return openRanking()}
 if(t=='praca:E')return go('mercado','praca');
 if(t=='praca:D')return go('patio','praca');
 if(t=='mercado:S')return go('praca','mercado');
 if(t=='patio:E')return go('praca','patio');
 if(t=='mercado:B')return say('bigorna');
 if(t=='patio:T')return trainWindow();
 if(t=='ferreiro'||t=='general')return before(t)?say(t+'Cedo'):step==t?(t=='ferreiro'?smithLesson():generalLesson()):adviser(t);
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
 if(t=='mercador')return step=='mercador'?lessonStart():step=='livre'?provisions():say(step=='fantasma'?'mercadorCedo':'mercadorEspera');
 if(CORNER[t]||(CLASSES[t]&&readStore().chars[t]))return heroWindow(t);
 if(LINES[t])return say(t)}

// ---- a primeira visita ----
function lessonStart(){if(V.vila.dobroes==null)return say('mercadorOi',()=>{mark({dobroes:CONFIG_VILA.lesson.gold,compras:[]});lesson()});lesson()}
function lesson(){const gold=V.vila.dobroes,has=V.vila.compras||[],P=CONFIG_VILA.lesson.price;
 const item=(id,sp,n,d)=>`<button type="button" data-act="compra" data-id="${id}"${has.includes(id)||gold<P?' disabled':''}><img class="ico" src="${spriteURL(sp)}" alt="">${n} · ${P} dobrões<br><small>${has.includes(id)?'comprada':d}</small></button>`;
 win(`<h2>Balcão do Seu Oscar<br>${COIN} Dobrões: ${gold}</h2><p><small>Compre as duas poções: toque numa de cada vez.</small></p>${item('hp','pocaoVida','Poção de vida','cura 40% da vida e gasta o turno')}${item('mp','pocaoMana','Poção de mana','dá mana extra por um turno')}${btn('sai',has.length<2?'Sair':'Pronto')}`,
 {compra:id=>{snd('compra');mark({dobroes:gold-P,compras:[...has,id]});lesson()},sai:()=>{closeWin();if((V.vila.compras||[]).length<2)return say('mercadorFalta');mark({step:'ferreiro'});say('mercadorTchau')}})}
// Tião: vestir duas armas da classe, de faixas diferentes, e ver o ataque mudar. Nada disso vai para a viagem.
function smithLesson(){const heard=V.vila.ouviu||[];say('ferreiroOi',()=>{if(!heard.includes('ferreiro'))mark({ouviu:[...heard,'ferreiro']});say('ferreiroLicao',()=>bench([]))})}
function bench(tried,on){const cls=CLASSES[V.char],arms=['inicial','forte'].map(t=>ITEMS.find(i=>i.sl=='w'&&i.tier==t&&i.m.atk&&(!i.cls||i.cls==V.char))),it=arms[on],TIER={inicial:'inicial',forte:'forte'};
 win(`<h2>Bancada do Tião</h2><canvas class="vlFace" width="80" height="80"></canvas><p>Ataque: <b>${cls.atk}${it?` + ${it.m.atk} = ${cls.atk+it.m.atk}`:''}</b></p><p><small>${tried.length<2?'Vista as duas e compare.':'A faixa mais alta dá mais. O brilho em volta do item diz qual é a dele.'}</small></p>${arms.map((a,i)=>`<div class="vlRow">${itemIconHTML(a)}<span><b>${a.n}</b><small>${TIER[a.tier]} · ${mdesc(a)}</small></span>${btn('veste',on===i?'Vestida':'Vestir',{id:String(i),off:on===i})}</div>`).join('')}${btn('pronto',tried.length<2?'Depois eu vejo':'Entendi')}`,
 {veste:i=>{snd('equipa-arma');bench([...new Set([...tried,i])],+i)},pronto:()=>{closeWin();if(tried.length>1)say('ferreiroFim',()=>mark({step:'general'}),hints())}});
 const x=$('#m .vlFace').getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,80,80);drawHero(x,{classId:V.char,eq:it?{w:it}:{}},16,32,32)}
// General: o resumo e a luta de treino, que termina a lição (ver trainingDone).
function generalLesson(){const heard=V.vila.ouviu||[],again=heard.includes('general');say(again?'general':'generalOi',()=>{if(!again)mark({ouviu:[...heard,'general']});say('generalResumo',()=>win(`<h2>Luta de treino</h2><p>Contra um Marujo de palha, com as regras de verdade. Você não tem como perder.</p>${btn('treina','Lutar')}${V.vila.treinou?btn('feito','Já treinei com o boneco'):''}${btn('fecha','Agora não')}`,
 {treina:()=>start(()=>startTraining(readStore().char)),feito:()=>{closeWin();say('generalFim',()=>mark({step:'maga'}))}}))})}
function meetMage(){say('magaOi',()=>playCutscene('maga',()=>say('magaConta',()=>{mark({step:'livre'});toast('Amuleto da Setealém','Se você cair no navio, ele traz você de volta à vila.')})))}
function forest(){go('floresta','praca',()=>{V.escort=true;V.shown=null;say('mata1')})}
function firstPort(){go('porto','praca',()=>{V.escort=true;V.shown=null;V.trail=[];playCutscene('porto',()=>say('porto1',()=>startFog(()=>{mark({porto:true});say('porto2')})))})}
function arrivePort(){if(!V.vila.porto)mark({porto:true});if(nextArc(readStore().historia)>1&&!V.vila.barco){mark({barco:true});say('barco')}}

// ---- a cama: o Arcade ----
const trainTip=()=>V.vila.treinou?'':'<p><small>Você ainda não treinou. O boneco do pátio de treino ensina a lutar em dois minutos.</small></p>';
const upsLine=me=>{const l=UPGRADES.filter(u=>upLevel(me.ups,u.id)).map(u=>u.d(upLevel(me.ups,u.id))),k=me.kit;if(k.hp)l.push(`+${plural(k.hp,'poção','poções')} de vida do Seu Oscar`);if(k.mp)l.push(`+${plural(k.mp,'poção','poções')} de mana do Seu Oscar`);return l.length?`<p><small>Você leva: ${l.join(', ')}.</small></p>`:'<p><small>Você ainda não tem melhorias. Elas vêm do caldeirão da Setealém e valem só no pesadelo.</small></p>'};
const start=fn=>{closeWin();closeVila();fn()};
function bed(i=null){const s=readStore(),run=savedRun('arcade'),rooms=run?Number(run.cleared)||0:0,e=run||i==null||crowded(s.me)?null:s.me.chest[+i];
 win(`<h2>Dormir</h2><p>O pesadelo é um navio sem fim. Cada andar é mais fundo que o anterior.</p>${run?btn('continua','Continuar o pesadelo')+`<small class="runSummary">andar ${(Number(run.cy)||0)+1} · ${plural(rooms,'sala limpa','salas limpas')}</small>`+btn('outro','Começar outro'):upsLine(s.me)+packHTML(s.me,i)+trainTip()}${s.me.best?`<p><small>Seu andar mais fundo: ${s.me.best}.</small></p>`:''}`,
 {peca:bed,leva:n=>{change(st=>togglePiece(st.me,+n));snd('equipa-arma');bed(n)},bau:chest,continua:()=>{snd('vila-cama');start(()=>continueRun('arcade'))},dorme:()=>{snd('vila-cama');mark({dormiu:true});start(()=>newGame(readStore().char))},outro:()=>win('<h2>Começar outro pesadelo?</h2><p><small>Este acaba aqui: o resultado vai para o ranking e os dobrões negros dele são seus. As peças que você levou ficam lá.</small></p>'+btn('sim','Acabar com este')+btn('nao','Voltar'),{sim:()=>{const n=abandonDream();closeWin();if(n)snd('vila-perolas');if(n)toast('Dobrões negros',`Você guarda ${pearlText(n)}.`);bed()},nao:bed}),dupla:()=>{closeWin();openDream(bed)}},
 (e?pieceSheet(e)+btn('leva',e.on?'Deixar':'Levar',{id:String(i)}):'')+(run?'':crowded(s.me)?btn('bau','Abrir o baú'):btn('dorme','Dormir'))+(!crowded(s.me)||s.me.dupla.run?btn('dupla','Pesadelos unidos'):'')+CLOSE)}
// Pesadelo abandonado: vai para o ranking como se tivesse terminado ali, e é apagado.
export function abandonDream(){const run=savedRun('arcade');let n=0;if(run){try{M.best=Math.max(M.best,(Number(run.cy)||0)+1);save();n=payDream(run);queueRun(runPayload(run));flushPendingRuns()}catch(e){}}clearRun('arcade');return n}

// ---- o porto: a História ----
function ship(){const s=readStore(),data=s.historia,run=savedRun('historia'),st=data.status,arc=nextArc(data),boat=arc>1,lv=Number(run&&run.h?run.h.level:st&&st.level)||1;
 const reset=run||st||data.checkpoint?btn('zera','Recomeçar esta história do zero'):'';let body;
 if(run)body=btn('continua','Continuar a história')+`<small class="runSummary">Arco ${Number(run.arc)||1} · Nv ${lv} · ${plural(Number(run.cleared)||0,'sala limpa','salas limpas')}</small>`;
 else if(arc>STORY_ARCS)body=`<p>O barquinho não sai do lugar. A próxima viagem ainda não começou.</p><p class="soon">ARCO ${arc} EM BREVE</p>`;
 else body=(st?`<small class="runSummary">Arco ${arc} · Nv ${lv}${arc==1||data.arrived==arc?' · você recomeça o arco':''}</small>`:'')+trainTip()+btn('parte',boat?'Remar até a ilha':'Subir a bordo');
 win(`<h2>${boat?'O barquinho':'O navio do CAPITÃO!! Vesbend'}</h2><p>${boat?'Ele balança de leve, apontado para a ilha.':'A prancha range. Lá em cima, luzes verdes.'}</p>${body}<p><small>Aqui as melhorias do caldeirão não valem: é só você.</small></p>${reset}${CLOSE}`,
 {continua:()=>{snd(boat?'vila-rema':'vila-embarca');start(()=>continueRun('historia'))},parte:()=>{snd(boat?'vila-rema':'vila-embarca');start(()=>startArc(readStore().char,{boat}))},zera:()=>win(`<h2>Recomeçar do zero?</h2><p><small>O nível, as melhorias de nível e o caminho de ${CLASSES[V.char].n} na História são apagados. Os dobrões negros e o caldeirão continuam.</small></p>`+btn('sim','Apagar e recomeçar')+btn('nao','Voltar'),{sim:()=>{resetStory();mark({barco:false});ship()},nao:ship})})}

// ---- a loja do Seu Oscar e o caldeirão ----
function provisions(){const me=readStore().me,K=CONFIG_VILA.kit,item=(id,sp,n,d='')=>`<div class="vlRow"><img class="ico" src="${spriteURL(sp)}" alt=""><span><b>${n}</b><small>${d}na bolsa: ${me.kit[id]} de ${K.max}</small></span>${btn('compra',`${PEARL} ${K[id]}`,{id,off:me.kit[id]>=K.max||me.pearls<K[id]})}</div>`;
 win(`<h2>Provisões<br>${PEARL} ${me.pearls}</h2><p><small>Poções a mais para o próximo pesadelo. O Seu Oscar só aceita dobrões negros.</small></p>${item('hp','pocaoVida','Poção de vida')}${item('hp','pao','Pão do Seu Oscar','Bom substituto da poção de vida: conta como uma.<br>')}${item('mp','pocaoMana','Poção de mana')}`,{compra:id=>{snd('compra');change(s=>buyKit(s.me,id));provisions()},duvida:()=>topics('mercador',provisions)},btn('duvida','Tenho uma dúvida')+CLOSE)}
function cauldron(){if(V.vila.step!='livre')return talk([['','Borbulha. Melhor não mexer sem a dona.']]);const me=readStore().me;
 const row=u=>{const l=upLevel(me.ups,u.id),m=upMax(u.id),c=upCost(me.ups,u.id);return`<div class="vlRow"><span><b>${u.ic} ${u.n}</b><small class="pips" aria-label="nível ${l} de ${m}">${'●'.repeat(l)}${'○'.repeat(m-l)}</small><small>${c==null?u.d(l):u.d(l+1)}</small></span>${c==null?'<small>completo</small>':btn('compra',`${PEARL} ${c}`,{id:u.id,off:me.pearls<c})}</div>`};
 win(`<h2>Caldeirão da Setealém<br>${PEARL} ${me.pearls}</h2><p><small>Melhorias de ${CLASSES[V.char].n}. Valem só no pesadelo; no navio de verdade, não.</small></p>${UPGRADES.map(row).join('')}`,{compra:id=>{snd('vila-caldeirao');change(s=>buyUp(s.me,id));cauldron()}},CLOSE)}

// ---- personagens ----
function charSummary(id){const c=readStore().chars[id];if(!c)return'<small>Ainda não saiu da vila.</small>';const h=c.historia,st=h.status,arc=nextArc(h);
 return`<small>História: ${arc>STORY_ARCS?`arco ${arc-1} concluído`:st||h.run?`arco ${arc} · Nv ${Number(h.run&&h.run.h?h.run.h.level:st&&st.level)||1}${st&&SUBS[st.sub]?' · '+SUBS[st.sub].n:''}`:'não começou'}<br>Pesadelo: ${c.best||c.arcade.run?`andar ${Math.max(c.best,c.arcade.run?(Number(c.arcade.run.cy)||0)+1:0)}`:'nunca dormiu'}${c.arcade.run?' (em andamento)':''}<br>${pearlText(c.pearls)}</small>`}
function heroWindow(id){say(id,()=>win(`<h2>${CLASSES[id].n}</h2>${face(id)}<p>${charSummary(id)}</p><p><small>${classHTML(id)}</small></p>${btn('troca','Jogar com '+CLASSES[id].n)}${CLOSE}`,{troca:()=>switchTo(id)}))}
// Passa a jogar com outro personagem, no canto em que ele estava.
function switchTo(id){const at=CORNER[id]||FRIENDS.find(f=>f.id==id).at,place=CORNER[id]?'patio':'praca';useChar(id);snd('mag-salto',{rate:.9,vol:.8});const v=V;closeWin();go(place,place=='patio'?'praca':'casa',()=>{if(V!==v)return;V.char=id;V.owned=Object.keys(readStore().chars);V.x=at[0];V.y=at[1];V.px=at[0]*16;V.py=at[1]*16;V.face=[0,1];hud();toast(CLASSES[id].n,'Agora é com você. Os outros continuam de onde pararam.')})}
// Baú: tocar numa peça mostra a ficha dela, com os botões, embaixo da prateleira.
function chest(i=null){const me=readStore().me,e=i==null?null:me.chest[+i],id={id:String(i)};win(`<h2>Baú de ${CLASSES[V.char].n}</h2>${face(V.char)}<p>${charSummary(V.char)}</p>${upsLine(me)}${chestHTML(me,i)}`,
 {peca:chest,leva:n=>{change(s=>togglePiece(s.me,+n));snd('equipa-arma');chest(n)},vende:n=>{change(s=>sellPiece(s.me,+n));snd('vende');chest()}},pieceSheet(e)+(e?btn('leva',e.on?'Deixar':'Levar',id)+btn('vende',`Vender ${PEARL} +${pieceValue(e)}`,id):'')+CLOSE)}

// ---- quem explica: Tião Bigorna, o General e o Seu Oscar ----
// Como fazer cada coisa no aparelho em uso: a tecla, no PC, ou o botão do console, no celular.
const hints=()=>{const pc=usesKeys(),k=keyLabel;return{pocao:pc?`Aperte ${k('hp')} para a de vida e ${k('mp')} para a de mana.`:'Aperte Y para escolher a poção e Y de novo para beber. X troca de uma para a outra.',
 equip:pc?`Aperte ${k('eq')} para abrir a mochila e vestir.`:'Aperte L para abrir a mochila e vestir.',fim:`Para encerrar, use ${pc?k('wait'):'R'}.`,ataque:`${hint('atk','A')} ataca. ${hint('swap','X')} troca de alvo.`,
 carta:pc?`${k('c1')} a ${k('c4')} escolhem a carta; de novo, usa.`:'B mostra a carta e B de novo usa. Para escolher outra, toque nela.'}};
// O menu de perguntas de um morador. `back` é a janela a que ele volta; sem ela, o menu fecha com uma despedida.
const WHO={mercador:'Seu Oscar',ferreiro:'Tião Bigorna',general:'General Lisado'},FACE={mercador:'oscar'};
export function topics(id,back){const bye=()=>{closeWin();if(id=='general')say('generalTchau')};
 win(`<h2>${WHO[id]}</h2>${face(FACE[id]||id)}${id=='general'?btn('classe','Qual classe eu escolho?',{cls:'prim'}):''}${id=='general'&&V.vila.step=='livre'?btn('builds','Testar uma build',{cls:'prim'}):''}${id=='ferreiro'?btn('forja','Forjar uma peça',{cls:'prim'}):''}${TOPICS[id].map((t,i)=>btn('tema',t.q,{id:String(i)})).join('')}${back?btn('volta','Voltar'):btn('tchau','Fechar')}`,
 {tema:i=>{closeWin();talk(TOPICS[id][i].l,()=>topics(id,back),hints())},classe:classTable,forja:forge,builds:()=>openBuilds(),volta:back,tchau:bye})}
// Na primeira conversa o morador se apresenta; nas outras, só cumprimenta.
function adviser(id){const seen=(V.vila.ouviu||[]).includes(id);say(seen?id:id+'Oi',()=>{if(!seen)mark({ouviu:[...(V.vila.ouviu||[]),id]});topics(id)})}
function classTable(){const row=id=>{const c=CLASSES[id],g=CLASS_GUIDE[id];return`<div class="vlClass">${face(id)}<div><b>${c.n}</b><small class="sty">${g.estilo} · ${c.hp} de vida · ${c.atk} de ataque</small><small><b>Forte:</b> ${g.forte}</small><small><b>Fraco:</b> ${g.fraco}</small><small class="say">«${g.fala}»</small>${id==V.char?'<small class="now">É com quem você está jogando.</small>':btn('troca','Jogar com '+c.n,{id})}</div></div>`};
 win(`<h2>As classes</h2>${Object.keys(CLASS_GUIDE).map(row).join('')}<p><small>Trocar não apaga nada: cada personagem continua de onde parou.</small></p>${btn('volta','Voltar')}`,{troca:switchTo,volta:()=>topics('general')})}

// ---- o baú de peças e a forja ----
const FC=CONFIG_VILA.forge,crowded=me=>me.chest.length>FC.chest;
const pieces=(me,i)=>`<div class="shelf">${me.chest.map((e,n)=>pieceHTML(ITEM_BY_NAME[e.n],n,{act:'data-act="peca"',on:i!=null&&n==i,mark:e.on,tag:e.on?'vai junto':''})).join('')}</div>`;
const pieceSheet=e=>e?`<section>${sheetHTML(ITEM_BY_NAME[e.n])}</section>`:'';
const RISK='<p><small>Se você morrer, o que foi junto fica no pesadelo. Se acordar num andar seguro, volta para o baú.</small></p>';
function packHTML(me,i){if(crowded(me))return`<p><small>O baú passou do limite: ${me.chest.length} de ${FC.chest}. Venda alguma peça antes de dormir.</small></p>`;
 return me.chest.length?`<h3>Levar do baú</h3><p><small>Uma peça por lugar do corpo. Toque para ver e levar.</small></p>${pieces(me,i)}${me.chest.some(e=>e.on)?RISK:''}`:''}
function chestHTML(me,i){return`<h3>Peças: ${me.chest.length} de ${FC.chest}</h3>${crowded(me)?'<p class="warn">O baú passou do limite. Venda até caber: enquanto isso, você não dorme nem forja.</p>':''}${me.chest.length?pieces(me,i)+RISK:'<p><small>Vazio. O Tião forja peças, e você traz as do pesadelo quando acorda num andar seguro.</small></p>'}`}
const oddsHTML=l=>`<div class="vlOdds">${TIERS.map((t,i)=>`<span class="${forgeOdds(l)[i]?'':'none'}"><b>${forgeOdds(l)[i]}%</b><small>${TIER_NAMES[t]}</small></span>`).join('')}</div>`;
function forge(){const me=readStore().me,l=forgeLevel(me),up=forgeUpCost(me);if(me.bench)return bench2();
 win(`<h2>Forja do Tião<br>${PEARL} ${me.pearls}</h2><p><small>Uma peça ao acaso para ${CLASSES[V.char].n}: arma, armadura, amuleto ou bota. Vale só no pesadelo.</small></p>${oddsHTML(l)}${btn('forja',`Forjar · ${PEARL} ${FC.price}`,{off:me.pearls<FC.price||chestFull(me),cls:'prim'})}<p><small>Baú: ${me.chest.length} de ${FC.chest}.${chestFull(me)?' Cheio: venda uma peça antes de forjar.':''}</small></p>${up==null?'<p><small>A forja está no máximo.</small></p>':`<h3>Melhorar a forja</h3><p><small>O Tião passa a entregar peças melhores, sempre. Ficaria assim:</small></p>${oddsHTML(l+1)}${btn('melhora',`Melhorar · ${PEARL} ${up}`,{off:me.pearls<up})}`}${btn('bau','Abrir o baú')}${btn('volta','Voltar')}`,
 {forja:()=>{change(s=>forgePiece(s.me,V.char,Math.random));for(const t of[0,.24,.48])snd('equipa-arma',{delay:t,rate:.7});bench2()},melhora:()=>{change(s=>upForge(s.me));snd('vila-caldeirao');forge()},bau:chest,volta:()=>topics('ferreiro')})}
// A peça que acabou de sair: pegar ou vender pela metade. Fica guardada assim até o jogador decidir.
function bench2(){const me=readStore().me,it=ITEM_BY_NAME[me.bench];if(!it)return forge();
 win(`<h2>Saiu da forja</h2><div class="vlPiece t-${it.tier}">${itemIconHTML(it)}</div><p><b>${it.n}</b><br><small>${SLN[it.sl]} · ${TIER_NAMES[it.tier]}</small></p><p>${mdesc(it)}${fxHTML(it)}</p>${btn('pega','Pegar',{off:chestFull(me)})}${btn('vende',`Vender · ${PEARL} +${FC.sell}`)}<p><small>${chestFull(me)?'O baú está cheio.':`Você tem ${me.pearls} dobrões negros. Outra peça custa ${FC.price}.`}</small></p>`,
 {pega:()=>{change(s=>takeBench(s.me));snd('vila-bau');forge()},vende:()=>{change(s=>sellBench(s.me));snd('vende');forge()}})}

// ---- treino ----
function trainWindow(){win(`<h2>Boneco de treino</h2><p>Uma luta de mentira, passo a passo: andar, atacar, usar carta, encerrar o turno e beber poção.</p>${btn('treina',V.vila.treinou?'Treinar de novo':'Treinar')}${CLOSE}`,{treina:()=>start(()=>startTraining(readStore().char))})}
export function trainingDone(won){backToVila('patio','praca');if(won)snd('vila-treino-fim');if(!V.vila.step)return;V.x=4;V.y=9;V.px=64;V.py=144;V.face=[-1,0];if(won&&V.vila.step=='general'){mark({treinou:true});return say('generalFim',()=>mark({step:'maga'}))}if(won&&!V.vila.treinou){mark({treinou:true});toast('Treino concluído','O resto se aprende no navio.')}}

// ---- menu da vila ----
export function vilaMenu(){if(!V||V.talk||V.fade)return;win(`<h2>Menu</h2>${btn('rank','🏆 Ranking')}${btn('bau','Meu personagem')}${btn('som','🔊 Som')}${btn('ctl','⌨ Controles',{cls:'soPC'})}${btn('nick','Trocar Nick')}${btn('titulo','Tela inicial')}${CLOSE}`,{rank:openRanking,bau:chest,som:openSound,ctl:openControls,nick:()=>{closeVila();showNickPrompt()},titulo:()=>{closeVila();showTitle()}})}
