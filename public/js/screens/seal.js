// Painel do Selo da Fênix: ocupa o lugar do console enquanto o enigma está aberto. A regra fica em seal.js.
// O painel não explica o que fazer: mostra o número do selo, seis dados de doze faces e uma frase. Descobrir é o enigma.
import { CONFIG_SEAL } from '../config.js';
import { rollSeal, sealBroken } from '../seal.js';
import { snd } from '../sound.js';
import { $, rnd } from '../util.js';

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
 document.querySelectorAll('#sealDice button').forEach((b,i)=>{const on=picked.includes(i);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.disabled=!!ended||rolling});
 $('#sealClear').disabled=!!ended||rolling||!picked.length;
 $('#sealGo').textContent=ended?'CONTINUAR':'ROMPER';
 $('#sealGo').disabled=rolling||(!ended&&!picked.length)}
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
function confirm(){if(st.ended){snd('ui-confirma');return close()}const ringEl=$('#sealRing');
 if(sealBroken(st.seal,st.picked)){st.ended='broken';snd('selo-rompe');ringEl.className='yes';say(`SELO ROMPIDO! A Fênix perde ${CONFIG_SEAL.hitPct}% da vida.${st.first?' Uma pena cai ao seu lado.':''}`)}
 else{st.tries--;st.picked=[];ringEl.className='';void ringEl.offsetWidth;ringEl.className='no';
  snd(st.tries>0?'selo-nao-cede':'selo-resiste');if(st.tries>0)say(`O selo não cede. Resta${st.tries>1?'m':''} ${st.tries} tentativa${st.tries>1?'s':''}.`);
  else{st.ended='lost';ringEl.className='lost';say(`O selo resistiu. A Fênix recupera vida.${st.first?' A pena queima e some.':''}`)}}
 if(st.ended)st.onState(st.ended);
 paint()}
// Abre o enigma. `first` = é o primeiro Selo desta luta (o único que vale a Pena). `onState` avisa o tabuleiro quando o selo
// é rompido ou resiste; `onDone(broken)` é chamado quando o jogador toca em CONTINUAR.
export function openSealPanel(first,onState,onDone){stopTimers();const old=$('#seal');if(old)old.remove();
 st={seal:rollSeal(CONFIG_SEAL.die,rnd,CONFIG_SEAL),picked:[],tries:CONFIG_SEAL.tries,ended:null,first,rolling:!calm(),onState,onDone};
 snd('selo-fecha');const gb=$('#gb');gb.classList.add('sealOn');
 gb.insertAdjacentHTML('beforeend',`<div id="seal" role="group" aria-label="Selo da Fênix"><div id="sealTop"><div id="sealInfo"><b>SELO DA FÊNIX</b><div id="sealTries"></div><span id="sealMsg" aria-live="polite"></span></div><div id="sealRing" aria-label="Número do selo"></div></div><div id="sealDice"></div><div id="sealBottom"><button type="button" id="sealClear">LIMPAR</button><button type="button" id="sealGo">ROMPER</button></div></div>`);
 $('#sealDice').innerHTML=st.seal.dice.map((v,i)=>`<button type="button" data-i="${i}" aria-pressed="false" aria-label="Brasa ${i+1}">${D12}<b>${st.rolling?'':v}</b></button>`).join('');
 $('#sealDice').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!st||st.ended||st.rolling)return;snd('selo-brasa');const i=Number(b.dataset.i);st.picked=st.picked.includes(i)?st.picked.filter(x=>x!==i):[...st.picked,i];paint()});
 $('#sealClear').addEventListener('click',()=>{snd('selo-brasa');st.picked=[];paint()});
 $('#sealGo').addEventListener('click',confirm);
 say(RIDDLE);if(st.rolling)rollIn();paint()}
