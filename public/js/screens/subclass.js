// Escolha da subclasse: abre ao fim da sala em que o herói chega ao nível CONFIG_LEVEL.subLevel (ou já passou dele sem escolher).
// O jogador toca numa das duas para ver e confirma no botão de baixo. A escolha vale até o fim da viagem ou da história.
import { spriteURL } from '../art/canvas.js';
import { CONFIG_LEVEL } from '../config.js';
import { CARDS } from '../data/cards.js';
import { SUBS, subsOf } from '../data/subclasses.js';
import { petSummon } from '../pet.js';
import { fl, fx } from '../render.js';
import { saveRun } from '../save.js';
import { playCutscene } from './cutscene.js';
import { toast } from './deck.js';
import { R } from './hud.js';
import { snd } from '../sound.js';
import { G, L } from '../state.js';
import { routed } from '../wire.js';

let picked=null,after=null;
export const subDue=()=>!!G&&!G.h.sub&&G.h.level>=CONFIG_LEVEL.subLevel&&subsOf(G.h.classId).length>0;
function show(){const h=G.h,ids=subsOf(h.classId);
 G.modal=`<h2>Nível ${CONFIG_LEVEL.subLevel}: subclasse</h2><p><small>Escolha o caminho do seu herói. Vale até o fim da ${G.mode=='historia'?'história':'viagem'}.</small></p><div class="subs">`
 +ids.map(id=>{const s=SUBS[id],m=CARDS[s.main];return `<button type="button" class="subOpt${picked==id?' on':''}" onclick="pickSub('${id}')" aria-pressed="${picked==id}"><img src="${spriteURL(s.emb)}" alt=""><b>${s.n}</b><small class="sty">${s.style}</small><small><i>Passiva · ${s.passive.n}</i>${s.passive.desc}</small><small><i>Principal · ${m.n} (${m.cost} MP)</i>${m.desc}</small></button>`}).join('')
 +`</div><p><small>Você ganha a passiva, a habilidade principal no lugar da atual e o quarto espaço da mão. As outras dez cartas da subclasse aparecem pelo caminho.</small></p><button type="button" data-sound="subclasse" onclick="confirmSub()"${picked?'':' disabled'}>${picked?'Seguir como '+SUBS[picked].n:'Toque numa das duas'}</button>`;R()}
// Abre a escolha; `cb` roda depois de confirmada (o mesmo retorno da janela de nível).
export function openSubChoice(cb){after=cb||null;picked=null;show()}
export function pickSub(id){if(!G||!SUBS[id]||SUBS[id].cls!=G.h.classId||G.h.sub)return;picked=id;show()}
export function confirmSub(){if(!G||!picked||G.h.sub)return;const id=picked;picked=null;if(!G.party)return takeSub(id);G.modal=null;if(routed('sub',id))intro(id);else takeSub(id)}
// Em dupla, quem escolheu vê a cena no aparelho dele, e o outro continua livre.
export function takeSub(id){const h=G.h,s=SUBS[id];if(!s||s.cls!=h.classId||!subDue())return;
 h.sub=id;G.hand.skills[0]=s.main;while(G.hand.skills.length<4)G.hand.skills.push(null);
 L(`Subclasse: ${s.n}. Passiva ${s.passive.n}; ${CARDS[s.main].n} entra no lugar da habilidade principal; o quarto espaço da mão abriu.`);
 if(h.sub=='cacador')petSummon();
 if(!G.party||G.who===G.me)G.modal=null;saveRun();if(G.party&&G.who!==G.me)return R();intro(id)}
function intro(id){const s=SUBS[id],cb=after;after=null;
 // a cena da subclasse; o aviso e o que vinha depois (fim do arco ou do andar) esperam por ela. A escolha já está salva.
 playCutscene('sub-'+id,()=>{const h=G.h;fl(h,s.n.toUpperCase()+'!','#ffe45a');fx({k:'guard',d:500});if(id=='cacador')snd('lobo-chega');toast(`${s.n}`,`${s.passive.n}: ${s.passive.desc}`);if(cb)cb();else R()})}
