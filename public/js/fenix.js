// A luta da Fênix fora dos turnos: o Selo (quando ela chega à metade da vida) e o final da história (aos 25%, no História).
// Os turnos dela (voo, pouso, Bicada e Labareda) ficam em ai.js.
import { CONFIG_FENIX, CONFIG_SEAL } from './config.js';
import { ITEM_BY_NAME, PENA } from './data/items.js';
import { H, W, hazardHit } from './map.js';
import { fl, fx } from './render.js';
import { toast } from './screens/deck.js';
import { openFinale } from './screens/finale.js';
import { allHeroes, eachHero } from './party.js';
import { bothWatch } from './trip.js';
import { R } from './screens/hud.js';
import { openSealPanel } from './screens/seal.js';
import { G, L, free, petUp } from './state.js';
import { covers, mid } from './util.js';

const D4=[[1,0],[-1,0],[0,1],[0,-1]];
// Tira de dentro das casas da Fênix quem estiver nelas (o herói e, no Arcade, as minibosses): cada um vai para a casa livre
// mais próxima em volta dela. `text` é o aviso que sobe sobre o herói.
function moveOut(e,u,text){const seen=new Set([u.x+','+u.y]),q=[[u.x,u.y]];
 while(q.length){const[x,y]=q.shift();for(const s of D4){const nx=x+s[0],ny=y+s[1],k=nx+','+ny;if(seen.has(k)||nx<0||ny<0||nx>=W||ny>=H)continue;seen.add(k);
  if(free(nx,ny)){u.x=nx;u.y=ny;if(text)fl(u,text,'#ffd27a',200);hazardHit(u);return true}
  if(covers(e,nx,ny))q.push([nx,ny])}}
 return false}
export function clearFootprint(e,text){const out=l=>{for(const u of l)if(u!==e&&!u.under&&covers(e,u.x,u.y))moveOut(e,u,u===G.h?text:null)};
 eachHero(()=>out([G.h]));out([...G.es]);eachHero(()=>out([...(petUp()?[G.pet]:[]),...G.allies.filter(a=>!a.air)]))}
const hasPena=()=>[...G.inv,...Object.values(G.h.eq)].some(it=>it&&it.n==PENA);

// Chamado sempre que o controle volta ao jogador (fim de um ataque, de uma carta e da fase inimiga). Abre o Selo ou o final da
// história quando é a hora; devolve true se abriu algo (quem chamou não devolve o turno: o Selo e o final cuidam disso).
export function fenixGate(){if(!G||G.over)return false;if(G.seal)return true;const e=G.es.find(x=>x.kind=='fenix');if(!e)return false;
 const S=CONFIG_SEAL,half=e.max*S.at/100;
 if(e.hp>half)e.sealArmed=true; // voltou a ficar acima da metade (depois de um selo que resistiu): o enigma pode voltar
 if(e.sealArmed!==false&&e.hp<=half&&(e.seals||0)<S.max){openSeal(e);return true}
 return fenixFinale()}
// Só o final do História, sem abrir o Selo. O fim do turno do herói confere isto depois do lobo agir: derrotada, ela não age mais.
export function fenixFinale(){if(!G||G.over||G.mode!='historia')return false;const e=G.es.find(x=>x.kind=='fenix');
 if(!e||e.hp>e.max*CONFIG_FENIX.endPct/100)return false;openFinale();return true}

// O Selo: ela vai para o centro da sala (se estava no ar, o pouso é cancelado) e o console dá lugar ao enigma.
function openSeal(e){const first=!(e.seals>0),z=e.size||1;e.seals=(e.seals||0)+1;e.sealArmed=false;G.turn='s';G.skillPreview=false;
 e.area=null;e.under=false;e.air=false;e.sinceLand=0;e.x=e.vx=Math.floor((W-z)/2);e.y=e.vy=Math.floor((H-z)/2);
 clearFootprint(e); // quem estava no centro só é afastado, sem dano
 G.seal={state:'open'};L('O Selo da Fênix se fecha em volta dela.');R();
 openSealPanel(first,state=>{if(G.seal)G.seal.state=state},broken=>closeSeal(e,first,broken))}
function closeSeal(e,first,broken){if(!G||G.over)return;G.seal=null;const S=CONFIG_SEAL;
 if(broken){const v=Math.round(e.max*S.hitPct/100);e.hp=Math.max(1,e.hp-v);fl(e,'-'+v,'#ffe45a');fx({k:'cardpop',x:mid(e,'x'),y:mid(e,'y'),d:700});L(`Selo rompido! ${e.n} perde ${v} de vida.`)}
 else{const v=Math.round((e.max-e.hp)*S.healPct/100);e.hp+=v;fl(e,'+'+v,'#5aff7a');L(`O selo resistiu: ${e.n} recupera ${v} de vida.`)}
 // A Pena só vem do primeiro Selo da luta, rompido; errando esse, ela queima.
 if(first&&broken)allHeroes(()=>{if(hasPena())return;G.inv.push(ITEM_BY_NAME[PENA]);toast('🪶 Pena da Fênix','Amuleto épico: renasce uma vez com 30% da vida. Está na mochila: equipe pelo botão EQUIP.');L('Item obtido: Pena da Fênix (na mochila).')});
 const resume=()=>{if(!G||G.over)return;if(fenixGate())return;G.turn='p';R()};
 R();if(first)bothWatch(broken?'selo-rompido':'selo-resiste',resume);else resume()}
