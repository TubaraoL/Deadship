// Progresso salvo no aparelho: por personagem e, em cada um, uma gaveta por modo de jogo (ver chars.js).
import { emptyChar, normalizeStore } from './chars.js';
import { makeRunId } from './ranking.js';
import { PLAYER_NICK } from './screens/nick.js';
import { G } from './state.js';
import { keepTrip } from './trip.js';

// ---- Progresso salvo (só neste aparelho). `arcade` e `historia` de readStore() são as gavetas do personagem em uso;
// `me` é ele inteiro (melhorias, dobrões negros, provisões). 'arcade' guarda a viagem em andamento; 'historia', viagem, checkpoint e status.
// A viagem é gravada FORA de combate (ao entrar na sala, ao limpá-la e em compras, equipamentos, descanso, cartas e melhorias).
// Fechar o jogo no meio de uma luta volta à entrada da sala. Só entram os campos de RUN_KEYS: inimigos, portas,
// Sets, janelas e efeitos são recriados por enter() ao continuar.
// Mudança incompatível no formato: aumente SAVE_VERSION (a viagem antiga é descartada com aviso). Campo novo não precisa: recebe o valor padrão de freshState().
const SAVE_KEY='shipdeadSave';
const SAVE_VERSION=1;
export const MODES=['historia','arcade'];
export const MODE_NAMES={historia:'História',arcade:'Arcade'};
const RUN_KEYS=['h','rooms','cur','side','cy','gold','inv','pots','rel','pendingUps','pendingLv','stealthArmed','shield','heat','hand','own','log','cleared','runId','bossDone','arc','tier','maxTier','loot','bossLoot','dieUp','miniSeq','penaSpent','breath','pet'];
export const SAVE_LOST='Sua viagem anterior não pôde ser recuperada após a atualização.';
export let saveNotice='';
function withMe(s){const me=(s.char&&s.chars[s.char])||emptyChar();return{...s,me,arcade:me.arcade,historia:me.historia}}
function put(s){try{localStorage.setItem(SAVE_KEY,JSON.stringify(s))}catch(e){}}
export function writeStore(s){const{me,arcade,historia,...rest}=s;put(rest.char?{...rest,chars:{...rest.chars,[rest.char]:{...me,arcade,historia}}}:rest)}
export function readStore(){let raw=null,old=null;try{raw=localStorage.getItem(SAVE_KEY)}catch(e){}try{old=JSON.parse(raw)}catch(e){}
 if(raw&&(!old||typeof old!='object'||old.v!==SAVE_VERSION)){if(!old||typeof old!='object'||old.arcade?.run||old.historia?.run)saveNotice=SAVE_LOST; // ilegível ou de versão incompatível: descarta sem travar a abertura
  old=null;put(normalizeStore(null,SAVE_VERSION))}
 return withMe(normalizeStore(old,SAVE_VERSION))}
// Troca o personagem em uso. O que o outro tem continua guardado.
export function useChar(id){const{me,arcade,historia,...s}=readStore();if(s.char===id)return;put({...s,char:id,chars:{...s.chars,[id]:s.chars[id]||emptyChar()}})}
// Muda uma parte do progresso: `fn` recebe o que readStore() devolve, e o resultado é gravado.
export function change(fn){const s=readStore();fn(s);writeStore(s);return s}
export const savedRun=mode=>{const d=readStore()[mode];return d&&d.run&&typeof d.run=='object'?d.run:null};
export function saveRun(force){if(G&&G.party){if(!G.guest&&!G.trial)keepTrip(force);return}if(!G||G.over||!MODES.includes(G.mode)||(G.es.length&&!force))return;const run={};for(const k of RUN_KEYS)run[k]=G[k];const s=readStore();s[G.mode].run=run;s.last=G.mode;writeStore(s)}
export function clearRun(mode){const s=readStore();if(s[mode])s[mode].run=null;writeStore(s)}
export const runPayload=run=>({runId:run.runId||makeRunId(),nickname:PLAYER_NICK,classId:run.h.classId,cycle:run.cy+1,rooms:run.cleared,level:run.h.level});
export const setSaveNotice=v=>{saveNotice=v};
