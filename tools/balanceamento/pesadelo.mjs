// A viagem inteira dos Pesadelos unidos (coop, docs/coop-p2p.md), com o jogador automático nos dois heróis: até que andar a dupla chega.
//   node tools/balanceamento/pesadelo.mjs <viagens> [vida:ataque dos inimigos, ex.: 1.75:1.2] [semente] [melhorias: 0 ou 1]      (para no andar 21: quem chega lá passou do alvo; ~12 viagens por minuto e processo)
// Também serve de prova (test/pesadelo-em-jogo.mjs): `confere(g)` é chamada a cada passo.
import { fileURLToPath } from 'node:url';
import { carrega, espera, limpaFila, semear } from './jogo.mjs';
import { criaJogador } from './jogador.mjs';
import { criaViajante } from './viagem.mjs';

export async function criaPesadelo() {
  const M = await carrega(), J = criaJogador(M), { S, Subs, Cena } = M, js = (f) => import(new URL(`../../public/js/${f}.js`, import.meta.url).href); await criaViajante(M, J);
  const P = await js('party'), T = await js('trip'), Nivel = await js('level'), Sub = await js('screens/subclass'), Salvo = await js('save'), Ups = await js('upgrades'), { livre, anda, rota, arruma, loja } = criaViajante.partes;
  const cada = async (fn) => { for (const i of [0, 1]) { P.actAs(i); await fn(i); } };
  async function pesadelo(semente, subs, { ate = 40, melhorias = false, confere = () => {}, guarda = false } = {}) {
    semear(semente); limpaFila(); localStorage.removeItem('shipdeadSave'); const cls = subs.map((s) => Subs.SUBS[s].cls); Salvo.useChar(cls[0]);
    const ups = melhorias ? Object.fromEntries(Ups.UPGRADES.map((u) => [u.id, Ups.upMax(u.id)])) : {}; T.startTrip(cls.map((c) => T.tidyBag({ cls: c, ups })), ['Um', 'Dois']);
    const out = { andar: 1, salas: [], quedas: 0 };
    for (let passo = 0; passo < 3000; passo++) {
      let g = S.G; Cena.skipCutscene(); await espera(() => livre() && !g.watch); const r = g.rooms[g.cur]; out.andar = g.cy + 1; confere(g, P, T);
      if (g.over) { out.fim = g.end.how; out.morte = r.t; return out; }
      if (g.es.length) {
        const max = [0, 1].reduce((a, i) => a + P.sheet(i, 'h').max, 0); let caiu = 0; for (let k = 0; k < 160 && !g.over && g.es.length; k++) { await J.sala(1, k > 0); caiu ||= P.living().length < 2 ? 1 : 0; } out.quedas += caiu; out.salas.push([g.cy + 1, r.t, (g.roomDmg || 0) / max, g.t]);
        if (!g.over && g.es.length) { out.travou = 'luta sem fim'; return out; } await espera(() => g.over || (livre() && r.cleared)); continue;
      }
      await cada(async (i) => { while (g.pendingUps > 0) { const marco = (g.pendingLv[0] || g.h.level) % M.config.CONFIG_LEVEL.milestone === 0; Nivel.applyUpgrade(marco ? 'attacks' : g.h.level % 2 ? 'hp' : 'atk'); } if (Sub.subDue()) { Sub.takeSub(subs[i]); Cena.skipCutscene(); } arruma(); });
      const quer = (k) => cada(() => T.want(k));
      if (g.bossDone) { if (g.cy + 1 >= ate) return { ...out, venceu: true }; await quer('sobe'); continue; }
      if (r.t === 'safe') { await quer('sobe'); continue; }
      if (guarda) { const run = JSON.parse(JSON.stringify(T.savedTrip())); T.resumeTrip(passo % 2 ? T.flipTrip(run) : run); if (passo % 2) subs = [...subs].reverse(); g = S.G; } // guarda e continua a cada sala, trocando quem abre
      const q = g.rooms[g.cur];
      await cada(async (i) => {
        for (const d of g.drops.filter((x) => x.by === i)) await anda([d.x, d.y]); arruma();
        if (q.o?.k === 'mer' && !(q.vista ||= [])[i]) { q.vista[i] = 1; await anda([q.o.x, q.o.y], true); if (q.stocks?.[i]) loja(g); }
        if (q.o?.k === 'rede' && !P.restUsed(q, i) && g.h.hp < g.h.max * 0.7) await anda([q.o.x, q.o.y], true); g.modal = null;
      });
      const fracos = [0, 1].filter((i) => P.sheet(i, 'h').hp < P.sheet(i, 'h').max * 0.45), para = (fracos.length && rota((x) => x.t === 'rest' && x.visited && fracos.some((i) => !x.rested?.[i]))) || rota((x) => !x.visited && x.t !== 'boss') || rota((x) => x.t === 'boss' && !x.cleared);
      if (!para ) { out.travou = 'sem caminho'; return out; } const antes = g.cur; await quer('porta:' + para); if (S.G.cur === antes) { out.travou = 'porta fechada'; return out; }
    }
    out.travou = 'viagem sem fim'; return out;
  }
  return { M, P, T, pesadelo };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [n = 12, forca = '', semente = 0, mel = 0] = process.argv.slice(2), { M, pesadelo } = await criaPesadelo(); if (forca) { const [a, b] = forca.split(':').map(Number); Object.assign(M.config.CONFIG_DUO, { hpMult: a, atkMult: b }); }
  const S6 = ['barbaro', 'templario', 'cacador', 'patrulheiro', 'fogo', 'gelo'], pares = S6.flatMap((a, i) => S6.slice(i).map((b) => [a, b]));
  for (let i = 0; i < Number(n); i++) { const k = i + Number(semente), subs = pares[(k * 5) % pares.length], o = await pesadelo(k * 7919 + 13, subs, { melhorias: !!Number(mel), ate: 21 }); console.log(JSON.stringify({ subs, andar: o.andar, fim: o.fim || o.travou || 'venceu', sala: o.morte, quedas: o.quedas, salas: o.salas.length })); }
}
