// Os sons do jogo, em receitas para synth.js. Só entra aqui o que o autor aprovou de ouvido no ateliê (seção "Sons"); o que falta e a ordem
// estão em docs/guias/6-efeitos-sonoros.md. O caminho aprovado em 25/12/2026: luta com eco de porão (estilo C); interface, magia e cura
// pesadas e mais secas (estilo B).
import { BANK } from './sound-bank.js';
export const SOUNDS = {
 ...BANK,
 'ui-toque': { vol: 0.09, c: [
  { o: 'tri', f: [[0, 340], [0.04, 150]], d: 0.05, v: 0.7 },
  { o: 'noise', d: 0.012, v: 0.5, lp: 2600, hp: 700 },
  { o: 'sin', f: 120, d: 0.05, v: 0.4 } ] },
 'golpe-corte': { vol: 0.22, drive: 1.4, room: 0.35, c: [
  { o: 'noise', a: 0.05, d: 0.06, v: 0.45, lp: [[0, 900], [0.09, 4200]], hp: 500, q: 2 },
  { o: 'noise', t: 0.085, d: 0.05, v: 0.8, hp: 1600, lp: 5200 },
  { o: 'noise', t: 0.085, d: 0.2, v: 1.2, lp: [[0, 4200], [0.16, 600]], hp: 220 },
  { o: 'sin', t: 0.085, f: [[0, 165], [0.16, 48]], d: 0.2, v: 0.5 },
  { o: 'fm', t: 0.085, f: 610, r: 1.52, i: 2.4, d: 0.2, v: 0.4 } ] },
 'golpe-critico': { vol: 0.28, drive: 2, room: 0.45, c: [
  { o: 'noise', a: 0.06, d: 0.05, v: 0.45, lp: [[0, 900], [0.1, 5200]], hp: 500, q: 2 },
  { o: 'noise', t: 0.1, d: 0.06, v: 1.1, hp: 1600 },
  { o: 'noise', t: 0.1, d: 0.38, v: 1.4, lp: [[0, 5600], [0.3, 500]], hp: 220 },
  { o: 'sin', t: 0.1, f: [[0, 175], [0.3, 38]], d: 0.45, v: 0.75 },
  { o: 'fm', t: 0.11, f: 740, r: 1.41, i: 4, d: 0.65, v: 0.55 },
  { o: 'fm', t: 0.11, f: 415, r: 2.76, i: 2, d: 0.7, v: 0.35 } ] },
 'heroi-ferido': { vol: 0.22, drive: 1.5, room: 0.22, c: [
  { o: 'sq', f: [[0, 392], [0.08, 370]], s: 0.05, d: 0.05, v: 0.45, lp: 1900, duty: 0.35 },
  { o: 'sq', t: 0.09, f: [[0, 277], [0.16, 208]], s: 0.05, d: 0.13, v: 0.5, lp: [[0, 1700], [0.18, 700]], duty: 0.35 },
  { o: 'noise', d: 0.06, v: 0.8, lp: 1300, hp: 220 },
  { o: 'sin', f: [[0, 170], [0.1, 60]], d: 0.16, v: 0.7 } ] },
 'flecha-solta': { vol: 0.17, room: 0.35, c: [
  { o: 'tri', f: [[0, 175], [0.04, 112], [0.2, 104]], d: 0.2, v: 0.8, vib: [29, 1.3] },
  { o: 'noise', t: 0.02, a: 0.11, s: 0.05, d: 0.08, v: 0.6, lp: [[0, 1500], [0.24, 3400]], hp: 900, q: 3 } ] },
 'flecha-crava': { vol: 0.12781, room: 0.35, c: [
  { o: 'noise', d: 0.06, v: 1.3, lp: [[0, 3600], [0.05, 900]] },
  { o: 'sin', f: [[0, 230], [0.07, 80]], d: 0.1, v: 0.6 },
  { o: 'tri', t: 0.005, f: 330, d: 0.12, v: 0.35, vib: [27, 0.9] } ] },
 'fogo-sopro': { vol: 0.10541, drive: 1.8, c: [
  { o: 'noise', a: 0.12, s: 0.08, d: 0.1, v: 0.6, lp: [[0, 350], [0.27, 2100]], q: 2 } ] },
 'fogo-explode': { vol: 0.25, drive: 1.8, c: [
  { o: 'noise', d: 0.55, v: 1.7, lp: [[0, 6500], [0.12, 2600], [0.5, 500]], hp: 180 },
  { o: 'sin', f: [[0, 140], [0.3, 42]], d: 0.42, v: 0.7 },
  { o: 'saw', f: [[0, 260], [0.3, 90]], d: 0.3, v: 0.45, lp: 1600 },
  { o: 'crackle', a: 0.02, s: 0.32, d: 0.3, dens: 55, v: 0.4, hp: 1200 } ] },
 'cura': { vol: 0.14, room: 0.25, c: [
  { o: 'tri', t: 0, a: 0.012, f: 587.33, s: 0.04, d: 0.32, v: 0.55 },
  { o: 'saw', t: 0, a: 0.02, f: 294.84, s: 0.03, d: 0.3, v: 0.28, lp: 1500 },
  { o: 'fm', t: 0, f: 1174.7, r: 2, i: 0.8, d: 0.2, v: 0.1 },
  { o: 'tri', t: 0.09, a: 0.012, f: 698.46, s: 0.04, d: 0.32, v: 0.55 },
  { o: 'saw', t: 0.09, a: 0.02, f: 350.63, s: 0.03, d: 0.3, v: 0.28, lp: 1500 },
  { o: 'fm', t: 0.09, f: 1396.9, r: 2, i: 0.8, d: 0.2, v: 0.1 },
  { o: 'tri', t: 0.18, a: 0.012, f: 880, s: 0.04, d: 0.32, v: 0.55 },
  { o: 'saw', t: 0.18, a: 0.02, f: 441.76, s: 0.03, d: 0.3, v: 0.28, lp: 1500 },
  { o: 'fm', t: 0.18, f: 1760, r: 2, i: 0.8, d: 0.2, v: 0.1 } ] },
 'inimigo-cai': { vol: 0.2, room: 0.25, c: [
  { o: 'noise', d: 0.1, v: 0.7, lp: [[0, 2600], [0.1, 400]] },
  { o: 'sin', f: [[0, 200], [0.12, 60]], d: 0.15, v: 0.9 },
  { o: 'noise', t: 0.08, a: 0.12, s: 0.05, d: 0.35, v: 0.55, lp: [[0, 500], [0.5, 3200]], hp: 350, q: 5 },
  { o: 'tri', t: 0.08, a: 0.1, f: [[0, 230], [0.5, 720]], s: 0.05, d: 0.35, v: 0.3, vib: [7, 0.5] } ] },
 'sala-limpa': { vol: 0.17, room: 0.6, c: [
  { o: 'fm', t: 0, f: 293.66, r: 3.01, i: 2, d: 0.9, v: 0.35 },
  { o: 'sin', t: 0, f: 146.83, d: 0.8, v: 0.4 },
  { o: 'fm', t: 0.2, f: 440, r: 3.01, i: 2, d: 0.9, v: 0.35 },
  { o: 'sin', t: 0.2, f: 220, d: 0.8, v: 0.4 },
  { o: 'fm', t: 0.4, f: 587.33, r: 3.01, i: 2, d: 0.9, v: 0.35 },
  { o: 'sin', t: 0.4, f: 293.66, d: 0.8, v: 0.4 },
  { o: 'saw', t: 0.38, a: 0.16, f: 292.49, s: 0.2, d: 0.5, v: 0.16, lp: 900, vib: [5, 0.15] },
  { o: 'saw', t: 0.4, a: 0.16, f: 349.23, s: 0.2, d: 0.5, v: 0.16, lp: 900, vib: [5, 0.15] },
  { o: 'saw', t: 0.42, a: 0.16, f: 441.76, s: 0.2, d: 0.5, v: 0.16, lp: 900, vib: [5, 0.15] },
  { o: 'sin', t: 0.4, f: [[0, 98], [0.3, 40]], d: 0.5, v: 0.6 } ] },
 'arcano-solta': { vol: 0.13, drive: 1.6, c: [
  { o: 'noise', d: 0.12, v: 0.35, a: 0.05, lp: [[0, 500], [0.16, 2400]], q: 3 },
  { o: 'saw', f: [[0, 150], [0.16, 420]], d: 0.12, v: 0.5, a: 0.03, lp: 1800 },
  { o: 'fm', f: [[0, 300], [0.16, 620]], d: 0.12, v: 0.4, a: 0.03, r: 2, i: 3 } ] },
 'arcano-choca': { vol: 0.2, drive: 1.6, c: [
  { o: 'noise', d: 0.22, v: 1, lp: [[0, 4200], [0.18, 600]], hp: 200 },
  { o: 'sin', f: [[0, 170], [0.2, 48]], d: 0.24, v: 0.6 },
  { o: 'fm', f: [[0, 560], [0.25, 260]], d: 0.28, v: 0.7, r: 1.41, i: 4 } ] },
 'gelo-solta': { vol: 0.11, c: [
  { o: 'noise', d: 0.12, v: 0.6, a: 0.1, s: 0.04, lp: [[0, 900], [0.22, 2600]], hp: 600, q: 7 },
  { o: 'sin', f: [[0, 1300], [0.22, 1900]], d: 0.1, v: 0.12, a: 0.1, vib: [9, 0.6] } ] },
 'gelo-choca': { vol: 0.19, room: 0.25, c: [
  { o: 'noise', d: 0.03, v: 1.4, lp: 5000, hp: 900 },
  { o: 'metal', f: [[0, 5200], [0.1, 2400]], d: 0.1, v: 0.45, lp: 5000 },
  { o: 'noise', d: 0.3, v: 0.7, t: 0.02, lp: [[0, 2800], [0.28, 800]], hp: 500, q: 6 },
  { o: 'sin', f: [[0, 180], [0.1, 60]], d: 0.14, v: 0.6 } ] },
 'canhao-solta': { vol: 0.22, drive: 2, room: 0.4, c: [
  { o: 'noise', d: 0.4, v: 1.5, lp: [[0, 5200], [0.1, 1500], [0.35, 300]], hp: 150 },
  { o: 'sin', f: [[0, 130], [0.25, 36]], d: 0.35, v: 0.8 },
  { o: 'noise', d: 0.02, v: 0.8, hp: 1500 } ] },
 'canhao-choca': { vol: 0.24, drive: 1.6, room: 0.35, c: [
  { o: 'noise', d: 0.24, v: 1.2, lp: [[0, 3200], [0.2, 400]], hp: 180 },
  { o: 'sin', f: [[0, 150], [0.2, 42]], d: 0.26, v: 0.8 },
  { o: 'tri', f: [[0, 300], [0.08, 170]], d: 0.12, v: 0.6 },
  { o: 'crackle', t: 0.03, s: 0.1, d: 0.25, dens: 60, v: 0.6, lp: 2600, hp: 500 } ] },
 'golpe-erra': { vol: 0.14, room: 0.3, c: [
  { o: 'noise', d: 0.16, v: 1, a: 0.11, lp: [[0, 350], [0.12, 1500], [0.28, 400]], hp: 220, q: 4 },
  { o: 'sin', f: [[0, 90], [0.12, 160], [0.28, 70]], d: 0.14, v: 0.25, a: 0.1 } ] },
 'espinhos': { vol: 0.19, drive: 1.5, c: [
  { o: 'noise', d: 0.03, v: 1.2, lp: 4200, hp: 600 },
  { o: 'fm', f: 880, d: 0.1, v: 0.5, r: 1.41, i: 3 },
  { o: 'sq', f: [[0, 370], [0.14, 247]], d: 0.1, v: 0.4, t: 0.05, s: 0.05, lp: 1700, duty: 0.35 },
  { o: 'sin', f: [[0, 160], [0.1, 60]], d: 0.14, v: 0.6, t: 0.05 } ] },
 'portal': { vol: 0.19, room: 0.3, dur: 1.5, c: [
  { o: 'fm', f: 294, d: 0.03, v: 0.5, a: 0.95, r: 1.41, i: 3 },
  { o: 'fm', f: 441, d: 0.03, v: 0.35, a: 0.95, r: 2.01, i: 2 },
  { o: 'noise', d: 0.03, v: 0.4, a: 0.95, lp: [[0, 400], [0.95, 4000]], hp: 300 },
  { o: 'sin', f: [[0, 180], [0.2, 38]], d: 0.35, v: 0.9, t: 0.97 },
  { o: 'noise', d: 0.1, v: 0.9, t: 0.97, lp: 1800, hp: 200 } ] },
 'nivel': { vol: 0.17, room: 0.5, c: [
  { o: 'fm', f: 293.66, d: 0.7, v: 0.4, t: 0, r: 3.01, i: 2 },
  { o: 'sin', f: 146.83, d: 0.5, v: 0.35, t: 0 },
  { o: 'fm', f: 440, d: 0.7, v: 0.4, t: 0.13, r: 3.01, i: 2 },
  { o: 'sin', f: 220, d: 0.5, v: 0.35, t: 0.13 },
  { o: 'fm', f: 587.33, d: 0.7, v: 0.4, t: 0.26, r: 3.01, i: 2 },
  { o: 'sin', f: 293.665, d: 0.5, v: 0.35, t: 0.26 },
  { o: 'fm', f: 739.99, d: 0.7, v: 0.4, t: 0.39, r: 3.01, i: 2 },
  { o: 'sin', f: 369.995, d: 0.5, v: 0.35, t: 0.39 } ] },
 'derrota': { vol: 0.2, room: 0.6, dur: 1.9, c: [
  { o: 'fm', f: 147, d: 1.3, v: 0.6, r: 3.51, i: 3, lp: 1500 },
  { o: 'sin', f: 73, d: 1.1, v: 0.5 },
  { o: 'fm', f: 139, d: 1.1, v: 0.7, t: 0.55, r: 3.51, i: 3.5, lp: 1300 },
  { o: 'sin', f: 69, d: 0.9, v: 0.6, t: 0.55 },
  { o: 'noise', d: 0.6, v: 0.35, t: 0.55, a: 0.2, lp: [[0, 900], [0.7, 300]], hp: 200, q: 4 } ] },
 'renasceu': { vol: 0.2, drive: 1.4, room: 0.25, c: [
  { o: 'sin', f: [[0, 130], [0.08, 55]], d: 0.12, v: 1, t: 0 },
  { o: 'tri', f: [[0, 330], [0.05, 160]], d: 0.07, v: 0.5, t: 0 },
  { o: 'noise', d: 0.04, v: 0.5, t: 0, lp: 900 },
  { o: 'sin', f: [[0, 130], [0.08, 55]], d: 0.12, v: 1, t: 0.17 },
  { o: 'tri', f: [[0, 330], [0.05, 160]], d: 0.07, v: 0.5, t: 0.17 },
  { o: 'noise', d: 0.04, v: 0.5, t: 0.17, lp: 900 },
  { o: 'noise', d: 0.4, v: 1.3, t: 0.5, a: 0.07, lp: [[0, 700], [0.1, 5000], [0.45, 600]], hp: 220 },
  { o: 'saw', f: [[0, 147], [0.12, 294]], d: 0.5, v: 0.4, t: 0.5, a: 0.04, s: 0.1, lp: 1700 },
  { o: 'tri', f: [[0, 294], [0.12, 587]], d: 0.5, v: 0.5, t: 0.5, a: 0.04, s: 0.1 } ] },
 'pocao-vida': { vol: 0.15, room: 0.2, c: [
  { o: 'sin', f: [[0, 380], [0.03, 900]], d: 0.04, v: 0.8 },
  { o: 'noise', d: 0.02, v: 0.6, lp: 3000, hp: 500 },
  { o: 'sin', f: [[0, 230], [0.07, 520]], d: 0.04, v: 0.7, t: 0.12, a: 0.01, s: 0.04 },
  { o: 'noise', d: 0.04, v: 0.35, t: 0.12, a: 0.02, lp: 1100, hp: 300, q: 4 },
  { o: 'sin', f: [[0, 230], [0.07, 520]], d: 0.04, v: 0.7, t: 0.24, a: 0.01, s: 0.04 },
  { o: 'noise', d: 0.04, v: 0.35, t: 0.24, a: 0.02, lp: 1100, hp: 300, q: 4 },
  { o: 'tri', f: 587.33, d: 0.3, v: 0.5, t: 0.36, a: 0.01, s: 0.03 },
  { o: 'tri', f: 880, d: 0.34, v: 0.5, t: 0.44, a: 0.01, s: 0.03 },
  { o: 'saw', f: 294.8, d: 0.34, v: 0.28, t: 0.36, a: 0.02, s: 0.06, lp: 1500 } ] },
 'pocao-mana': { vol: 0.15, room: 0.2, c: [
  { o: 'sin', f: [[0, 380], [0.03, 900]], d: 0.04, v: 0.8 },
  { o: 'noise', d: 0.02, v: 0.6, lp: 3000, hp: 500 },
  { o: 'sin', f: [[0, 230], [0.07, 520]], d: 0.04, v: 0.7, t: 0.12, a: 0.01, s: 0.04 },
  { o: 'noise', d: 0.04, v: 0.35, t: 0.12, a: 0.02, lp: 1100, hp: 300, q: 4 },
  { o: 'sin', f: [[0, 230], [0.07, 520]], d: 0.04, v: 0.7, t: 0.24, a: 0.01, s: 0.04 },
  { o: 'noise', d: 0.04, v: 0.35, t: 0.24, a: 0.02, lp: 1100, hp: 300, q: 4 },
  { o: 'fm', f: 784, d: 0.32, v: 0.4, t: 0.36, a: 0.01, r: 2, i: 1.4 },
  { o: 'fm', f: 1174.7, d: 0.36, v: 0.4, t: 0.44, a: 0.01, r: 2, i: 1.4 },
  { o: 'sin', f: 392, d: 0.34, v: 0.4, t: 0.36, a: 0.03, s: 0.05, vib: [6, 0.3] } ] },
 'mag-guarda': { vol: 0.18, room: 0.35, c: [
  { o: 'tri', f: [[0, 430], [0.06, 290]], d: 0.13, v: 0.9 },
  { o: 'sin', f: [[0, 150], [0.1, 70]], d: 0.18, v: 0.6 },
  { o: 'noise', d: 0.07, v: 1.5, lp: 2600, hp: 350 },
  { o: 'fm', f: 560, d: 0.09, v: 0.5, r: 1.41, i: 1.6 } ] },
 'mag-escudo': { vol: 0.16, room: 0.25, c: [
  { o: 'fm', f: [[0, 392], [0.18, 523]], d: 0.35, v: 0.45, a: 0.14, s: 0.06, r: 2, i: 1.6 },
  { o: 'fm', f: [[0, 588], [0.18, 784]], d: 0.35, v: 0.3, a: 0.14, s: 0.06, r: 2, i: 1.2 },
  { o: 'sin', f: [[0, 170], [0.1, 70]], d: 0.18, v: 0.7, t: 0.19 },
  { o: 'noise', d: 0.04, v: 0.7, t: 0.19, lp: 3800, hp: 500 } ] },
 'mag-furia': { vol: 0.19, drive: 1.5, room: 0.4, c: [
  { o: 'sin', f: [[0, 165], [0.12, 55]], d: 0.2, v: 0.5, t: 0 },
  { o: 'tri', f: [[0, 520], [0.06, 270]], d: 0.12, v: 0.6, t: 0 },
  { o: 'noise', d: 0.09, v: 1, t: 0, lp: 2800, hp: 400 },
  { o: 'sin', f: [[0, 165], [0.12, 55]], d: 0.2, v: 0.65, t: 0.15 },
  { o: 'tri', f: [[0, 520], [0.06, 270]], d: 0.12, v: 0.8, t: 0.15 },
  { o: 'noise', d: 0.09, v: 1.4, t: 0.15, lp: 2800, hp: 400 },
  { o: 'sin', f: [[0, 165], [0.12, 55]], d: 0.2, v: 0.8, t: 0.3 },
  { o: 'tri', f: [[0, 520], [0.06, 270]], d: 0.12, v: 1, t: 0.3 },
  { o: 'noise', d: 0.09, v: 1.8, t: 0.3, lp: 2800, hp: 400 } ] },
 'mag-salto': { vol: 0.15, room: 0.35, echo: [0.25, 0.1, 0.25], c: [
  { o: 'tri', f: [[0, 260], [0.16, 1100]], d: 0.04, v: 0.55, a: 0.03, s: 0.12, vib: [18, 0.7] },
  { o: 'tri', f: [[0, 1000], [0.18, 240]], d: 0.1, v: 0.55, t: 0.24, a: 0.01, s: 0.1, vib: [18, 0.7] },
  { o: 'noise', d: 0.1, v: 0.4, t: 0.24, lp: 2400, hp: 500, q: 3 } ] },
 'mag-arma': { vol: 0.15, room: 0.25, c: [
  { o: 'noise', d: 0.015, v: 0.8, t: 0, lp: 3600, hp: 700 },
  { o: 'fm', f: 480, d: 0.03, v: 0.4, t: 0, r: 1.52, i: 2 },
  { o: 'noise', d: 0.015, v: 0.8, t: 0.05, lp: 3600, hp: 700 },
  { o: 'fm', f: 540, d: 0.03, v: 0.4, t: 0.05, r: 1.52, i: 2 },
  { o: 'noise', d: 0.015, v: 0.8, t: 0.1, lp: 3600, hp: 700 },
  { o: 'fm', f: 600, d: 0.03, v: 0.4, t: 0.1, r: 1.52, i: 2 },
  { o: 'noise', d: 0.015, v: 0.8, t: 0.15, lp: 3600, hp: 700 },
  { o: 'fm', f: 660, d: 0.03, v: 0.4, t: 0.15, r: 1.52, i: 2 },
  { o: 'tri', f: [[0, 260], [0.12, 420]], d: 0.08, v: 0.35, t: 0.14, s: 0.06, vib: [31, 1.4] },
  { o: 'noise', d: 0.05, v: 1, t: 0.29, lp: 3000, hp: 300 },
  { o: 'fm', f: 350, d: 0.16, v: 0.6, t: 0.29, r: 1.41, i: 3 },
  { o: 'sin', f: [[0, 170], [0.08, 75]], d: 0.12, v: 0.7, t: 0.29 } ] },
 'mag-area': { vol: 0.2, drive: 1.3, room: 0.35, c: [
  { o: 'noise', d: 0.18, v: 1, a: 0.14, s: 0.04, lp: [[0, 450], [0.16, 4200], [0.36, 600]], hp: 300, q: 2.5 },
  { o: 'fm', f: [[0, 480], [0.18, 760], [0.4, 520]], d: 0.3, v: 0.35, a: 0.12, r: 1.52, i: 2.4 },
  { o: 'sin', f: [[0, 80], [0.16, 150], [0.36, 55]], d: 0.2, v: 0.5, a: 0.12 } ] },
 'mag-golpe': { vol: 0.25, drive: 2, room: 0.35, c: [
  { o: 'noise', d: 0.22, v: 2, lp: [[0, 3600], [0.18, 600]], hp: 300 },
  { o: 'sin', f: [[0, 190], [0.2, 40]], d: 0.32, v: 0.8 },
  { o: 'tri', f: [[0, 560], [0.07, 260]], d: 0.13, v: 0.9 },
  { o: 'crackle', t: 0.05, s: 0.12, d: 0.25, dens: 55, v: 0.7, lp: 3000, hp: 600 } ] },
 'est-queima': { vol: 0.14, c: [
  { o: 'noise', d: 0.05, v: 0.9, a: 0.03, hp: 2200, lp: 6500 },
  { o: 'noise', d: 0.26, v: 1, t: 0.1, a: 0.04, lp: [[0, 3600], [0.25, 600]], hp: 250 },
  { o: 'saw', f: [[0, 150], [0.12, 260]], d: 0.16, v: 0.3, t: 0.1, a: 0.04, lp: 1400 } ] },
 'est-veneno': { vol: 0.14, room: 0.12, c: [
  { o: 'tri', f: [[0, 430], [0.2, 620], [0.42, 330]], vib: [19, 6], d: 0.2, v: 0.8, a: 0.03, s: 0.2, lp: 2600 },
  { o: 'fm', f: [[0, 210], [0.4, 140]], vib: [13, 4], r: 0.5, i: 4, d: 0.22, v: 0.5, a: 0.03, s: 0.18 },
  { o: 'noise', d: 0.16, v: 0.3, a: 0.05, s: 0.2, lp: [[0, 700], [0.15, 1900], [0.4, 600]], hp: 400, q: 5 },
  { o: 'sin', f: [[0, 520], [0.05, 1150]], d: 0.03, v: 0.5, t: 0.4, a: 0.006, s: 0.02 }] },
 'raio-salta': { vol: 0.17, drive: 2.4, bits: 7, c: [
  { o: 'sq', duty: 0.18, f: [[0, 118], [0.16, 150], [0.2, 520]], vib: [46, 3], d: 0.05, v: 0.6, a: 0.004, s: 0.16, lp: 4800 },
  { o: 'metal', short: 1, f: [[0, 2400], [0.17, 3600]], d: 0.04, v: 0.3, a: 0.01, s: 0.15, hp: 900 },
  { o: 'noise', d: 0.06, v: 1, t: 0.17, hp: 900, lp: 8000 }, { o: 'saw', f: [[0, 1900], [0.08, 140]], d: 0.09, v: 0.7, t: 0.17 }, { o: 'crackle', dens: 80, d: 0.16, v: 0.6, t: 0.22, hp: 1000 }] },
 'sino-dobra': { vol: 0.2, room: 0.55, dur: 1.9, c: [{ o: 'noise', d: 0.04, v: 1, lp: 4200, hp: 500 }, { o: 'fm', f: 233, r: 2.76, i: 2.4, d: 1.3, v: 0.8 }, { o: 'sin', f: 466, d: 1.1, v: 0.5 }, { o: 'sin', f: 557, d: 0.8, v: 0.35 }, { o: 'sin', f: 702, d: 0.6, v: 0.3 }, { o: 'sin', f: 117, d: 1.3, v: 0.5 }] },
 'abordagem-solta': { vol: 0.24, drive: 2.2, room: 0.35, dur: 1.1, c: [{ o: 'noise', d: 0.02, v: 0.35, a: 0.02, s: 0.12, hp: 3000, lp: 9000 }, { o: 'crackle', s: 0.13, d: 0.02, dens: 160, v: 0.4, hp: 1800 }, { o: 'noise', d: 0.45, v: 1.5, t: 0.15, lp: [[0, 5600], [0.1, 1500], [0.4, 320]], hp: 140 }, { o: 'sin', f: [[0, 135], [0.3, 36]], d: 0.4, v: 0.8, t: 0.15 }, { o: 'tri', f: [[0, 380], [0.1, 130]], d: 0.15, v: 0.6, t: 0.15 }] },
 'abordagem-choca': { vol: 0.24, drive: 1.6, room: 0.3, dur: 1.1, c: [{ o: 'noise', d: 0.2, v: 1.2, lp: [[0, 4600], [0.18, 700]], hp: 200 }, { o: 'noise', d: 0.5, v: 0.8, t: 0.1, a: 0.08, lp: [[0, 900], [0.15, 3200], [0.5, 500]], hp: 280 }, { o: 'crackle', t: 0.12, s: 0.25, d: 0.3, dens: 50, v: 0.7, lp: 3000, hp: 600 }, { o: 'sin', f: [[0, 150], [0.2, 45]], d: 0.25, v: 0.6 }] },
 'tridente-onda': { vol: 0.2, room: 0.3, dur: 1.2, c: [{ o: 'noise', d: 0.5, v: 1.3, a: 0.14, s: 0.06, lp: [[0, 500], [0.16, 5200], [0.7, 700]], hp: 250, q: 1.3 }, { o: 'noise', d: 0.4, v: 0.5, t: 0.22, a: 0.05, lp: 6500, hp: 2200 }, { o: 'sin', f: [[0, 60], [0.16, 130], [0.5, 45]], d: 0.35, v: 0.7, a: 0.1 }] },
 'est-atordoa': { vol: 0.16, room: 0.2, c: [
  { o: 'noise', d: 0.07, v: 1.1, lp: 1200, hp: 180 },
  { o: 'sin', f: [[0, 160], [0.12, 50]], d: 0.18, v: 0.9 },
  { o: 'sin', f: [[0, 1480], [0.6, 1400]], d: 0.4, v: 0.22, t: 0.05, a: 0.05, s: 0.1, vib: [5, 0.25] },
  { o: 'sin', f: 740, d: 0.35, v: 0.18, t: 0.05, a: 0.05, s: 0.1, vib: [4, 0.3] } ] },
 'est-congela': { vol: 0.17, room: 0.25, c: [
  { o: 'crackle', a: 0.2, s: 0.05, d: 0.06, dens: 190, v: 0.7, hp: 900 },
  { o: 'fm', f: [[0, 620], [0.26, 1240]], d: 0.05, v: 0.3, a: 0.18, s: 0.05, r: 3.4, i: 2 },
  { o: 'noise', d: 0.06, v: 1.1, t: 0.28, lp: 4200, hp: 500 },
  { o: 'sin', f: [[0, 180], [0.12, 60]], d: 0.18, v: 0.8, t: 0.28 },
  { o: 'fm', f: 1040, d: 0.2, v: 0.35, t: 0.28, r: 2.76, i: 2 } ] },
 'arm-dispara': { vol: 0.2, room: 0.3, c: [
  { o: 'tri', f: [[0, 330], [0.12, 210]], d: 0.16, v: 0.7, vib: [34, 2.2] },
  { o: 'noise', d: 0.06, v: 1.1, t: 0.02, lp: 3600, hp: 350 },
  { o: 'fm', f: 900, d: 0.06, v: 0.4, t: 0.12, r: 1.52, i: 2.6 },
  { o: 'noise', d: 0.02, v: 0.5, t: 0.12, lp: 5000, hp: 1200 },
  { o: 'fm', f: 810, d: 0.06, v: 0.4, t: 0.17, r: 1.52, i: 2.6 },
  { o: 'noise', d: 0.02, v: 0.5, t: 0.17, lp: 5000, hp: 1200 },
  { o: 'fm', f: 720, d: 0.06, v: 0.4, t: 0.21, r: 1.52, i: 2.6 },
  { o: 'noise', d: 0.02, v: 0.5, t: 0.21, lp: 5000, hp: 1200 },
  { o: 'fm', f: 630, d: 0.06, v: 0.4, t: 0.27, r: 1.52, i: 2.6 },
  { o: 'noise', d: 0.02, v: 0.5, t: 0.27, lp: 5000, hp: 1200 },
  { o: 'sin', f: [[0, 170], [0.1, 60]], d: 0.16, v: 0.7, t: 0.02 } ] },
 'ui-abre': { vol: 0.09, c: [
  { o: 'tri', f: 293.66, d: 0.05, v: 0.6, s: 0.02 },
  { o: 'tri', f: 440, d: 0.1, v: 0.6, t: 0.06, s: 0.03 },
  { o: 'noise', d: 0.012, v: 0.4, lp: 2600, hp: 700 } ] },
 'ui-fecha': { vol: 0.09, c: [
  { o: 'tri', f: 440, d: 0.05, v: 0.6, s: 0.02 },
  { o: 'tri', f: 293.66, d: 0.1, v: 0.7, t: 0.06, s: 0.03 },
  { o: 'noise', d: 0.012, v: 0.4, lp: 2600, hp: 700 } ] },
 'ui-confirma': { vol: 0.14, room: 0.3, c: [
  { o: 'noise', d: 0.05, v: 1, lp: 2000, hp: 250 },
  { o: 'sin', f: [[0, 180], [0.1, 65]], d: 0.16, v: 0.9 },
  { o: 'fm', f: 587.33, d: 0.4, v: 0.45, t: 0.03, r: 3.01, i: 1.8 } ] },
 'ui-negado': { vol: 0.1, c: [
  { o: 'sq', f: 139, d: 0.03, v: 0.5, t: 0, s: 0.05, lp: 2000, hp: 220, duty: 0.25 },
  { o: 'sq', f: 139, d: 0.03, v: 0.5, t: 0.09, s: 0.05, lp: 2000, hp: 220, duty: 0.25 } ] },
 'carta-previa': { vol: 0.09, c: [
  { o: 'noise', d: 0.03, v: 0.6, a: 0.05, s: 0.02, lp: 4200, hp: 1300 },
  { o: 'noise', d: 0.015, v: 1.2, t: 0.09, lp: 3400, hp: 500 },
  { o: 'tri', f: [[0, 420], [0.03, 220]], d: 0.04, v: 0.6, t: 0.09 } ] },
 'passo-madeira': { vol: 0.05, c: [
  { o: 'tri', f: [[0, 460], [0.03, 250]], d: 0.03, v: 0.8 },
  { o: 'noise', d: 0.008, v: 0.5, lp: 2600, hp: 600 } ] },
 'passo-mata': { vol: 0.055, c: [
  { o: 'noise', a: 0.015, d: 0.06, v: 1, lp: 1500, hp: 350 },
  { o: 'sin', f: [[0, 180], [0.05, 90]], d: 0.06, v: 0.5 } ] },
 'passo-pedra': { vol: 0.055, c: [
  { o: 'noise', d: 0.014, v: 1, lp: 3600, hp: 600 },
  { o: 'fm', f: 540, d: 0.03, v: 0.4, r: 1.41, i: 1.4 },
  { o: 'sin', f: [[0, 190], [0.04, 100]], d: 0.05, v: 0.6 } ] },
};
// Projéteis (id de art/projectiles.js): [som do disparo, som do choque, tom, volume, quanto o choque começa antes da chegada (s)].
// O tom acima de 1 deixa mais agudo e curto; abaixo, mais grave e longo.
const arrow = (rate = 1, vol = 1, hit = 'flecha-crava') => ['flecha-solta', hit, rate, vol], fire = (rate = 1, vol = 1) => ['fogo-sopro', 'fogo-explode', rate, vol];
const arcane = (rate = 1, vol = 1) => ['arcano-solta', 'arcano-choca', rate, vol], ice = (rate = 1, vol = 1, hit = 'gelo-choca', early = 0) => ['gelo-solta', hit, rate, vol, early];
export const SHOT_SOUNDS = {
 flecha: arrow(), flechaCerteira: arrow(0.94), flechaPerfurante: arrow(1.08), flechaMortal: arrow(0.82, 1.2), flechaRomba: arrow(1, 1, 'flecha-romba'), flechaSangrenta: arrow(1, 1, 'flecha-sangra'), flechaBoleadeira: arrow(1, 1, 'flecha-boleadeira'),
 virote: arrow(0.8, 1.1), // a besta: a mesma corda, mais grave
 flechaExplosiva: ['flecha-solta', 'fogo-explode', 1.15, 0.9],
 brasa: fire(1.45, 0.55), faisca: fire(1.6, 0.6), fogoBola: fire(), chamaViva: fire(1.15), explosaoChamas: fire(0.88, 1.1), meteoro: ['meteoro-cai', 'meteoro-choca', 1, 1], bolaFogo: fire(1.25, 0.75),
 arcano: arcane(), missilArcano: arcane(0.85, 1.15),
 cristal: ice(), lancaGelo: ice(0.92, 1.1), estilhacoGelo: ice(1.12), lancaGlacial: ice(0.78, 1.2),
 estilhacar: ice(1, 1, 'estilhacar-choca'), prisaoGelo: ice(1, 1, 'prisao-choca'), prisma: ice(1, 1, 'prisma-choca'), zeroAbsoluto: ice(1, 1, 'zero-choca', 0.3), // o estrondo do Zero Absoluto vem 0,3 s depois do silêncio dele
 ondaRemo: ['midna-jato', 'corte-choca', 1.15, 0.75], // o Remo do Barqueiro: água, mais aguda e mais baixa que o jato da Midna
 peixe: ['machado-solta', 'flecha-romba', 1.3, 0.8], // o peixe do Naufragado
 balaCanhao: ['canhao-solta', 'canhao-choca', 1, 1], machado: ['machado-solta', 'machado-crava', 1, 1], arpao: ['arpao-solta', 'arpao-crava', 1, 1], corte: ['corte-solta', 'corte-choca', 1, 1],
};
// Cartas de ação, no instante em que são usadas: uma ou mais camadas, [som, tom, atraso, volume].
const base = (id, rate, extra) => (extra ? [[id, rate], [extra, 1, 0.08]] : [[id, rate]]);
export const CARD_SOUNDS = {
 // Guerreiro, Bárbaro e Templário
 skill_warrior: base('carta-provocar'), investida: base('carta-investida'), escudo_madeira: base('mag-guarda'), acao_dupla: base('mag-furia', 1.12),
 sede_sangue: base('carta-sede'), furia_cega: base('mag-furia'), sacrificio: base('carta-sacrificio'), rompante: base('mag-furia', 1.25), pele_grossa: base('mag-guarda', 0.85), salto_selvagem: base('mag-salto', 0.85),
 decapitar: base('carta-decapitar'), frenesi: base('carta-frenesi'), tudo_ou_nada: base('carta-tudo-ou-nada'),
 golpe_escudo: base('carta-golpe-escudo'), oracao: base('mag-sagrado'), golpe_circular: base('mag-area'), muralha: base('carta-muralha'), represalia: base('mag-guarda', 1.2, 'camada-ferro'), punicao_divina: [['mag-sagrado', 1, 0.3]],
 escudo_fe: base('mag-escudo', 0.9), onda_sagrada: base('carta-onda-sagrada'), fe_inabalavel: [['mag-sagrado', 1.2, 0, 0.8]], consagrar_chao: base('carta-consagrar'), martelo_justica: base('carta-martelo'),
 // Arqueiro, Caçador e Patrulheiro
 passo_rapido: base('carta-passo-rapido'), olho_aguia: base('carta-olho-aguia'), marcar_presa: base('carta-marcar'), atacar: base('carta-atacar'), uivo: base('carta-uivo'), trocar_lugar: base('mag-salto', 1.12), fera_alfa: base('carta-fera-alfa'), cuidar_lobo: [['lobo-chega', 1, 0.35, 0.7]],
 chuva_flechas: base('carta-chuva'), tempestade_flechas: base('carta-tempestade'), bomba_fumaca: base('carta-bomba-fumaca'), campo_minado: [['mag-arma', 0.9, 0, 0.8], ['mag-arma', 1, 0.2, 0.8], ['mag-arma', 1.1, 0.4, 0.8]],
 armadilha_caca: base('mag-arma'), armadilha_fumaca: base('mag-arma', 1.12, 'camada-pavio'), armadilha_espinhos: base('mag-arma', 0.9, 'camada-ferro'), rede: base('mag-arma', 1.2, 'camada-corda'),
 // Mago, Mago de Fogo e Mago de Gelo
 escudo_arcano: base('mag-escudo'), piscar: base('mag-salto'), meditar: base('carta-meditar'), explosao_arcana: base('carta-explosao-arcana'),
 rastro_chamas: base('carta-rastro'), aticar: base('carta-aticar'), propagar: base('carta-propagar'), parede_fogo: base('carta-parede-fogo'), manto_chamas: base('mag-escudo', 0.8, 'camada-chama'), detonar: base('carta-detonar'),
 toque_gelido: base('carta-toque-gelido'), armadura_gelo: base('mag-escudo', 1.15, 'camada-gelo'), frio_profundo: base('carta-frio-profundo'), nevasca: base('carta-nevasca'),
};
// Golpe forte: no lugar do golpe comum, soa `mag-golpe` neste tom.
export const HEAVY_CARDS = { golpe_pesado: 1, cravar_machado: 0.9, punicao_divina: 1.1, salto_selvagem: 0.95 };
// O golpe comum não soa: o som da carta (ou da armadilha) já traz a pancada.
export const OWN_HIT = new Set(['investida', 'decapitar', 'tudo_ou_nada', 'golpe_escudo', 'onda_sagrada', 'martelo_justica', 'explosao_arcana', 'detonar', 'armadilha']);
// O som da carta cobre o voo inteiro: toca na saída, e as flechas uma a uma ficam mudas.
export const OWN_FLIGHT = new Set(['chuva_flechas', 'tempestade_flechas']);
// O som começa antes da pancada (corrida, grito, pavio): o golpe espera este tempo, em milissegundos, para os dois baterem juntos.
export const CARD_LEAD = { investida: 200, tudo_ou_nada: 300, onda_sagrada: 90, detonar: 110 };
