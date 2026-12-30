// Dificuldade da Prova em dupla: as builds sugeridas, dois a dois, contra cada adversário.
//   node tools/balanceamento/prova.mjs <fase: comeco, meio ou fim> <lutas por par> <vida:ataque> [adversários]
import { carrega, espera, limpaFila, semear } from './jogo.mjs';
import { criaJogador } from './jogador.mjs';

const [fase, n, forca = '', quais] = process.argv.slice(2), M = await carrega(), J = criaJogador(M), { S } = M, js = (f) => import(`../../public/js/${f}.js`), [D, P, B, Subs] = await Promise.all(['duo', 'party', 'data/builds', 'data/subclasses'].map(js));
const [vida, ataque] = forca.split(':').map(Number); if (vida) Object.assign(M.config.CONFIG_DUO, { hpMult: vida, ...(ataque ? { atkMult: ataque } : {}) });
const subs = B.PHASES[fase].sub ? Object.keys(Subs.SUBS) : ['warrior', 'archer', 'mage'], pares = subs.flatMap((a, i) => subs.slice(i + 1).map((b) => [a, b])), build = (id) => (Subs.SUBS[id] ? B.suggest(Subs.SUBS[id].cls, fase, id) : B.suggest(id, fase));
const m = (l) => l.reduce((a, b) => a + b, 0) / l.length, p = (v) => `${Math.round(v * 100)}%`;
for (const foe of quais ? quais.split(',') : Object.keys(D.FOES)) {
  const r = []; for (const par of pares) for (let i = 0; i < Number(n); i++) {
    semear(i * 7919 + 13); limpaFila(); const g = D.trial(par.map(build), ['A', 'B'], fase, foe); D.enterTrial(); await espera(() => g.turn === 'p' && !g.pend);
    let caidos = 0; for (let k = 0; k < 160 && !g.over; k++) { await J.sala(1); caidos = Math.max(caidos, 2 - P.living().length); } const max = P.sheet(0, 'h').max + P.sheet(1, 'h').max;
    r.push({ v: g.end?.how === 'venceu', t: g.end?.turns || g.t, c: caidos > 0, perda: (g.roomDmg || 0) / max });
  }
  console.log(`${fase.padEnd(7)} ${D.FOES[foe].padEnd(20)} vence ${p(m(r.map((x) => +x.v))).padStart(4)} · ${m(r.map((x) => x.t)).toFixed(1).padStart(4)} rodadas · alguém cai ${p(m(r.map((x) => +x.c))).padStart(4)} · perde ${p(m(r.map((x) => x.perda)))} da vida (${r.length} lutas)`);
}
