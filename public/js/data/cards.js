// Cartas de ação e de equipamento. A carta de classe de cada personagem é criada a partir da classe.
import { CLASSES, CLASS_IDS } from './classes.js';

// ===================== CARTAS =====================
// 'skill' = carta de ação: gasta mana, não encerra o turno e só pode ser usada uma por turno. 'equip' = passiva com pró/contra; dura só até o fim do andar (ciclo).
export const CARDS={
 golpe_pesado:{t:'skill',n:'Golpe Pesado',ic:'⚔',cost:2,rar:1,kind:'adj',desc:'Golpeia um inimigo adjacente com 2× ATQ.'},
 passo_rapido:{t:'skill',n:'Passo Rápido',ic:'»',cost:1,rar:1,kind:'self',desc:'+2 de movimento neste turno.'},
 escudo_madeira:{t:'skill',n:'Escudo de Madeira',ic:'▣',cost:1,rar:1,kind:'self',desc:'+2 de armadura até o fim da fase inimiga.'},
 curativo:{t:'skill',n:'Curativo',ic:'+',cost:2,rar:2,kind:'self',desc:'Recupera 40% da vida máxima.'},
 acao_dupla:{t:'skill',n:'Ação Dupla',ic:'✦',cost:2,rar:3,kind:'self',desc:'+1 ataque neste turno.'},
 pirata:{t:'equip',n:'Carta do Pirata',ic:'☠',rar:3,mods:{dmgMult:2,range:-1,hp:-4},pro:'Dano ×2',con:'−1 alcance (mín. 1) e −4 PV máx.'},
 ancora:{t:'equip',n:'Âncora de Ferro',ic:'⚓',rar:2,mods:{red:3,mov:-1},pro:'+3 de redução de dano',con:'−1 movimento (mín. 1)'},
 chapeu:{t:'equip',n:'Chapéu Furado',ic:'♛',rar:1,mods:{hp:8,atk:-1},pro:'+8 PV máx.',con:'−1 ATQ'},
 bussola:{t:'equip',n:'Bússola Torta',ic:'✧',rar:1,mods:{mov:1,hp:-3},pro:'+1 movimento',con:'−3 PV máx.'},
 rum:{t:'equip',n:'Barril de Rum',ic:'◍',rar:2,mods:{atk:2,enemyDie:1},pro:'+2 ATQ',con:'Inimigos somam +1 ao dado de ataque'},
 luneta:{t:'equip',n:'Luneta Partida',ic:'◎',rar:2,mods:{range:1,atk:-1},pro:'+1 alcance',con:'−1 ATQ'},
 coracao:{t:'equip',n:'Coração de Corsário',ic:'♥',rar:2,mods:{healKill:2,mov:-1},pro:'Cura 2 PV ao abater',con:'−1 movimento (mín. 1)'},
 perola:{t:'equip',n:'Pérola Negra',ic:'●',rar:3,mods:{maxMp:2,hp:-4},pro:'+2 MP máx.',con:'−4 PV máx.'}
};
for(const id of CLASS_IDS){const c=CLASSES[id];CARDS['skill_'+id]={t:'skill',cls:id,n:c.skill,ic:'★',cost:c.skillCost,rar:0,desc:c.desc.charAt(0).toUpperCase()+c.desc.slice(1)}} // carta de classe: sempre na mão
