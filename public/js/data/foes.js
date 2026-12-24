// Inimigos, minibosses e o chefe.
import { CONFIG_FOES } from '../config.js';

export const FOES={marujo:{n:'Marujo',s:'marujo',hp:5,atk:2,mov:3,rng:1},craca:{n:'Craca Viva',s:'craca',hp:9,atk:2,mov:2,rng:1},canh:{n:'Canhoneiro',s:'canh',hp:4,atk:2,mov:2,rng:3},capitao:{n:'CAPITÃO!! Vesbend',s:'capitao',hp:60,atk:4,mov:2,rng:1,boss:1},
 // Minibosses (`kind` = que mecânica cada uma tem): a vida e o dano daqui são os do começo; a tabela completa está em CONFIG_MINI.
 midna:{n:'Midna',s:'midna',hp:40,atk:3,mov:2,rng:1,mini:1,kind:'midna'},nayru:{n:'Nayru',s:'nayru',hp:24,atk:2,mov:4,rng:1,mini:1,kind:'nayru'},luna:{n:'Luna',s:'luna',hp:32,atk:3,mov:2,rng:1,mini:1,kind:'luna'},
 // A ilha (Arco 2): os comuns partem dos números dos do navio; as minibosses XABLAU!! têm a mecânica da original e um ataque em área.
 diabrete:{n:'Diabrete de Brasa',s:'diabrete',hp:5,atk:2,mov:3,rng:1},casca:{n:'Casca-Viva',s:'casca',hp:9,atk:2,mov:2,rng:1},salamandra:{n:'Salamandra',s:'salamandra',hp:4,atk:2,mov:2,rng:3,shot:'bolaFogo'},
 // A chefe da ilha: a única unidade de 4 casas (size 2). Vida e dano fechados pela simulação, com o herói usando duas poções.
 fenix:{n:'Minsay, a Fênix',s:'fenix',hp:420,atk:5,mov:0,rng:1,boss:1,size:2,kind:'fenix'},
 midnaX:{n:'Midna XABLAU!!',s:'midnaX',hp:150,atk:6,mov:2,rng:1,mini:1,kind:'midna',xablau:1},nayruX:{n:'Nayru XABLAU!!',s:'nayruX',hp:120,atk:5,mov:4,rng:1,mini:1,kind:'nayru',xablau:1},lunaX:{n:'Luna XABLAU!!',s:'lunaX',hp:130,atk:6,mov:2,rng:1,mini:1,kind:'luna',xablau:1}};
for(const k in CONFIG_FOES)Object.assign(FOES[k],CONFIG_FOES[k]); // aplica mov/acc/bounty configuráveis
export const MINI_IDS=Object.keys(FOES).filter(k=>FOES[k].mini&&!FOES[k].xablau);
export const XABLAU_IDS=Object.keys(FOES).filter(k=>FOES[k].xablau);
// Quem ocupa na ilha o papel de cada inimigo comum do navio.
export const ISLE_FOE={marujo:'diabrete',craca:'casca',canh:'salamandra'};
