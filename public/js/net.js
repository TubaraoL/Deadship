// Conexão direta entre dois aparelhos (coop, docs/coop-p2p.md), por WebRTC. O servidor só entra para os dois se acharem (src/rooms.ts):
// quem cria a sala recebe um código, quem entra digita. Daí em diante as mensagens vão de um aparelho ao outro, cifradas pelo navegador.
// `hostRoom` e `joinRoom` devolvem um elo: { pc, send(objeto), close(), onmessage, onstate }.
// onstate recebe 'connected', 'disconnected' (pode voltar sozinha), 'failed' (não volta) ou 'closed' (o outro saiu).
const ICE = [{ urls: 'stun:stun.cloudflare.com:3478' }]; // diz a cada aparelho qual é o endereço dele na internet
const GATHER_MS = 4000; // quanto espera pelos endereços antes de seguir com os que tem
const CONNECT_MS = 20000;
const POLL_MS = 1500;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class NetError extends Error { constructor(kind, message) { super(message); this.kind = kind; } } // kind: 'servidor', 'codigo', 'conexao' ou 'desistiu'

async function api(path, options = {}) {
  let r; try { r = await fetch('/api/rooms' + path, { cache: 'no-store', ...options }); } catch { throw new NetError('servidor', 'Sem internet: não deu para falar com o servidor.'); }
  const body = await r.json().catch(() => ({}));
  if (r.ok) return body;
  if (r.status === 404) throw new NetError('codigo', body.error || 'Código não encontrado.');
  throw new NetError('servidor', 'O servidor não respondeu direito. Tente de novo em instantes.');
}
const post = (path, sdp, again) => api(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sdp, again }) });

// Junta todos os endereços na descrição antes de enviá-la: assim basta uma mensagem de cada lado.
async function describe(pc, make) {
  await pc.setLocalDescription(await make());
  if (pc.iceGatheringState !== 'complete') await Promise.race([new Promise((r) => pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') r(); })), sleep(GATHER_MS)]);
  return pc.localDescription.sdp;
}
function link(pc) {
  let hear = null; const early = []; // o que chega antes de alguém ouvir fica guardado: um lado conecta uns instantes antes do outro
  const l = { pc, ch: null, onstate: null, get onmessage() { return hear; }, set onmessage(fn) { hear = fn; while (hear && early.length) hear(early.shift()); }, send(o) { if (l.ch?.readyState !== 'open') return false; l.ch.send(JSON.stringify(o)); return true; }, close() { pc.close(); } };
  const say = (s) => { if (l.onstate) l.onstate(s); };
  pc.addEventListener('connectionstatechange', () => { if (['connected', 'disconnected', 'failed'].includes(pc.connectionState)) say(pc.connectionState); });
  l.use = (ch) => { l.ch = ch; ch.onmessage = (e) => { const m = JSON.parse(e.data); if (hear) hear(m); else early.push(m); }; ch.onclose = () => say('closed'); };
  // Resolve quando dá para enviar; se não der a tempo, a conexão direta não é possível entre estas duas redes.
  l.ready = (ms = CONNECT_MS) => new Promise((ok, no) => {
    const fail = () => { clearInterval(tick); clearTimeout(end); no(new NetError('conexao', 'Os dois aparelhos se acharam, mas a conexão direta não saiu.')); };
    const end = setTimeout(fail, ms), tick = setInterval(() => { if (l.ch?.readyState === 'open') { clearInterval(tick); clearTimeout(end); ok(l); } else if (pc.connectionState === 'failed') fail(); }, 50);
  });
  return l;
}
// Se algo der errado no caminho, a conexão é fechada, e o erro segue para quem chamou, com o `pc` para diagnóstico.
const guard = async (pc, fn) => { try { return await fn(); } catch (e) { e.pc = pc; if (e.kind !== 'conexao') pc.close(); throw e; } };

// Cria a sala. `onCode(codigo)` é chamado assim que há o que ditar; `signal` (AbortSignal) desiste da espera. O elo traz `room`, com o código e a
// chave: passados em `again`, reabrem a mesma sala depois de uma queda.
export function hostRoom({ onCode, signal, again, ice = ICE } = {}) {
  const pc = new RTCPeerConnection({ iceServers: ice }), l = link(pc);
  return guard(pc, async () => {
    l.use(pc.createDataChannel('jogo')); const { code, key } = await post('', await describe(pc, () => pc.createOffer()), again); l.room = { code, key }; if (onCode) onCode(code);
    for (;;) {
      if (signal?.aborted) throw new NetError('desistiu', 'Espera cancelada.');
      let got; try { got = await api(`/${code}/answer`, { headers: { 'x-room-key': key } }); } catch (e) { if (e.kind === 'codigo') throw new NetError('codigo', 'Ninguém entrou a tempo: a sala venceu. Crie outra.'); got = {}; } // uma falha passageira não derruba a espera
      if (got.sdp) { await pc.setRemoteDescription({ type: 'answer', sdp: got.sdp }); return l.ready(); }
      await sleep(POLL_MS);
    }
  });
}
export function joinRoom(code, { ice = ICE } = {}) {
  const pc = new RTCPeerConnection({ iceServers: ice }), l = link(pc);
  return guard(pc, async () => {
    const at = '/' + encodeURIComponent(code.trim().toUpperCase()), { sdp } = await api(at); pc.addEventListener('datachannel', (e) => l.use(e.channel));
    await pc.setRemoteDescription({ type: 'offer', sdp }); await post(at + '/answer', await describe(pc, () => pc.createAnswer())); return l.ready(CONNECT_MS + POLL_MS);
  });
}

// Por onde a conexão está passando: 'direta' ou 'retransmissor'. Se é pela mesma rede ou pela internet, o navegador não diz com certeza.
export async function route(pc) {
  const all = new Map(); (await pc.getStats()).forEach((s) => all.set(s.id, s));
  const t = [...all.values()].find((s) => s.type === 'transport' && s.selectedCandidatePairId), pair = all.get(t?.selectedCandidatePairId) || [...all.values()].find((s) => s.type === 'candidate-pair' && s.nominated && s.state === 'succeeded'); if (!pair) return null;
  return [pair.localCandidateId, pair.remoteCandidateId].some((id) => all.get(id)?.candidateType === 'relay') ? 'retransmissor' : 'direta';
}
// Diagnóstico de uma ligação, sem mostrar endereço nenhum: o que cada lado ofereceu e, nas tentativas, quantas perguntas saíram, quantas
// foram respondidas e quantas chegaram do outro. Zero chegando dos dois lados = a rede não deixa os aparelhos se verem.
const kind = (a) => (/\.local$/i.test(a) ? 'nome .local' : !a.includes(':') ? (/^(10|127|169\.254|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(a) ? 'IPv4 da rede' : 'IPv4 da internet') : /^(f[cde]|::1)/i.test(a) ? 'IPv6 da rede' : 'IPv6 da internet');
const offered = (d) => [...new Set([...(d?.sdp || '').matchAll(/a=candidate:\S+ \d udp \d+ (\S+) /gi)].map((m) => kind(m[1])))].join(', ') || 'nada';
export async function diagnose(pc) {
  const pairs = []; (await pc.getStats()).forEach((s) => { if (s.type === 'candidate-pair') pairs.push(s); }); const sum = (k) => pairs.reduce((a, p) => a + (p[k] || 0), 0);
  return { ofereceu: offered(pc.localDescription), recebeu: offered(pc.remoteDescription), tentativas: pairs.length, perguntas: sum('requestsSent'), respostas: sum('responsesReceived'), chegaram: sum('requestsReceived') };
}
