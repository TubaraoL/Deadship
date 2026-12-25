/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

// O carregador do balanceamento troca o relógio e o navegador do processo: por isso o jogo roda num processo à parte.
const run = (code: string) => {
  const url = new URL('../tools/balanceamento/jogo.mjs', import.meta.url).href;
  const setup = `const { carrega, semear, espera } = await import(${JSON.stringify(url)}); await carrega();
    const js = (f) => import(${JSON.stringify(new URL('../public/js/', import.meta.url).href)} + f + '.js');
    const [S, C, Sk, Cs, Tr, Sv] = await Promise.all(['state', 'combat', 'skills', 'screens/console', 'training', 'save'].map(js));
    const ok = () => !S.G || (S.G.turn === 'p' && !S.G.pend), step = () => Tr.trainingStep();`;
  return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `${setup}\n${code}`], { encoding: 'utf8', timeout: 30000 }));
};

test('o treino vai do primeiro ao último passo com as três classes, sem salvar viagem nem dar pérolas', () => {
  const out = run(`
    const res = {};
    for (const cls of ['warrior', 'archer', 'mage']) for (let seed = 1; seed <= 6; seed++) {
      semear(seed); localStorage.removeItem('shipdeadSave'); Sv.useChar(cls); Sv.change((s) => { s.vila = { step: 'livre', porto: true }; });
      Tr.startTraining(cls); Tr.coach(); const seen = new Set();
      for (let n = 0; n < 80 && S.G && S.G.mode === 'treino'; n++) {
        const g = S.G, h = g.h, e = g.es[0], t = g.t, at = step(); seen.add(at);
        const walk = async () => { // encosta no Marujo, ou só alinha, se a classe acerta de longe
          const cells = Object.values(S.reach(h, g.mvLeft)).filter(([x, y]) => Math.abs(x - h.x) + Math.abs(y - h.y) === 1), d = (x, y) => Math.abs(x - e.x) + Math.abs(y - e.y);
          const to = cells.sort((a, b) => d(a[0], a[1]) - d(b[0], b[1]))[0]; if (!to || g.mvLeft <= 0) { C.wait(); return; } C.step(to[0] - h.x, to[1] - h.y);
        };
        if (at === 0) await walk();
        else if (at === 1 || at === 5) { if (C.tgt() && g.attacksLeft > 0) C.atkA(); else await walk(); }
        else if (at === 2) { if (Sk.cardUsable(g.hand.skills[0])) { Sk.tapCard(0); Sk.tapCard(0); } else await walk(); }
        else if (at === 3) C.wait();
        else if (at === 4) { Cs.potion(); Cs.potion(); }
        await espera(ok); if (S.G) Tr.coach(); // no jogo, quem chama é R(), que o carregador corta
      }
      const s = Sv.readStore(); res[cls + seed] = { seen: seen.size, over: !S.G, done: s.vila.treinou === true, run: !!s.arcade.run || !!s.historia.run, pearls: s.me.pearls };
    }
    console.log(JSON.stringify(res));`);
  for (const [id, r] of Object.entries<any>(out)) assert.deepEqual(r, { seen: 6, over: true, done: true, run: false, pearls: 0 }, id);
});
