// Final da história (por enquanto): no História, quando a Fênix chega ao limite de vida a tela fica preta e vem a pergunta de Dorma.
// Os textos são exatamente os que o autor escreveu, com a grafia dele.
import { isPC } from '../device.js';
import { storyFinish } from '../story/run.js';
import { backToVila } from './vila.js';
import { letter, snd } from '../sound.js';
import { G } from '../state.js';

const QUESTION='Porque você quis derrotar o CAPITAO!! Vesbend e Minsay a Fênix?';
const SIGN='— de Dorma';
const OPTIONS=['RIQUEZAS!!','Para ser um HERÓ!!','Eu nem sei o que tô fazendo aqui'];
const CUT='Você esta mui';      // aparece devagar, letra por letra, e é cortado
const LAST='Continua marujo....';
const calm=()=>typeof matchMedia=='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm()?Math.min(ms,60):ms));
let open=false;
export const finaleOpen=()=>open;

async function type(el,text,ms,every=3){let i=0;el.textContent='';if(calm()){el.textContent=text;return}for(const ch of text){el.textContent+=ch;if(ch!=' ')letter('Dorma',i);i+=3/every;await wait(ms)}}
export async function openFinale(){if(open||!G)return;open=true;G.over=1;G.turn='e';G.modal=null;
 const fin=document.createElement('div');fin.id='fin';fin.setAttribute('role','dialog');fin.setAttribute('aria-label','Fim da história');document.body.appendChild(fin);
 await wait(40);fin.classList.add('on');await wait(1100);
 fin.innerHTML='<div class="gbBox" id="finBox"><p id="finText" aria-live="polite"></p><small id="finSign"></small><div id="finOpts"></div></div>';
 await type(fin.querySelector('#finText'),QUESTION,34);fin.querySelector('#finSign').textContent=SIGN;await wait(500);
 const answer=await new Promise(pick=>{const box=fin.querySelector('#finOpts');
  OPTIONS.forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>pick(i));box.appendChild(b)});
  box.querySelector('button').focus()});
 storyFinish(answer); // o progresso é gravado na hora da resposta: fechar o jogo daqui em diante não perde nada
 fin.innerHTML='<div class="gbBox" id="finBox"><p id="finText" aria-live="polite"></p></div>';
 await wait(600);await type(fin.querySelector('#finText'),CUT,230,1);await wait(260);
 snd('final-corte');fin.innerHTML='';await wait(1500);
 fin.innerHTML=`<p id="finLast">${LAST}</p><small id="finTap">${isPC()?'aperte uma tecla':'toque'} para voltar à vila</small>`;
 await wait(60);snd('final-sino');fin.querySelector('#finLast').classList.add('on');await wait(2600);fin.querySelector('#finTap').classList.add('on');
 const leave=()=>{removeEventListener('keydown',leave);fin.remove();open=false;backToVila('porto','praca')};
 fin.addEventListener('pointerdown',leave);addEventListener('keydown',leave)}
