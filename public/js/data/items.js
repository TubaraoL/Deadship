// Itens de loja, consumíveis e relíquias.
import { CONFIG_MANA } from '../config.js';
import { classOpen } from './classes.js';
import { ITEMS, ITEM_ART } from './item-list.js';

export const RELICS=[
{n:'Coração de Âncora',i:'⚓',d:'+4 vida máx.',f:u=>{u.max+=4;u.hp+=4}},
{n:'Dente de Tubarão',i:'🦈',d:'+1 ataque',f:u=>u.atk++},
{n:'Barril de Rum',i:'🛢️',d:'+8 vida máx.',f:u=>{u.max+=8;u.hp+=8}},
{n:'Pele de Craca',i:'🐚',d:'+1 redução de dano',f:u=>{u.red++}},
{n:'Bandana do Capitão',i:'🏴‍☠️',d:'+1 ataque e +2 vida máx.',f:u=>{u.atk++;u.max+=2;u.hp+=2}}];
export const SLN={w:'Arma',a:'Armadura',t:'Amuleto',b:'Bota'};
export const SLOTS=['w','a','t','b'];
export const SLN_PLURAL={w:'Armas',a:'Armaduras',t:'Amuletos',b:'Botas'};
export const MK={atk:'ATQ',max:'Vida',red:'Redução',mov:'Movimento',maxMp:'MP máx.',healKill:'cura ao abater',range:'alcance',revive:'% da vida ao renascer'};
// A Pena da Fênix: só vem do Selo rompido de primeira (ver fenix.js). Nunca é sorteada nem entregue por chefe.
export const PENA='Pena da Fênix';
// A lista de itens e os ícones vêm do Ateliê (npm run atelie:itens).
export { ITEMS, ITEM_ART };
export const ITEM_BY_NAME=Object.fromEntries(ITEMS.map(it=>[it.n,it]));
// O item serve para este herói? Item sem dono serve para todos. As classes que não estão abertas (viagens antigas) usam tudo.
export const itemFits=(it,h)=>{const c=ITEM_BY_NAME[it.n]?.cls;return !c||c==h.classId||!classOpen(h.classId)};
export const RUM={n:'Garrafa de Rum',ic:'🍾',heal:1,p:14};
export const HP_POTION={n:'Poção de Vida',ic:'♥',sp:'pocaoVida',potion:'hp',healPct:.4,p:18};
export const MP_POTION={n:'Poção de Mana',ic:'◆',sp:'pocaoMana',potion:'mp',restore:CONFIG_MANA.potion,p:18};
export const mdesc=it=>it.heal?'Cura 40% da vida':Object.entries(it.m).map(([k,v])=>k=='revive'?`renasce uma vez com ${v}% da vida (recarrega no descanso ou num andar novo)`:`+${v} ${MK[k]}`).join(', ');
