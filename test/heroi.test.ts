import assert from 'node:assert/strict';
import test from 'node:test';

// Herói de 16×24 (docs/bonecos-16x24.md): as camadas e a montagem são funções puras, sem tela.
const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);
const VISTAS = ['f', 'l', 'c'], CLASSES = ['warrior', 'archer', 'mage', 'bard', 'assassin', 'ladino'];

test('herói alto: toda camada tem 16 de largura e as seis classes têm cabeça nas três vistas', async () => {
  const A = await load('art/hero-art.js');
  assert.deepEqual([A.LARGURA, A.ALTURA], [16, 24]);
  for (const v of VISTAS) {
    assert.equal(A.CORPO[v].length, 24, `corpo ${v}`);
    for (const [nome, peca] of Object.entries({ corpo: { linhas: A.CORPO[v] }, botas: A.BOTAS[v], armadura: A.ARMADURA[v], robe: A.ROBE[v] }) as [string, any][]) {
      for (const linha of peca.linhas) assert.equal(linha.length, 16, `${nome} ${v}: ${linha}`);
      assert.ok((peca.y || 0) + peca.linhas.length <= 24, `${nome} ${v} passa dos pés`);
    }
    for (const cls of CLASSES) { const c = A.CABECA[cls][v]; assert.ok(c && c.linhas.length, `${cls} ${v}`); for (const linha of c.linhas) assert.equal(linha.length, 16, `cabeça ${cls} ${v}: ${linha}`); }
  }
  for (const cls of CLASSES) assert.equal(A.CORES[cls].length, 3, cls);
  for (const cls of ['bard', 'assassin', 'ladino']) { const icone = A.ARMA_DE_SEMPRE[A.ARMA_DA_CLASSE[cls]]; assert.equal(icone.length, 16, cls); for (const linha of icone) assert.equal(linha.length, 16, cls); }
});

test('herói alto: o quadro da montagem é o mesmo que o jogo usa para desenhar', async () => {
  const { QUADRO } = await load('art/hero-pose.js'), { FRAME } = await load('art/hand.js');
  assert.deepEqual([FRAME.w, FRAME.h, FRAME.x], [QUADRO.w, QUADRO.h, QUADRO.x]);
  assert.equal(FRAME.y, QUADRO.y + 8, 'a casa do herói são os 16 pixels de baixo do corpo de 24');
});

test('herói alto: as 240 armas e a arma de sempre cabem no quadro nas três vistas', async () => {
  const { montaHeroi } = await load('art/hero-pose.js'), { ARMA_DA_CLASSE, ARMA_DE_SEMPRE } = await load('art/hero-art.js');
  const { inHand } = await load('art/hand.js'), { P } = await load('art/sprites.js'), { ITEMS, ITEM_ART } = await load('data/items.js'), { ITEM_LOOK } = await load('data/item-list.js');
  const dep = { paleta: P, naMao: inHand }, cheio = (q: any) => q.px.filter(Boolean).length;
  let armas = 0;
  for (const it of ITEMS) if (it.sl === 'w') { armas++;
    for (const vista of VISTAS) { const q = montaHeroi({ cls: it.cls, vista, botas: true, amuleto: true, arma: { icone: ITEM_ART[it.n], tipo: it.k, id: it.id } }, dep);
      assert.equal(q.fora, 0, `${it.n} (${vista}) sai do quadro`); assert.ok(cheio(q) > 180, `${it.n} (${vista})`); } }
  assert.equal(armas, 240);
  for (const cls of CLASSES) for (const vista of VISTAS) {
    const arma = ARMA_DA_CLASSE[cls] ? { icone: ARMA_DE_SEMPRE[ARMA_DA_CLASSE[cls]], tipo: ARMA_DA_CLASSE[cls], id: '' } : null;
    const q = montaHeroi({ cls, vista, arma }, dep); assert.equal(q.fora, 0, `${cls} ${vista}`); assert.ok(cheio(q) > 180, `${cls} ${vista}`);
  }
  // as três vistas são desenhos diferentes, e o robe muda a silhueta
  const um = (vista: string, robe = false) => montaHeroi({ cls: 'mage', vista, robe, arma: null }, dep).px.join();
  assert.equal(new Set(VISTAS.map((v) => um(v))).size, 3); assert.notEqual(um('f'), um('f', true));
  // toda armadura do jogo pinta o herói com as cores dela
  for (const n in ITEM_LOOK) if (['armadura', 'robe'].includes(ITEM_LOOK[n].f)) assert.equal(montaHeroi({ cls: 'warrior', vista: 'f', cores: ITEM_LOOK[n].c, robe: ITEM_LOOK[n].f === 'robe', arma: null }, dep).fora, 0, n);
});

test('herói alto: respirar e andar mudam o desenho nas três vistas, sem sair do quadro', async () => {
  const { montaHeroi } = await load('art/hero-pose.js'), { inHand } = await load('art/hand.js'), { P } = await load('art/sprites.js'), { ITEMS, ITEM_ART } = await load('data/items.js');
  const dep = { paleta: P, naMao: inHand }, arma = (tipo: string) => { const it = ITEMS.find((i: any) => i.sl === 'w' && i.k === tipo); return { cls: it.cls, arma: { icone: ITEM_ART[it.n], tipo: it.k, id: it.id } }; };
  for (const tipo of ['espada', 'arcoLongo', 'cajado']) for (const robe of [false, true]) for (const vista of VISTAS) {
    const um = (pose: any) => { const q = montaHeroi({ ...arma(tipo), vista, robe, botas: true, pose }, dep); assert.equal(q.fora, 0, `${tipo} ${vista} ${JSON.stringify(pose)}`); return q.px.join(); };
    const parado = um(null), passos = [0, 1, 2, 3].map((passo) => um({ passo }));
    assert.equal(um({ resp: 0 }), parado, 'o primeiro quadro da respiração é o desenho parado');
    assert.notEqual(um({ resp: 1 }), parado, `${tipo} ${vista}: respira`);
    assert.notEqual(passos[0], passos[1], `${tipo} ${vista}: o passo alterna`);
    // de frente e de costas as pernas se alternam (4 quadros diferentes entre si, dois a dois); de lado, abertas e juntas
    if (vista === 'l') assert.equal(passos[0], passos[2]); else assert.notEqual(passos[0], passos[2], `${tipo} ${vista}: perna esquerda e direita`);
    assert.equal(passos[1], passos[3]);
  }
});

test('herói alto: toda arma com movimento ataca nas três vistas, e conjurar serve às seis classes', async () => {
  const { montaHeroi } = await load('art/hero-pose.js'), { inHand, giraNaMao } = await load('art/hand.js'), { P } = await load('art/sprites.js'), { ITEMS, ITEM_ART } = await load('data/items.js');
  const { ATAQUES, attackTiming, attackFrame, animOff } = await load('art/hero-anim.js'), dep = { paleta: P, naMao: inHand, gira: giraNaMao };
  assert.equal(animOff(), true, 'sem tela não há espera: os testes e o simulador não podem ficar mais lentos');
  for (const tipo in ATAQUES) { const a = ATAQUES[tipo], t = attackTiming(tipo);
    assert.ok(a.impacto > 0 && a.impacto < a.quadros.length, `${tipo}: quadro do impacto`); assert.ok(t.impacto > 0 && t.impacto < t.total && t.total <= 1100, `${tipo}: tempos`);
    assert.equal(attackFrame(tipo, 0), 0); assert.equal(attackFrame(tipo, t.impacto + 1), a.impacto); assert.equal(attackFrame(tipo, 99999), a.quadros.length - 1); }
  let armas = 0;
  for (const it of ITEMS) if (it.sl === 'w' && ATAQUES[it.k]) { armas++;
    for (const vista of VISTAS) { const vistos = new Set();
      ATAQUES[it.k].quadros.forEach((_: any, q: number) => { const m = montaHeroi({ cls: it.cls, vista, botas: true, arma: { icone: ITEM_ART[it.n], tipo: it.k, id: it.id }, pose: { ataque: it.k, q } }, dep); assert.equal(m.fora, 0, `${it.n} ${vista} quadro ${q} sai do quadro`); vistos.add(m.px.join()); });
      assert.ok(vistos.size >= (it.k === 'besta' ? 2 : 3), `${it.n} ${vista}: o disparo tem quadros diferentes`); } }
  assert.equal(armas, 240, 'todas as armas do catálogo têm movimento de ataque');
  // as classes com cadeado atacam com a arma de sempre: alaúde e faca
  const { ARMA_DA_CLASSE, ARMA_DE_SEMPRE } = await load('art/hero-art.js');
  for (const cls of ['bard', 'assassin', 'ladino']) { const tipo = ARMA_DA_CLASSE[cls]; assert.ok(ATAQUES[tipo], `${cls}: ${tipo}`);
    for (const vista of VISTAS) { const vistos = new Set();
      ATAQUES[tipo].quadros.forEach((_: any, q: number) => { const m = montaHeroi({ cls, vista, botas: true, arma: { icone: ARMA_DE_SEMPRE[tipo], tipo, id: '' }, pose: { ataque: tipo, q } }, dep); assert.equal(m.fora, 0, `${cls} ${vista} quadro ${q} sai do quadro`); vistos.add(m.px.join()); });
      assert.ok(vistos.size >= 3, `${cls} ${vista}: o ataque tem quadros diferentes`); } }
  for (const cls of CLASSES) for (const vista of VISTAS) { const parado = montaHeroi({ cls, vista, arma: null }, dep).px.join();
    ATAQUES.conjurar.quadros.forEach((_: any, q: number) => { const m = montaHeroi({ cls, vista, arma: null, pose: { ataque: 'conjurar', q } }, dep); assert.equal(m.fora, 0, `${cls} ${vista} ${q}`); assert.notEqual(m.px.join(), parado, `${cls} ${vista} ${q}: o braço sobe`); }); }
});

test('desenhos altos: moradores, monstros de pé e minichefes em 16×24, o Capitão em 24×32, todos com retrato de 16×16', async () => {
  const { ALTOS } = await load('art/altos.js'), { SP, P } = await load('art/sprites.js'), { FOES } = await load('data/foes.js');
  for (const k of ['oscar', 'ferreiro', 'general', 'maga', 'mascate', 'mercador', 'marujo', 'atirador', 'canh', 'naufragado', 'sereia', 'curupira', 'saci', 'maeOuro', 'diabrete', 'midna', 'nayru', 'luna', 'midnaX', 'nayruX', 'lunaX', 'capitao']) assert.ok(ALTOS[k], k);
  for (const k in ALTOS) { const [w, h] = k === 'capitao' ? [24, 32] : [16, 24];
    assert.ok(SP[k] && SP[k].length === 16, `${k}: o retrato de 16×16 continua em sprites.js`); assert.equal(ALTOS[k].length, h, `${k}: altura`);
    for (const linha of ALTOS[k]) { assert.equal(linha.length, w, `${k}: ${linha}`); for (const ch of linha) assert.ok(ch === '.' || P[ch], `${k}: letra ${ch}`); } }
  // todo inimigo que usa um desenho alto ocupa uma casa só (os de quatro casas têm o desenho próprio)
  for (const id in FOES) if (ALTOS[FOES[id].s]) assert.ok(!FOES[id].size || FOES[id].size === 1, id);
});
