// Progresso salvo no aparelho: uma gaveta por modo de jogo.
import { makeRunId } from './ranking.js';
import { PLAYER_NICK } from './screens/nick.js';
import { G } from './state.js';

// ---- Progresso salvo (só neste aparelho): uma gaveta por modo de jogo.
// 'arcade' guarda a viagem em andamento; 'historia' já reserva viagem, checkpoint do arco e status acumulados.
// A viagem é gravada FORA de combate (ao entrar na sala, ao limpá-la e em compras, equipamentos, descanso, cartas e melhorias).
// Fechar o jogo no meio de uma luta volta à entrada da sala. Só entram os campos de RUN_KEYS: inimigos, portas,
// Sets, janelas e efeitos são recriados por enter() ao continuar.
// Mudança incompatível no formato: aumente SAVE_VERSION (a viagem antiga é descartada com aviso). Campo novo não precisa: recebe o valor padrão de freshState().
const SAVE_KEY='shipdeadSave';
const SAVE_VERSION=1;
export const MODES=['historia','arcade'];
export const MODE_NAMES={historia:'História',arcade:'Arcade'};
const RUN_KEYS=['h','rooms','cur','side','cy','gold','inv','pots','rel','pendingUps','pendingLv','stealthArmed','shield','heat','hand','own','log','cleared','runId','bossDone','arc','tier','maxTier','loot','bossLoot','dieUp','miniSeq','penaSpent','pet'];
export const SAVE_LOST='Sua viagem anterior não pôde ser recuperada após a atualização.';
export let saveNotice='';
const emptyStore=()=>({v:SAVE_VERSION,last:'arcade',arcade:{run:null},historia:{run:null,checkpoint:null,status:null}});
export function writeStore(s){try{localStorage.setItem(SAVE_KEY,JSON.stringify(s))}catch(e){}}
export function readStore(){let raw=null;try{raw=localStorage.getItem(SAVE_KEY)}catch(e){}if(!raw)return emptyStore();
 let old=null;try{old=JSON.parse(raw)}catch(e){}
 if(old&&typeof old=='object'&&old.v===SAVE_VERSION){const b=emptyStore();return{...b,...old,arcade:{...b.arcade,...old.arcade},historia:{...b.historia,...old.historia}}}
 if(!old||typeof old!='object'||old.arcade?.run||old.historia?.run)saveNotice=SAVE_LOST; // ilegível ou de versão incompatível: descarta sem travar a abertura
 const fresh=emptyStore();writeStore(fresh);return fresh}
export const savedRun=mode=>{const d=readStore()[mode];return d&&d.run&&typeof d.run=='object'?d.run:null};
export function saveRun(force){if(!G||G.over||!G.mode||(G.es.length&&!force))return;const run={};for(const k of RUN_KEYS)run[k]=G[k];const s=readStore();s[G.mode].run=run;s.last=G.mode;writeStore(s)}
export function clearRun(mode){const s=readStore();if(s[mode])s[mode].run=null;writeStore(s)}
export const runPayload=run=>({runId:run.runId||makeRunId(),nickname:PLAYER_NICK,classId:run.h.classId,cycle:run.cy+1,rooms:run.cleared,level:run.h.level});
export const setSaveNotice=v=>{saveNotice=v};
