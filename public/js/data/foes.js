// Inimigos, minibosses e o chefe.
import { CONFIG_FOES } from '../config.js';

export const FOES={marujo:{n:'Marujo Esqueleto',s:'marujo',hp:5,atk:2,mov:3,rng:1},craca:{n:'Craca Viva',s:'craca',hp:9,atk:2,mov:2,rng:1},canh:{n:'Canhoneiro',s:'canh',hp:4,atk:2,mov:2,rng:3},capitao:{n:'CAPITÃO!! Vesbend',s:'capitao',hp:95,atk:4,mov:2,rng:1,boss:1},
 // Os seis do navio (29/12/2026). `kind` = a habilidade, em crew.js; `grow` = quanto da vida e do ATQ que o ponto do arco soma chega a ele;
 // `xp` = quanto vale em XP (1 = um inimigo comum); `keep` = a distância que tenta manter do herói. O Canhoneiro saiu do sorteio e só existe em viagens salvas antes disto.
 atirador:{n:'Atirador Caolho',s:'atirador',hp:4,atk:2,mov:1,rng:3},
 barril:{n:'Barril Amaldiçoado',s:'barrilMau',hp:12,atk:3,mov:1,rng:1,kind:'barril',xp:1.5},
 naufragado:{n:'Naufragado',s:'naufragado',hp:11,atk:2,mov:1,rng:1,kind:'naufragado',shot:'peixe',xp:1.5},
 rato:{n:'Rato',s:'rato',hp:4,atk:1,mov:2,rng:1,kind:'rato',grow:[.6,.6],xp:.5},
 enxame:{n:'Enxame de Ratos',s:'enxame',hp:6,atk:4,mov:2,rng:1,kind:'enxame',xp:1},
 praga:{n:'Praga Amaldiçoada',s:'praga',hp:9,atk:5,mov:1,rng:1,kind:'praga',xp:1.5},
 sereia:{n:'Sereia de Proa',s:'sereia',hp:10,atk:2,mov:1,rng:1,kind:'sereia',keep:3,xp:1},
 papagaio:{n:'Papagaio Espectral',s:'papagaio',hp:7,atk:1,mov:2,rng:1,kind:'papagaio',keep:3,xp:1},
 // Os sete da ilha (29/12/2026), do folclore, com as habilidades em isle.js. A Vespa só sai da Colmeia. `fixed` = não ganha o movimento a mais do História.
 onca:{n:'Onça de Cinza',s:'onca',hp:4,atk:2,mov:2,rng:1,kind:'onca'},
 mula:{n:'Mula sem Cabeça',s:'mula',hp:13,atk:4,mov:1,rng:1,kind:'mula',xp:1.5},
 colmeia:{n:'Colmeia Andante',s:'colmeia',hp:9,atk:1,mov:1,rng:1,kind:'colmeia',xp:2},
 vespa:{n:'Vespa',s:'vespa',hp:2,atk:1,mov:3,rng:1,kind:'vespa',grow:[.1,.3],xp:0},
 boitata:{n:'Filhote de Boitatá',s:'boitata',hp:8,atk:7,mov:4,rng:1,kind:'boitata',grow:[.7,1],fixed:1,xp:1},
 saci:{n:'Saci Fagulha',s:'saci',hp:4,atk:1,mov:2,rng:3,kind:'saci',shot:'faisca',xp:1},
 curupira:{n:'Curupira',s:'curupira',hp:8,atk:3,mov:1,rng:1,kind:'curupira',keep:3,xp:1},
 maeOuro:{n:'Mãe-do-Ouro',s:'maeOuro',hp:12,atk:1,mov:1,rng:1,kind:'maeOuro',keep:3,xp:1},
 // Minibosses (`kind` = que mecânica cada uma tem): a vida e o dano daqui são os do começo; a tabela completa está em CONFIG_MINI.
 midna:{n:'Midna',s:'midna',hp:64,atk:3,mov:2,rng:1,mini:1,kind:'midna'},nayru:{n:'Nayru',s:'nayru',hp:52,atk:2,mov:4,rng:1,mini:1,kind:'nayru'},luna:{n:'Luna',s:'luna',hp:54,atk:3,mov:2,rng:1,mini:1,kind:'luna'},
 // A ilha (Arco 2): os comuns partem dos números dos do navio; as minibosses XABLAU!! têm a mecânica da original e um ataque em área.
 diabrete:{n:'Diabrete de Brasa',s:'diabrete',hp:5,atk:2,mov:3,rng:1},casca:{n:'Casca-Viva',s:'casca',hp:9,atk:2,mov:2,rng:1},salamandra:{n:'Salamandra',s:'salamandra',hp:4,atk:2,mov:2,rng:3,shot:'bolaFogo'},
 // A chefe da ilha: a única unidade de 4 casas (size 2). Vida e dano fechados pela viagem inteira no simulador (Fase 7).
 fenix:{n:'Minsay, a Fênix',s:'fenix',hp:620,atk:5,mov:0,rng:1,boss:1,size:2,kind:'fenix'},
 midnaX:{n:'Midna XABLAU!!',s:'midnaX',hp:300,atk:6,mov:2,rng:1,mini:1,kind:'midna',xablau:1},nayruX:{n:'Nayru XABLAU!!',s:'nayruX',hp:260,atk:5,mov:4,rng:1,mini:1,kind:'nayru',xablau:1},lunaX:{n:'Luna XABLAU!!',s:'lunaX',hp:270,atk:6,mov:2,rng:1,mini:1,kind:'luna',xablau:1}};
for(const k in CONFIG_FOES)Object.assign(FOES[k],CONFIG_FOES[k]); // aplica mov/acc/bounty configuráveis
export const MINI_IDS=Object.keys(FOES).filter(k=>FOES[k].mini&&!FOES[k].xablau);
export const XABLAU_IDS=Object.keys(FOES).filter(k=>FOES[k].xablau);
