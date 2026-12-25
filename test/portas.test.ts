/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

// O carregador do balanceamento troca o relógio e o navegador do processo: por isso o jogo roda num processo à parte.
const run = (code: string) => {
  const url = new URL('../tools/balanceamento/jogo.mjs', import.meta.url).href;
  const setup = `const { carrega, semear } = await import(${JSON.stringify(url)}); const J = await carrega(); semear(7);
    const js = ${JSON.stringify(new URL('../public/js/', import.meta.url).href)};
    const [S, Mp, C, Run] = await Promise.all(['state.js', 'map.js', 'combat.js', 'story/run.js'].map((f) => import(js + f)));
    const { skipCutscene } = await import(js + 'screens/cutscene.js');`;
  return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `${setup}\n${code}`], { encoding: 'utf8', timeout: 30000 }));
};

test('as portas ficam fora do tabuleiro e a casa em frente é livre, também durante a luta', () => {
  const out = run(`
    let doors = 0; const bad = [];
    for (let n = 0; n < 20; n++) {
      S.newGame('warrior');
      for (const k of Object.keys(S.G.rooms)) {
        Mp.enter(k, 'w'); skipCutscene();
        for (const d of S.G.doors) {
          doors++;
          const x = d.x - d.dx, y = d.y - d.dy, inside = (a, b) => a >= 0 && b >= 0 && a < Mp.W && b < Mp.H;
          if (inside(d.x, d.y) || !inside(x, y) || S.G.obs.has(x + ',' + y) || S.free(d.x, d.y)) bad.push([k, d]);
        }
      }
    }
    console.log(JSON.stringify({ doors, bad }));`);
  assert.ok(out.doors > 100);
  assert.deepEqual(out.bad, []);
});

test('a porta só leva à outra sala sem inimigos, e a trancada deixa o herói onde está', () => {
  const out = run(`
    const go = (d) => { const h = S.G.h; h.x = d.x - d.dx; h.y = d.y - d.dy; S.G.modal = null; S.G.turn = 'p'; C.step(d.dx, d.dy); };
    S.newGame('warrior');
    const from = S.G.cur, d = S.G.doors[0];
    S.G.es = [{ n: 'x', x: 0, y: 0, hp: 1, max: 1, atk: 1, mov: 1, rng: 1, stun: 9 }]; S.G.mvLeft = 5; go(d);
    const fighting = S.G.cur === from && S.G.h.x === d.x - d.dx;
    S.G.es = []; go(d);
    const opened = S.G.cur === d.to;
    Run.startArc('warrior'); skipCutscene();
    const gate = Object.keys(S.G.rooms).find((k) => S.G.rooms[k].lock), [c, r] = gate.split(',').map(Number), before = (c - 1) + ',' + r;
    S.G.rooms[before].cleared = true; Mp.enter(before, 'w'); S.G.es = [];
    const g = S.G.doors.find((x) => x.to === gate); go(g);
    const locked = S.G.cur === before && S.G.h.x === g.x - g.dx && S.G.h.y === g.y;
    console.log(JSON.stringify({ fighting, opened, locked }));`);
  assert.deepEqual(out, { fighting: true, opened: true, locked: true });
});
