// Página de teste da conexão do coop (docs/coop-p2p.md, etapa 1). Não faz parte do jogo: responde se dois aparelhos se ligam direto, com
// que demora, e o que acontece quando um deles bloqueia a tela. Nada é enviado ao servidor além do encontro.
import { diagnose, hostRoom, joinRoom, route } from '/js/net.js';

const $ = (s) => document.querySelector(s), out = {}, events = [], hour = () => new Date().toLocaleTimeString('pt-BR');
// O que o jogo envia, medido no simulador: uma jogada, comprimida, tem uns 200 bytes (a maior, 924); o estado inteiro, até 2,5 KB. Os 10 KB são exagero, para comparar.
// `fast`: por um canal que não espera pacote perdido; quem reenvia é a página, a cada RESEND_MS, até o outro confirmar.
const SIZES = [['Jogada (200 bytes)', 200], ['Jogada, com reenvio rápido', 200, 'fast'], ['1 KB', 1000], ['Estado inteiro (3 KB)', 3000], ['10 KB', 10_000]];
const TIMES = 15, WAIT_MS = 8000, BUDGET_MS = 12_000, RESEND_MS = 150; // cada tamanho para em BUDGET_MS, para o teste não se arrastar
let link = null, stop = null, down = 0;
const status = (t, tone = '') => { $('#status').textContent = t; $('#status').className = tone; };
function put(k, v) { out[k] = v; $('#out').replaceChildren(...Object.entries(out).flatMap(([a, b]) => [Object.assign(document.createElement('dt'), { textContent: a }), Object.assign(document.createElement('dd'), { textContent: b })])); }
function note(t) { events.push(`${hour()} ${t}`); $('#log').append(Object.assign(document.createElement('li'), { textContent: events.at(-1) })); }
const median = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const ROUTES = { direta: 'direto', retransmissor: 'por retransmissor' };

async function start(role, open) {
  $('#start').hidden = true; $('#live').hidden = false; $('#net').blur(); put('Este aparelho', $('#net').value); put('Papel', role);
  const t0 = performance.now(); status(role === 'criou a sala' ? 'Abrindo a sala…' : 'Procurando a sala…');
  try { link = await open(); } catch (e) {
    if (e.kind === 'desistiu') return; status(e.message, 'bad');
    if (e.kind === 'conexao') { const d = await diagnose(e.pc); put('Conexão direta', 'NÃO saiu'); put('Este ofereceu', d.ofereceu); put('O outro ofereceu', d.recebeu); put('Tentativas', d.tentativas); put('Perguntas e respostas', `${d.perguntas} e ${d.respostas}`); put('Chegaram do outro', d.chegaram); note('Não ligou. Copie o resultado dos DOIS aparelhos: juntos, eles dizem o motivo.'); $('#copy').hidden = false; e.pc.close(); }
    return;
  }
  $('#room').hidden = true; put('Conexão direta', 'saiu'); if (role === 'entrou') put('Tempo para ligar', `${((performance.now() - t0) / 1000).toFixed(1)} s`); status('Conectados. Medindo…', 'ok'); note('Conectou.');
  link.onstate = (s) => {
    if (s === 'disconnected') { down ||= Date.now(); status('A conexão parou. Esperando para ver se volta sozinha…', 'bad'); note('Parou.'); }
    if (s === 'connected' && down) { note(`Voltou sozinha depois de ${Math.round((Date.now() - down) / 1000)} s.`); down = 0; status('Conectados de novo.', 'ok'); }
    if (s === 'failed') { status('A conexão caiu e não volta sozinha.', 'bad'); note('Caiu de vez.'); }
    if (s === 'closed') { status('O outro aparelho saiu.', 'bad'); note('O outro aparelho saiu ou a conexão foi encerrada.'); }
  };
  const back = new Map(); let id = 0, turn = null; const myTurn = new Promise((r) => { turn = r; });
  const quick = link.pc.createDataChannel('rapido', { negotiated: true, id: 100, ordered: false, maxRetransmits: 0 }), dash = (m) => { if (quick.readyState === 'open') quick.send(JSON.stringify(m)); };
  const answer = (reply) => (m) => { if (m.k === 'ping') reply({ k: 'pong', id: m.id }); else if (m.k === 'pong') { back.get(m.id)?.(); back.delete(m.id); } else if (m.k === 'vez') turn(); else if (m.k === 'fim') { note('O outro aparelho terminou de medir.'); if (!down) status('Conectados. Já pode testar o bloqueio.', 'ok'); } };
  link.onmessage = answer((m) => link.send(m)); quick.onmessage = (e) => answer(dash)(JSON.parse(e.data));
  const trip = (data, fast) => new Promise((r) => {
    const n = ++id, t = performance.now(), m = { k: 'ping', id: n, data }, again = fast && setInterval(() => dash(m), RESEND_MS), done = (v) => { clearInterval(again); clearTimeout(end); back.delete(n); r(v); }, end = setTimeout(() => done(null), WAIT_MS);
    back.set(n, () => done(performance.now() - t)); if (fast) dash(m); else link.send(m);
  });
  put('Caminho', ROUTES[await route(link.pc)] || 'não informado');
  // Um aparelho mede de cada vez, para um não atrapalhar o outro: primeiro quem criou a sala.
  if (role === 'entrou') { status('Conectados. O outro aparelho está medindo…', 'ok'); await Promise.race([myTurn, new Promise((r) => setTimeout(r, SIZES.length * (BUDGET_MS + WAIT_MS)))]); }
  for (const [i, [name, size, fast]] of SIZES.entries()) {
    status(`Conectados. Medindo: ${name} (${i + 1} de ${SIZES.length})…`, 'ok'); const l = [], t = performance.now(), data = 'x'.repeat(size);
    while (l.length < TIMES && performance.now() - t < BUDGET_MS && link.ch.readyState === 'open') l.push(await trip(data, fast));
    const good = l.filter((v) => v != null), lost = l.length - good.length, slow = good.filter((v) => v > 1000).length;
    put(name, good.length ? `${Math.round(median(good))} ms (pior: ${Math.round(Math.max(...good))} ms)${slow ? ` · ${slow} de ${l.length} acima de 1 s` : ''}${lost ? ` · ${lost} sem resposta` : ''}` : 'sem resposta');
  }
  link.send({ k: role === 'entrou' ? 'fim' : 'vez' });
  if (!down) status(role === 'entrou' ? 'Conectados. Já pode testar o bloqueio.' : 'Conectados. Espere o outro aparelho terminar de medir.', 'ok'); note('Medição pronta.'); $('#hint').hidden = false; $('#copy').hidden = false;
  // Enquanto a página estiver aberta, uma pergunta a cada 2 s: percebe a pausa que o navegador não avisa.
  let silent = 0; const beat = setInterval(async () => { if (link.ch.readyState !== 'open') return clearInterval(beat); if (document.hidden || silent) return; const t = Date.now(); silent = 1; const v = await trip(); silent = 0; if (v == null && !document.hidden) note('O outro aparelho não respondeu em 4 s.'); else if (v > 1500) note(`Resposta demorou ${Math.round((Date.now() - t) / 100) / 10} s.`); }, 2000);
}
let hid = 0;
document.addEventListener('visibilitychange', () => { if ($('#live').hidden) return; if (document.hidden) { hid = Date.now(); note('Este aparelho saiu da página.'); } else note(`Este aparelho voltou depois de ${Math.round((Date.now() - hid) / 1000)} s.${link ? ` Estado: ${link.pc.connectionState}.` : ''}`); });

$('#host').onclick = () => { stop = new AbortController(); start('criou a sala', () => hostRoom({ signal: stop.signal, onCode: (c) => { $('#room').hidden = false; $('#shown').textContent = c; status('Digite este código no outro aparelho. Vale por 10 minutos.'); } })); };
$('#joinForm').onsubmit = (e) => { e.preventDefault(); const c = $('#code').value.trim(); if (c.length !== 5) return $('#code').focus(); start('entrou', () => joinRoom(c)); };
$('#again').onclick = () => { stop?.abort(); link?.close(); location.reload(); };
$('#copy').onclick = async () => {
  const text = ['Teste de conexão do Deadship', ...Object.entries(out).map(([k, v]) => `${k}: ${v}`), `Navegador: ${navigator.userAgent}`, '', ...events].join('\n');
  try { await navigator.clipboard.writeText(text); $('#copy').textContent = 'Copiado'; } catch { getSelection().selectAllChildren($('#live')); $('#copy').textContent = 'Selecionado: copie'; } setTimeout(() => { $('#copy').textContent = 'Copiar resultado'; }, 2500);
};
