// Um toque no direcional anda uma casa só; segurar além da margem é que anda de novo. Vale na viagem e na vila. Chamado por toque.test.ts.
import assert from 'node:assert/strict';
import { carrega, espera } from '../tools/balanceamento/jogo.mjs';

const { S } = await carrega(), js = (f) => import(`../public/js/${f}.js`), Vila = await js('vila'), { PLACE_CELL } = await js('data/vila-places');
// A tela de mentira engole os ouvintes do controle: aqui eles ficam guardados, e o relógio é o do teste.
let agora = 0, tique = null, apertando = false; const janela = {}, console_ = {}, antes = document.querySelector;
performance.now = () => agora;
globalThis.setInterval = (f) => { if (!apertando) return 0; tique = f; return 'toque'; }; globalThis.clearInterval = (id) => { if (id === 'toque') tique = null; };
globalThis.addEventListener = (t, f) => { janela[t] = f; };
document.querySelector = (s) => (s === '#gb' ? { addEventListener: (t, f) => { console_[t] = f; } } : antes(s));
await import('../public/js/input.js?toque');

const DIRS = { right: 'left', left: 'right', down: 'up', up: 'down' };
// Segura o botão por `ms`, de 16 em 16, com o boneco chegando à casa a cada passo (`chega`), e conta as casas andadas.
function segura(k, ms, onde, chega) {
  const de = onde(); apertando = true; console_.pointerdown({ target: { closest: () => ({ dataset: { k } }) }, preventDefault() {} }); apertando = false;
  for (let t = 16; t <= ms; t += 16) { agora += 16; chega(); tique?.(); }
  janela.pointerup(); agora += 1000; chega(); const em = onde(); return Math.abs(em[0] - de[0]) + Math.abs(em[1] - de[1]);
}
function prova(nome, onde, chega) {
  const ida = Object.keys(DIRS).find((k) => { const n = segura(k, 32, onde, chega); if (n) segura(DIRS[k], 32, onde, chega); return n === 1; }); assert.ok(ida, `${nome}: tem de haver uma casa livre ao lado`);
  for (const ms of [48, 150, 250, 330]) { assert.equal(segura(ida, ms, onde, chega), 1, `${nome}: toque de ${ms} ms é uma casa`); assert.equal(segura(DIRS[ida], ms, onde, chega), 1, `${nome}: e a volta também`); }
  assert.ok(segura(ida, 700, onde, chega) > 1, `${nome}: segurando, anda mais de uma casa`);
}

S.newGame('warrior'); await espera(() => S.G && S.G.turn === 'p'); assert.equal(S.G.es.length, 0, 'a primeira sala não tem inimigos');
prova('viagem', () => [S.G.h.x, S.G.h.y], () => { const h = S.G.h; h.vx = h.x; h.vy = h.y; });
Vila.openVila('praca', 'casa'); await espera(() => Vila.V && !Vila.V.fade);
prova('vila', () => [Vila.V.x, Vila.V.y], () => { const v = Vila.V; v.px = v.x * PLACE_CELL; v.py = v.y * PLACE_CELL; });
console.log('toque em jogo: ok');
