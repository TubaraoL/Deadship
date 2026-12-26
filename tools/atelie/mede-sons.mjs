// Mede os sons do jogo (data/sounds.js) e os que esperam aprovação (sons.js) sem precisar ouvir: duração, pico, volume ouvido, onde está a energia e quanto sobra no alto-falante do celular.
//   node tools/atelie/mede-sons.mjs            a tabela
//   node tools/atelie/mede-sons.mjs --wav dir  grava também um .wav de cada um
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SOUNDS } from '../../public/js/data/sounds.js';
import { SR, loudness as forca, soundOf as rende } from '../../public/js/synth.js';
import './sons.js';

const LISTA = [...Object.entries(SOUNDS).map(([id, r]) => ({ id, r: { '-': r } })), ...globalThis.SONS.CANDIDATOS.filter((s) => s.r).map((s) => ({ ...s, r: Object.fromEntries(Object.entries(s.r).flatMap(([e, r]) => (Array.isArray(r) ? r.map((o, n) => [e + ' ' + (s.ids ? s.ids[n] : n + 1), o]) : [[e, r]]))) }))], i = process.argv.indexOf('--wav'), dir = i > 0 ? process.argv[i + 1] : null;
if (dir) mkdirSync(dir, { recursive: true });
// Energia por faixa, com a transformada de Fourier em blocos de 1024.
function faixas(x) {
  const N = 1024, pot = new Float64Array(N / 2);
  for (let p = 0; p + N <= Math.max(x.length, N); p += N / 2) {
    const re = new Float64Array(N), im = new Float64Array(N); for (let k = 0; k < N; k++) re[k] = (x[p + k] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * k) / N));
    for (let a = 1, j = 0; a < N; a++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (a < j) { [re[a], re[j]] = [re[j], re[a]]; } }
    for (let L = 2; L <= N; L <<= 1) for (let s = 0; s < N; s += L) for (let k = 0; k < L / 2; k++) { const w = (-2 * Math.PI * k) / L, c = Math.cos(w), d = Math.sin(w), u = s + k, v = u + L / 2, tr = re[v] * c - im[v] * d, ti = re[v] * d + im[v] * c; re[v] = re[u] - tr; im[v] = im[u] - ti; re[u] += tr; im[u] += ti; }
    for (let k = 0; k < N / 2; k++) pot[k] += re[k] ** 2 + im[k] ** 2;
  }
  const hz = (k) => (k * SR) / N, tot = pot.reduce((a, b) => a + b, 0) || 1, de = (a, b) => pot.reduce((s, v, k) => (hz(k) >= a && hz(k) < b ? s + v : s), 0) / tot;
  return { grave: de(0, 250), medio: de(250, 2000), agudo: de(2000, 6000), brilho: de(6000, 99999), centro: pot.reduce((s, v, k) => s + v * hz(k), 0) / tot };
}
const pct = (v) => (Math.round(v * 100) + '%').padStart(5);
console.log('som              est  dur ms  pico  ouvido  grave médio agudo brilho  centro Hz  celular');
for (const s of LISTA) for (const [e, r] of Object.entries(s.r)) {
  const x = rende(r), f = faixas(x); let pico = 0, ruim = 0; for (const v of x) { if (!Number.isFinite(v)) ruim++; pico = Math.max(pico, Math.abs(v)); }
  let ly = 0, lx = 0; const k = 1 / (1 + (2 * Math.PI * 400) / SR), cel = x.map((v) => { ly = k * (ly + v - lx); lx = v; return ly; }); // o alto-falante do celular quase não toca abaixo de 400 Hz
  let ultimo = x.length; while (ultimo > 0 && Math.abs(x[ultimo - 1]) < 0.003) ultimo--;
  console.log(s.id.padEnd(16), e.padEnd(2), String(Math.round((ultimo / SR) * 1000)).padStart(7), pico.toFixed(2).padStart(6), forca(x).toFixed(3).padStart(6), pct(f.grave), pct(f.medio), pct(f.agudo), pct(f.brilho), String(Math.round(f.centro)).padStart(9), (forca(cel) / forca(x)).toFixed(2).padStart(9), ruim ? 'ERRO: ' + ruim : '');
  if (dir) { const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40); x.forEach((v, j) => b.writeInt16LE(Math.round(v * 32767), 44 + j * 2)); writeFileSync(join(dir, `${s.id}-${e}.wav`), b); }
}
