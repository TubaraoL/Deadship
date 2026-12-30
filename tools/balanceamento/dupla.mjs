// Quanto custa uma sala para uma pessoa e para uma dupla (coop, docs/coop-p2p.md): % da vida perdida, rodadas, quedas e derrotas.
//   node tools/balanceamento/dupla.mjs <etapa> <lutas> <vida ou vida:ataque dos inimigos, ex.: 1.5,1.75:1.2> <sala> [<sala>...]      sala = inimigos separados por vírgula
// O jogador automático joga os dois heróis, um depois do outro: ele não combina jogadas, então uma dupla de gente deve ir melhor.
import { carrega, limpaFila, semear } from './jogo.mjs';
import { entra, monta } from './cenarios.mjs';
import { criaJogador } from './jogador.mjs';

const [etapa, n, vidas, ...salas] = process.argv.slice(2), M = await carrega(), J = criaJogador(M), { S } = M, P = await import('../../public/js/party.js');
const quem = ['ilha', 'fim'].includes(etapa) ? ['barbaro', 'templario', 'cacador', 'patrulheiro', 'fogo', 'gelo'] : ['warrior', 'archer', 'mage'];
const pares = quem.flatMap((a, i) => quem.slice(i + 1).map((b) => [a, b]));
async function luta(ids, sala) {
  const gs = ids.map((id) => monta(M, id, etapa)), g = ids.length > 1 ? P.joinParty(...gs) : gs[0]; S.setG(g); entra(M, 'salas', 0, 1, { inimigos: sala });
  let caidos = 0; for (let k = 0; k < 160 && !g.over && g.es.length; k++) { await J.sala(1); caidos = Math.max(caidos, ids.length - P.living().length); }
  const venceu = !g.over && !g.es.length, max = ids.reduce((a, _, i) => a + P.sheet(i, 'h').max, 0); return { venceu, perda: (g.roomDmg || 0) / max, rodadas: g.t, caidos };
}
const m = (l) => l.reduce((a, b) => a + b, 0) / l.length, p = (v) => `${Math.round(v * 100)}%`;
for (const sala of salas) for (const v of ['', ...vidas.split(',')]) {
  const grupos = v ? pares : quem.map((q) => [q]), vezes = Math.ceil((Number(n) * quem.length) / grupos.length), r = []; if (v) { const [a, b = 1] = v.split(':').map(Number); Object.assign(M.config.CONFIG_DUO, { hpMult: a, atkMult: b }); }
  for (const ids of grupos) for (let i = 0; i < vezes; i++) { semear(i * 7919 + 13); limpaFila(); localStorage.removeItem('shipdeadSave'); r.push(await luta(ids, sala.split(','))); }
  const l = r.map((x) => x.perda), dp = Math.sqrt(m(l.map((x) => (x - m(l)) ** 2)) / l.length);
  console.log(`${sala.padEnd(44)} ${v ? `dupla ×${v}` : 'sozinho'}`.padEnd(66) + `perde ${p(m(l))} ±${Math.round(dp * 200)} · ${m(r.map((x) => x.rodadas)).toFixed(1)} rodadas · alguém cai ${p(m(r.map((x) => (x.caidos ? 1 : 0))))} · derrota ${p(m(r.map((x) => (x.venceu ? 0 : 1))))}`);
}
