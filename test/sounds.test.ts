/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url)), js = root + 'public/js/';
const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(dir + e.name + '/') : e.name.endsWith('.js') ? [dir + e.name] : []));

test('toda receita vira um som inteiro, no volume pedido, curto e que se ouve no alto-falante do celular', async () => {
  const { SR, loudness, render } = await load('synth.js'), { SOUNDS } = await load('data/sounds.js');
  for (const [id, r] of Object.entries<any>(SOUNDS)) {
    const x: Float32Array = render(r); let peak = 0;
    for (const v of x) { assert.ok(Number.isFinite(v), id); peak = Math.max(peak, Math.abs(v)); }
    const long = /^(cena|amb|final|vila-nevoa)/.test(id);
    assert.ok(peak <= 0.951 && x.length / SR < (r.loop ? 15 : long ? 4.5 : 2), `${id}: pico ${peak}, ${x.length / SR} s`);
    assert.ok(Math.abs(loudness(x) - r.vol) < r.vol * 0.25, `${id}: volume ${loudness(x)}, pedido ${r.vol}`);
    let ly = 0, lx = 0; const k = 1 / (1 + (2 * Math.PI * 400) / SR), phone = x.map((v) => { ly = k * (ly + v - lx); lx = v; return ly; });
    assert.ok(loudness(phone) > loudness(x) * 0.55, `${id}: some no celular`);
    assert.deepEqual(render(r).slice(0, 200), x.slice(0, 200), `${id}: a mesma receita dá sempre o mesmo som`);
  }
});

test('projéteis e chamadas usam sons que existem ou que estão no guia, à espera de aprovação', async () => {
  const { SHOT_SOUNDS, SOUNDS } = await load('data/sounds.js'), { SHOTS } = await load('art/projectiles.js');
  for (const [shot, s] of Object.entries<any>(SHOT_SOUNDS)) { assert.ok(SHOTS[shot], shot); assert.ok(SOUNDS[s[0]] && SOUNDS[s[1]], `${shot}: ${s}`); }
  const guide = readFileSync(root + 'docs/guias/6-efeitos-sonoros.md', 'utf8'), used = files(js).flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/\bsnd\('([a-z-]+)'/g)].map((m) => m[1]));
  assert.ok(used.length > 8);
  for (const id of used) assert.ok(SOUNDS[id] || guide.includes('`' + id + '`'), `snd('${id}') não está em data/sounds.js nem no guia`);
});

test('todo projétil sem som próprio está no guia, e as cartas e os botões usam sons que existem', async () => {
  const { CARD_LEAD, CARD_SOUNDS, HEAVY_CARDS, OWN_FLIGHT, OWN_HIT, SHOT_SOUNDS, SOUNDS } = await load('data/sounds.js'), { CARDS } = await load('data/cards.js'), { SHOTS } = await load('art/projectiles.js');
  for (const [id, l] of Object.entries<any>(CARD_SOUNDS)) { assert.ok(CARDS[id], id); for (const [s, rate = 1] of l) assert.ok(SOUNDS[s] && rate > 0.6 && rate < 1.5, `${id}: ${s}`); }
  for (const id of [...Object.keys(HEAVY_CARDS), ...Object.keys(CARD_LEAD), ...OWN_HIT, ...OWN_FLIGHT]) assert.ok(CARDS[id] || id === 'armadilha', id);
  for (const [id, c] of Object.entries<any>(CARDS)) if (c.t === 'skill') assert.ok(CARD_SOUNDS[id] || HEAVY_CARDS[id] || c.shot || c.cls || id === 'mordida_feroz', `${id} não tem som`);
  assert.ok(!Object.values(SOUNDS).some((r: any) => !r.c.length));
  assert.deepEqual(Object.keys(SHOTS).filter((id) => !SHOT_SOUNDS[id]), []);
  const marked = files(js).flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/data-sound="([a-z-]+)"/g)].map((m) => m[1])); assert.ok(marked.length > 3);
  for (const id of marked) assert.ok(SOUNDS[id], id);
});

test('a escolha de volume guardada com defeito volta ao padrão', async () => {
  const { readSound } = await load('sound.js');
  assert.deepEqual(readSound(null), { on: true, fx: 7, amb: 5 }); assert.deepEqual(readSound('{{'), { on: true, fx: 7, amb: 5 }); assert.deepEqual(readSound('{"fx":"alto"}'), { on: true, fx: 7, amb: 5 });
  assert.deepEqual(readSound('{"on":false,"fx":0}'), { on: false, fx: 0, amb: 5 }); assert.deepEqual(readSound('{"fx":99,"amb":0}'), { on: true, fx: 10, amb: 0 });
});

test('o motor: só abre com um toque, respeita o mudo, não empilha cópias e se cala sem Web Audio', async () => {
  const quiet = await load('sound.js'); quiet.snd('ui-toque'); quiet.fxSound({ k: 'slash' }); quiet.footstep('madeira'); // sem AudioContext: nada acontece
  const on: Record<string, any> = {}, started: { at: number; rate: number }[] = [], g: any = globalThis;
  const param = () => ({ value: 0, setTargetAtTime(v: number) { this.value = v; } }), node = (extra = {}) => ({ connect: (n: any) => n, ...extra });
  class Fake { state = 'suspended'; currentTime = 1; destination = node();
    createGain() { return node({ gain: param() }); }
    createDynamicsCompressor() { return node({ threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }); }
    createBuffer(_c: number, n: number, r: number) { return { duration: n / r, copyToChannel() {} }; }
    createBufferSource() { const s: any = node({ playbackRate: param() }); s.start = (at: number) => started.push({ at, rate: s.playbackRate.value }); return s; }
    async resume() { this.state = 'running'; } async suspend() { this.state = 'suspended'; } }
  g.AudioContext = Fake; g.document = { hidden: false, addEventListener() {} }; g.addEventListener = (t: string, f: any) => { on[t] = f; }; g.localStorage = { getItem: () => null, setItem() {} };
  const timer = g.setTimeout; g.setTimeout = () => 0; // sem o cálculo antecipado, que não interessa aqui
  try {
    const S = await import(new URL('../public/js/sound.js?motor', import.meta.url).href);
    S.snd('golpe-corte'); assert.equal(started.length, 0, 'antes do primeiro toque não há som');
    assert.ok(on.pointerup && on.touchend && on.keydown && !on.pointerdown); on.pointerup(); await Promise.resolve();
    S.snd('golpe-corte'); S.snd('golpe-corte'); assert.equal(started.length, 1, 'duas cópias no mesmo instante viram uma');
    for (let i = 1; i < 9; i++) S.snd('golpe-corte', { delay: i * 0.05 }); assert.equal(started.length, 3, 'no máximo três ao mesmo tempo');
    assert.ok(started.every((s) => s.rate > 0.9 && s.rate < 1.1));
    S.snd('nao-existe'); S.fxSound({ k: 'proj', id: 'nao-existe' }); assert.equal(started.length, 3, 'o que ainda não tem som fica mudo');
    S.fxSound({ k: 'slash', crit: true }); assert.equal(started.length, 3, 'no crítico, o golpe comum não toca');
    S.fxSound({ k: 'hit', id: 'flecha', delay: 240 }); assert.ok(Math.abs(started[3].at - 1.24) < 1e-9, 'o choque soa quando o projétil chega');
    S.fxSound({ k: 'dice' }); assert.equal(started.length, 4, 'os dados não têm som');
    const count = started.length; S.footstep('pedra'); S.footstep('pedra'); assert.equal(started.length, count + 1, 'passos seguidos demais viram um'); started.length = count;
    S.setSound({ on: false }); S.snd('cura'); assert.equal(started.length, 4); S.setSound({ on: true, fx: 0 }); S.snd('cura'); assert.equal(started.length, 4);
    S.setSound({ fx: 5 }); S.snd('cura'); assert.equal(started.length, 5);
  } finally { g.setTimeout = timer; for (const k of ['AudioContext', 'document', 'addEventListener', 'localStorage']) delete g[k]; }
});
