// Sintetizador dos efeitos sonoros: transforma uma receita de números (data/sounds.js) nas amostras de um som. Só contas, sem tela nem
// Web Audio: roda no jogo, no ateliê e nos testes. Quem toca é sound.js.
// Uma receita é { vol, c: [camadas somadas] }. Tempos em segundos, frequências em Hz:
//   o: 'sin' | 'tri' | 'saw' | 'sq' | 'noise' | 'metal' (ruído de 8 bits, com tom) | 'fm' | 'crackle' (estalos de fogo)
//   f: número ou [[t, hz], ...]    t: quando começa    a: ataque    s: sustenta    d: queda    v: volume da camada
//   lp / hp: corta os agudos / os graves, número ou [[t, hz], ...]    q: ressonância    duty: largura da onda quadrada
//   r, i: razão e índice da 'fm'    vib: [hz, semitons]    dens: estalos por segundo
// Na receita toda: vol (o volume que se ouve), dur (corte final), drive (saturação), bits e rate (console antigo), echo: [mistura, tempo,
// volta], room (reverberação). O volume é igualado pelo ouvido, não pelo pico: mudar uma camada não muda a altura do som na mistura.
export const SR = 44100, TAU = Math.PI * 2;
const curve = (c, t) => { // valor de uma linha de pontos; entre dois, em proporção (o ouvido escuta frequência assim)
  if (typeof c === 'number') return c; if (t <= c[0][0]) return c[0][1];
  for (let i = 1; i < c.length; i++) if (t < c[i][0]) { const [t0, a] = c[i - 1], [t1, b] = c[i]; return a * (b / a) ** ((t - t0) / (t1 - t0)); }
  return c[c.length - 1][1];
};
const random = (s) => () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const endOf = (c) => (c.t || 0) + (c.a || 0) + (c.s || 0) + (c.d || 0);

function layer(out, c, rnd) {
  const t0 = Math.round((c.t || 0) * SR), a = c.a || 0.001, s = c.s || 0, d = c.d || 0.05, n = Math.min(out.length - t0, Math.round((a + s + d) * SR));
  let phase = 0, mod = 0, reg = 0x4000, bit = 0, low1 = 0, band1 = 0, low2 = 0, band2 = 0, pop = 0;
  const duty = c.duty || 0.5, q = 1 / (c.q || 0.8);
  for (let i = 0; i < n; i++) {
    const t = i / SR; let hz = c.f ? curve(c.f, t) : 440; if (c.vib) hz *= 2 ** ((Math.sin(TAU * c.vib[0] * t) * c.vib[1]) / 12);
    const step = hz / SR; phase += step; let x;
    const wrap = phase >= 1; if (wrap) phase -= Math.floor(phase);
    if (c.o === 'sin') x = Math.sin(TAU * phase);
    else if (c.o === 'tri') x = 4 * Math.abs(phase - 0.5) - 1;
    else if (c.o === 'saw') x = 2 * phase - 1;
    else if (c.o === 'sq') x = phase < duty ? 1 : -1;
    else if (c.o === 'fm') { mod += step * (c.r || 1.41); x = Math.sin(TAU * phase + (c.i || 2) * Math.exp(-3 * t / (a + s + d)) * Math.sin(TAU * mod)); }
    else if (c.o === 'metal') { if (wrap) { const b = (reg ^ (reg >> (c.short ? 6 : 1))) & 1; reg = (reg >> 1) | (b << 14); bit = reg & 1 ? 1 : -1; } x = bit; }
    else if (c.o === 'crackle') { if (rnd() < (c.dens || 40) / SR) pop = (rnd() * 0.7 + 0.3) * (rnd() < 0.5 ? -1 : 1); x = pop; pop *= 0.985; }
    else x = rnd() * 2 - 1;
    // filtros de duas ordens (variável de estado), estáveis até perto de 1/6 da taxa por passada: por isso, duas por amostra
    if (c.lp) { const g = 2 * Math.sin(Math.PI * Math.min(0.16, curve(c.lp, t) / (SR * 2))); for (let k = 0; k < 2; k++) { low1 += g * band1; band1 += g * (x - low1 - q * band1); } x = low1; }
    if (c.hp) { const g = 2 * Math.sin(Math.PI * Math.min(0.16, curve(c.hp, t) / (SR * 2))); let high = 0; for (let k = 0; k < 2; k++) { low2 += g * band2; high = x - low2 - 1.2 * band2; band2 += g * high; } x = high; }
    const env = t < a ? t / a : t < a + s ? 1 : Math.exp(-5 * (t - a - s) / d) * Math.min(1, (a + s + d - t) / 0.004);
    out[t0 + i] += x * env * (c.v ?? 0.5);
  }
}
// Reverberação curta: quatro ecos de tempos diferentes e dois difusores.
function reverb(x, amount) {
  const N = x.length, sum = new Float32Array(N);
  for (const [ms, g] of [[29.7, 0.74], [37.1, 0.72], [41.1, 0.7], [43.7, 0.68]]) { const D = Math.round(ms * SR / 1000), b = new Float32Array(N); let lp = 0; for (let i = 0; i < N; i++) { const v = i >= D ? b[i - D] : 0; lp += 0.35 * (v - lp); b[i] = x[i] + g * lp; sum[i] += b[i] * 0.25; } }
  let y = sum; for (const ms of [5, 1.7]) { const D = Math.round(ms * SR / 1000), z = new Float32Array(N); for (let i = 0; i < N; i++) z[i] = -0.7 * y[i] + (i >= D ? y[i - D] + 0.7 * z[i - D] : 0); y = z; }
  for (let i = 0; i < N; i++) x[i] = x[i] * (1 - amount * 0.4) + y[i] * amount;
}
// Volume que se ouve: a parte mais forte (50 ms), sem os graves que o ouvido e o celular quase não pegam.
export function loudness(x) {
  let ly = 0, lx = 0, max = 0, sum = 0; const J = Math.round(0.05 * SR), k = 1 / (1 + TAU * 250 / SR), q = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) { ly = k * (ly + x[i] - lx); lx = x[i]; const m = 0.85 * ly + 0.15 * x[i]; q[i] = m * m; sum += q[i]; if (i >= J) sum -= q[i - J]; if (sum > max) max = sum; }
  return Math.sqrt(max / J);
}
export function render(r, seed = 7) {
  const rnd = random(seed), dur = r.dur || Math.max(...r.c.map(endOf)) + (r.room ? 0.35 : 0) + (r.echo ? r.echo[1] * 3 : 0) + 0.02, x = new Float32Array(Math.round(dur * SR));
  for (const c of r.c) layer(x, c, rnd);
  if (r.drive) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * r.drive) / Math.tanh(r.drive);
  if (r.rate || r.bits) { const p = SR / (r.rate || SR), levels = 2 ** ((r.bits || 16) - 1); let v = 0, next = 0; for (let i = 0; i < x.length; i++) { if (i >= next) { v = Math.round(x[i] * levels) / levels; next += p; } x[i] = v; } }
  if (r.echo) { const [m, t, wrap] = r.echo, D = Math.round(t * SR); for (let i = D; i < x.length; i++) x[i] += x[i - D] * (i < 2 * D ? m : wrap); }
  if (r.room) reverb(x, r.room);
  let mean = 0; for (let i = 0; i < x.length; i++) { mean += 0.002 * (x[i] - mean); x[i] -= mean; } // tira a corrente contínua
  // Iguala o volume ouvido ao alvo da receita; o pico nunca passa de 0,95.
  const target = r.vol || 0.2, f = loudness(x) || 1; let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v)); const g = Math.min(target / f, 0.95 / (peak || 1));
  const F = Math.min(x.length, Math.round(0.02 * SR)); for (let i = 0; i < x.length; i++) x[i] *= g * Math.min(1, (x.length - 1 - i) / F);
  return x;
}
// O som pronto de uma receita. Com `loop`, é um ambiente: o fim passa por cima do começo, e a volta não estala.
export function soundOf(r) {
  const x = render(r); if (!r.loop) return x;
  const n = Math.round(r.loop * SR), over = x.length - n, y = x.slice(0, n);
  for (let i = 0; i < over; i++) { const k = i / over; y[i] = x[i] * Math.sqrt(k) + x[n + i] * Math.sqrt(1 - k); }
  return y;
}
