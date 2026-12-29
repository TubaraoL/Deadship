// Conferência do menu de cartas e do EQUIP no jogo de verdade, sem navegador (tools/balanceamento/jogo.mjs). Chamado por baralho.test.ts.
import assert from 'node:assert/strict';
import { carrega, semear } from '../tools/balanceamento/jogo.mjs';

const M = await carrega(), { S, Itens } = M, G = () => S.G, D = await import('../public/js/screens/deck.js'), Shop = await import('../public/js/screens/shop.js');
semear(3); S.newGame('warrior'); const g = G(), h = g.h; g.es = []; g.hand.skills = ['skill_warrior', 'golpe_pesado', null]; g.own = ['golpe_pesado', 'escudo_madeira', 'ancora', 'pirata', 'chapeu'];

{ // cartas de ação: a que sai da mão continua na coleção, e a principal não sai do lugar
  assert.equal(D.putCard('escudo_madeira', 1), true); assert.deepEqual(g.hand.skills, ['skill_warrior', 'escudo_madeira', null]); assert.ok(g.own.includes('golpe_pesado'));
  assert.equal(D.putCard('golpe_pesado', 0), false); assert.equal(D.swapCards('skill', 0, 1), false); assert.equal(D.takeCard('skill', 0), false); assert.equal(g.hand.skills[0], 'skill_warrior');
  assert.equal(D.swapCards('skill', 1, 2), true); assert.deepEqual(g.hand.skills, ['skill_warrior', null, 'escudo_madeira']);
}
{ // equipamentos: trocar uma carta pela outra, mudar de espaço e tirar devolve exatamente a vida que ela deu ou tirou
  const max = h.max; assert.equal(D.putCard('chapeu', 0), true); const withHat = h.max; assert.equal(D.swapCards('equip', 0, 1), true); assert.deepEqual(g.hand.equips, [null, 'chapeu']); assert.equal(h.max, withHat);
  assert.equal(D.putCard('ancora', 1), true); assert.deepEqual(g.hand.equips, [null, 'ancora']); assert.equal(h.max, max); assert.equal(D.takeCard('equip', 1), true); assert.equal(h.max, max);
}
{ // sem movimento para pagar, a carta não entra, e a que estava no espaço volta para ele
  h.mov = 2; assert.equal(D.putCard('ancora', 0), true); assert.equal(D.putCard('pirata', 1), false); assert.deepEqual(g.hand.equips, ['ancora', null]); D.takeCard('equip', 0);
}
{ // vestir troca com o que estava em uso; em combate nada muda
  g.inv = ['Sabre Enferrujado', 'Faca de Cozinha'].map((n) => Itens.ITEM_BY_NAME[n]); h.eq = {}; const atk = h.atk; Shop.eqp(0); Shop.eqp(0); assert.equal(h.eq.w.n, 'Faca de Cozinha'); assert.deepEqual(g.inv.map((i) => i.n), ['Sabre Enferrujado']); Shop.unq('w'); assert.equal(h.atk, atk);
  g.es = [{ n: 'x', x: 9, y: 9, hp: 5, max: 5 }]; assert.equal(D.putCard('golpe_pesado', 1), false); assert.equal(D.takeCard('skill', 2), false); Shop.eqp(0); assert.equal(h.eq.w, undefined);
}
console.log('baralho em jogo: ok'); process.exit(0);
