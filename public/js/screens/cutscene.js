// Cenas de introdução e de transição: a animação em pixel art no lugar do tabuleiro, o título e a caixa de texto.
// As imagens são folhas de quadros geradas por tools/cenas (em /cenas); os atores (o herói e os amigos) são desenhados
// aqui, por cima, com a classe e o equipamento do jogador. Enquanto a cena toca, G.turn fica em 'c' e o jogo não aceita comandos.
import { CV, TALL, heroFrame } from '../art/canvas.js';
import { FRAME } from '../art/hand.js';
import { actionOf } from '../keys.js';
import { SCENE_HOLD, SEQUENCES, TYPE_SPEED } from '../data/cutscenes.js';
import { SCENES, SCENE_DELAY, SCENE_H, SCENE_W } from '../data/scene-list.js';
import { R } from './hud.js';
import { PLAYER_NICK } from './nick.js';
import { sheet } from '../party.js';
import { G } from '../state.js';
import { cue, letter, snd } from '../sound.js';
import { $ } from '../util.js';
import { V } from '../vila.js';

// O som de cada cena: [som, camada]. A que não está aqui segue com o da anterior.
const SCENE_SOUND={'abertura-1':['cena-abertura'],'abertura-4':['cena-maga'],'abertura-5':['cena-porto'],amuleto:['cena-amuleto'],'entrada-midna':['cena-midna'],'entrada-nayru':['cena-nayru'],'entrada-luna':['cena-luna'],
 'entrada-midna-xablau':['cena-midna','camada-chama'],'entrada-nayru-xablau':['cena-nayru','camada-chama'],'entrada-luna-xablau':['cena-luna','camada-chama'],'vesbend-1':['cena-chefe'],'vesbend-2':['cena-chefe-nome'],'fenix-1':['cena-fenix'],'fenix-2':['cena-fenix-asas'],
 'selo-rompido':['cena-selo-rompido'],'selo-resiste':['cena-selo-resiste'],'sub-barbaro':['cena-barbaro'],'sub-templario':['cena-templario'],'sub-cacador':['cena-cacador'],'sub-patrulheiro':['cena-patrulheiro'],'sub-fogo':['cena-fogo'],'sub-gelo':['cena-gelo'],
 'ilha-1':['cena-ilha-portal'],'ilha-2':['cena-ilha-encalha'],'ilha-3':['cena-ilha-praia'],'ilha-4':['cena-ilha-fogo']};
const box=$('#cut'),cv=$('#cutCv'),cx=cv.getContext('2d');
cx.imageSmoothingEnabled=false;
const tmp=document.createElement('canvas');tmp.width=FRAME.w;tmp.height=FRAME.h;const tx=tmp.getContext('2d');
const IMG={};
function image(id){if(!IMG[id]){const im=new Image();im.onload=()=>{if(cur)paint()};im.src=`/cenas/${id}.png`;IMG[id]=im}return IMG[id]}
const calm=()=>typeof matchMedia=='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur=null; // a sequência que está tocando: {steps,i,scene,sc,frame,ended,line,shown,actors,done,g,timer,typer,hold}
export const cutActive=()=>!!cur;

// Quem aparece nas cenas: o herói do jogador e, quando a cena pede, dois dos amigos e a Setealém (`maga`).
// Os heróis são copiados para uma imagem própria, porque heroFrame reaproveita a mesma a cada chamada; o quadro deles é maior, por causa da arma.
function cast(){const copy=h=>{const c=document.createElement('canvas');c.width=FRAME.w;c.height=FRAME.h;c.getContext('2d').drawImage(heroFrame(h),0,0);return c};
 const bare=id=>copy({classId:id,eq:{}}),me=G?copy({...sheet(G.me??0,'h'),look:null}):bare(V.char); // na vila não há viagem: vale o personagem em uso
 return{heroi:me,amigo1:bare('bard'),amigo2:bare('assassin'),maga:TALL.maga||CV.maga}}
function paint(){const c=cur,sc=c.sc,im=image(c.scene),f=c.frame;cx.fillStyle='#05070d';cx.fillRect(0,0,SCENE_W,SCENE_H);
 if(im.complete&&im.naturalWidth)cx.drawImage(im,(f%sc.cols)*SCENE_W,Math.floor(f/sc.cols)*SCENE_H,SCENE_W,SCENE_H,0,0,SCENE_W,SCENE_H);
 for(const a of sc.atores){const spr=c.actors[a.quem];if(!spr)continue;
  tx.globalCompositeOperation='source-over';tx.clearRect(0,0,FRAME.w,FRAME.h);const big=spr.width==FRAME.w,ox=big?0:FRAME.x-(spr.width-16)/2,oy=big?0:FRAME.y-(spr.height-16);tx.drawImage(spr,ox,oy);tx.globalCompositeOperation='source-atop';tx.fillStyle=`rgba(5,7,13,${1-a.luz[f]})`;tx.fillRect(0,0,FRAME.w,FRAME.h); // a luz da cena sobre o ator
  cx.drawImage(tmp,a.x-FRAME.x*a.s,a.y-FRAME.y*a.s,FRAME.w*a.s,FRAME.h*a.s)}
 const t=sc.titulo,on=!!t&&f>=t.de;$('#cutTitle').hidden=!on;if(on){$('#cutTitle b').textContent=t.nome;$('#cutTitle small').textContent=t.sub;$('#cutTitle').style.setProperty('--cor',t.cor)}}
function tick(){const c=cur;if(!c)return;const sc=c.sc;if(c.frame<sc.n-1)c.frame++;else{c.ended=true;c.frame=sc.loop}paint();
 if(c.ended&&!c.text&&!c.hold)c.hold=setTimeout(next,SCENE_HOLD)} // cena sem fala: chegou ao fim, espera um pouco e segue
function say(){const c=cur,full=c.text[c.line].replaceAll('{nick}',PLAYER_NICK||'marujo');c.shown=0;clearInterval(c.typer);$('#cutNext').hidden=true;
 const put=()=>{$('#cutText').textContent=full.slice(0,c.shown);if(c.shown>=full.length){clearInterval(c.typer);c.typer=null;$('#cutNext').hidden=false}};
 if(calm()){c.shown=full.length;return put()}
 const who=c.steps[c.i].who;c.typer=setInterval(()=>{if(full[c.shown]!=' ')letter(who,c.shown);c.shown++;put()},TYPE_SPEED);put()}
function step(i){const c=cur,st=c.steps[i];clearInterval(c.timer);clearTimeout(c.hold);clearInterval(c.typer);
 Object.assign(c,{i,scene:st.scene,sc:SCENES[st.scene],frame:0,ended:false,text:st.text||null,line:0,hold:null,typer:null});
 if(calm()){c.frame=c.sc.loop>0?c.sc.n-1:0;c.ended=true} // "reduzir movimento": a cena fica parada no quadro final
 const own=SCENE_SOUND[st.scene];if(own)cue(own[0],{layer:own[1]});
 $('#cutBox').hidden=!c.text;$('#cutWho').hidden=!st.who;$('#cutWho').textContent=st.who||'';if(c.text)say();paint();
 if(!calm())c.timer=setInterval(tick,SCENE_DELAY);else if(!c.text)c.hold=setTimeout(next,SCENE_HOLD+600)}
function next(){const c=cur;if(!c)return;if(c.i<c.steps.length-1)step(c.i+1);else finish()}
// Um toque: completa a fala que está sendo escrita, passa para a próxima fala ou para a próxima cena. Em cena sem fala, pula.
function advance(){const c=cur;if(!c)return;if(!c.text)return next();
 if(c.typer){clearInterval(c.typer);c.typer=null;c.shown=1e9;$('#cutText').textContent=c.text[c.line].replaceAll('{nick}',PLAYER_NICK||'marujo');$('#cutNext').hidden=false;return}
 snd('fala-passa');if(c.line<c.text.length-1){c.line++;return say()}next()}
function finish(){const c=cur;if(!c)return;clearInterval(c.timer);clearTimeout(c.hold);clearInterval(c.typer);cur=null;box.hidden=true;cue(null);
 if(G&&G===c.g&&(G.party||G.turn=='c')){if(!G.party)G.turn='p';R()}if(c.done)c.done()}
// Toca uma sequência de data/cutscenes.js, numa viagem ou na vila. Sem nenhuma das duas ou sem a sequência, só chama `done`.
export function playCutscene(id,done){const steps=SEQUENCES[id];if((!G&&!V)||!steps||!steps.every(s=>SCENES[s.scene])){if(done)done();return}
 if(cur)finish();for(const s of steps)image(s.scene);
 cur={steps,done:done||null,g:G,actors:cast()};if(G&&!G.party)G.turn='c';box.hidden=false;step(0);R()}
export function skipCutscene(){finish()}
box.addEventListener('pointerdown',e=>{e.preventDefault();if(e.target.closest('#cutSkip'))finish();else advance()});
addEventListener('keydown',e=>{if(!cur)return;const k=e.key.toLowerCase();if(k=='escape'){e.preventDefault();finish()}else if(k=='enter'||k==' '||['atk','use'].includes(actionOf(k))){e.preventDefault();if(!e.repeat)advance()}});
