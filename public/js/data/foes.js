// Inimigos e o chefe.
import { CONFIG_FOES } from '../config.js';

export const FOES={marujo:{n:'Marujo',s:'marujo',hp:5,atk:2,mov:3,rng:1},craca:{n:'Craca Viva',s:'craca',hp:9,atk:2,mov:2,rng:1},canh:{n:'Canhoneiro',s:'canh',hp:4,atk:2,mov:2,rng:3},capitao:{n:'CAPITÃO!! Vesbend',s:'capitao',hp:40,atk:4,mov:2,rng:1,boss:1}};
for(const k in CONFIG_FOES)Object.assign(FOES[k],CONFIG_FOES[k]); // aplica mov/acc/bounty configuráveis
