// Vila (Fase 8), a base do jogo: estado, andar, conversar e desenhar. As janelas (cama, navio, loja, caldeirão...) ficam em screens/vila.js.
// Não há viagem aberta enquanto se está aqui: G fica nulo e o estado da vila é V. Sem turnos e sem inimigos, o herói anda livre.
import { BREATH_MS, CV, TALL, drawFrame, heroFrame, heroMove, heroSprite } from './art/canvas.js';
import { CLASSES, OPEN_CLASSES } from './data/classes.js';
import { PLACES, PLACE_CELL as T, PLACE_COLS, PLACE_DELAY, PLACE_FRAMES, PLACE_H, PLACE_W } from './data/vila-places.js';
import { CAT_AT, CORNER, FRIENDS, GENERAL_AT, GHOST_AT, GOALS, LINES, MAGE_AT, MERCHANT_AT, SMITH_AT, SPAWN, VERBS } from './data/vila.js';
import { hint } from './device.js';
import { stopHold } from './input.js';
import { change, readStore } from './save.js';
import { ghostFace } from './screens/console.js';
import { cutActive } from './screens/cutscene.js';
import { bubble, clearPoint } from './screens/ghost.js';
import { PLAYER_NICK } from './screens/nick.js';
import { useThing } from './screens/vila.js';
import { footstep, letter, snd } from './sound.js';
import { setG } from './state.js';
import { nextArc } from './story/run.js';
import { $, now, rnd } from './util.js';

export let V=null; // { place, x, y, px, py, face, char, vila, trail, talk, fade, moving }
const cv=$('#vl'),cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
const calm=()=>typeof matchMedia=='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const STEP_MS=130,FADE_MS=220,TYPE_MS=24;
const GROUND={praca:'pedra',mercado:'pedra',patio:'mata',floresta:'mata'}; // o som do passo; as casas e o porto são de madeira

// ---- imagens ----
const IMG={};
function image(name){if(!IMG[name]){const im=new Image();im.src=`/vila/${name}.png`;IMG[name]=im}return IMG[name]}
const ready=im=>im.complete&&im.naturalWidth>0;
// O porto tem duas caras: com o navio, até concluir o Arco 1, e com o barquinho depois disso.
// A maldição da vila acompanha a História do personagem em uso: 0 antes do navio, 1 depois do Arco 1 e 2 depois do Arco 2.
export const curse=()=>Math.min(2,nextArc(readStore().historia)-1);
const mapId=()=>{const c=curse();if(V.place=='floresta')return'floresta';if(V.place=='porto')return c?'porto-barquinho'+(c>1?'-2':''):'porto-navio';return V.place+(c?'-'+c:'')};
const faces={};
// Quem aparece no cenário: herói e amigos são altos (16×24, no quadro de heroFrame) e viram para onde andam; os moradores ainda são desenhos de 16×16.
const body=(id,look,move)=>CLASSES[id]?{img:heroFrame({classId:id,eq:{},look},'',move),frame:true,flip:!!look&&!look[1]&&look[0]<0}:{img:TALL[id]||faceOf(id)}; // morador alto: o corpo inteiro de altos.js
// Retrato de 16×16, para as falas e as janelas.
export function faceOf(id){if(faces[id])return faces[id];if(!CLASSES[id])return CV[id];const c=document.createElement('canvas');c.width=c.height=16;c.getContext('2d').drawImage(heroSprite({classId:id,eq:{}}),0,0);return faces[id]=c}

// ---- quem está no lugar ----
const firstVisit=()=>!V.vila.porto; // até a primeira ida ao porto, os amigos estão na praça
export function actors(){const l=[];
 if(V.place=='mercado')l.push({id:'oscar',at:MERCHANT_AT,talk:'mercador',dy:-7,flat:true},{id:'ferreiro',at:SMITH_AT,talk:'ferreiro'});
 if(V.place=='patio'){l.push({id:'general',at:GENERAL_AT,talk:'general'});for(const id of OPEN_CLASSES)if(id!=V.char)l.push({id,at:CORNER[id],talk:id})}
 if(V.place=='praca')l.push({id:'fantasma',at:GHOST_AT,talk:'fantasma'},...FRIENDS.filter(f=>f.id!=V.char&&(firstVisit()||V.owned.includes(f.id))).map(f=>({...f,talk:f.id}))); // quem já jogava com uma classe hoje fechada continua achando o personagem na praça
 if(V.place=='maga')l.push({id:'maga',at:MAGE_AT,talk:'maga'},{id:'gato',at:CAT_AT,talk:'gato'});
 return l}
const actorAt=(x,y)=>actors().find(a=>a.at[0]==x&&a.at[1]==y);
export const cellAt=(x,y)=>(PLACES[mapId()].mapa[y]||'')[x]||'#';
const EXITS={praca:'HMPED',mercado:'S',patio:'E',casa:'S',maga:'S',floresta:'EX',porto:'S'};
const isExit=ch=>EXITS[V.place].includes(ch);
export const walkable=(x,y)=>{const ch=cellAt(x,y);return(ch=='.'||isExit(ch))&&!actorAt(x,y)};
// O que há numa casa para usar: um morador ou uma letra do mapa. Passagem não conta: é só andar.
export function thingAt(x,y){const a=actorAt(x,y);if(a)return a.talk;const ch=cellAt(x,y);return ch=='#'||ch=='.'||isExit(ch)?null:ch=='V'?'mercador':V.place+':'+ch}
const DIRS=[[0,-1],[1,0],[-1,0],[0,1]];
// Alvo da interação: o que está na frente; se não houver nada, o que estiver encostado. Encostar não faz nada: só o botão (A ou o que aparece sobre o alvo) age.
export function target(){if(!V)return null;for(const[dx,dy]of[V.face,...DIRS]){const x=V.x+dx,y=V.y+dy,t=thingAt(x,y);if(t)return{t,x,y}}return null}
export const verbOf=t=>VERBS[t]||'Falar'; // o que se faz com o alvo: gente é «Falar», o resto está em VERBS
export const vilaBusy=()=>!V||!!V.talk||!!V.drill||!!V.fade||!$('#m').hidden||cutActive();

// ---- entrar, sair e trocar de lugar ----
export function openVila(place='praca',from='casa'){setG(null);stopHold();const s=readStore();
 V={place,x:0,y:0,px:0,py:0,face:[0,1],char:s.char,vila:s.vila,owned:Object.keys(s.chars),trail:[],talk:null,fade:null,seen:''};
 if(s.last!='vila')change(st=>{st.last='vila'});
 $('#m').hidden=true;$('#m').classList.remove('titulo');document.body.classList.add('vila');$('#vila').hidden=false;$('#toast').hidden=true;put(place,from);loop();return V}
export function closeVila(){if(!V)return;V=null;clearPoint();$('#vlBubble').hidden=true;clearInterval(timer);timer=null;document.body.classList.remove('vila');$('#vila').hidden=true;$('#vlBox').hidden=true;prompt(null)}
function put(place,from){V.place=place;V.drill=null;clearPoint();const[x,y]=SPAWN[place][from]||Object.values(SPAWN[place])[0];Object.assign(V,{x,y,px:x*T,py:y*T,trail:[],fade:{t:now(),out:false}});hud()}
// Escurece, muda de lugar e clareia. `then` roda já no lugar novo.
export function go(place,from,then){if(!V)return;stopHold();const v=V,home=p=>p=='casa'||p=='maga';if(place!=V.place)snd(home(place)||home(V.place)?'vila-porta':'vila-arco');V.fade={t:now(),out:true};setTimeout(()=>{if(V!==v)return;put(place,from);if(then)then()},calm()?0:FADE_MS)}
// Guarda um passo da vila (uma vez por jogador).
export function mark(patch){const was=goalKey();change(s=>{s.vila={...s.vila,...patch}});V.vila={...V.vila,...patch};if(goalKey()&&goalKey()!=was)snd('vila-objetivo',{delay:.3});hud()}
export function hud(){const s=readStore();$('#vlPlace').textContent=PLACES[mapId()].nome;$('#vlChar').textContent=CLASSES[V.char]?`${CLASSES[V.char].n} · ${PLAYER_NICK}`:PLAYER_NICK;
 $('#vlPearls').innerHTML=s.vila.step=='livre'?`<i class="pearl" aria-hidden="true"></i><span aria-label="Dobrões negros">${s.me.pearls}</span>`:'';
 const g=goal();$('#vlGoal').hidden=!g;if(g)$('#vlGoal').textContent=g.text}
export const goalKey=()=>V.vila.step!='porto'&&GOALS[V.vila.step]?V.vila.step:V.vila.step=='livre'&&!V.vila.porto&&!V.vila.dormiu?'porto':null;
function goal(){const k=goalKey();if(!k||V.talk||V.drill||V.place=='floresta'||V.place=='porto')return null;return{text:k=='mercador'&&V.vila.dobroes!=null?`Compre as 2 poções do Seu Oscar: ${(V.vila.compras||[]).length} de 2`:GOALS[k].text,at:GOALS[k][V.place]}}

// ---- andar e usar ----
export function vilaStep(dx,dy){if(vilaBusy()||V.px!=V.x*T||V.py!=V.y*T)return;V.face=[dx,dy];const x=V.x+dx,y=V.y+dy;
 if(!walkable(x,y))return;
 V.trail.unshift([V.x,V.y]);V.trail.length=Math.min(V.trail.length,3);V.x=x;V.y=y;V.moved=true;footstep(GROUND[V.place]||'madeira')}
// Um passo pedido pelo Fantasma, no meio da lição.
export function walkFree(dx,dy){const d=V.drill;V.drill=null;vilaStep(dx,dy);V.drill=d}
function arrive(){V.moved=false;const ch=cellAt(V.x,V.y);if(isExit(ch)){stopHold();useThing(V.place+':'+ch)}else if(V.place=='floresta')useThing('floresta:passo')}
// Botões do console na vila: o direcional anda; A usa ou passa a fala; os outros não fazem nada aqui.
const DK={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export function vilaPress(k){if(!V)return;if(V.talk){if(k=='A'||k=='B')advance();return}if(vilaBusy())return;if(DK[k])return vilaStep(...DK[k]);
 if(k=='A')interact()}
export function interact(){if(vilaBusy())return;const t=target();if(t){stopHold();V.face=[t.x-V.x,t.y-V.y];useThing(t.t)}}
$('#vlAct').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();interact()});
$('#vlAct').addEventListener('click',e=>{if(!e.detail)interact()}); // leitor de tela e teclado: o toque comum já agiu no pointerdown

// ---- falas ----
const fill=(t,v)=>t.replaceAll('{nick}',PLAYER_NICK||'marujo').replace(/\{(\w+)\}/g,(m,k)=>v&&v[k]!=null?v[k]:m);
export function talk(lines,done,values){if(!V)return;stopHold();V.talk={lines,done:done||null,values,i:-1,timer:null,full:'',n:0};hud();nextLine()}
export const say=(key,done,values)=>{const l=LINES[key];return talk(Array.isArray(l[0][0])?l[rnd(l.length)]:l,done,values)};
function nextLine(){const t=V.talk;t.i++;if(t.i>=t.lines.length){V.talk=null;$('#vlBox').hidden=true;hud();if(t.done)t.done();return}
 const[who,text]=t.lines[t.i];t.full=fill(text,t.values);t.n=calm()?t.full.length:0;$('#vlBox').hidden=false;$('#vlWho').hidden=!who;$('#vlWho').textContent=who;$('#vlBox').classList.toggle('alto',who=='Fantasma');$('#vlNext').hidden=true;clearInterval(t.timer);
 const v=V,show=()=>{if(V!==v||V.talk!==t)return clearInterval(t.timer);$('#vlText').textContent=t.full.slice(0,t.n);if(t.n>=t.full.length){clearInterval(t.timer);t.timer=null;$('#vlNext').hidden=false}};
 if(t.n<t.full.length)t.timer=setInterval(()=>{if(t.full[t.n]!=' ')letter(who,t.n);t.n++;show()},TYPE_MS);show()}
// Uma fala que fica na tela até a próxima, sem esperar toque: a lição do Fantasma.
let cap=null;
export function caption(who,text){endCaption();const v=V,t=cap={full:fill(text),n:calm()?1e4:0,timer:null};$('#vlBox').hidden=false;$('#vlWho').hidden=false;$('#vlWho').textContent=who;$('#vlBox').classList.add('alto');$('#vlNext').hidden=true;hud();
 const show=()=>{if(V!==v||cap!==t)return clearInterval(t.timer);$('#vlText').textContent=t.full.slice(0,t.n);if(t.n>=t.full.length)clearInterval(t.timer)};
 if(t.n<t.full.length)t.timer=setInterval(()=>{if(t.full[t.n]!=' ')letter('Fantasma',t.n);t.n++;show()},TYPE_MS);show()}
export function endCaption(){if(!cap)return;clearInterval(cap.timer);cap=null;$('#vlBox').hidden=true}
// Um toque completa a fala que está sendo escrita; o seguinte passa para a próxima.
function advance(){const t=V&&V.talk;if(!t)return;if(t.timer){clearInterval(t.timer);t.timer=null;t.n=t.full.length;$('#vlText').textContent=t.full;$('#vlNext').hidden=false;return}snd('fala-passa');nextLine()}
$('#vila').addEventListener('pointerdown',e=>{if(V&&V.talk){e.preventDefault();advance()}});

// ---- desenho ----
let timer=null,last=0;
function loop(){clearInterval(timer);last=now();timer=setInterval(()=>{if(!document.hidden)paint()},33);paint()}
const SIZE=16;
function paint(){if(!V)return;const n=now(),dt=Math.min(100,n-last);last=n;
 const move=(a,b)=>{const d=dt*T/STEP_MS;return Math.abs(b-a)<=d?b:a+Math.sign(b-a)*d};V.px=move(V.px,V.x*T);V.py=move(V.py,V.y*T);
 if(V.moved&&V.px==V.x*T&&V.py==V.y*T){arrive();if(!V)return}
 const id=mapId(),P=PLACES[id],bg=image(id),mov=image(id+'-mov'),front=P.frente?image(id+'-frente'):null,f=calm()?0:Math.floor(n/PLACE_DELAY)%PLACE_FRAMES;
 cx.globalAlpha=1;cx.fillStyle='#0a0616';cx.fillRect(0,0,PLACE_W,PLACE_H);if(ready(bg))cx.drawImage(bg,0,0);
 if(f&&ready(mov))cx.drawImage(mov,((f-1)%PLACE_COLS)*PLACE_W,Math.floor((f-1)/PLACE_COLS)*PLACE_H,PLACE_W,PLACE_H,0,0,PLACE_W,PLACE_H);
 const walk=V.px!=V.x*T||V.py!=V.y*T;
 const list=[...actors().map(a=>a.id=='fantasma'?{img:ghostFace(),x:a.at[0]*T-1,y:a.at[1]*T-3+(calm()?0:Math.round(Math.sin(n/420))),base:a.at[1]*T,w:18,h:20}:({...body(a.id=='gato'&&!calm()&&n%2600<420?'gatoRabo':a.id,null,calm()?null:heroMove(false,n,a.at[0]*137)),x:a.at[0]*T,y:a.at[1]*T+(a.dy||0),flat:a.flat})),...escort(n),{...body(V.char,V.face,calm()?null:heroMove(walk,n)),x:V.px,y:V.py,base:V.py}].sort((a,b)=>(a.base??a.y)-(b.base??b.y));
 for(const u of list){if(!u.img)continue;cx.globalAlpha=u.alpha??1;if(!u.flat){cx.fillStyle='rgba(18,12,34,.5)';cx.beginPath();cx.ellipse(Math.round(u.x)+8,Math.round(u.base??u.y)+15,6.5,2.4,0,0,7);cx.fill()}if(u.frame)drawFrame(cx,u.img,Math.round(u.x),Math.round(u.y)-1,SIZE,u.flip);else if(u.w)cx.drawImage(u.img,Math.round(u.x),Math.round(u.y)-1,u.w,u.h);else cx.drawImage(u.img,Math.round(u.x)-(u.img.width-SIZE)/2,Math.round(u.y)-1-(u.img.height-SIZE));cx.globalAlpha=1} // preso pelos pés
 if(front&&ready(front))cx.drawImage(front,0,0);
 const g=goal(),lift=calm()?0:Math.round(Math.sin(n/180)*2);
 if(g){const X=g.at[0]*T+8,Y=g.at[1]*T-6+lift;arrow(X,Y)}
 prompt(!vilaBusy()&&!walk?target():null,g);
 bubble(n);
 if(V.fog)fog(n);
 if(V.fade){const p=calm()?1:Math.min(1,(n-V.fade.t)/FADE_MS),a=V.fade.out?p:1-p;cx.fillStyle=`rgba(6,3,14,${a})`;cx.fillRect(0,0,PLACE_W,PLACE_H);if(p>=1&&!V.fade.out)V.fade=null}}
function arrow(X,Y){cx.fillStyle='#0b0b0f';cx.fillRect(X-5,Y-8,10,5);cx.fillRect(X-4,Y-3,8,2);cx.fillRect(X-3,Y-1,6,2);cx.fillRect(X-2,Y+1,4,2);cx.fillStyle='#f2d230';cx.fillRect(X-4,Y-7,8,3);cx.fillRect(X-3,Y-4,6,2);cx.fillRect(X-2,Y-2,4,2);cx.fillRect(X-1,Y,2,2)}
// Botão da interação, sobre o alvo: diz o que o A faz ali e também aceita o toque.
let promptKey='';
function prompt(t,g){const el=$('#vlAct'),k=hint('use','A'),key=t?[k,t.t,t.x,t.y,g&&g.at[0]==t.x&&g.at[1]>=t.y-1].join():'';if(key==promptKey)return;promptKey=key;el.hidden=!t;if(!t)return;snd('vila-aviso');
 const up=(t.t=='mercador'?MERCHANT_AT[1]*T-8:t.y*T)-(key.endsWith('true')?14:3);el.innerHTML=`<i aria-hidden="true">${k}</i>${verbOf(t.t)}`;el.style.left=Math.max(13,Math.min(87,(t.x*T+8)/PLACE_W*100))+'%';el.style.top=up/PLACE_H*100+'%'}
// Os amigos que acompanham o herói na mata e chegam com ele ao porto; no porto, a névoa os leva.
function escort(n){if(!V.escort)return[];const at=i=>V.trail[i]||[0,7+i],k=V.fog?Math.max(0,1-(n-V.fog)/1800):1;
 V.shown||=[];return FRIENDS.filter(f=>f.id!=V.char).map((f,i)=>{const goalAt=V.place=='porto'?[[6,9],[9,9],[7,10]][i]:at(i),s=V.shown[i]||=[goalAt[0]*T,goalAt[1]*T];s[0]+=(goalAt[0]*T-s[0])*.22;s[1]+=(goalAt[1]*T-s[1])*.22;const far=Math.abs(goalAt[0]*T-s[0])+Math.abs(goalAt[1]*T-s[1])>1;return{...body(f.id,null,calm()?null:heroMove(far,n,(i+1)*BREATH_MS/3)),x:s[0],y:s[1],alpha:k}}).filter(u=>u.alpha>0)}
function fog(n){const p=(n-V.fog)/2600;if(p>=1){V.fog=0;V.escort=false;return}const a=Math.sin(Math.PI*p);for(let i=0;i<22;i++){const x=((i*47+n/(18+i%5*4))%350)-45,y=92+(i*29)%96;cx.fillStyle=`rgba(190,214,220,${(.2+.06*(i%3))*a})`;for(const[dx,dy,rx,ry]of[[0,0,34,9],[-16,4,22,7],[18,-4,20,8]]){cx.beginPath();cx.ellipse(Math.round(x+dx),y+dy,rx,ry,0,0,7);cx.fill()}}}
export function startFog(done){const v=V;snd('vila-nevoa');V.fog=now();setTimeout(()=>{if(V===v){V.fog=0;V.escort=false;if(done)done()}},calm()?200:2600)}
