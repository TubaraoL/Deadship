// Página de teste da conexão do coop (docs/coop-p2p.md, etapa 1). Não faz parte do jogo: responde se dois aparelhos se ligam direto, com
// que demora, e o que acontece quando um deles bloqueia a tela. Nada é enviado ao servidor além do encontro.
import { diagnose, hostRoom, joinRoom, route } from '/js/net.js';

const $ = (s) => document.querySelector(s), out = {}, events = [], hour = () => new Date().toLocaleTimeString('pt-BR');
const PINGS = 30, BIG = 20, SIZE = 10_000; // o estado do jogo em dupla tem até 10 KB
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
  const back = new Map(); let id = 0;
  link.onmessage = (m) => { if (m.k === 'ping') link.send({ k: 'pong', id: m.id }); else if (m.k === 'pong') { back.get(m.id)?.(); back.delete(m.id); } };
  const trip = (data) => new Promise((r) => { const n = ++id, t = performance.now(), end = setTimeout(() => { back.delete(n); r(null); }, 4000); back.set(n, () => { clearTimeout(end); r(performance.now() - t); }); link.send({ k: 'ping', id: n, data }); });
  const measure = async (n, data) => { const l = []; for (let i = 0; i < n; i++) l.push(await trip(data)); return l; };
  const small = await measure(PINGS), big = await measure(BIG, 'x'.repeat(SIZE)), lost = [...small, ...big].filter((v) => v == null).length, good = small.filter((v) => v != null), good2 = big.filter((v) => v != null);
  const kind = await route(link.pc); put('Caminho', ROUTES[kind] || 'não informado');
  if (good.length) put('Ida e volta', `${Math.round(median(good))} ms (pior: ${Math.round(Math.max(...good))} ms)`); if (good2.length) put('Com 10 KB', `${Math.round(median(good2))} ms (pior: ${Math.round(Math.max(...good2))} ms)`); put('Sem resposta', `${lost} de ${PINGS + BIG}`);
  if (!down) status('Conectados.', 'ok'); note('Medição pronta.'); $('#hint').hidden = false; $('#copy').hidden = false;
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
