// Envio do resultado ao ranking, com fila para quando não há conexão.
import { toast } from './screens/deck.js';
import { PLAYER_NICK } from './screens/nick.js';
import { loadTitleRanking } from './screens/ranking.js';
import { G } from './state.js';
import { $, sleep } from './util.js';

export function makeRunId(){if(globalThis.crypto&&typeof globalThis.crypto.randomUUID==='function')return globalThis.crypto.randomUUID();return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)})}
// ---- Envio ao ranking com fila offline: partidas que não puderam ser enviadas ficam no localStorage
// e são reenviadas (uma por vez) ao abrir o jogo, ao voltar a conexão e após cada envio bem-sucedido.
// O servidor ignora runId repetido, então reenviar nunca duplica partidas.
const PENDING_KEY='shipdeadPendingRuns';
const PENDING_MAX=20;
let flushingRuns=false;
function pendingRuns(){try{const list=JSON.parse(localStorage.getItem(PENDING_KEY)||'[]');return Array.isArray(list)?list:[]}catch(e){return[]}}
function savePendingRuns(list){try{if(list.length)localStorage.setItem(PENDING_KEY,JSON.stringify(list.slice(-PENDING_MAX)));else localStorage.removeItem(PENDING_KEY)}catch(e){}renderPendingStatus()}
export function queueRun(run){savePendingRuns([...pendingRuns().filter(r=>r.runId!==run.runId),run])}
// 'ok' = gravado; 'drop' = recusado (dado inválido, nunca vai passar); 'retry' = sem rede, erro do servidor ou limite de envios.
async function postRun(run){try{const r=await fetch('/api/scores',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(run)});if(r.ok)return'ok';return r.status===400||r.status===413?'drop':'retry'}catch(e){return'retry'}}
function setScoreStatus(text){const el=$('#scoreStatus');if(el)el.textContent=text}
export async function submitRunScore(){if(!G||!PLAYER_NICK)return;const run={runId:G.runId||(G.runId=makeRunId()),nickname:PLAYER_NICK,classId:G.h.classId,cycle:G.cy+1,rooms:G.cleared,level:G.h.level};
 const online=navigator.onLine!==false;let result=online?await postRun(run):'retry';
 if(result==='retry'&&online){await sleep(2000);result=await postRun(run)}
 if(result==='ok'){setScoreStatus('Recorde enviado ao ranking.');flushPendingRuns();return}
 if(result==='drop'){setScoreStatus('O ranking recusou este resultado.');return}
 queueRun(run);setScoreStatus('Sem conexão: resultado guardado neste aparelho e enviado ao ranking quando você voltar a ficar online.')}
export async function flushPendingRuns(){if(flushingRuns||navigator.onLine===false||!pendingRuns().length)return;flushingRuns=true;let sent=0;
 try{for(const run of pendingRuns()){const result=await postRun(run);if(result==='retry')break;savePendingRuns(pendingRuns().filter(r=>r.runId!==run.runId));if(result==='ok')sent++}}finally{flushingRuns=false}
 if(sent){toast('Ranking','Resultados offline enviados ao ranking.');if($('#titleRankRows'))loadTitleRanking()}}
export function renderPendingStatus(){const el=$('#pendingRuns');if(!el)return;const n=pendingRuns().length;el.hidden=!n;el.textContent=n?`${n} resultado${n>1?'s':''} aguardando conexão`:''}
addEventListener('online',flushPendingRuns);
addEventListener('load',flushPendingRuns);
