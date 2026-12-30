// Painel do Selo da Fênix: ocupa o lugar do console enquanto o enigma está aberto. A regra fica em seal.js.
// O painel não explica o que fazer: mostra o número do selo, seis dados de doze faces e uma frase. Descobrir é o enigma.
import { CONFIG_SEAL } from '../config.js';
import { rollSeal, sealBroken } from '../seal.js';
import { asHero, living } from '../party.js';
import { snd as play } from '../sound.js';
import { G } from '../state.js';
import { said, wire } from '../wire.js';
import { R } from './hud.js';
import { $, rnd } from '../util.js';

const snd=(...a)=>{wire.quiet=true;play(...a);wire.quiet=false}; // o painel está nos dois aparelhos, e cada um toca o seu
const RIDDLE='«Sou feita de algumas destas brasas. Nem a mais, nem a menos.»';
const ROLL_MS=650,ROLL_STEP=150; // quanto o primeiro dado rola e o intervalo até cada um dos seguintes parar
const calm=()=>typeof matchMedia=='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// Dado de doze faces visto de frente: a face de cima (um pentágono) e as cinco faces em volta.
const ring=(n,r)=>Array.from({length:n},(_,k)=>{const a=(-90+k*360/n)*Math.PI/180;return[(50+r*Math.cos(a)).toFixed(1),(50+r*Math.sin(a)).toFixed(1)]});
const OUT=ring(10,47),IN=ring(5,25),points=list=>list.map(p=>p.join(',')).join(' ');
const D12=`<svg viewBox="0 0 100 100" aria-hidden="true"><polygon class="o" points="${points(OUT)}"/>${IN.map((p,k)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${OUT[2*k][0]}" y2="${OUT[2*k][1]}"/>`).join('')}<polygon class="i" points="${points(IN)}"/></svg>`;

let st=null; // {seal,picked,tries,ended,first,rolling,onState,onDone}
let timers=[];
const stopTimers=()=>{timers.forEach(stop=>stop());timers=[]};
export const sealOpen=()=>!!st;

function paint(){const{seal,picked,tries,ended,rolling}=st;
 $('#sealRing').textContent=rolling?'?':seal.target;
 $('#sealTries').innerHTML=Array.from({length:CONFIG_SEAL.tries},(_,i)=>`<i class="${i<tries?'':'off'}"></i>`).join('');
 $('#sealTries').setAttribute('aria-label',`${tries} de ${CONFIG_SEAL.tries} tentativas`);
 document.querySelectorAll('#sealDice button').forEach((b,i)=>{const on=picked.includes(i);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.disabled=!!ended||rolling||!own(i,G.me);b.classList.toggle('his',!own(i,G.me))});
 $('#sealClear').disabled=!!ended||rolling||!picked.length;
 $('#sealGo').textContent=st.wait?'ESPERANDO':ended?'CONTINUAR':'ROMPER';
 $('#sealGo').disabled=rolling||!!st.wait||(!ended&&!picked.length)}
const say=text=>{$('#sealMsg').textContent=text};
// Entrada: os seis dados rolam (os números trocam e o dado gira) e param um a um, da esquerda para a direita.
// O número do selo só aparece quando o último para. Com "reduzir movimento", os dados já entram parados.
function rollIn(){const mine=st,dice=[...document.querySelectorAll('#sealDice button')],face=()=>1+rnd(CONFIG_SEAL.die);
 const spin=setInterval(()=>dice.forEach(b=>{if(b.classList.contains('roll'))b.querySelector('b').textContent=face()}),70);
 timers.push(()=>clearInterval(spin));for(const delay of [.55,.95])snd('selo-rola',{delay});
 dice.forEach((b,i)=>{b.classList.add('roll');b.querySelector('b').textContent=face();
  const stop=setTimeout(()=>{if(st!==mine)return;b.classList.remove('roll');b.classList.add('land');snd('selo-para',{rate:1.12**i});b.querySelector('b').textContent=mine.seal.dice[i];
   if(i==dice.length-1){clearInterval(spin);mine.rolling=false;$('#sealRing').classList.add('pop');snd('selo-numero',{delay:.25});paint()}},ROLL_MS+i*ROLL_STEP);
  timers.push(()=>clearTimeout(stop))})}
function close(){const done=st.onDone,broken=st.ended=='broken';stopTimers();st=null;$('#seal').remove();$('#gb').classList.remove('sealOn');done(broken)}
function confirm(){if(G.party)return act('rompe');if(st.ended){snd('ui-confirma');return close()}const ringEl=$('#sealRing');
 if(sealBroken(st.seal,st.picked)){st.ended='broken';snd('selo-rompe');ringEl.className='yes';say(`SELO ROMPIDO! A Fênix perde ${CONFIG_SEAL.hitPct}% da vida.${st.first?' Uma pena cai ao seu lado.':''}`)}
 else{st.tries--;st.picked=[];ringEl.className='';void ringEl.offsetWidth;ringEl.className='no';
  snd(st.tries>0?'selo-nao-cede':'selo-resiste');if(st.tries>0)say(`O selo não cede. Resta${st.tries>1?'m':''} ${st.tries} tentativa${st.tries>1?'s':''}.`);
  else{st.ended='lost';ringEl.className='lost';say(`O selo resistiu. A Fênix recupera vida.${st.first?' A pena queima e some.':''}`)}}
 if(st.ended)st.onState(st.ended);
 paint()}
// Abre o enigma. `first` = é o primeiro Selo desta luta (o único que vale a Pena). `onState` avisa o tabuleiro quando o selo
// é rompido ou resiste; `onDone(broken)` é chamado quando o jogador toca em CONTINUAR.
export function openSealPanel(first,onState,onDone){const seal=rollSeal(CONFIG_SEAL.die,rnd,CONFIG_SEAL);if(!G.party)return mount({seal,picked:[],tries:CONFIG_SEAL.tries,ended:null,first,onState,onDone});
 Object.assign(G.seal,seal,{picked:[],tries:CONFIG_SEAL.tries,ended:null,first,ok:[0,0]});ends={onState,onDone};st=null;syncSeal()}
function mount(o){stopTimers();const old=$('#seal');if(old)old.remove();st={...o,rolling:!calm()};
 snd('selo-fecha');const gb=$('#gb');gb.classList.add('sealOn');
 gb.insertAdjacentHTML('beforeend',`<div id="seal" role="group" aria-label="Selo da Fênix"><div id="sealTop"><div id="sealInfo"><b>SELO DA FÊNIX</b><div id="sealTries"></div><span id="sealMsg" aria-live="polite"></span></div><div id="sealRing" aria-label="Número do selo"></div></div><div id="sealDice"></div><div id="sealBottom"><button type="button" id="sealClear">LIMPAR</button><button type="button" id="sealGo">ROMPER</button></div></div>`);
 $('#sealDice').innerHTML=st.seal.dice.map((v,i)=>`<button type="button" data-i="${i}" aria-pressed="false" aria-label="Brasa ${i+1}">${D12}<b>${st.rolling?'':v}</b></button>`).join('');
 $('#sealDice').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!st||st.ended||st.rolling)return;snd('selo-brasa');const i=Number(b.dataset.i);if(G.party)return act('brasa',i);st.picked=st.picked.includes(i)?st.picked.filter(x=>x!==i):[...st.picked,i];paint()});
 $('#sealClear').addEventListener('click',()=>{snd('selo-brasa');if(G.party)return act('limpa');st.picked=[];paint()});
 $('#sealGo').addEventListener('click',confirm);
 say(RIDDLE);if(st.rolling)rollIn();paint()}

// ---- em dupla ----
// O enigma fica em G.seal, igual nos dois aparelhos: os dois veem tudo, cada um mexe em três brasas, e só rompe com os dois confirmando.
// Com um caído, o outro mexe nas seis. O anfitrião decide; o painel dos dois acompanha (syncSeal, a cada mudança da tela).
let ends=null; // no anfitrião: o que fazer quando o selo cede ou resiste e quando ele se fecha
const own=(i,who)=>!G.party||living().length<2||i%2===who;
const act=(k,...a)=>{if(!said(k,...a))asHero(G.me,()=>SEAL_DO[k](...a))};
export const SEAL_DO={
 brasa(i){const s=G.seal;if(!s?.dice||s.ended||!own(i,G.who)||!(i>=0&&i<s.dice.length))return;s.picked=s.picked.includes(i)?s.picked.filter(x=>x!==i):[...s.picked,i];s.ok=[0,0];R()},
 limpa(){const s=G.seal;if(!s?.dice||s.ended)return;s.picked=s.picked.filter(i=>!own(i,G.who));s.ok=[0,0];R()},
 rompe(){const s=G.seal;if(!s?.dice||(!s.ended&&!s.picked.length))return;s.ok[G.who]=1;if(!living().every(i=>s.ok[i]))return R();s.ok=[0,0];
  if(s.ended){const done=ends.onDone,broken=s.ended=='broken';ends=null;return done(broken)}
  if(sealBroken(s,s.picked))s.ended='broken';else{s.tries--;s.picked=[];if(s.tries<=0)s.ended='lost'}
  if(s.ended)ends.onState(s.ended);R()}};
const shut=()=>{stopTimers();st=null;$('#seal').remove();$('#gb').classList.remove('sealOn')};
export function syncSeal(){const s=G&&G.party&&G.seal&&G.seal.dice?G.seal:null;if(!s){if(st&&G?.party)shut();return}
 if(!st)mount({seal:s,picked:s.picked,tries:s.tries,ended:s.ended,first:s.first});
 const was=st;Object.assign(st,{seal:s,picked:s.picked,wait:s.ok[G.me]&&living().length>1});
 if(was.ended!==s.ended||was.tries!==s.tries){const ringEl=$('#sealRing'),yes=s.ended=='broken';Object.assign(st,{ended:s.ended,tries:s.tries});ringEl.className='';void ringEl.offsetWidth;ringEl.className=yes?'yes':s.ended?'lost':'no';
  snd(yes?'selo-rompe':s.ended?'selo-resiste':'selo-nao-cede');say(yes?`SELO ROMPIDO! A Fênix perde ${CONFIG_SEAL.hitPct}% da vida.${s.first?' Uma pena para cada um.':''}`:s.ended?`O selo resistiu. A Fênix recupera vida.${s.first?' As penas queimam e somem.':''}`:`O selo não cede. Resta${s.tries>1?'m':''} ${s.tries} tentativa${s.tries>1?'s':''}.`)}
 paint()}
