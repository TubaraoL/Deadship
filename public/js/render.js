// Desenho do tabuleiro, câmera, zoom, efeitos visuais e minimapa.
import { BREATH_MS, CV, RD, TALL, TALL_R, TALL_W, WH, drawHero, heroFrame, heroMove, heroSprite, itemIcon, wash } from './art/canvas.js';
import { ALTO_OLHA } from './art/altos.js';
import { attackFrame } from './art/hero-anim.js';
import { drawRolls } from './art/dice-panel.js';
import { doorSize, drawDoor } from './art/doors.js';
import { FRAME } from './art/hand.js';
import { drawHit, drawShot } from './art/shot-draw.js';
import { P } from './art/sprites.js';
import { attackCells, basicTargets } from './combat.js';
import { cursed, kegCells } from './crew.js';
import { hidden, tailAt } from './isle.js';
import { CONFIG_CREW, CONFIG_MINI, CONFIG_STORY } from './config.js';
import { CARDS } from './data/cards.js';
import { ITEM_BY_NAME } from './data/items.js';
import { DIRS } from './data/map.js';
import { H, T, W, hasVesbend, isFenixRoom, roomName } from './map.js';
import { rolls } from './rolls.js';
import { previewCells, previewTarget } from './skills.js';
import { fxSound } from './sound.js';
import { G, doorLocked, mapCols, placeOf, placeText, reach, secOf } from './state.js';
import { themeAt } from './theme.js';
import { kitOf, pintaSala, pintaSobra, sementeDaSala } from './art/sala.js';
import { SALA_KITS } from './data/sala-kits.js';
import { $, now } from './util.js';
import { outside, restUsed, sheet, view } from './party.js';
import { tapped, wire } from './wire.js';
import { auraCells, foeReach, foggy, shieldNow } from './weapons.js';

let FL=[];
let FX=[];
let anim=0;
export const fx=o=>{if(wire.tap){if(o.k=='guard'||o.k=='aim')o.b=G.h;wire.tap('fx',o)}o.t=now()+(o.delay||0);FX.push(o);wire.quiet=true;fxSound(o);wire.quiet=false;kick()}; // `delay`: o efeito só entra depois (só projéteis e choques usam)
// Texto que sobe sobre uma unidade. `delay` atrasa a entrada (avisos como CRÍTICO vêm depois do dano).
// Textos seguidos na mesma casa se empilham para baixo, em vez de se sobreporem.
export const fl=(u,txt,c,delay=0)=>{tapped('fl',{x:u.x,y:u.y},txt,c,delay);const t=now()+delay,row=FL.filter(f=>f.x==u.x&&f.y==u.y&&Math.abs(t-f.t)<600).length;FL.push({x:u.x,y:u.y,txt,c,t,row});kick()};
const cv=$('#b');
const cx=cv.getContext('2d');
const mm=$('#mm').getContext('2d');
cx.imageSmoothingEnabled=false;
const hs=(x,y,i)=>((x*73856093)^(y*19349663)^(i*83492791))>>>0;
let lastT=performance.now();
const GLIDE=8;
let breath=0;
function kick(){if(!anim){anim=1;requestAnimationFrame(()=>{anim=0;draw()})}}
// ---- Tema do tabuleiro: as cores e os efeitos do cenário vêm de theme.js, conforme o lugar (navio ou ilha) e o nível
// da sala atual (room.look, guardado na primeira visita). O Ateliê pode fixar um nível e um lugar para ver, com
// setThemePreview(nível, lugar); com null, volta a valer o da sala.
let TH=themeAt(0),thKey='0|1',previewLevel=null,previewPlace=null;
function useTheme(level,place){const key=level+'|'+place;if(key===thKey)return;thKey=key;TH=themeAt(level,place);cv.style.setProperty('--glow',`rgba(${TH.glowRGB},.4)`)}
export function setThemePreview(level,place){previewLevel=level==null?null:level;previewPlace=place==null?null:place;kick()}
const calm=()=>typeof matchMedia=='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// Névoa e luzes andam em passos de 1/8 de segundo; com "reduzir movimento", ficam paradas.
const ambientTime=n=>calm()?0:Math.floor(n/125)/8;
setInterval(()=>{if(G&&!G.modal&&(TH.stage>0||G.seal||G.es.some(e=>e.area)||(G.kegs||[]).length||G.held)&&!calm()&&!document.hidden)kick()},125);
// Fundo em volta da sala: o mar, com ondas curtas, ou a mata da ilha, com tufos de folhagem.
function drawBackdrop(){cx.fillStyle=TH.sea;cx.fillRect(0,0,cv.width,cv.height);const forest=TH.bg=='forest';
 for(let by=0;by<cv.height;by+=24)for(let bx=0;bx<cv.width;bx+=32){const q=hs(bx,by,17);
  if(forest){cx.fillStyle=TH.waves[q%3];cx.fillRect(bx+(q%13),by+((q>>4)%10),12+(q%10),8+(q%5));cx.fillStyle=TH.waves[(q>>3)%3];cx.fillRect(bx+((q>>5)%19),by+((q>>9)%14),8,6)}
  else if(q%3){cx.fillStyle=q%2?TH.waves[0]:TH.waves[1];cx.fillRect(bx+(q%13),by+((q>>4)%14),5+(q%10),2);cx.fillStyle=TH.waves[2];cx.fillRect(bx+((q>>5)%19),by+((q>>9)%18),4,2)}}}
// Luzes: pontos que sobem e piscam sobre o fundo (são desenhadas antes da sala). No navio, luzes fantasma em ciano;
// na ilha, brasas, que sobem mais depressa.
function drawLights(n){const L=TH.lights;if(!L.count)return;const t=ambientTime(n);
 for(let i=0;i<L.count;i++){const q=hs(i,11,23);if((Math.floor(t*2)+i)%5==0)continue;
  const x=q%cv.width+Math.round(Math.sin(t/2+i)*6),y=(((q>>7)%cv.height-t*L.speed*(4+q%7))%cv.height+cv.height)%cv.height;
  cx.fillStyle=`rgba(${L.rgb},.16)`;cx.fillRect(x-3,y-3,8,8);cx.fillStyle=`rgba(${L.rgb},.9)`;cx.fillRect(x,y,2,2)}}
// Cinzas: pontos claros que caem devagar sobre o fundo, no estágio forte da queimada.
function drawAsh(n){const A=TH.ash;if(!A.count)return;const t=ambientTime(n);cx.fillStyle=`rgba(${A.rgb},.55)`;
 for(let i=0;i<A.count;i++){const q=hs(i,29,41),x=((q%cv.width+Math.round(Math.sin(t/3+i)*10))%cv.width+cv.width)%cv.width,y=((q>>6)%cv.height+t*(5+q%6))%cv.height;cx.fillRect(x,y,2,2)}}
// Chamas na borda da sala (só na queimada da ilha), em cima e embaixo da moldura. São desenhadas antes do piso, então
// nunca cobrem uma casa de jogo. Tamanho 1: pequenas; 2 e 3: labaredas cada vez maiores, em colunas de 3 px.
const BLAZE={2:{w:21,h:27},3:{w:30,h:42}};
function drawBlaze(x,base,b,i,f){const n=b.w/3;for(const[c,k]of[['#d93a32',1],['#ee8a22',.7],['#f2d230',.42]])for(let j=0;j<n;j++){
 const u=(j+.5)/n*2-1,h=Math.round(b.h*k*(1-u*u*(k<1?1.25:.8))*(.6+.4*(hs(i,j,f)%5)/4)/3)*3;if(h>0){cx.fillStyle=c;cx.fillRect(x+j*3,base-h,3,h)}}
 cx.fillStyle='#ee8a22';cx.fillRect(x+3+hs(i,f,71)%(b.w-6),base-b.h-3-f*3,3,3)}
function drawFlames(n){const F=TH.flames,b=BLAZE[F.size];if(!F.count)return;const t=ambientTime(n),w=W*T;
 if(b){for(let i=0;i<F.count;i++){const top=i%2==0,half=Math.ceil(F.count/2),slot=w/half,x=Math.round((i>>1)*slot+hs(i,53,61)%Math.max(1,slot-b.w));
  drawBlaze(x,top?-3:H*T+b.h-4,b,i,(Math.floor(t*6)+i)%3)}return}
 for(let i=0;i<F.count;i++){const q=hs(i,53,61),x=8+q%Math.max(1,w-22),top=i%2==0,y=top?-13:H*T+3,f=(Math.floor(t*4)+i)%3;
  cx.fillStyle='#d93a32';cx.fillRect(x,y+3,8,7);cx.fillStyle='#ee8a22';cx.fillRect(x+1,y+1+(f==1?1:0),6,7);cx.fillStyle='#f2d230';cx.fillRect(x+2+(f==2?1:0),y+4,3,5);cx.fillStyle='#ee8a22';cx.fillRect(x+3-(f==0?1:0),y-2-(f==1?1:0),2,3)}}
// Névoa rasteira (ou a fumaça da ilha): faixas que atravessam a sala devagar, por cima do piso e por baixo de tudo que importa para a luta.
function drawFog(n){const F=TH.fog;if(!F.count)return;const t=ambientTime(n),w=W*T,hh=H*T;cx.save();cx.beginPath();cx.rect(0,0,w,hh);cx.clip();cx.fillStyle=`rgba(${F.rgb},${F.alpha})`;
 for(let i=0;i<F.count;i++){const q=hs(i,7,31),len=90+q%80,span=w+len,y=hs(i,3,9)%Math.max(1,hh-20)+4,sp=(6+q%9)*(i%2?1:-1),x=(((hs(i,5,13)%span)+t*sp)%span+span)%span-len;
  cx.fillRect(x,y,len,10);cx.fillRect(x+14,y-5,len-34,5);cx.fillRect(x+8,y+10,len-22,5)}
 cx.restore()}
// Uma peça do conjunto da sala (móvel, objeto), centrada na casa e com o pé no pé dela. Devolve false se a sala não tem essa peça.
function piece(art,name,X,Y){const r=art&&art.pecas[name];if(!r)return false;cx.drawImage(art.img,r[0],r[1],r[2],r[3],X+T/2-r[2]*DOT/2,Y+T-r[3]*DOT,r[2]*DOT,r[3]*DOT);return true}
// Um obstáculo na sua casa: estátua, barril aceso, cauda do Boitatá, árvore viva do Curupira ou o obstáculo comum do lugar.
function drawObstacle(x,y,X,Y,n,art){cx.fillStyle='rgba(0,0,0,.3)';cx.fillRect(X+6,Y+34,28,4);const st=(G.statues||[]).find(s=>s.x==x&&s.y==y),ob=TH.sprites.obstacle;if(st)return drawStatue(st,X,Y);const keg=(G.kegs||[]).find(k=>k.x==x&&k.y==y);if(keg)return drawKeg(keg,X,Y,n);const tail=tailAt(x,y);if(tail)return drawTail(tail,X,Y);if(G.es.some(e=>e.area&&e.area.tree==x+','+y))return cx.drawImage(CV.arvoreViva,X+(calm()?0:Math.sin(n/60)*1.2),Y,T,T);if(art){const o=art.kit.obst,[rx,ry,rw,rh]=art.pecas[o[hs(x,y,5)%o.length]];return cx.drawImage(art.img,rx,ry,rw,rh,X,Y+T-rh*DOT,rw*DOT,rh*DOT)} // o obstáculo do conjunto: alto, preso pelos pés
 cx.drawImage(CV[ob[(Math.floor(ambientTime(n)*4)+hs(x,y,5))%ob.length]],X,Y,T,T)}
// Moldura da sala.
function drawHull(){[18,14,8,4].forEach((b,i)=>{cx.fillStyle=TH.hull[i];cx.fillRect(-b,-b,W*T+2*b,H*T+2*b)})}
// ---- Portas (art/doors.js) ---- Ficam para fora do tabuleiro, de pé, cada uma com a cara da sala a que leva. A trancada do História tem um cadeado
// até os três minibosses caírem.
const DOT=2.5; // pixels do tabuleiro por ponto de arte
const DOOR_OF={shop:'shop',rest:'rest',double:'double',mini:'mini'};
const doorKind=d=>{const r=G.rooms[d.to];return doorLocked(d.to)?'locked':r.t=='boss'?(hasVesbend(r)||isFenixRoom(r)?'boss':'mini'):DOOR_OF[r.t]||'plain'};
// Em sala com conjunto de peças (art/sala.js) a porta é uma peça dele, desenhada para o lado em que está: de frente em cima e embaixo, e só o vão na
// trave dos lados (a da direita é o espelho da esquerda). Devolve o recorte na folha, ou null se a sala usa as portas antigas.
const kitDoor=(d,open)=>{const kind=doorKind(d);if(!ROOM||!(ROOM.K.portas||[]).includes(kind))return null;
 const state=kind=='locked'?'f':(open?'a':'f')+((kind=='mini'||kind=='boss')&&G.rooms[d.to].cleared?'c':''); // a trancada nunca abre; guardião caído, a caveira se apaga
 return ROOM.K.v[ROOM.v].pecas[`porta-${d.dy<0?'c':d.dy>0?'b':'l'}-${kind}-${state}`]||null};
// O retângulo que a porta ocupa, em pixels do tabuleiro.
export function doorBox(d){const k=kitDoor(d,false);if(k){const w=k[2]*DOT,h=k[3]*DOT;return{x:d.dx<0?-w:d.dx>0?W*T:d.x*T+T/2-w/2,y:d.dy<0?-h:d.dy>0?H*T-4*DOT:d.y*T-22*DOT,w,h}} // a de baixo sobe 4 pontos; na de lado, a casa começa no ponto 22 da peça
 const[a,b]=doorSize(doorKind(d),TH.place),w=a*DOT,h=b*DOT;return{x:d.dx<0?-w:d.dx>0?W*T:d.x*T+T/2-w/2,y:d.dy<0?-h:d.dy>0?H*T:d.y*T+T-h,w,h}}
const doorArt={};
function doorImage(kind,open,calm){const key=[kind,open,calm,TH.place,TH.level.toFixed(2)].join();if(doorArt[key])return doorArt[key];const c=document.createElement('canvas'),[w,h]=doorSize(kind,TH.place);c.width=w;c.height=h;const g=c.getContext('2d');
 drawDoor((x,y,a,b,color)=>{g.fillStyle=color;g.fillRect(x,y,a,b)},kind,open,TH,calm);return doorArt[key]=c}
function drawDoors(open){for(const d of G.doors){const b=doorBox(d),k=kitDoor(d,open);
 if(!k){cx.drawImage(doorImage(doorKind(d),open,!!G.rooms[d.to].cleared),b.x,b.y,b.w,b.h);continue}
 if(!ROOM.art)continue; // a folha do conjunto ainda não chegou
 if(d.dx>0){cx.save();cx.translate(b.x+b.w,b.y);cx.scale(-1,1);cx.drawImage(ROOM.art.img,k[0],k[1],k[2],k[3],0,0,b.w,b.h);cx.restore()}else cx.drawImage(ROOM.art.img,k[0],k[1],k[2],k[3],b.x,b.y,b.w,b.h)}}
// ---- Cenário da sala (art/sala.js, docs/salas-estilo-vila.md) ---- O conjunto de peças da sala atual: { K, id, v, art }. `art` é a sala já pintada
// (fundo, plano, folha) e fica nulo enquanto a folha não chega; ROOM nulo = sala ainda sem conjunto, com o desenho antigo.
let ROOM=null;
function useRoom(rm){const k=kitOf({mode:G.mode,place:previewPlace!=null?previewPlace:placeOf(),sec:secOf(),room:previewLevel!=null?{...rm,look:previewLevel}:rm});
 const row=+G.cur.split(',')[1]; // o mapa tem três fileiras: a de cima e a de baixo são as bordas do lugar (no navio, as amuradas)
 ROOM=k?{K:SALA_KITS[k.id],id:k.id,v:k.v,art:pintaSala(k.id,k.v,W,H,sementeDaSala(G.runId,G.cy,G.cur),kick,{cima:row==0,baixo:row==2},k.tipo)}:null}
// A sobra do quadro: o que aparece em volta da sala (o mar e o resto do convés, no escuro). É pintada num canvas à parte, em pontos de arte, e só
// de novo quando a câmera mostra algo fora dele.
const sobra={c:document.createElement('canvas'),key:'',x0:0,y0:0,x1:0,y1:0},SOBRA_PAD=48;
function drawSobra(c,sx,sy){const A=ROOM.art,P=A.plano,k=DOT*c.z,ax=x=>(x-c.x-sx)/k+P.ox,ay=y=>(y-c.y-sy)/k+P.oy,key=[ROOM.id,ROOM.v,P.w,P.h,P.bordas.cima,P.bordas.baixo].join();
 const x0=Math.floor(ax(0))-1,y0=Math.floor(ay(0))-1,x1=Math.ceil(ax(cv.width))+1,y1=Math.ceil(ay(cv.height))+1;
 if(sobra.key!==key||x0<sobra.x0||y0<sobra.y0||x1>sobra.x1||y1>sobra.y1){Object.assign(sobra,{key,x0:x0-SOBRA_PAD,y0:y0-SOBRA_PAD,x1:x1+SOBRA_PAD,y1:y1+SOBRA_PAD});pintaSobra(A,sobra.c,sobra.x0,sobra.y0,sobra.x1,sobra.y1)}
 cx.drawImage(sobra.c,(sobra.x0-P.ox)*DOT,(sobra.y0-P.oy)*DOT,sobra.c.width*DOT,sobra.c.height*DOT)}
// ---- Câmera ---- A sala fica parada e enquadrada inteira, com as paredes; só os bonecos se movem. O botão único alterna entre a sala toda e o
// foco no jogador, que aproxima e segue o herói sem passar da borda da sala. Toda sala começa inteira; só as que deixariam os bonecos pequenos
// demais (as maiores da dupla) começam focadas.
let FIT=true,roomKey='';
const FIT_MAX=1.6,FIT_MIN=.8,FIT_EDGE=22,FOCUS=1.6; // a sala inteira não cresce além de 4 pixels por ponto do sprite, que é também o zoom do foco
const walls=()=>ROOM?{l:ROOM.K.lado*T,t:ROOM.K.topo*T,b:ROOM.K.base*T}:{l:FIT_EDGE,t:FIT_EDGE,b:FIT_EDGE};
const fitBox=()=>{const m=walls(),e=(dx,dy,min)=>G.doors.filter(d=>d.dx==dx&&d.dy==dy).reduce((a,d)=>Math.max(a,(dx?doorBox(d).w:doorBox(d).h)+4),min),l=e(-1,0,m.l),t=e(0,-1,m.t);return{l,t,w:W*T+l+e(1,0,m.l),h:H*T+t+e(0,1,m.b)}}; // o tabuleiro com as paredes (ou a borda) e as portas
const fitZoom=()=>{const b=fitBox();return Math.min(FIT_MAX,cv.width/b.w,(cv.height-foot())/b.h)};
// Tela cheia do PC (screens/pc.js): o canvas ocupa a janela inteira e a sala fica no espaço livre entre os painéis (l, t, r e b, em
// pixels), com 1 a `max`×2,5 pixels por ponto do sprite. Se ela não couber com casas de 48 px, a câmera segue o herói sem passar da borda.
export const pcView={on:false,l:0,t:0,r:0,b:0,max:2};
const PC_MIN=1.2;
function pcCamera(h){const p=pcView,b=fitBox(),w=cv.width-p.l-p.r,g=cv.height-p.t-p.b-(G.party?38*p.max:0),z=Math.max(PC_MIN,Math.min(p.max,Math.floor(Math.min(w/b.w,g/b.h)/.4+1e-6)*.4)),
 axis=(from,room,size,edge,pos)=>Math.round(size*z<=room?from+(room-size*z)/2+edge*z:Math.max(from+room-(size-edge)*z,Math.min(from+edge*z,from+room/2-(pos*T+T/2)*z)));
 return{z,x:axis(p.l,w,b.w,b.l,h.vx),y:axis(p.t,g,b.h,b.t,h.vy)}}
export const boardCam=()=>pcView.on&&G&&G.h.vx!=null?pcCamera(G.h):null;
export function resizeBoard(w,h){if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h;cx.imageSmoothingEnabled=false}draw()} // mudar o tamanho do canvas apaga o desenho e a configuração
const foot=()=>G&&G.party&&!pcView.on?84:0; // em dupla, as placas dos dois ocupam o pé do tabuleiro (screens/duo.js)
// Num eixo: se a sala cabe, fica centrada; se não, a câmera segue o herói sem mostrar além da borda dela.
const axis=(room,size,edge,pos,z)=>Math.round(size*z<=room?(room-size*z)/2+edge*z:Math.max(room-(size-edge)*z,Math.min(edge*z,room/2-(pos*T+T/2)*z)));
const camera=h=>{if(pcView.on)return pcCamera(h);const b=fitBox(),z=FIT?fitZoom():FOCUS;return{z,x:axis(cv.width,b.w,b.l,h.vx,z),y:axis(cv.height-foot(),b.h,b.t,h.vy,z)}};
const fitBtn=$('#zoomFit');
function setFit(on){FIT=on;fitBtn.setAttribute('aria-pressed',on);fitBtn.title=on?'Focar no jogador':'Mostrar a sala inteira';kick()}
fitBtn.addEventListener('click',()=>setFit(!FIT));
// Passagem entre salas, como na vila: a sala de antes escurece e a nova clareia. É só desenho: a troca em si já aconteceu.
const FADE_MS=330,snap=document.createElement('canvas');let fadeT=-1e9;
function newRoom(n){const key=[G.mode,G.arc,G.cy,G.cur,W,H].join();if(key===roomKey)return;
 if(roomKey&&!calm()&&cv.width){snap.width=cv.width;snap.height=cv.height;snap.getContext('2d').drawImage(cv,0,0);fadeT=n}
 roomKey=key;setFit(fitZoom()>=FIT_MIN);fitBtn.disabled=fitZoom()>=FOCUS-.01} // sala que já aparece inteira no zoom do foco: o botão não tem o que mudar
function drawFade(n){const p=(n-fadeT)/FADE_MS;if(p>=1)return false;if(p<.4)cx.drawImage(snap,0,0);cx.fillStyle=`rgba(7,5,15,${p<.4?p/.4:1-(p-.4)/.6})`;cx.fillRect(0,0,cv.width,cv.height);return true}
function drawSpike(X,Y,active){cx.fillStyle=active?'rgba(0,0,0,.5)':'rgba(0,0,0,.25)';cx.fillRect(X+4,Y+4,T-8,T-8);
 if(active){cx.fillStyle=TH.spike;for(const[px,py]of[[12,27],[28,27],[20,15]]){cx.beginPath();cx.moveTo(X+px-6,Y+py+7);cx.lineTo(X+px,Y+py-8);cx.lineTo(X+px+6,Y+py+7);cx.closePath();cx.fill()}cx.strokeStyle='rgba(255,70,50,.85)';cx.lineWidth=2;cx.strokeRect(X+3,Y+3,T-6,T-6)}
 else{cx.fillStyle=TH.spikeIdle;for(const[px,py]of[[12,27],[28,27],[20,15]])cx.fillRect(X+px-2,Y+py-2,4,4)}}
const RARC={0:'#ffd36b',1:'#9fb4c8',2:'#b27aff',3:'#f2d230',4:'#ff6a3a'}; // 4 = equipamento épico
function drawCardAt(X,Y,c,pop){cx.save();cx.translate(X+T/2,Y+T/2);cx.scale(pop,pop);const rc=RARC[c.rar||0];
 const gl=cx.createRadialGradient(0,0,2,0,0,26);gl.addColorStop(0,'rgba(255,235,150,.55)');gl.addColorStop(1,'rgba(255,235,150,0)');cx.fillStyle=gl;cx.fillRect(-28,-28,56,56);
 cx.fillStyle='#1a1522';cx.fillRect(-11,-15,22,30);cx.strokeStyle=rc;cx.lineWidth=3;cx.strokeRect(-11,-15,22,30);
 cx.fillStyle=rc;cx.font='bold 16px monospace';cx.textAlign='center';cx.fillText(c.ic,0,6);cx.restore()}
// Item no chão: o ícone com um brilho na cor da faixa (branco, verde, roxo ou dourado).
const TIER_GLOW={inicial:'255,255,255',intermediario:'95,209,110',forte:'178,122,255',epico:'242,210,48'};
function drawItemAt(X,Y,name,pop){const ic=itemIcon(name),it=ITEM_BY_NAME[name];if(!ic)return;cx.save();cx.translate(X+T/2,Y+T/2);cx.scale(pop,pop);
 const rgb=TIER_GLOW[it&&it.tier]||TIER_GLOW.inicial,gl=cx.createRadialGradient(0,0,2,0,0,24);gl.addColorStop(0,`rgba(${rgb},.6)`);gl.addColorStop(1,`rgba(${rgb},0)`);cx.fillStyle=gl;cx.fillRect(-26,-26,52,52);
 cx.drawImage(ic.c,-16,-16,32,32);cx.restore()}
// Portal: abre no chão, puxa o miniboss para dentro (ele encolhe e afunda) e fecha. `p` vai de 0 a 1.
function drawPortal(f,p){const X=f.x*T+T/2,Y=f.y*T+31,open=Math.min(1,p/.2,(1-p)/.15),pull=Math.min(1,Math.max(0,(p-.15)/.6)),n=now();
 cx.save();cx.fillStyle='#12061f';cx.beginPath();cx.ellipse(X,Y,19*open,8*open,0,0,7);cx.fill();
 cx.strokeStyle=`rgba(178,122,255,${.9*open})`;cx.lineWidth=3;cx.beginPath();cx.ellipse(X,Y,19*open,8*open,0,0,7);cx.stroke();
 cx.strokeStyle=`rgba(90,210,234,${.75*open})`;cx.lineWidth=2;const a=n/130;cx.beginPath();cx.ellipse(X,Y,11*open,4.5*open,0,a,a+3.4);cx.stroke();
 const s=1-pull;if(s>.03){const w=T*s;cx.globalAlpha=.35+.65*s;cx.drawImage(CV[f.s],X-w/2,Y+3-w*(1-pull*.25),w,w);cx.globalAlpha=1}
 for(let i=0;i<6;i++){const g=a*1.7+i*Math.PI/3,r=(22-14*pull)*open;cx.fillStyle=`rgba(216,180,255,${.8*open})`;cx.fillRect(X+Math.cos(g)*r-1.5,Y+Math.sin(g)*r*.42-1.5-pull*6,3,3)}
 cx.restore()}
// O painel dos dados (rolls.js), no canto de cima à esquerda; no treino do celular, abaixo da faixa de instruções. Devolve true enquanto há o que animar.
let faceKey=null,heroFace=null;
const faceOf=u=>{if(u.classId&&u!==G.h)return heroSprite(u);if(u!==G.h&&u.k!='twin')return CV[u.s];const f=heroFrame(G.h);if(f!==faceKey){faceKey=f;heroFace=heroSprite(G.h)}return heroFace};
function drawPanel(n){const list=rolls();if(!list.length)return false;const el=$('#coach'),k=pcView.on?pcView.max/2:1,under=!pcView.on&&!el.hidden?el.offsetHeight*cv.height/cv.clientHeight:0;
 cx.save();drawRolls(cx,list,pcView.on?pcView.l+14*k:9,pcView.on?pcView.t+4*k:9+under,3*k,n,faceOf,calm());cx.restore();return true}
// Buraco de terra remexida: onde a Luna entrou no chão.
function drawBurrow(x,y){const X=x*T+T/2,Y=y*T+T/2+4;cx.fillStyle='#1c120a';cx.beginPath();cx.ellipse(X,Y,15,8,0,0,7);cx.fill();cx.strokeStyle='#7d4e26';cx.lineWidth=3;cx.beginPath();cx.ellipse(X,Y,15,8,0,0,7);cx.stroke();
 cx.strokeStyle='#553319';cx.lineWidth=2;for(const[a,b,c,d]of[[-18,-3,-25,-9],[17,-2,25,-7],[-13,8,-19,14],[13,8,20,13]]){cx.beginPath();cx.moveTo(X+a,Y+b);cx.lineTo(X+c,Y+d);cx.stroke()}}
// Ataque em área de uma miniboss XABLAU!!, avisado um turno antes: as casas ficam marcadas com listras e uma borda que pulsa.
// Cor por golpe: Maré em azul, Rajada em branco e Tremor em laranja.
const AREA_RGB={tide:'90,170,255',gust:'235,245,255',tremor:'255,150,40',land:'255,200,80',song:'255,120,190',keg:'255,80,40',run:'255,150,40',tree:'120,220,90'}; // land = a sombra do pouso da Fênix; song = o Canto da Sereia; keg = a explosão do Barril; run = a Investida da Mula; tree = a árvore do Curupira
function drawArea(a,n){const rgb=AREA_RGB[a.k],p=calm()?.5:.5+.5*Math.sin(n/170);
 for(const c of a.cells){const[x,y]=c.split(',').map(Number),X=x*T,Y=y*T;cx.fillStyle=`rgba(${rgb},${.2+.1*p})`;cx.fillRect(X+1,Y+1,T-2,T-2);
  cx.save();cx.beginPath();cx.rect(X+2,Y+2,T-4,T-4);cx.clip();cx.strokeStyle=`rgba(${rgb},.5)`;cx.lineWidth=3;for(let i=-T;i<T;i+=12){cx.beginPath();cx.moveTo(X+i,Y+T);cx.lineTo(X+i+T,Y);cx.stroke()}cx.restore();
  cx.strokeStyle=`rgba(${rgb},${.6+.4*p})`;cx.lineWidth=2;cx.strokeRect(X+2,Y+2,T-4,T-4)}}
// Anel do Selo em volta da Fênix, enquanto o enigma está aberto: dois aros dourados e doze marcas que giram.
// Rompido, o anel se desfaz em faíscas; quando o selo resiste, ele escurece.
function drawSealRing(e,n){const S=T*(e.size||1),mx=e.vx*T+S/2,my=e.vy*T+S/2,R=S*.62,t=calm()?0:n/1000,state=G.seal.state,pulse=.5+.5*Math.sin(t*3);
 if(state=='broken'){for(let i=0;i<10;i++){const a=i*.63,k=(t*40+i*9)%40,r=R+k;cx.fillStyle=`rgba(255,230,140,${1-k/40})`;cx.fillRect(mx+Math.cos(a)*r-2,my+Math.sin(a)*r-2,4,4)}return}
 const gold=state=='lost'?'150,90,60':'242,210,48';
 cx.fillStyle=`rgba(${gold},${.1+.06*pulse})`;cx.beginPath();cx.arc(mx,my,R,0,7);cx.fill();
 cx.strokeStyle=`rgba(${gold},${.75+.25*pulse})`;cx.lineWidth=4;cx.beginPath();cx.arc(mx,my,R,0,7);cx.stroke();cx.lineWidth=2;cx.beginPath();cx.arc(mx,my,R-9,0,7);cx.stroke();
 for(let i=0;i<12;i++){const a=t*.8+i*Math.PI/6,s=i%3?3:5;cx.fillStyle=`rgba(255,240,170,${i%3?.55:1})`;cx.fillRect(Math.round(mx+Math.cos(a)*(R-4.5))-2,Math.round(my+Math.sin(a)*(R-4.5))-2,s,s)}}
const WARN={pull:'⚓',fuse:'+'},WARN_RGB={pull:'#dfe6f2',fuse:'#7ddc6a'}; // o aviso do Puxão e o dos Ratos que vão se juntar
function statusIcons(e){const X=e.vx*T,Y=e.vy*T,n=now();
 if(e.area){cx.fillStyle=AREA_RGB[e.area.k].replace(/^(.*)$/,'rgb($1)');cx.strokeStyle='#000';cx.lineWidth=3;cx.font='bold 19px monospace';cx.textAlign='center';const y=Y+3+Math.sin(n/110)*2;cx.strokeText('‼',X+T/2,y);cx.fillText('‼',X+T/2,y)}
 if(e.warn){const jet=e.warn=='jet',mark=jet?'≈':WARN[e.warn]||'▼';cx.fillStyle=jet?'#5ad2ea':WARN_RGB[e.warn]||'#ee8a22';cx.strokeStyle='#000';cx.lineWidth=3;cx.font='bold 17px monospace';cx.textAlign='center';const y=Y+2+Math.sin(n/140)*2;cx.strokeText(mark,X+T/2,y);cx.fillText(mark,X+T/2,y)}
 if(e.stun>0&&!e.stunK){cx.fillStyle='#ffd2ff';cx.font='bold 16px monospace';cx.textAlign='left';cx.fillText('♪',X+2,Y+12+Math.sin(n/120)*3)}
 if(e.slow){cx.strokeStyle='#9fe8ff';cx.lineWidth=2;const sx=X+T-10,sy=Y+10;for(let a=0;a<3;a++){const g=a*Math.PI/3;cx.beginPath();cx.moveTo(sx-Math.cos(g)*6,sy-Math.sin(g)*6);cx.lineTo(sx+Math.cos(g)*6,sy+Math.sin(g)*6);cx.stroke()}}}
// Estados das cartas (Fase 6.5): ícones de 7×7 em fila, no canto de cima da unidade. Cada letra é uma cor da paleta.
const STATE_ICON={
 burn:['...r...','..rr...','..ror.r','.rooorr','.royyor','.royyor','..rrrr.'],
 bleed:['...r...','...r...','..rrr..','.rrRrr.','.rwrRr.','.rrrRr.','..rrr..'],
 blind:['p.....p','.pwwwp.','wwpkpww','wwkpkww','wwpkpww','.pwwwp.','p.....p'],
 root:['TTTTTTT','T..T..T','T..T..T','TTTTTTT','T..T..T','T..T..T','TTTTTTT'],
 poison:['.......','..ggg..','.ggggg.','.gkgkg.','.ggggg.','..ggg..','..g.g..'],
 stun:['.y...y.','yyy.yyy','.y...y.','...y...','..yyy..','...y...','.......']};
// Quais estados a unidade tem agora, na ordem em que aparecem. A dança do Bardo continua com a nota musical.
export const statesOf=e=>[e.burn&&'burn',e.bleed&&'bleed',e.poison&&'poison',e.blind>0&&'blind',e.root>0&&'root',e.stun>0&&e.stunK=='stun'&&'stun'].filter(Boolean);
function stateRow(e,X,Y){const list=statesOf(e),U=2,step=list.length>2?13:16;list.forEach((k,i)=>{const x0=X+i*step,y0=Y-3;cx.fillStyle='rgba(0,0,0,.72)';cx.fillRect(x0-1,y0-1,7*U+2,7*U+2);
  STATE_ICON[k].forEach((row,j)=>[...row].forEach((ch,c)=>{if(P[ch]){cx.fillStyle=P[ch];cx.fillRect(x0+c*U,y0+j*U,U,U)}}))})}
// Congelado: bloco de gelo por cima da unidade. Marcado (Caçador): mira vermelha nos cantos.
function stateOverlay(e,X,Y,S,n){
 if(e.stun>0&&e.stunK=='ice'){cx.fillStyle='rgba(120,215,245,.42)';cx.fillRect(X+2,Y+2,S-4,S-4);cx.strokeStyle='#d8f6ff';cx.lineWidth=2;cx.strokeRect(X+3,Y+3,S-6,S-6);cx.fillStyle='#fff';cx.fillRect(X+7,Y+7,5,2);cx.fillRect(X+7,Y+7,2,5);cx.fillRect(X+S-13,Y+S-15,4,2)}
 if(e.mark>0){const p=calm()?0:Math.sin(n/160)*2,a=3-p,b=S-3+p,q=8;cx.strokeStyle='#ff3b30';cx.lineWidth=3;cx.beginPath();
  for(const[x,y,dx,dy]of[[a,a,1,1],[b,a,-1,1],[a,b,1,-1],[b,b,-1,-1]]){cx.moveTo(X+x+dx*q,Y+y);cx.lineTo(X+x,Y+y);cx.lineTo(X+x,Y+y+dy*q)}cx.stroke();cx.fillStyle='#ff3b30';cx.fillRect(X+S/2-2,Y+S/2-2,4,4)}}
// Armadilhas do Patrulheiro e chão marcado (em chamas ou consagrado), desenhados no chão, por baixo das unidades.
const TRAP_SPRITE={caca:'armCaca',fumaca:'armFumaca',espinhos:'armEspinhos',rede:'armRede'};
const theirs=o=>!!G.party&&o.by!=null&&o.by!==G.who; // em dupla: o que é do parceiro
const corner=({x,y})=>{const X=x*T+1.5,Y=y*T+1.5,e=T-3,c=9;cx.strokeStyle=NAMES.mate;cx.lineWidth=2;cx.beginPath();for(const[a,b,i,j]of[[X,Y,1,1],[X+e,Y,-1,1],[X,Y+e,1,-1],[X+e,Y+e,-1,-1]]){cx.moveTo(a+c*i,b);cx.lineTo(a,b);cx.lineTo(a,b+c*j)}cx.stroke()};
function drawGroundMarks(n){
 for(const z of [...auraCells(),...G.zones||[]]){const X=z.x*T,Y=z.y*T;
  if(z.k=='fire'){cx.fillStyle='rgba(255,90,20,.38)';cx.fillRect(X+1,Y+1,T-2,T-2);cx.strokeStyle='rgba(255,170,50,.9)';cx.lineWidth=2;cx.strokeRect(X+2,Y+2,T-4,T-4);
   for(let i=0;i<6;i++){const q=hs(z.x,z.y,i+20),fx0=X+3+i*6-(i%2),k=calm()?1:(Math.floor(n/120)+i*3)%4,hh=9+k*3+(q>>3)%5,fy=Y+T-3-((q>>5)%3)*7;
    cx.fillStyle='#d93a32';cx.fillRect(fx0,fy-hh,6,hh);cx.fillStyle='#ee8a22';cx.fillRect(fx0+1,fy-hh+3,4,hh-3);cx.fillStyle='#f2d230';cx.fillRect(fx0+2,fy-Math.max(2,hh-6),2,Math.max(2,hh-6))}}
  else if(z.k=='plant'){if(CV.planta)cx.drawImage(CV.planta,X,Y,T,T)}
  else if(z.k=='thorn'){for(let i=0;i<6;i++){const q=hs(z.x,z.y,i+40),x=X+4+(i%3)*12+q%4,y=Y+12+(i>2?14:0)+(q>>3)%5;cx.fillStyle='#0b0b0f';cx.fillRect(x-1,y-8,6,10);cx.fillStyle='#8a44c8';cx.fillRect(x,y-5,4,6);cx.fillStyle='#df5aa0';cx.fillRect(x+1,y-7,2,4)}}
  else{const p=calm()?.5:.5+.5*Math.sin(n/260+z.x+z.y);cx.fillStyle=`rgba(255,228,120,${.16+.1*p})`;cx.fillRect(X+1,Y+1,T-2,T-2);cx.strokeStyle=`rgba(255,228,120,${.55+.3*p})`;cx.lineWidth=2;cx.strokeRect(X+2,Y+2,T-4,T-4);
   cx.fillStyle=`rgba(255,244,190,${.5+.4*p})`;cx.fillRect(X+18,Y+11,4,18);cx.fillRect(X+12,Y+16,16,4)}}
 for(const z of G.embers||[]){const X=z.x*T,Y=z.y*T,p=calm()?.6:.5+.5*Math.sin(n/190+z.x*2+z.y);cx.fillStyle='rgba(24,10,12,.72)';cx.fillRect(X+1,Y+1,T-2,T-2);cx.strokeStyle=`rgba(225,40,60,${.55+.35*p})`;cx.lineWidth=2;cx.strokeRect(X+2,Y+2,T-4,T-4); // chão em brasa: carvão com fendas vermelhas, para não se confundir com o fogo das cartas
  for(let i=0;i<5;i++){const q=hs(z.x,z.y,i+60),x=X+5+(q%7)*4,y=Y+6+((q>>3)%7)*4;cx.fillStyle=`rgba(220,40,50,${.6+.4*p})`;cx.fillRect(x,y,8,3);cx.fillRect(x+3,y+3,3,5);cx.fillStyle=`rgba(255,176,70,${p})`;cx.fillRect(x+3,y+1,3,3)}}
 for(const t of G.traps||[]){const X=t.x*T,Y=t.y*T;cx.fillStyle='rgba(0,0,0,.28)';cx.fillRect(X+5,Y+32,30,4);cx.drawImage(CV[TRAP_SPRITE[t.k]||'armCaca'],X+2,Y+2,T-4,T-4);if(theirs(t))corner(t)}}
// Uma peça que olha para a direita, desenhada na casa (X, Y) virada para `dir`: para a esquerda, espelhada; para cima e para baixo, girada.
// Quem anda em pé (altos.js): o desenho é mais alto que a casa, fica preso pelos pés e centrado; `flip` vira para a esquerda, onde está o herói.
function drawTall(img,X,Y,S,flip=false){const k=S/16,w=img.width*k,h=img.height*k,x=X+(S-w)/2,y=Y+S-h;if(!flip)return cx.drawImage(img,x,y,w,h);cx.save();cx.translate(x+w,y);cx.scale(-1,1);cx.drawImage(img,0,0,w,h);cx.restore()}
function drawTurned(img,X,Y,S,[dx,dy]){cx.save();cx.translate(X+S/2,Y+S/2);if(dy)cx.rotate(dy*Math.PI/2);else if(dx<0)cx.scale(-1,1);cx.drawImage(img,-S/2,-S/2,S,S);cx.restore()}
// Um pedaço da cauda do Boitatá: a ponta, o corpo reto ou a curva (que liga a esquerda a baixo e gira de 90 em 90 graus).
const BEND={'-1,0|0,1':0,'-1,0|0,-1':1,'0,-1|1,0':2,'0,1|1,0':3};
function drawTail({e,i},X,Y){const c=e.tail,at=c[i],to=i?c[i-1]:[e.x,e.y],from=c[i+1],d=(a)=>[a[0]-at[0],a[1]-at[1]],a=d(to);cx.fillStyle='rgba(0,0,0,.3)';cx.fillRect(X+4,Y+34,32,4);if(!from)return drawTurned(CV.boitataCauda,X,Y,T,a);
 const b=d(from),q=BEND[[a,b].map(String).sort().join('|')];if(q==null)return drawTurned(CV.boitataCorpo,X,Y,T,a);cx.save();cx.translate(X+T/2,Y+T/2);cx.rotate(q*Math.PI/2);cx.drawImage(CV.boitataCurva,-T/2,-T/2,T,T);cx.restore()}
// A Mula é desenhada de lado: vira-se para o herói.
function drawU(u,t){let ox=0,oy=0,fc=null;const n=now();
for(const f of FX){if(f.u!==u)continue;const p=Math.min(1,(n-f.t)/f.d);if(f.k=='lunge'){const s=Math.sin(Math.PI*p)*13;ox+=f.dx*s;oy+=f.dy*s}else if(f.k=='shake')ox+=Math.sin(p*40)*3*(1-p);else if(f.k=='flash'&&p<.65)fc=f.c}
const S=T*(u.size||1),X=u.vx*T+ox,Y=u.vy*T+oy;cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(u.vx*T+8,u.vy*T+S-6,S-16,4);
const hero=!!u.classId,s=u.frog&&CV.sapo?'sapo':hidden(u)?'oncaFumaca':u.s,img=tint=>(tint=='r'?RD:tint=='w'?WH:CV)[s],blow=hero&&FX.find(f=>f.k=='golpe'&&f.u===u),move=blow?{ataque:blow.tipo,q:attackFrame(blow.tipo,n-blow.t)}:hero&&!calm()?heroMove(Math.abs(u.x-u.vx)+Math.abs(u.y-u.vy)>.02,n,u===G.h?0:BREATH_MS/2):null,body=tint=>hero?drawHero(cx,u,X,Y,S,tint,move):u.tail&&u.tail[0]&&!u.frog?drawTurned(img(tint),X,Y,S,[Math.sign(u.x-u.tail[0][0]),Math.sign(u.y-u.tail[0][1])]):u.kind=='mula'&&G.h.x<u.x?drawTurned(img(tint),X,Y,S,[-1,0]):TALL[s]?drawTall((tint=='r'?TALL_R:tint=='w'?TALL_W:TALL)[s],X,Y,S,(G.h.x<u.x?-1:1)!==(ALTO_OLHA[s]||1)):cx.drawImage(img(tint),X,Y,S,S);if(u===G.h&&(G.stealth>0||foggy()))cx.globalAlpha=G.stealth>0?.42:.65;body('');cx.globalAlpha=1;if(fc){cx.globalAlpha=.85;body(fc=='r'?'r':'w');cx.globalAlpha=1}
return[X,Y]}
// ---- Dois heróis (coop): o parceiro, o nick de cada um e quem caiu ----
// Onde começa o desenho de uma unidade, em pixels do tabuleiro: o herói tem 24 de altura e entra na casa de cima; os outros, a altura do desenho deles.
const headY=u=>u.vy*T-Math.max(0,(u.classId?24:(!u.frog&&TALL[u.s]||CV[u.s])?.height||16)-16*(u.size||1))*T/16;
// Barra de vida, acima da cabeça. Só o inimigo mirado e quem acabou de apanhar mostram a sua (draw); o lobo, os aliados e o parceiro, sempre.
const lifeBar=(u,color)=>{const S=T*(u.size||1),x=u.vx*T,y=headY(u)-10;cx.fillStyle='#000';cx.fillRect(x+4,y,S-8,5);cx.fillStyle=color;cx.fillRect(x+5,y+1,Math.max(0,(S-10)*u.hp/u.max),3)};
const HIT_MS=1500,lastHp=new WeakMap(); // quando cada inimigo perdeu vida pela última vez, visto por este aparelho
function drawFallen(u){const X=u.vx*T,Y=u.vy*T;cx.save();cx.globalAlpha=.75;cx.translate(X+T/2,Y+T/2+6);cx.rotate(-Math.PI/2);drawHero(cx,u,-T/2,-T/2,T);cx.restore()}
function tagName(i,color){const p=G.party[i],u=sheet(i,'h'),done=G.es.length>0&&G.done[i]&&G.turn!='e',above=[0,1].some(k=>k!==i&&sheet(k,'h').x===u.x&&sheet(k,'h').y===u.y-1),x=u.vx*T+T/2,y=above?u.vy*T+T+11:headY(u)-14,text=p.down?'CAIU':p.nick||u.n;
 cx.font="8px 'Press Start 2P',monospace";cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='#0b0b0f';cx.strokeText(text,x,y);cx.fillStyle=p.down?'#ff6a5a':done?'#a4a8b4':color;cx.fillText(text,x,y)}
export const NAMES={me:'#f2d230',mate:'#9fe8ff'};
// Aliados das armas: o desenho de quem são, banhado em cor de fantasma, com a barra azul de quem tem vida e os turnos que faltam.
const WASH={ghost:'rgba(120,235,225,.55)',pack:'rgba(150,130,255,.5)',twin:'rgba(150,225,255,.6)'};
function drawAlly(a,h=G.h){const X=a.vx*T,Y=a.vy*T;let dx=0,dy=0;for(const f of FX)if(f.u===a){const p=Math.min(1,(now()-f.t)/f.d);if(f.k=='lunge'){const s=Math.sin(Math.PI*p)*13;dx+=f.dx*s;dy+=f.dy*s}else if(f.k=='shake')dx+=Math.sin(p*40)*3*(1-p)}
 if(a.k=='sun'){const p=calm()?.5:.5+.5*Math.sin(now()/260);cx.fillStyle=`rgba(255,190,60,${.12+.08*p})`;cx.fillRect(X-T,Y,T*3,T);cx.fillRect(X,Y-T,T,T*3);if(CV.sol)cx.drawImage(CV.sol,X,Y-3*p,T,T);return}
 cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(X+8,Y+34,24,4);cx.globalAlpha=a.k=='twin'?.92:.8;
 if(a.k=='twin'){const u=T/16;cx.drawImage(wash(heroFrame(h),WASH.twin),X+dx-FRAME.x*u,Y+dy-FRAME.y*u,FRAME.w*u,FRAME.h*u)}else cx.drawImage(wash(CV[a.s],WASH[a.k]),X+dx,Y+dy,T,T);cx.globalAlpha=1;
 if(!a.soft)lifeBar(a,'#5ad2ea');
 if(a.t){cx.fillStyle='#07121b';cx.fillRect(X+27,Y-1,12,11);cx.fillStyle='#9fe8ff';cx.font='bold 10px monospace';cx.textAlign='center';cx.fillText(a.t,X+33,Y+8)}}
function drawStatue(s,X,Y){cx.fillStyle='rgba(0,0,0,.3)';cx.fillRect(X+6,Y+34,28,4);cx.drawImage(wash(CV[s.s],'rgba(170,230,255,.72)'),X,Y,T,T);cx.strokeStyle='rgba(216,246,255,.8)';cx.lineWidth=2;cx.strokeRect(X+3,Y+3,T-6,T-6);cx.fillStyle='#fff';cx.fillRect(X+7,Y+7,5,2);cx.fillRect(X+7,Y+7,2,5)}
// Barril Amaldiçoado aceso: treme no último turno e mostra quantas fases inimigas faltam.
function drawKeg(k,X,Y,n){const last=k.t<=1,dx=last&&!calm()?Math.sin(n/28)*1.6:0;cx.drawImage(CV.barrilAceso,X+dx,Y,T,T);cx.fillStyle='#07121b';cx.fillRect(X+25,Y-2,14,13);cx.fillStyle=last?'#ff5a3a':'#f2d230';cx.font='bold 12px monospace';cx.textAlign='center';cx.fillText(k.t,X+32,Y+8)}
// Bombas da Besta-Relógio cravadas no inimigo, uma ao lado da outra.
function drawBombs(e){if(CV.bomba)for(let i=0;i<(e.bombs||0);i++)cx.drawImage(CV.bomba,e.vx*T+i*12,e.vy*T+16,16,16)}
const MOVE_RGB='72,240,200'; // casas de movimento: verde-água, a cor do MOV no console
export function draw(){if(!G)return;if(outside())return view(draw);const h=G.h,n=now(),rm=G.rooms[G.cur],lk=G.es.length>0,aimed=G.turn!='p'?[]:G.skillPreview?[previewTarget()]:basicTargets();let busy=false;
useTheme(previewLevel!=null?previewLevel:rm.look||0,previewPlace!=null?previewPlace:placeOf());const fl0=TH.floor;useRoom(rm);newRoom(n);const art=ROOM&&ROOM.art,props=[];
FX=FX.filter(f=>n-f.t<f.d);FL=FL.filter(f=>n-f.t<900);
const dt=Math.min(.05,Math.max(.001,(n-lastT)/1000));lastT=n;
const mate=G.party?1-G.who:null,his=k=>sheet(mate,k),crew=mate==null?[]:[his('h'),...(his('pet')&&!his('pet').down?[his('pet')]:[]),...his('allies')];
for(const u of[h,...G.es,...(G.pet&&!G.pet.down?[G.pet]:[]),...G.allies,...crew]){if(u.vx==null){u.vx=u.x;u.vy=u.y}const dx=u.x-u.vx,dy=u.y-u.vy,dd=Math.abs(dx)+Math.abs(dy);
if(dd>.02){if(u===h&&!G.es.length){const f=Math.min(dd,GLIDE*dt)/dd;u.vx+=dx*f;u.vy+=dy*f}else{u.vx+=dx*.4;u.vy+=dy*.4}busy=true}else{u.vx=u.x;u.vy=u.y}}
const sc=FX.find(f=>f.k=='screen');let sx=0,sy=0;if(sc){const p=1-(n-sc.t)/sc.d;sx=(Math.random()-.5)*9*p;sy=(Math.random()-.5)*9*p}
cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;const cam=camera(h),toRoom=()=>cx.setTransform(cam.z,0,0,cam.z,cam.x+sx,cam.y+sy);
if(art){cx.fillStyle='#07050f';cx.fillRect(0,0,cv.width,cv.height);toRoom();drawSobra(cam,sx,sy);cx.setTransform(1,0,0,1,0,0)}else drawBackdrop();
drawAsh(n);drawLights(n);toRoom();
if(art){const P=art.plano;cx.drawImage(art.fundo,-P.ox*DOT,-P.oy*DOT,P.w*DOT,P.h*DOT)}else drawHull();drawFlames(n);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x*T,Y=y*T;
if(art);else if(TH.ground=='ground'){ // chão de terra e grama da ilha: manchas escuras e tufos (que viram brasas com a queimada)
 cx.fillStyle=hs(x,y,0)%2?fl0[0]:fl0[1];cx.fillRect(X,Y,T,T);
 for(let i=0;i<3;i++){const q=hs(x,y,i+3);cx.fillStyle='rgba(0,0,0,.16)';cx.fillRect(X+(q%8)*4+2,Y+((q>>4)%9)*4+1,7,3)}
 cx.fillStyle=TH.floorDetail;for(let i=0;i<3;i++){const q=hs(x,y,i+9);cx.fillRect(X+(q%9)*4+2,Y+((q>>5)%9)*4+2,2,3);cx.fillRect(X+(q%9)*4+5,Y+((q>>5)%9)*4+3,2,2)}}
else{ // tábuas do navio
for(let r=0;r<2;r++){cx.fillStyle=hs(x,y,r)%2?fl0[0]:fl0[1];cx.fillRect(X,Y+r*20,T,20);cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(X,Y+r*20+18,T,2)}
for(let i=0;i<4;i++){const q=hs(x,y,i+3);cx.fillStyle='rgba(0,0,0,.18)';cx.fillRect(X+(q%9)*4,Y+((q>>4)%9)*4,8,2)}
cx.fillStyle='#0008';cx.fillRect(X+2,Y+8,3,3);cx.fillRect(X+35,Y+28,3,3)}
if(!art){cx.fillStyle='rgba(0,0,0,.22)';cx.fillRect(X,Y,T,1);cx.fillRect(X,Y,1,T)}
if(G.spk&&G.spk.has(x+','+y))drawSpike(X,Y,lk);
if(G.obs.has(x+','+y))props.push([y,()=>drawObstacle(x,y,X,Y,n,art)])}
drawFog(n);
if(lk){
// Threat areas: match the same Manhattan-distance rule used by ranged enemies.
for(const e of G.es){const far=e.kind=='naufragado'?CONFIG_CREW.fish.range:foeReach(e)>1?e.rng:0;if(far)for(let y=Math.max(0,e.y-far);y<=Math.min(H-1,e.y+far);y++)for(let x=Math.max(0,e.x-far);x<=Math.min(W-1,e.x+far);x++)if((x!=e.x||y!=e.y)&&Math.abs(x-e.x)+Math.abs(y-e.y)<=far){const X=x*T,Y=y*T;cx.fillStyle='rgba(255,65,50,.11)';cx.fillRect(X+1,Y+1,T-2,T-2);cx.strokeStyle='rgba(255,85,65,.28)';cx.lineWidth=1;cx.strokeRect(X+1.5,Y+1.5,T-3,T-3)}}
// Jato da Midna pronto para o próximo turno: as casas em linha reta que ele alcança ficam marcadas em azul.
for(const e of G.es)if(e.warn=='jet'||e.warn=='pull')for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])for(let i=1,rgb=e.warn=='jet'?'90,210,234':'223,230,242';i<=(e.warn=='jet'?CONFIG_MINI.midna.jetRange:CONFIG_CREW.pull.range);i++){const x=e.x+dx*i,y=e.y+dy*i;if(x<0||y<0||x>=W||y>=H||G.obs.has(x+','+y))break;
 cx.fillStyle=`rgba(${rgb},.16)`;cx.fillRect(x*T+1,y*T+1,T-2,T-2);cx.strokeStyle=`rgba(${rgb},.55)`;cx.lineWidth=1;cx.strokeRect(x*T+1.5,y*T+1.5,T-3,T-3)}
for(const e of G.es)if(e.area)drawArea(e.area,n);
for(const k of G.kegs)drawArea({k:'keg',cells:kegCells(k)},n);
// Azul/ciano = ataque, com transparência maior. Verde-água é movimento e fica por cima.
if(G.turn=='p'){const ar=attackCells();for(const key of ar){const[x,y]=key.split(',').map(Number),X=x*T,Y=y*T;cx.fillStyle='rgba(90,210,234,.045)';cx.fillRect(X+2,Y+2,T-4,T-4);cx.strokeStyle='rgba(90,210,234,.58)';cx.lineWidth=Math.max(1,T/24);cx.strokeRect(X+3,Y+3,T-6,T-6)}
const rr=reach(G.h,G.mvLeft);cx.save();cx.setLineDash([Math.max(2,T/8),Math.max(2,T/8)]);for(const key in rr){const[x,y]=key.split(',').map(Number);if(x==G.h.x&&y==G.h.y)continue;const X=x*T,Y=y*T;cx.fillStyle=`rgba(${MOVE_RGB},.15)`;cx.fillRect(X+2,Y+2,T-4,T-4);cx.strokeStyle=`rgba(${MOVE_RGB},.92)`;cx.lineWidth=Math.max(1,T/20);cx.strokeRect(X+3,Y+3,T-6,T-6)}cx.restore();if(G.skillPreview){for(const key of previewCells()){const[x,y]=key.split(',').map(Number),X=x*T,Y=y*T;cx.fillStyle='rgba(242,210,48,.16)';cx.fillRect(X+4,Y+4,T-8,T-8);cx.strokeStyle='rgba(242,210,48,.95)';cx.lineWidth=2;cx.strokeRect(X+4,Y+4,T-8,T-8)}}}
}
for(const e of G.es)if(e.area&&e.area.k=='song')for(const c of e.area.cells){const[x,y]=c.split(',').map(Number),Y=y*T+15+(calm()?0:Math.sin(n/220+x+y)*2);cx.fillStyle='rgba(255,120,190,.3)';cx.fillRect(x*T+3,y*T+3,T-6,T-6);cx.font='bold 17px monospace';cx.textAlign='center';cx.strokeStyle='#0b0b0f';cx.lineWidth=4;cx.strokeText('♪',x*T+9,Y);cx.fillStyle='#ff9ad0';cx.fillText('♪',x*T+9,Y)} // o Canto por cima das casas de movimento: é nelas que se decide para onde fugir
drawDoors(!lk);
if(rm.t=='safe'){for(const o of[rm.o,rm.o2])props.push([o.y,()=>{const X=o.x*T,Y=o.y*T;cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(X+6,Y+34,28,4);if(!piece(art,o.k,X,Y))cx.drawImage(CV[o.k],X,Y,T,T)}])}
else if(rm.o)props.push([rm.o.y,()=>{const X=rm.o.x*T,Y=rm.o.y*T;const stall=rm.t=='shop'&&art&&art.pecas.barraca;if(rm.t=='shop'&&!stall){cx.fillStyle='#29180f';cx.fillRect(X-3,Y-5,T+6,10);cx.fillStyle='#f2d230';cx.font='bold 7px monospace';cx.textAlign='center';cx.fillText('LOJA',X+20,Y+3);cx.fillStyle='#7d4e26';cx.fillRect(X+2,Y+31,T-4,5);cx.fillStyle='#d93a32';cx.fillRect(X+4,Y+31,8,3);cx.fillRect(X+28,Y+31,8,3)}cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(X+8,Y+34,24,4);const k=rm.o.k=='retrato'?'retrato':rm.o.k=='mer'?TH.sprites.shop:(restUsed(rm)?TH.sprites.restUsed:TH.sprites.rest);if(rm.o.k=='rede'&&piece(art,restUsed(rm)?'redeU':'rede',X,Y))return; // a rede do conjunto, no lugar do desenho antigo
 if(TALL[k])drawTall(TALL[k],X,Y,T);else cx.drawImage(CV[k],X,Y,T,T);if(stall)piece(art,'barraca',X,Y)}]); // a barraca fica por cima do mercador: toldo sobre a cabeça, balcão na frente das pernas
drawGroundMarks(n);
for(const d of G.drops||[]){const X=d.x*T,Y=d.y*T+Math.sin(n/260+d.x*2)*3,pop=Math.min(1,(n-(d.t0||0))/420);cx.globalAlpha=theirs(d)?.4:1;cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(X+9,d.y*T+34,22,4);
 if(d.gold){cx.fillStyle='#d6a732';cx.beginPath();cx.arc(X+20,Y+22,9*pop,0,7);cx.fill();cx.strokeStyle='#7a5518';cx.lineWidth=2;cx.stroke()}else if(d.item)drawItemAt(X,Y,d.item,.3+.7*pop);else drawCardAt(X,Y,CARDS[d.id],.3+.7*pop);cx.globalAlpha=1;if(theirs(d))corner(d);busy=busy||pop<1||true}
for(const f of FX)if(f.k=='portal')drawPortal(f,Math.min(1,(n-f.t)/f.d));
for(const f of FX)if(f.k=='ghost'){const p=(n-f.t)/f.d;cx.globalAlpha=Math.max(0,.8*(1-p));cx.drawImage(WH[f.s],f.x*T,f.y*T-p*16,T*(f.z||1),T*(f.z||1));cx.globalAlpha=1}
// Aura: no trecho final do arco do História os inimigos comuns ficam mais fortes (mais movimento e um degrau de dado); a aura roxa nos pés avisa.
if(G.mode=='historia'&&TH.level>=CONFIG_STORY.dieUpFrom){const t=ambientTime(n);for(const e of G.es)if(!e.boss&&!e.mini&&!e.under){const X=e.vx*T,Y=e.vy*T,p=.5+.5*Math.sin(t*2+e.x),k=(Math.floor(t*4)+e.x*3)%6;
 cx.fillStyle=`rgba(${TH.auraRGB},${.2+.1*p})`;cx.fillRect(X+3,Y+14,T-6,T-17);cx.fillRect(X+7,Y+8,T-14,6);          // halo atrás do corpo
 cx.fillStyle=`rgba(${TH.auraRGB},${.55+.3*p})`;cx.fillRect(X+2,Y+T-8,T-4,3);                                       // base acesa
 cx.fillRect(X+3,Y+T-13-k*3,2,2);cx.fillRect(X+T-6,Y+T-13-((k+3)%6)*3,2,2)}}                                        // faíscas subindo dos lados
// Os aliados e o herói vêm antes dos inimigos: a arma passa da casa de quem a segura e não pode cobrir o vizinho.
// Por fileira, de cima para baixo: quem está mais abaixo fica na frente, porque o herói alto entra na casa de cima. Na mesma fileira vale a ordem de
// antes: aliados e herói, depois inimigos (a arma passa da casa de quem a segura e não pode cobrir o vizinho), depois o lobo. As barras vêm por último.
{const row=[],bars=[],put=(y,k,f)=>row.push([y,k,f]),foot=u=>(u.vy??u.y)+(u.size||1)-1;
for(const[y,f]of props)put(y,-1,f); // obstáculos e objetos da sala: o herói passa atrás e na frente deles
for(const u of crew)put(foot(u),0,()=>{if(u.classId){if(G.party[mate].down)drawFallen(u);else drawU(u)}else if(u.s=='lobo'&&!u.k){drawU(u);bars.push(()=>lifeBar(u,'#5ad2ea'))}else drawAlly(u,his('h'))});
for(const a of G.allies)put(foot(a),0,()=>drawAlly(a));put(foot(h),0,()=>{if(G.party&&G.party[G.who].down)drawFallen(h);else drawU(h)});
for(const e of G.es){if(e.under){if(!e.air)put(e.uy,1,()=>drawBurrow(e.ux,e.uy));continue}
 const was=lastHp.get(e);if(!was)lastHp.set(e,{hp:e.hp,t:-HIT_MS});else if(e.hp!==was.hp){if(e.hp<was.hp)was.t=n;was.hp=e.hp}const hit=n-lastHp.get(e).t<HIT_MS;if(hit)busy=true;
 put(foot(e),1,()=>{if(G.seal&&e.kind=='fenix')drawSealRing(e,n);drawU(e);const S=T*(e.size||1),lift=e.vy*T-headY(e);cx.save();cx.translate(0,-lift);statusIcons(e);stateRow(e,e.vx*T,e.vy*T);cx.restore();stateOverlay(e,e.vx*T,e.vy*T,S,n);drawBombs(e); // os avisos e os estados sobem com a cabeça de quem é alto
  if(!hidden(e)&&(hit||aimed.includes(e)))bars.push(()=>lifeBar(e,'#d93a32'))})}
if(G.pet&&!G.pet.down){const w=G.pet;put(foot(w),2,()=>{drawU(w);bars.push(()=>lifeBar(w,'#5ad2ea'))})} // o lobo do Caçador: barra de vida azul
row.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).forEach(r=>r[2]());bars.forEach(f=>f())}
{for(const e of aimed)if(e){const S=T*(e.size||1);cx.strokeStyle='#ff4a4a';cx.lineWidth=3;cx.strokeRect(e.vx*T+2,e.vy*T+2,S-4,S-4)}
cx.fillStyle='#f2d230';cx.fillRect(h.vx*T+17+G.face[0]*16,h.vy*T+17+G.face[1]*16,6,6);
if(G.def||G.armorTmp>0){cx.fillStyle='rgba(90,210,234,.28)';cx.fillRect(h.vx*T,h.vy*T,T,T);cx.strokeStyle='#5ad2ea';cx.lineWidth=3;cx.strokeRect(h.vx*T+1,h.vy*T+1,T-2,T-2)}if(shieldNow()>0){cx.fillStyle='rgba(90,210,234,.1)';cx.fillRect(h.vx*T+1,h.vy*T+1,T-2,T-2);cx.strokeStyle='#5ad2ea';cx.lineWidth=3;cx.strokeRect(h.vx*T+2,h.vy*T+2,T-4,T-4);cx.fillStyle='#07121b';cx.fillRect(h.vx*T+20,h.vy*T-2,20,12);cx.fillStyle='#8ff';cx.font='bold 10px monospace';cx.textAlign='center';cx.fillText('+'+shieldNow(),h.vx*T+30,h.vy*T+7)}
const bx=h.vx*T,by=h.vy*T;cx.fillStyle='#000';cx.fillRect(bx+4,by+35,32,5);cx.fillStyle='#3fb04a';cx.fillRect(bx+5,by+36,Math.max(0,30*h.hp/h.max),3);
if(G.burn>0){const k=calm()?0:Math.floor(n/140)%2;cx.fillStyle='#d93a32';cx.fillRect(bx+1,by+3+k,6,8-k);cx.fillStyle='#ee8a22';cx.fillRect(bx+2,by+5,4,6);cx.fillStyle='#f2d230';cx.fillRect(bx+3,by+7,2,4);cx.fillStyle='#fff';cx.font='bold 9px monospace';cx.textAlign='left';cx.fillText(G.burn,bx+8,by+11)}
if(cursed()){const y=by+2+(calm()?0:Math.sin(n/200));cx.fillStyle='#0b0b0f';cx.fillRect(bx+26,y-1,14,10);cx.fillStyle='#8a44c8';cx.fillRect(bx+27,y,12,8);cx.fillStyle='#f4f4f4';cx.fillRect(bx+29,y+1,8,6);cx.fillStyle='#d93a32';cx.fillRect(bx+32,y+2,3,4)} // amaldiçoado pela Praga: o olho dela
if(G.held)for(let i=0;i<4;i++){const s=calm()?0:Math.sin(n/160+i)*2,y=by+14+i*6;cx.strokeStyle='#0b0b0f';cx.lineWidth=6;cx.beginPath();cx.moveTo(bx+2,y+s);cx.quadraticCurveTo(bx+20,y+7-s,bx+38,y-s);cx.stroke();cx.strokeStyle=i%2?'#5f2e8f':'#8a44c8';cx.lineWidth=3;cx.stroke()}} // preso nos tentáculos do Barril
// queimando: a chama e as rodadas que faltam
if(mate!=null){if(!G.party[mate].down)lifeBar(his('h'),'#5ad2ea');tagName(mate,NAMES.mate);tagName(G.who,NAMES.me)}
cx.fillStyle='rgba(80,230,230,.06)';cx.fillRect(0,0,W*T,H*T);
for(const f of FX){const p=(n-f.t)/f.d;
if(f.k=='slash'){const X=f.x*T,Y=f.y*T,q=Math.min(1,p*2);cx.strokeStyle=`rgba(255,255,255,${1-p})`;cx.lineWidth=4;for(let i=0;i<3;i++){const o=i*8-8;cx.beginPath();cx.moveTo(X+6+o,Y+4);cx.lineTo(X+6+o+q*26,Y+4+q*30);cx.stroke()}}
if(f.k=='aim'){const a=f.a,b=f.b||h,x0=a.vx*T+20,y0=a.vy*T+20,x1=b.vx*T+20,y1=b.vy*T+20;cx.save();cx.setLineDash([8,6]);cx.strokeStyle=`rgba(255,80,60,${.45+.5*Math.pow(Math.sin(p*18),2)})`;cx.lineWidth=3;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x1,y1);cx.stroke();cx.restore();
const r=14+(1-p)*12;cx.strokeStyle='#ff5a3a';cx.lineWidth=3;cx.strokeRect(x1-r,y1-r,r*2,r*2);cx.strokeStyle='#f2d230';cx.lineWidth=2;cx.strokeRect(a.vx*T+1,a.vy*T+1,T-2,T-2)}
if(f.k=='proj')drawShot(cx,f.id,[f.x0*T+20,f.y0*T+20],[f.x1*T+20,f.y1*T+20],p,n-f.t,f.fall);
if(f.k=='hit')drawHit(cx,f.id,[f.x*T+20,f.y*T+20],p);
if(f.k=='muzzle'){cx.fillStyle=`rgba(255,220,120,${1-p})`;cx.beginPath();cx.arc(f.x*T+20,f.y*T+20,24*(1-p*.4),0,7);cx.fill()}
if(f.k=='boom'){cx.strokeStyle=`rgba(255,170,60,${1-p})`;cx.lineWidth=5;cx.beginPath();cx.arc(f.x*T+20,f.y*T+20,6+p*28,0,7);cx.stroke();cx.fillStyle=`rgba(255,230,140,${.8*(1-p)})`;cx.beginPath();cx.arc(f.x*T+20,f.y*T+20,15*(1-p),0,7);cx.fill()}
if(f.k=='chain'){const q=p<.5?p*2:1,a=1-Math.max(0,(p-.7)/.3),x0=f.x0*T+20,y0=f.y0*T+20,xe=x0+(f.x1-f.x0)*T*q,ye=y0+(f.y1-f.y0)*T*q,m=Math.max(1,Math.round(Math.hypot(xe-x0,ye-y0)/9));for(let i=0;i<=m;i++){const x=x0+(xe-x0)*i/m,y=y0+(ye-y0)*i/m;cx.fillStyle=`rgba(11,11,15,${a})`;cx.fillRect(x-4,y-4,8,8);cx.fillStyle=i%2?`rgba(138,145,161,${a})`:`rgba(223,230,242,${a})`;cx.fillRect(x-2.5,y-2.5,5,5)}}
if(f.k=='song')for(const c of f.cells){const[x,y]=c.split(',').map(Number),X=x*T+20,Y=y*T+24-p*22;cx.fillStyle=`rgba(255,120,190,${.4*(1-p)})`;cx.fillRect(x*T+1,y*T+1,T-2,T-2);cx.font='bold 20px monospace';cx.textAlign='center';cx.fillStyle=`rgba(255,214,236,${1-p})`;cx.fillText((x+y)%2?'♪':'♫',X+Math.sin(p*9+x)*4,Y)}
if(f.k=='cardpop'){const X=f.x*T+20,Y=f.y*T+20;cx.strokeStyle=`rgba(255,226,120,${1-p})`;cx.lineWidth=3;cx.beginPath();cx.arc(X,Y,8+p*30,0,7);cx.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=10+p*28;cx.fillStyle=`rgba(255,240,170,${1-p})`;cx.fillRect(X+Math.cos(a)*rr-2,Y+Math.sin(a)*rr-2,4,4)}}
if(f.k=='bolt'){const x0=f.x0*T+20,y0=f.y0*T+20,x1=f.x1*T+20,y1=f.y1*T+20,nx=y1-y0,ny=x0-x1,l=Math.hypot(nx,ny)||1;for(const[w,c]of[[7,`rgba(242,210,48,${.5*(1-p)})`],[3,`rgba(255,255,255,${1-p})`]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(x0,y0);for(let i=1;i<5;i++){const k=i/5,j=(i%2?1:-1)*(5+hs(i,Math.floor(p*6),9)%6);cx.lineTo(x0+(x1-x0)*k+nx/l*j,y0+(y1-y0)*k+ny/l*j)}cx.lineTo(x1,y1);cx.stroke()}}
if(f.k=='poof'){cx.strokeStyle=`rgba(190,120,255,${1-p})`;cx.lineWidth=4;cx.beginPath();cx.arc(f.x*T+20,f.y*T+20,6+p*26,0,7);cx.stroke();cx.fillStyle=`rgba(60,30,90,${.6*(1-p)})`;cx.beginPath();cx.arc(f.x*T+20,f.y*T+20,16*(1-p*.5),0,7);cx.fill()}
if(f.k=='jet'){const x0=f.x0*T+20,y0=f.y0*T+20,x1=f.x1*T+20,y1=f.y1*T+20,q=Math.min(1,p*2.2),xe=x0+(x1-x0)*q,ye=y0+(y1-y0)*q,a=1-Math.max(0,(p-.6)/.4);
 cx.lineCap='round';cx.strokeStyle=`rgba(58,111,216,${.8*a})`;cx.lineWidth=14;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(xe,ye);cx.stroke();cx.strokeStyle=`rgba(90,210,234,${a})`;cx.lineWidth=8;cx.stroke();cx.strokeStyle=`rgba(244,244,244,${a})`;cx.lineWidth=3;cx.stroke();cx.lineCap='butt';
 for(let i=0;i<6;i++){const g=i*1.05+p*9;cx.fillStyle=`rgba(159,232,255,${a})`;cx.fillRect(xe+Math.cos(g)*(6+p*16)-2,ye+Math.sin(g)*(6+p*16)-2,4,4)}}
if(f.k=='dust'){const X=f.x*T+20,Y=f.y*T+26;cx.strokeStyle=`rgba(168,115,63,${1-p})`;cx.lineWidth=4;cx.beginPath();cx.ellipse(X,Y,6+p*24,3+p*11,0,0,7);cx.stroke();
 for(let i=0;i<8;i++){const g=i*Math.PI/4,r=6+p*24;cx.fillStyle=`rgba(125,78,38,${1-p})`;cx.fillRect(X+Math.cos(g)*r-2,Y+Math.sin(g)*r*.5-3-p*14,4,4)}}
// Golpes em área das minibosses XABLAU!!: a maré varre as fileiras, a rajada risca a linha e o tremor racha as casas.
if(f.k=='tide'){const a=1-p,front=(f.dir>0?p:1-p)*W*T;for(const c of f.cells){const[x,y]=c.split(',').map(Number);cx.fillStyle=`rgba(58,120,216,${.5*a})`;cx.fillRect(x*T,y*T,T,T);
  cx.fillStyle=`rgba(159,232,255,${.55*a})`;cx.fillRect(x*T,y*T+8+((x+y)%3)*9+Math.sin(p*12+x)*3,T,3)}
 const ys=f.cells.map(c=>+c.split(',')[1]),y0=Math.min(...ys)*T,y1=(Math.max(...ys)+1)*T;cx.fillStyle=`rgba(244,250,255,${a})`;cx.fillRect(front-5,y0,10,y1-y0);cx.fillStyle=`rgba(255,140,50,${.8*a})`;cx.fillRect(front-f.dir*11-3,y0,6,y1-y0)}
if(f.k=='gust'){const a=1-p,q=Math.min(1,p*1.8),n=Math.ceil(f.cells.length*q);for(let i=0;i<n;i++){const[x,y]=f.cells[i].split(',').map(Number),k=1-(n-1-i)/f.cells.length;
  cx.fillStyle=`rgba(235,245,255,${.45*a*k})`;cx.fillRect(x*T+2,y*T+2,T-4,T-4);cx.fillStyle=`rgba(255,150,50,${.85*a*k})`;cx.fillRect(x*T+6,y*T+10,T-12,4);cx.fillRect(x*T+10,y*T+26,T-20,4);
  cx.fillStyle=`rgba(255,240,200,${a*k})`;cx.fillRect(x*T+4,y*T+18,T-8,3)}}
if(f.k=='quake'){const a=1-p,j=p<.4?Math.sin(p*60)*3:0;for(const c of f.cells){const[x,y]=c.split(',').map(Number),X=x*T+j,Y=y*T,q=hs(x,y,7);cx.fillStyle=`rgba(255,140,40,${.42*a})`;cx.fillRect(X+1,Y+1,T-2,T-2);
  cx.strokeStyle=`rgba(40,14,6,${a})`;cx.lineWidth=3;cx.beginPath();cx.moveTo(X+4+q%10,Y+3);cx.lineTo(X+18+(q>>3)%8,Y+17);cx.lineTo(X+10+(q>>5)%14,Y+26);cx.lineTo(X+28-(q>>7)%8,Y+37);cx.stroke();
  cx.strokeStyle=`rgba(255,220,120,${a})`;cx.lineWidth=1;cx.stroke();cx.fillStyle=`rgba(125,78,38,${a})`;cx.fillRect(X+6+q%24,Y+20-p*22,4,4);cx.fillRect(X+26-(q>>4)%20,Y+26-p*16,3,3)}}
if(f.k=='guard'){const b=f.b||h,X=b.vx*T,Y=b.vy*T,r=8+p*22;cx.strokeStyle=`rgba(140,240,255,${1-p})`;cx.lineWidth=3;cx.strokeRect(X+20-r,Y+20-r,r*2,r*2)}}
cx.textAlign='center';
for(const f of FL){if(n<f.t)continue;const a=(n-f.t)/900,X=f.x*T+T/2;
 const big=f.txt.length<=4,Y=f.y*T+18+f.row*19-a*11;cx.font=big?'bold 22px monospace':'bold 13px monospace';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(f.txt,X,Y);cx.fillStyle=f.c;cx.fillText(f.txt,X,Y)}
cx.setTransform(1,0,0,1,0,0);if(drawFade(n))busy=true;
if(drawPanel(n)||busy||FX.length||FL.length)kick();
// A respiração do herói: sem nada se mexendo, o tabuleiro é redesenhado só na virada de cada fôlego.
else if(!calm()&&!breath)breath=setTimeout(()=>{breath=0;kick()},BREATH_MS-n%BREATH_MS+4)}
// Cor de uma sala no mapa e se o jogador já sabe que ela existe (visitada, vizinha de visitada, a do chefe ou a da porta trancada).
// Sala de miniboss (só no História; no Arcade o miniboss é o chefe do andar): aparece depois de descoberta. Derrotado, o símbolo fica apagado.
const roomColor=k=>{const r=G.rooms[k];return roomSeen(k)?(r.t=='mini'?(r.cleared?'#7a8b5a':'#8a2f6a'):r.t=='boss'?'#4a2a6a':r.t=='shop'?'#c9972b':r.t=='double'&&!r.cleared?'#e0752a':r.t=='rest'?'#3a7fa0':r.t=='start'?'#3f7a46':r.cleared?'#7a8b5a':'#a8322e'):'#bfa874'};
const roomSeen=k=>{const r=G.rooms[k],[c,rw]=k.split(',').map(Number);return!!r.visited||r.t=='boss'||DIRS.some(d=>{const q=G.rooms[(c+d[0])+','+(rw+d[1])];return q&&q.visited})};
const roomKnown=k=>roomSeen(k)||!!G.rooms[k].lock;
const roomMark=k=>{const t=G.rooms[k].t;return t=='boss'?'☠':t=='mini'&&roomSeen(k)?'◆':''};
// Minimapa: mostra 6 colunas. No navio comprido do História, a janela acompanha o jogador.
export function mmap(){mm.clearRect(0,0,108,54);const off=Math.max(0,Math.min(mapCols()-6,+G.cur.split(',')[0]-2));
for(const k in G.rooms){const r=G.rooms[k],[c,rw]=k.split(',').map(Number);if(c<off||c>=off+6||!roomKnown(k))continue;const X=(c-off)*18,Y=rw*18,mark=roomMark(k);
mm.fillStyle=roomColor(k);mm.fillRect(X+1,Y+1,16,16);if(!r.visited&&r.t!='boss'){mm.fillStyle='rgba(10,6,22,.5)';mm.fillRect(X+3,Y+3,12,12)} // vista pela porta, ainda não visitada: o miolo escuro
if(mark){mm.fillStyle=r.t=='mini'&&r.cleared?'rgba(255,255,255,.4)':'#fff';mm.font='10px monospace';mm.fillText(mark,X+(r.t=='boss'?3:5),Y+13)}
if(doorLocked(k)){mm.strokeStyle='#1a110a';mm.lineWidth=2;mm.strokeRect(X+6.5,Y+4,5,5);mm.fillStyle='#1a110a';mm.fillRect(X+4,Y+7,10,7)} // cadeado
if(k==G.cur){mm.strokeStyle='#1a110a';mm.lineWidth=2;mm.strokeRect(X+2,Y+2,14,14)}}}
// Mapa completo (toque no minimapa ou aba Mapa do menu): casas grandes com o símbolo de cada sala, as mesmas cores
// do minimapa e uma legenda. No navio comprido do História ele rola para os lados.
const ROOM_ICON={start:'⚑',shop:'$',rest:'☾',double:'‼',boss:'☠',mini:'◆'};
const LEGEND=[['#3f7a46','⚑','Entrada'],['#a8322e','⚔','Combate'],['#7a8b5a','✓','Sala limpa'],['#e0752a','‼','Sala dupla'],['#c9972b','$','Loja'],['#3a7fa0','☾','Redes'],['#8a2f6a','◆','Guardião'],['#4a2a6a','☠','Chefe'],['#a8322e','','Ainda não visitada']];
export function fullMapHTML(){const cols=mapCols(),cur=G.rooms[G.cur];let h=`<div class="mapScroll"><div class="fullmap" style="grid-template-columns:repeat(${cols},42px)">`,minis=0,locked=0;
 for(let rw=0;rw<3;rw++)for(let c=0;c<cols;c++){const k=c+','+rw,r=G.rooms[k];if(!r||!roomKnown(k)){h+='<i class="none"></i>';continue}
  const seen=roomSeen(k),lock=doorLocked(k),mark=lock?'🔒':seen?(ROOM_ICON[r.t]||(r.cleared?'✓':'⚔')):'?';if(r.t=='mini')minis++;if(lock)locked++;
  h+=`<i class="${k==G.cur?'cur':''}${r.t=='mini'&&r.cleared?' dim':''}${r.visited||r.t=='boss'?'':seen?' ahead':' unk'}" style="background-color:${roomColor(k)}" title="${seen?roomName(r)+(r.visited?'':' · ainda não visitada'):'Ainda não visitada'}">${mark}</i>`}
 const leg=LEGEND.filter(l=>l[1]!='◆'||minis).map(l=>l[1]=='☾'?[l[0],l[1],placeText().rest]:l).map(l=>`<span><i${l[1]?'':' class="ahead"'} style="background-color:${l[0]}">${l[1]}</i>${l[2]}</span>`).join('')+(locked?'<span><i style="background:#c9972b">🔒</i>Porta trancada</span>':'');
 return h+`</div></div><p><small>Você está em <b>${placeText().sec[secOf()]} · ${roomName(cur)}</b> (casa com a borda amarela).${cols>6?` Arraste o mapa para os lados para ver ${placeText().whole}.`:''}</small></p><div class="mapLegend">${leg}</div>`}
export const setFX=v=>{FX=v};
export const setFL=v=>{FL=v};
