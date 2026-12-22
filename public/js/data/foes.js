// Inimigos, minibosses e o chefe.
import { CONFIG_FOES } from '../config.js';

export const FOES={marujo:{n:'Marujo',s:'marujo',hp:5,atk:2,mov:3,rng:1},craca:{n:'Craca Viva',s:'craca',hp:9,atk:2,mov:2,rng:1},canh:{n:'Canhoneiro',s:'canh',hp:4,atk:2,mov:2,rng:3},capitao:{n:'CAPITÃO!! Vesbend',s:'capitao',hp:40,atk:4,mov:2,rng:1,boss:1},
 // Minibosses: a vida e o dano daqui são os do começo; a tabela completa está em CONFIG_MINI.
 midna:{n:'Midna',s:'midna',hp:20,atk:3,mov:2,rng:1,mini:1},nayru:{n:'Nayru',s:'nayru',hp:12,atk:2,mov:4,rng:1,mini:1},luna:{n:'Luna',s:'luna',hp:16,atk:3,mov:2,rng:1,mini:1}};
for(const k in CONFIG_FOES)Object.assign(FOES[k],CONFIG_FOES[k]); // aplica mov/acc/bounty configuráveis
export const MINI_IDS=Object.keys(FOES).filter(k=>FOES[k].mini);
