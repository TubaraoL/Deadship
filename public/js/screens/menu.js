// Menu do jogo: status, mensagens e atalhos.
import { spriteURL } from '../art/canvas.js';
import { fastAnim, setFastAnim } from '../art/hero-anim.js';
import { CARDS } from '../data/cards.js';
import { CLASSES } from '../data/classes.js';
import { SUBS } from '../data/subclasses.js';
import { petStats } from '../pet.js';
import { fullMapHTML } from '../render.js';
import { saveRun } from '../save.js';
import { R } from './hud.js';
import { eq } from './equip.js';
import { V } from '../vila.js';
import { endTraining } from '../training.js';
import { backToVila, vilaMenu } from './vila.js';
import { quitDuo } from './duo.js';
import { G, atkNow, attacksPerTurn, cmv, heroMov, heroRange, minisDown, minisTotal } from '../state.js';
import { trip } from '../party.js';
import { cutActive } from './cutscene.js';
import { $ } from '../util.js';

export function openMenu(){if(V)return vilaMenu();if(G&&(G.turn=='p'||G.party&&G.turn=='e')&&!G.modal&&!cutActive()){G.skillPreview=false;G.mtab=G.mtab||'st';menu()}}
export function menu(){const h=G.h,c=CLASSES[h.classId||'warrior'],sr=c.skillRange||1;
const range=h.classId=='warrior'?'as 8 casas ao redor':h.classId=='bard'?'em si mesmo':`${sr} casa${sr>1?'s':''} ${h.classId=='assassin'?'adjacente':'em linha reta'}`;
const tabs=`<div class="tabs"><button data-sound="ui-aba" class="${G.mtab=='st'?'on':''}" onclick="G.mtab='st';menu()">Status</button><button data-sound="ui-aba" class="${G.mtab=='log'?'on':''}" onclick="G.mtab='log';menu()">Mensagens</button><button data-sound="ui-aba" class="${G.mtab=='map'?'on':''}" onclick="G.mtab='map';menu()">Mapa</button></div>`;
const body=G.mtab=='map'?fullMapHTML():G.mtab=='log'?`<div class="logv">${G.log.slice(-30).reverse().map(t=>`<div>${t}</div>`).join('')||'<small>Nada por enquanto.</small>'}</div>`
:`<div class="stl">${SUBS[h.sub]?`<img class="emb" src="${spriteURL(SUBS[h.sub].emb)}" alt="">`:''}<b>${c.n}${SUBS[h.sub]?' · '+SUBS[h.sub].n:''}</b> · Nv ${h.level} · XP ${h.xp}/${h.xpNext}<br>PV ${h.hp}/${h.max} · MP ${h.mp}/${h.maxMp}<br>ATQ ${atkNow()} · Redução ${h.red+cmv('red')}<br>Dado: D${h.die} (ataque com dois dados, vale o maior; defesa com um)<br>Por turno: ${heroMov()} de movimento · ${attacksPerTurn()} ataque${attacksPerTurn()>1?'s':''} · cada carta da mão, uma vez<br>Ataque básico: ${heroRange()==1?'adjacente':'linha reta de '+heroRange()+' casas'}<br>${SUBS[h.sub]?`Carta principal: ${CARDS[SUBS[h.sub].main].n} · custo ${CARDS[SUBS[h.sub].main].cost} MP<br>Passiva da classe: ${c.passive}<br>Passiva da subclasse · ${SUBS[h.sub].passive.n}: ${SUBS[h.sub].passive.desc}${h.sub=='cacador'?`<br>Lobo: ATQ ${petStats(h).atk} · ${G.pet&&!G.pet.down?G.pet.hp:0}/${petStats(h).max} PV${G.pet&&G.pet.down?' (caído)':''}`:''}`:`Carta de classe: ${c.skill} · custo ${c.skillCost} MP · ${c.skillRangeText}<br>Passiva: ${c.passive}`}<br>${G.mode=='historia'?`Arco ${G.arc} · ${G.gold} dobrões<br>Salas de combate enfrentadas: ${G.tier} de ${G.maxTier}${minisTotal()?`<br>Guardiões derrotados: ${minisDown()} de ${minisTotal()}`:''}`:`Andar ${G.cy+1} · ${G.gold} dobrões<br>Dificuldade dinâmica: ${(G.heat||0)>0?'+':''}${G.heat||0}`}</div><button onclick="G.back=menu;eq()">Equipamentos</button>`;
 G.modal=`<h2>Menu</h2>${tabs}${body}<button onclick="openRanking()">🏆 Ranking</button><button onclick="openSound()">🔊 Som</button><button onclick="toggleAnim()">Animações: ${fastAnim()?'rápidas':'completas'}</button><button class="soPC" onclick="openControls()">⌨ Controles</button><button onclick="exitRun()">${G.trial?'Sair da dupla':G.mode=='treino'?'Sair do treino':'Voltar à vila'}</button><button onclick="G.modal=null;R()">Fechar</button>`;R();if(G.mtab=='map')centerMap()}
// Mapa inteiro, aberto pelo toque no minimapa. Abre já rolado até a sala em que o jogador está.
function centerMap(){const sc=$('#m .mapScroll'),cur=$('#m .fullmap .cur');if(sc&&cur)sc.scrollLeft=cur.offsetLeft+cur.offsetWidth/2-sc.clientWidth/2}
export function openMap(){if(G&&G.turn=='p'&&!G.modal&&!cutActive()){G.skillPreview=false;G.modal=`<h2>Mapa</h2>${fullMapHTML()}<button onclick="G.modal=null;R()">Fechar</button>`;R();centerMap()}}
// Voltar à vila: a viagem já está salva e continua de onde parou. No meio de uma luta nada é salvo,
// então o jogo avisa antes que a luta recomeça da entrada da sala.
export function exitRun(confirmed){if(!G)return;if(trip()){G.modal=`<h2>Voltar à vila?</h2><p>Os dois param juntos, e o pesadelo fica guardado para continuarem outro dia.${G.es.length?' Esta luta recomeça da entrada da sala.':''}</p><button onclick="duoWant('sai')">Chamar para sair</button><button onclick="menu()">Continuar aqui</button>`;return R()}if(G.party)return quitDuo();if(G.mode=='treino')return endTraining(false);
 if(G.es.length&&!confirmed){G.modal=`<h2>Voltar à vila?</h2><p><small>A viagem fica salva, mas esta luta recomeça da entrada da sala.</small></p><button onclick="exitRun(true)">Voltar à vila</button><button onclick="menu()">Continuar aqui</button>`;return R()}
 saveRun();if(G.mode=='historia')backToVila('porto','praca');else backToVila('casa','cama')}
export function openEq(){if(G&&G.turn=='p'&&!G.modal&&!cutActive()){G.skillPreview=false;G.back=()=>{G.modal=null;R()};eq()}}
$('#menuBtn').addEventListener('click',openMenu);
$('#mmw').addEventListener('click',openMap);

// Opção do jogador: ataques na duração completa (cerca de 1 s) ou rápidos (0,4 dessa duração). Guardada no aparelho (art/hero-anim.js).
export function toggleAnim(){setFastAnim(!fastAnim());menu()}
