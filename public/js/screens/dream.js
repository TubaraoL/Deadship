// Pesadelos unidos: o que é só da viagem da dupla nas telas. A entrada pela cama, os dois antes de dormir, o que um pede ao outro e o fim.
// As regras da viagem ficam em trip.js; criar a sala, digitar o código, esperar quem caiu e as placas são de screens/duo.js.
import { itemIconHTML } from '../art/canvas.js';
import { CLASSES } from '../data/classes.js';
import { ITEM_BY_NAME } from '../data/items.js';
import { SUBS } from '../data/subclasses.js';
import { leave, session, sleepTogether } from '../duo.js';
import { bringHome } from '../forge.js';
import { roomName } from '../map.js';
import { sheet, trip } from '../party.js';
import { change, readStore } from '../save.js';
import { snd } from '../sound.js';
import { G, placeText } from '../state.js';
import { bagOf, passes, savedTrip, unwant, want } from '../trip.js';
import { codeHTML, codeKey, create, enter, leaveRoom, show } from './duo.js';
import { toast } from './deck.js';
import { R } from './hud.js';
import { interact } from './shop.js';
import { PLAYER_NICK } from './nick.js';
import { backToVila, btn, payDream, pearlText, wakeUp } from './vila.js';

export function exitDream(n, woke) { leave(); if (n == null) return backToVila('casa', 'cama'); wakeUp(n, woke); }
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), nick = () => PLAYER_NICK || 'Marujo';
export const myBag = () => { const s = readStore(); return bagOf(s.me, s.char); };

// Um herói antes de dormir. `h` = a ficha guardada; sem ela, o que ele leva da vila.
function sleeper(name, bag, h) {
  const gear = (h ? Object.values(h.eq) : bag.gear).map((it) => ITEM_BY_NAME[it?.n]).filter(Boolean), cls = h ? h.classId : bag.cls;
  return `<div class="duoHero"><canvas width="96" height="96" data-hero='${JSON.stringify({ classId: cls, eq: Object.fromEntries(gear.map((it) => [it.sl, { n: it.n }])) })}'></canvas><b class="nk">${esc(name)}</b><small>${CLASSES[cls].n}${h?.sub ? '<br>' + SUBS[h.sub].n : ''}${h ? `<br>Nv ${h.level}` : ''}</small><div class="kit">${gear.map(itemIconHTML).join('')}</div></div>`;
}
const summary = (run) => `andar ${run.cy + 1} · ${run.cleared} sala${run.cleared === 1 ? '' : 's'} limpa${run.cleared === 1 ? '' : 's'}`;
export function dreamEntry(error = '') {
  const run = savedTrip(), me = run ? run.party[run.me] : null;
  show(`<h2>Pesadelos unidos</h2><p>Você e um amigo no mesmo pesadelo, cada um na sua cama. Ele só acaba quando os dois caem ou dormem num andar seguro.</p>${error ? `<p class="warn">${error}</p>` : ''}<div class="duoPair one">${sleeper(nick(), myBag(), me?.h)}</div>
${run ? `<p>Guardado com <b class="ac">${esc(run.nicks[1 - run.me])}</b><small class="runSummary">${summary(run)}</small></p>` : ''}${btn('cria', 'Criar sala', { cls: 'prim' })}<p class="or"><small>ou entre na sala ${run ? 'dele' : 'do seu amigo'}</small></p>${codeHTML()}${run ? btn('acaba', 'Encerrar este pesadelo') : ''}${btn('volta', 'Voltar')}`, { cria: create, entra: enter, volta: leaveRoom, acaba: () => show(`<h2>Encerrar o pesadelo?</h2><p>${endText(run.nicks[1 - run.me])}</p>${btn('sim', 'Encerrar')}${btn('nao', 'Voltar')}`, { sim: () => { giveUp(); dreamEntry(); }, nao: () => dreamEntry() }) }); codeKey();
}
// Encerrar sozinho, sem o parceiro: na cama, com um pesadelo guardado, ou quando a conexão dele não volta. Quando ele abrir a sala de novo, recebe a parte dele.
export const endText = (name) => `Ele acaba aqui para você e para ${esc(name)}, e cada um fica com os seus dobrões negros. As peças que vocês levaram ficam lá.`;
export function giveUp() { const run = savedTrip(); if (!run) return; const n = payDream(run, true); forget(run.runId); if (n) { snd('vila-perolas'); toast('Dobrões negros', `Você guarda ${pearlText(n)}.`); } }
// Os dois se acharam. Continuam a viagem que têm guardada, ou começam uma nova se nenhum dos dois tem uma.
export function dreamLobby() {
  const s = session(), run = s.saved, his = s.other, name = esc(his.nick), back = (t) => { leave(); dreamEntry(t); };
  if (run && his.done.includes(run.runId)) { const n = payDream(run, true); forget(run.runId); return back(`O pesadelo guardado já tinha acabado no aparelho de ${name}. Você fica com ${pearlText(n)}.`); }
  if (run && run.runId !== his.run?.id) return back(`Seu pesadelo guardado é com ${esc(run.nicks[1 - run.me])}, e só continua com quem começou.`);
  if (!run && his.run && !readStore().me.dupla.done.includes(his.run.id)) return back(`${name} tem um pesadelo guardado com outra pessoa, ou com outro personagem seu.`);
  if (!run && his.run) return back(`O pesadelo que ${name} guardava já tinha acabado aqui. Entrem na sala de novo para começar outro.`);
  const h = (i) => run?.party[i ? 1 - run.me : run.me].h;
  show(`<h2>Pesadelos unidos</h2><div class="duoPair">${sleeper(s.nick, s.bag, h(0))}<b class="mais">+</b>${sleeper(his.nick, his.bag, h(1))}</div><p>${run ? `O pesadelo de vocês continua:<small class="runSummary">${summary(run)}</small>` : 'Um navio sem fim, com inimigos à altura de dois.'}</p>`, {
    dorme: () => { snd('vila-cama'); sleepTogether(); }, sai: () => { leave(); dreamEntry(); },
  }, (s.role === 'host' ? btn('dorme', run ? 'Continuar o pesadelo' : 'Dormir', { cls: 'prim' }) : `<p class="dots">Esperando ${name} apagar a luz</p>`) + btn('sai', 'Sair da sala'));
}

// ---- o que um pede ao outro ----
export function duoWant(k) { G.modal = null; want(k); R(); }
const roomTo = (k) => { const r = G.rooms[k.slice(6)]; return !r ? 'a próxima sala' : { fight: 'uma sala de combate', double: 'uma sala dupla', shop: 'a loja', rest: 'o descanso', start: 'a entrada' }[r.t] || esc(roomName(r)); };
export function askHTML() {
  const w = trip() && !G.over && G.want; if (!w) return ''; const he = 1 - G.who, name = esc(G.party[he].nick || 'Seu parceiro'), b = (go, t, cls = '') => `<button type="button" onclick="dreamGo('${go}')"${cls ? ` class="${cls}"` : ''}>${t}</button>`;
  const his = w[he], mine = w[G.who];
  if (his && his !== mine && !(his.startsWith('porta:') && G.rooms[his.slice(6)]?.visited)) {
    const [text, yes] = his === 'sai' ? ['quer parar por hoje. O pesadelo fica guardado.', 'Guardar e sair'] : his === 'cama' ? ['quer acordar. O pesadelo acaba para os dois.', 'Ver a cama'] : his === 'sobe' ? ['quer subir para o próximo andar.', 'Subir'] : [`quer ir para ${roomTo(his)}.`, 'Ir junto'];
    return `<p><b>${name}</b> ${text}</p><div>${b('sim', yes, 'prim')}${b('nao', 'Ainda não')}</div>`;
  }
  if (!mine) return ''; const open = mine.startsWith('porta:') && G.rooms[mine.slice(6)]?.visited;
  return `<p class="dots">${open ? `Esperando <b>${name}</b> fechar a janela` : `Esperando a resposta de <b>${name}</b>`}</p><div>${b('nao', 'Desistir')}</div>`;
}
export function dreamGo(what) {
  if (what === 'nao') return unwant(); const k = G?.want?.[1 - G.me]; if (!k) return;
  if (k === 'cama') return interact({ k }); want(k); R();
}

// ---- o fim ----
const forget = (id) => change((s) => { s.me.dupla = { run: null, done: [...s.me.dupla.done, id].slice(-8) }; });
// Cada aparelho recebe o seu uma vez só: é a cópia guardada que diz se este pesadelo ainda não foi pago.
export function dreamOver() {
  const how = G.end.how, me = G.me, h = sheet(me, 'h'), inv = sheet(me, 'inv'), run = savedTrip(), due = run?.runId === G.runId, floor = G.cy + 1, he = esc(G.party[1 - me].nick);
  if (how === 'guardou') { leave(); G.modal = `<h2>Pesadelo guardado</h2><p>Andar ${floor}. Ele continua quando você e ${he} dormirem juntos de novo.</p><button onclick="exitDream()">Voltar à vila</button>`; return R(); }
  const n = due ? payDream(G, true) : 0; let kept = []; if (due) { if (how === 'acordou') change((s) => { kept = bringHome(s.me, h.eq); }); forget(G.runId); }
  const lost = how === 'caiu' ? [...Object.values(h.eq), ...inv].filter((it) => it && it.b) : []; snd(how === 'acordou' ? 'vila-acorda' : 'derrota');
  G.modal = `<h2>${how === 'acordou' ? 'Vocês acordaram' : 'Fim do pesadelo'}</h2><p>${how === 'acordou' ? `Você e ${he} saíram do pesadelo com ${floor} andares vencidos.` : `Você e ${he} ${placeText().fallBoth} no andar ${floor}.`}</p><p><small>Salas limpas: ${G.cleared}</small></p><p><i class="pearl"></i> ${pearlText(n)}</p>${kept.length ? `<p>${kept.map((it) => itemIconHTML(it) + it.n).join('<br>')}<br><small>no seu baú</small></p>` : ''}${lost.length ? `<p><small>Ficou no pesadelo: ${lost.map((it) => it.n).join(', ')}.</small></p>` : ''}<button onclick="exitDream(${n},${how === 'acordou'})">${how === 'acordou' ? 'Abrir os olhos' : 'Acordar'}</button>`; R();
}
