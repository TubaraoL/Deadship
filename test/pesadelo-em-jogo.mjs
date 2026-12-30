// Prova dos Pesadelos unidos no jogo de verdade: viagens inteiras de dois heróis, e as regras que só existem na viagem. Chamado por dupla.test.ts.
//   node test/pesadelo-em-jogo.mjs [parte]      parte = regras, guarda ou copia; sem ela, todas
import assert from 'node:assert/strict';
import { espera } from '../tools/balanceamento/jogo.mjs';
import { criaPesadelo } from '../tools/balanceamento/pesadelo.mjs';

const { M, P, T, pesadelo } = await criaPesadelo(), { S, C, Cena } = M, js = (f) => import(`../public/js/${f}.js`), Sy = await js('duo-sync'), Salvo = await js('save'), Cartas = await js('cards'), Loja = await js('screens/shop'), G = () => S.G, so = process.argv[2], parte = (n) => !so || so === n;
const como = (i, fn) => P.asHero(i, fn), livre = () => G().over || (G().turn === 'p' && !G().pend), bolsa = (ups = {}, gear = []) => T.tidyBag({ cls: 'warrior', ups, gear });
const limpa = async () => { const g = G(); g.es.forEach((e) => { e.hp = 0; }); g.es.length = 0; C.win(); await espera(livre); };

if (parte('regras')) {
  localStorage.removeItem('shipdeadSave'); Salvo.useChar('warrior'); Salvo.change((s) => { s.me.kit = { hp: 2, mp: 0 }; s.me.chest = [{ n: 'Faca de Cozinha', on: 1 }, { n: 'Sabre Enferrujado' }]; });
  { // o que vem do outro aparelho: só entra o que vale
    const b = T.tidyBag({ cls: 'bard', kit: { hp: 999, mp: -3 }, gear: [{ n: '<img>' }, { n: 'Faca de Cozinha' }, { n: 'Sabre Enferrujado' }] }); assert.equal(b.cls, 'warrior'); assert.ok(b.kit.hp <= M.config.CONFIG_VILA.kit.max && b.kit.mp === 0); assert.equal(b.gear.length, 1, 'uma arma só');
  }
  T.startTrip([T.bagOf(Salvo.readStore().me, 'warrior'), bolsa({ vida: 2 })], ['Um', 'Dois']); const g = G(); await espera(livre);
  assert.equal(P.sheet(0, 'h').eq.w.n, 'Faca de Cozinha'); assert.equal(P.sheet(0, 'pots').hp, 3); assert.equal(P.sheet(1, 'pots').hp, 1); assert.ok(P.sheet(1, 'h').max > P.sheet(0, 'h').max);
  { const me = Salvo.readStore().me; assert.deepEqual(me.kit, { hp: 0, mp: 0 }, 'as provisões foram junto'); assert.deepEqual(me.chest.map((e) => e.n), ['Sabre Enferrujado']); assert.equal(me.dupla.run.runId, g.runId); assert.equal(me.dupla.run.me, 0); }
  const porta = () => 'porta:' + g.doors[0].to, casa = g.cur;
  como(0, () => T.want(porta())); assert.equal(g.cur, casa, 'um só não abre a porta nova'); assert.equal(g.want[0], porta());
  como(0, () => T.want('porta:99,99')); como(0, () => T.want('cama')); como(0, () => T.want('sobe')); assert.equal(g.want[0], porta(), 'pedido que não existe aqui não vale');
  como(1, T.unwant); assert.equal(g.want, null, 'o outro pode recusar'); como(0, () => T.want(porta())); const ida = g.want[0].slice(6); como(1, () => T.want(porta())); assert.equal(g.cur, ida, 'com os dois, abre'); assert.equal(g.want, null);
  await espera(livre); if (g.es.length) { const ouro = [0, 1].map((i) => P.sheet(i, 'gold')); como(0, () => T.want('porta:' + casa)); assert.ok(!g.want?.[0], 'na luta, porta não'); await limpa(); assert.equal(P.sheet(0, 'gold') - ouro[0], P.sheet(1, 'gold') - ouro[1], 'dobrões iguais'); }
  { // sala já visitada: um só basta, a não ser que o outro esteja com uma janela aberta
    g.busy = true; como(0, () => T.want('porta:' + casa)); assert.equal(g.cur, ida, 'espera a janela do parceiro'); g.busy = false; T.settle(); assert.equal(g.cur, casa); await espera(livre);
  }
  { // prêmios: cada um pega só o seu, e os dois veem tudo
    const r = g.rooms[g.cur]; r.t = 'double'; g.loot = 0; r.drops = g.drops = []; T.endRoom(r); assert.ok(r.drops.some((d) => d.by === 0) && r.drops.some((d) => d.by === 1)); assert.equal(r.drops.filter((d) => d.by === 0).length, r.drops.filter((d) => d.by === 1).length);
    const d = r.drops.find((x) => x.by === 1), n = r.drops.length; como(0, () => { g.h.x = d.x; g.h.y = d.y; Cartas.checkPickup(); }); assert.equal(r.drops.length, n, 'o do parceiro não sai do chão'); como(1, () => { g.h.x = d.x; g.h.y = d.y; Cartas.checkPickup(); }); assert.equal(r.drops.length, n - 1);
    r.t = 'start'; g.drops.length = 0;
  }
  { // a loja e o descanso são de cada um
    const r = g.rooms[g.cur]; g.modal = null; como(0, () => { g.gold = 500; Loja.interact({ k: 'mer' }); g.modal = null; }); como(1, () => Loja.interact({ k: 'mer' })); assert.equal(P.sheet(1, 'modal'), null, 'a janela do parceiro não abre aqui'); assert.ok(r.stocks[0] !== r.stocks[1]);
    const i = r.stocks[0].findIndex((x) => x.potion === 'hp'); como(0, () => Loja.buy(i)); assert.equal(r.stocks[0][i], null); assert.ok(r.stocks[1].some((x) => x?.potion === 'hp'));
    como(0, () => { g.h.hp = 1; }); como(1, () => { g.h.hp = 1; }); como(0, () => Loja.interact({ k: 'rede' })); assert.ok(P.sheet(0, 'h').hp > 1); assert.equal(P.sheet(1, 'h').hp, 1); const v = P.sheet(0, 'h').hp; como(0, () => Loja.interact({ k: 'rede' })); assert.equal(P.sheet(0, 'h').hp, v, 'uma vez só'); como(1, () => Loja.interact({ k: 'rede' })); assert.ok(P.sheet(1, 'h').hp > 1);
  }
  { // fim do andar: cada um com a sua recompensa, e só sobe com os dois; no quarto, o andar seguro e a cama
    g.modal = null; g.cy = 3; const r = g.rooms[g.cur]; Object.assign(r, { t: 'boss', plan: ['capitao'] }); como(1, () => { g.h.hp = 0; }); g.party[1].h.hp = 0; g.party[1].down = true; g.es.length = 0; C.win(); await espera(livre);
    assert.ok(P.sheet(0, 'bossDone') && P.sheet(1, 'bossDone')); assert.ok(P.sheet(1, 'h').hp > 0, 'quem caiu se levanta'); assert.ok(P.sheet(0, 'h').die > 6 && P.sheet(1, 'h').die > 6, 'o dado sobe para os dois');
    como(0, () => T.want('sobe')); assert.equal(g.rooms[g.cur], r); como(1, () => T.want('sobe')); assert.equal(g.rooms[g.cur].t, 'safe'); assert.ok(!P.sheet(0, 'bossDone') && !P.sheet(1, 'bossDone')); await espera(livre);
    como(1, () => T.want('cama')); assert.ok(!g.over, 'um só não acorda'); como(0, () => T.want('sobe')); assert.ok(!g.over && g.cy === 3, 'cada um quer uma coisa: nada acontece'); como(0, () => T.want('cama')); assert.equal(g.end.how, 'acordou'); assert.ok(Salvo.readStore().me.dupla.run, 'a cópia só sai quando o prêmio é pago');
  }
}
if (parte('guarda')) { // guarda e continua a cada sala, trocando quem abre: tem de dar para chegar longe do mesmo jeito
  for (let n = 0; n < 2; n++) { const o = await pesadelo(n * 101 + 5, [['cacador', 'templario'], ['fogo', 'barbaro']][n], { ate: 3, guarda: true }); assert.ok(!o.travou, JSON.stringify(o)); }
  const run = JSON.parse(JSON.stringify(T.savedTrip())), volta = JSON.parse(JSON.stringify(T.flipTrip(T.flipTrip(run)))); assert.deepEqual(volta, run, 'trocar duas vezes dá no mesmo');
}
if (parte('copia')) { // a cópia do convidado acompanha a viagem inteira: mapa, portas, prêmios, loja e fichas
  const ordena = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, ordena(o[k])])) : Array.isArray(o) ? o.map(ordena) : o), pela = (x) => JSON.parse(JSON.stringify(x)); let foto = null, m = null, de = null, maior = 0, copia, units;
  const confere = (g) => {
    const agora = Sy.snapshot(g); if (de !== g) { de = g; m = pela(agora); units = new Map(); copia = Sy.hydrate({ log: [], guest: true }, m, units, 1); } else { const d = pela(Sy.diff(foto, agora)); maior = Math.max(maior, JSON.stringify(d).length); Sy.patch(m, d); assert.deepEqual(ordena(m), ordena(pela(agora))); Sy.hydrate(copia, m, units, 1); } foto = agora;
    assert.deepEqual(copia.doors, pela(g.doors)); assert.equal(Object.keys(copia.rooms).length, Object.keys(g.rooms).length); assert.equal(copia.drops.length, g.drops.length); assert.equal(copia.gold, P.sheet(1, 'gold')); assert.equal(copia.inv.length, P.sheet(1, 'inv').length);
  };
  const o = await pesadelo(77, ['patrulheiro', 'gelo'], { ate: 5, confere }); assert.ok(!o.travou, JSON.stringify(o)); console.log(`maior envio na viagem: ${maior} bytes`);
}
console.log('pesadelo em jogo: ok');
