// Itens de loja, consumíveis e relíquias.
import { CONFIG_MANA } from '../config.js';
import { classOpen } from './classes.js';
import { BASE_ART, BASE_ITEMS } from './item-list.js';
import { WEAPONS, WEAPON_ART, WEAPON_PATCH } from './weapon-list.js';

export const RELICS=[
{n:'Coração de Âncora',i:'⚓',d:'+4 vida máx.',f:u=>{u.max+=4;u.hp+=4}},
{n:'Dente de Tubarão',i:'🦈',d:'+1 ataque',f:u=>u.atk++},
{n:'Barril de Rum',i:'🛢️',d:'+8 vida máx.',f:u=>{u.max+=8;u.hp+=8}},
{n:'Pele de Craca',i:'🐚',d:'+1 redução de dano',f:u=>{u.red++}},
{n:'Bandana do Capitão',i:'🏴‍☠️',d:'+1 ataque e +2 vida máx.',f:u=>{u.atk++;u.max+=2;u.hp+=2}}];
export const SLN={w:'Arma',a:'Armadura',t:'Amuleto',b:'Bota'};
export const SLOTS=['w','a','t','b'];
export const SLN_PLURAL={w:'Armas',a:'Armaduras',t:'Amuletos',b:'Botas'};
export const MK={atk:'ATQ',max:'Vida',red:'Redução',mov:'Movimento',healKill:'cura ao abater',range:'alcance',revive:'% da vida ao renascer',
 carta:'de dano das cartas',contra:'de dano no contra-ataque',abre:'de dano no primeiro golpe da sala',ferido:'de dano em inimigo com metade da vida ou menos',
 perto:'de dano em inimigo encostado',escudo:'de escudo no começo da sala',limpa:'de vida ao limpar a sala',ouro:'dobrões por sala'};
// A Pena da Fênix: só vem do Selo rompido de primeira (ver fenix.js). Nunca é sorteada nem entregue por chefe.
export const PENA='Pena da Fênix';
// A lista de itens e os ícones vêm do Ateliê: armaduras, amuletos, botas e as armas de antes do catálogo (npm run atelie:itens) e as armas do
// catálogo (npm run atelie:armas), que também dá tipo, elemento e efeito às de antes.
export const ITEMS=[...BASE_ITEMS.map(it=>WEAPON_PATCH[it.n]?{...it,...WEAPON_PATCH[it.n]}:it),...WEAPONS];
export const ITEM_ART={...BASE_ART,...WEAPON_ART};
export const ITEM_BY_NAME=Object.fromEntries(ITEMS.map(it=>[it.n,it]));
// O item serve para este herói? Item sem dono serve para todos. As classes que não estão abertas (viagens antigas) usam tudo.
export const itemFits=(it,h)=>{const c=ITEM_BY_NAME[it.n]?.cls;return !c||c==h.classId||!classOpen(h.classId)};
// E pode cair para ele? Com a subclasse escolhida, as armas feitas para a outra deixam de aparecer. Usar, ele ainda pode.
export const itemDrops=(it,h)=>itemFits(it,h)&&(!it.sub||!h.sub||it.sub==h.sub);
export const RUM={n:'Garrafa de Rum',ic:'🍾',heal:1,p:14};
export const HP_POTION={n:'Poção de Vida',ic:'♥',sp:'pocaoVida',potion:'hp',healPct:.4,p:18};
export const MP_POTION={n:'Poção de Mana',ic:'◆',sp:'pocaoMana',potion:'mp',restore:CONFIG_MANA.potion,p:18};
export const mdesc=it=>it.heal?'Cura 40% da vida':Object.entries(it.m).map(([k,v])=>k=='revive'?`renasce uma vez com ${v}% da vida (recarrega no descanso ou num andar novo)`:`+${v} ${MK[k]}`).join(', ');
// O efeito próprio das armas fortes e épicas, para pôr depois de mdesc. `fxOf` lê a lista de hoje, e não a cópia que a viagem salva guardou.
export const fxOf=it=>ITEM_BY_NAME[it.n]?.fx||null;
export const fxHTML=it=>{const f=fxOf(it);return f?`<span class="wfx"><b>${f[0]}:</b> ${f[1]}</span>`:''};
