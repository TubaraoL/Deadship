// Conferência da mana no jogo de verdade (tools/balanceamento/jogo.mjs roda public/js sem navegador). Chamado por mana.test.ts.
import assert from 'node:assert/strict';
import { carrega, espera, semear } from '../tools/balanceamento/jogo.mjs';
import { monta } from '../tools/balanceamento/cenarios.mjs';

const M = await carrega(), { S, C, Sk, Mapa, Cd, Pet } = M, G = () => S.G;
const livre = () => G().turn === 'p' && !G().pend, livreDeNovo = () => espera(livre);
// Uma sala com um inimigo encostado, forte de vida e que não machuca, e a mão pedida.
async function luta(id, etapa, mao, equip = []) {
  semear(7); monta(M, id, etapa, { mao: [], equip }); const g = G(), k = Object.keys(g.rooms).find((r) => g.rooms[r].t === 'fight');
  g.rooms[k].plan = ['marujo']; g.hand.skills = [...mao, null, null, null, null].slice(0, 4); Mapa.enter(k, 'w');
  const h = g.h, e = g.es[0]; g.obs.clear(); g.spk.clear(); h.x = h.vx = 3; h.y = h.vy = 2; e.x = e.vx = 4; e.y = e.vy = 2; g.face = [1, 0]; e.hp = e.max = 9999; e.atk = -50; e.mov = 0; return { g, h, e };
}
const usa = async (i) => { Sk.tapCard(i); Sk.tapCard(i); await livreDeNovo(); };
const passa = async () => { const t = G().t; C.wait(); await espera(() => G().t > t && livre()); };

{ // Guerreiro: três cartas no mesmo turno, cada uma uma vez, e a mana volta cheia
  const { g, h } = await luta('warrior', 'inicio', ['golpe_pesado', 'acao_dupla', 'escudo_madeira']);
  assert.equal(h.maxMp, 3); assert.equal(h.mp, 3);
  await usa(0); assert.equal(h.mp, 1); await usa(0); assert.equal(h.mp, 1, 'a mesma carta não sai duas vezes no turno');
  await usa(1); assert.equal(h.mp, 0); assert.equal(g.attacksLeft, 2); await usa(2); assert.equal(g.cardArmor, 0, 'sem mana, a terceira não sai');
  assert.equal(Sk.cardsLeft(), 0);
  C.usePotion('mp'); assert.equal(g.turn, 'p', 'a poção de mana não encerra o turno'); assert.equal(h.mp, 3); await usa(2); assert.equal(g.cardArmor, 2);
  await passa(); assert.equal(h.mp, 3, 'cheia, e o extra não sobra'); assert.deepEqual(g.used, {}); assert.equal(Sk.cardsLeft(), 3);
}
{ // Mago: Meditar passa do máximo e Encadear aumenta a segunda carta de dano
  const { g, h, e } = await luta('mage', 'inicio', ['skill_mage', 'meditar', 'piscar']), dano = async (i) => { const a = e.hp; semear(3); await usa(i); return a - e.hp; };
  const seco = await dano(0); assert.equal(h.mp, 1); await passa(); h.x = 3;
  await usa(1); assert.equal(h.mp, 5, 'Meditar passa do máximo'); assert.equal(g.attacksLeft, 0);
  const preso = await dano(0); assert.equal(preso - seco, Math.ceil(S.atkNow() * (1.5 + M.config.CONFIG_MANA.chain)) - Math.ceil(S.atkNow() * 1.5), 'Encadear');
}
{ // Templário: a cura e o escudo enfraquecem na mesma sala e voltam inteiros na outra
  const { g, h, e } = await luta('templario', 'ilha', ['golpe_escudo', 'oracao', 'escudo_fe']), cura = [], escudo = [];
  assert.equal(h.level, 10); assert.equal(h.maxMp, 5);
  for (let i = 0; i < 5; i++) { h.hp = 1; g.shield = 0; await usa(1); cura.push(h.hp - 1); await usa(2); escudo.push(g.shield); g.shield = 0; await passa(); }
  const v = Math.ceil(h.max * 0.4); assert.deepEqual(cura, [1, 0.66, 0.33, 0.1, 0.1].map((p) => Math.ceil(+(v * p).toFixed(6)))); assert.deepEqual(escudo, [10, 7, 4, 1, 1]);
  // Atordoado: perde o turno, fica imune no turno seguinte e volta a poder ser atordoado no outro
  e.mov = 0; const tonto = []; for (let i = 0; i < 4; i++) { await usa(0); tonto.push(e.stun > 0); await passa(); } assert.deepEqual(tonto, [true, false, true, false]);
  const k = g.cur; g.es = []; Mapa.enter(k, 'w'); assert.deepEqual(g.uses, {});
}
{ // Gelo: a Prisão de Gelo não pode ser gasta em quem está imune
  const { e } = await luta('gelo', 'ilha', ['lanca_gelo', 'prisao_gelo']);
  await usa(1); assert.ok(e.stun > 0); await passa(); assert.equal(Sk.cardUsable('prisao_gelo'), false); await passa(); assert.equal(Sk.cardUsable('prisao_gelo'), true);
}
{ // Carta de equipamento de mana: extra só no primeiro turno da sala; tirar a carta devolve o máximo
  const { h } = await luta('archer', 'inicio', ['skill_archer'], ['garrafa']);
  assert.equal(h.maxMp, 5); assert.equal(h.mp, 6); await passa(); assert.equal(h.mp, 5);
  Cd.unequipCard(0); assert.equal(h.maxMp, 3);
}
{ // Partida salva antiga, com a mana da regra velha: acerta ao entrar na sala
  const { g, h } = await luta('mage', 'meio', ['skill_mage']);
  h.maxMp = 9; h.mp = 0; g.es = []; Mapa.enter(g.cur, 'w'); assert.equal(h.maxMp, 4); assert.equal(h.mp, 4);
}
console.log('mana em jogo: ok');
