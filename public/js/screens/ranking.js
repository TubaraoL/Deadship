// Ranking na tela (o mural da praça e o menu): lista completa e comparação por classe.
import { heroSprite } from '../art/canvas.js';
import { CLASSES, CLASS_IDS } from '../data/classes.js';
import { R } from './hud.js';
import { showTitle } from './title.js';
import { G } from '../state.js';
import { $ } from '../util.js';
import { V } from '../vila.js';
import { renderPendingStatus } from '../ranking.js';
import { closeWin } from './vila.js';

let rankingReturnModal=null;
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function rankEntriesHTML(entries){return entries.map((e,i)=>{const klass=CLASSES[e.classId]?.n||e.classId;return `<div class="rank-row"><span>${i+1}</span><canvas class="rank-avatar" width="32" height="32" data-class="${escapeHTML(e.classId)}" aria-label="Personagem ${escapeHTML(klass)}"></canvas><span><b>${escapeHTML(e.nickname)}</b><small>${escapeHTML(klass)}</small></span><strong>Andar ${Number(e.cycle)||0}</strong><small>${Number(e.rooms)||0} salas limpas · Nv ${Number(e.level)||0}</small></div>`}).join('')}
function paintRankSprites(root){root.querySelectorAll('.rank-avatar,.class-chart-avatar').forEach(c=>{const id=c.dataset.class;if(!CLASSES[id])return;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(heroSprite({classId:id,eq:{}}),0,0,c.width,c.height)})}
function classStatsHTML(stats){
 if(!Array.isArray(stats)||!stats.some(s=>Number(s?.runs)>0))return '';
 const colors={warrior:'#e59d43',mage:'#56c7e8',archer:'#75c86a',assassin:'#b27aff',bard:'#f2d230',ladino:'#8fb0b0'};
 const ids=CLASS_IDS.filter(id=>stats.some(s=>s.classId===id&&Number(s.runs)>0));
 const bestByClass=ids.map(id=>Number(stats.find(s=>s.classId===id)?.bestCycle)||0),maxBest=Math.max(1,...bestByClass);
 const rows=ids.map(id=>{const s=stats.find(x=>x.classId===id),runs=Number(s?.runs)||0,best=Number(s?.bestCycle)||0,avg=Number(s?.avgCycle)||0,name=CLASSES[id]?.n||id;
  const width=best?Math.max(5,best/maxBest*100):0,avgPos=avg?Math.min(100,avg/maxBest*100):0,color=colors[id]||'#f2d230';
  const title=`${name}: andar mais alto ${best}, média de ${avg.toFixed(1)} andares, ${runs} partidas`;
  return `<div class="class-chart-row" title="${escapeHTML(title)}"><canvas class="class-chart-avatar" width="32" height="32" data-class="${escapeHTML(id)}" aria-label="Classe ${escapeHTML(name)}"></canvas><span class="class-chart-label"><b>${escapeHTML(name)}</b><small>${runs} partidas · média ${avg.toFixed(1)} andares</small></span><span class="class-chart-track" role="img" aria-label="${escapeHTML(title)}"><i style="width:${width.toFixed(1)}%;--bar-color:${color}"></i>${avg?`<b class="class-chart-average" style="left:${avgPos.toFixed(1)}%"></b>`:''}</span><strong class="class-chart-best">${best?`${best}º`:'—'}</strong></div>`}).join('');
 return `<h3>Andar mais alto por classe</h3><p class="classChartLegend">Barra = melhor andar · traço branco = média de andares · número à direita = andar máximo.</p><div class="class-chart">${rows}</div>`
}
export function openRanking(){rankingReturnModal=G?G.modal:null;const shell=`<h2>Ranking global · melhores viagens</h2><p><small>Um recorde por Nick; andar mais alto, salas limpas e nível. Personagem mostrado em pixel art.</small></p><small id="pendingRuns" hidden></small><div id="rankRows" class="rankRows"><small>Carregando ranking completo…</small></div><div id="rankClassStats" class="rankClassStats"><small>Carregando comparação de andares…</small></div><small id="rankCount"></small><button onclick="closeRanking()">Voltar</button>`;if(G){G.modal=shell;R()}else{$('#m').innerHTML=`<div class="card">${shell}</div>`;$('#m').hidden=false}renderPendingStatus();fetch('/api/leaderboard?all=1',{cache:'no-store'}).then(async r=>{if(!r.ok)throw new Error('ranking indisponível');return r.json()}).then(data=>{const rows=$('#rankRows'),stats=$('#rankClassStats'),count=$('#rankCount');if(stats){stats.innerHTML=classStatsHTML(data.classStats||[]);paintRankSprites(stats)};if(rows){rows.innerHTML=data.entries.length?rankEntriesHTML(data.entries):'';paintRankSprites(rows)}if(count){const total=Number(data.total??data.entries.length);count.textContent=!total?'':data.truncated?`Exibindo ${data.entries.length} de ${total} recordes (limite de segurança).`:`${total} recordes no ranking global.`}}).catch(()=>{const rows=$('#rankRows'),stats=$('#rankClassStats');if(rows)rows.innerHTML='<small>Ranking temporariamente indisponível. Tente novamente mais tarde.</small>';if(stats)stats.innerHTML='<small>Estatísticas temporariamente indisponíveis.</small>'})}
export function closeRanking(){if(G){G.modal=rankingReturnModal||null;R()}else if(V)closeWin();else showTitle()}
