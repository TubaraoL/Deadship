// Quanto custa uma sala com estes inimigos (29/12/2026): % da vida perdida, turnos e derrotas, na média das três classes (ou das seis subclasses, nas etapas da ilha).
//   node tools/balanceamento/salas.mjs <etapa> <lutas> <sala> [<sala>...]      sala = inimigos separados por vírgula
// Serve para pesar um monstro ao lado dos outros, o que `npm run balancear -- inimigo` não mostra: lá são quatro iguais.
import { carrega, limpaFila, semear } from './jogo.mjs';
import { entra, monta } from './cenarios.mjs';
import { criaJogador } from './jogador.mjs';

const [etapa, n, ...salas] = process.argv.slice(2), M = await carrega(), J = criaJogador(M), quem = ['ilha', 'fim'].includes(etapa) ? ['barbaro', 'templario', 'cacador', 'patrulheiro', 'fogo', 'gelo'] : ['warrior', 'archer', 'mage'];
for (const sala of salas) {
  const r = { pv: [], turnos: 0, quedas: 0, fim: 0 }, por = quem.map(() => []);
  for (const [c, id] of quem.entries()) for (let i = 0; i < Number(n); i++) {
    semear(i * 7919 + 13); limpaFila(); localStorage.removeItem('shipdeadSave'); monta(M, id, etapa); entra(M, 'salas', 0, 1, { inimigos: sala.split(',') }); const s = await J.sala();
    por[c].push(s.sofrido / s.pvMax); r.pv.push(s.sofrido / s.pvMax); r.turnos += s.turnos; r.quedas += s.venceu ? 0 : 1; r.fim += s.empate ? 1 : 0;
  }
  const m = (l) => l.reduce((a, b) => a + b, 0) / l.length, dp = Math.sqrt(m(r.pv.map((v) => (v - m(r.pv)) ** 2)) / r.pv.length), p = (v) => Math.round(v * 100) + '%';
  console.log(`${sala.padEnd(52)} perde ${p(m(r.pv))} ±${Math.round(dp * 200)} (${por.map((l) => p(m(l))).join(' ')}) · ${(r.turnos / r.pv.length).toFixed(1)} turnos · cai ${p(r.quedas / r.pv.length)}${r.fim ? ` · ${r.fim} sem fim` : ''}`);
}
