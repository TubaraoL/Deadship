// Itens de loja, consumíveis e relíquias.

export const RELICS=[
{n:'Coração de Âncora',i:'⚓',d:'+4 vida máx.',f:u=>{u.max+=4;u.hp+=4}},
{n:'Dente de Tubarão',i:'🦈',d:'+1 ataque',f:u=>u.atk++},
{n:'Barril de Rum',i:'🛢️',d:'+8 vida máx.',f:u=>{u.max+=8;u.hp+=8}},
{n:'Pele de Craca',i:'🐚',d:'+1 redução de dano',f:u=>{u.red++}},
{n:'Bandana do Capitão',i:'🏴‍☠️',d:'+1 ataque e +2 vida máx.',f:u=>{u.atk++;u.max+=2;u.hp+=2}}];
export const SLN={w:'Arma',a:'Armadura',t:'Amuleto'};
export const MK={atk:'ATQ',max:'Vida',red:'Redução'};
export const ITEMS=[
{n:'Faca de Cozinha',sl:'w',ic:'🔪',m:{atk:1},p:12},{n:'Sabre Enferrujado',sl:'w',ic:'🗡️',m:{atk:2},p:26},{n:'Cutelo do Capitão',sl:'w',ic:'⚔️',m:{atk:3},p:45},
{n:'Colete Remendado',sl:'a',ic:'🦺',m:{max:3},p:12},{n:'Casaco de Oficial',sl:'a',ic:'🧥',m:{max:6},p:26},{n:'Capa de Névoa',sl:'a',ic:'🥼',m:{max:4,red:1},p:45},
{n:'Bússola Quebrada',sl:'t',ic:'🧭',m:{red:1},p:24},{n:'Amuleto de Coral',sl:'t',ic:'🪸',m:{max:5},p:20},{n:'Dobrão Amaldiçoado',sl:'t',ic:'🪙',m:{atk:1,max:2},p:42}];
export const RUM={n:'Garrafa de Rum',ic:'🍾',heal:1,p:14};
export const HP_POTION={n:'Poção de Vida',ic:'♥',potion:'hp',healPct:.4,p:18};
export const MP_POTION={n:'Poção de Mana',ic:'◆',potion:'mp',restore:3,p:18};
export const mdesc=it=>it.heal?'Cura 40% da vida':Object.entries(it.m).map(([k,v])=>`+${v} ${MK[k]}`).join(', ');
