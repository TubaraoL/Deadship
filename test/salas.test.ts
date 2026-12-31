/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Salas das partidas no estilo da vila (docs/salas-estilo-vila.md): a escolha do conjunto, as peças de cada um e a montagem.
const pub = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'public');
const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

test('salas: cada sala recebe o conjunto do seu trecho, e a versão acompanha o nível dela', async () => {
  const { kitOf } = await load('art/sala.js');
  const { SALA_KITS } = await load('data/sala-kits.js');
  const todos = Object.fromEntries(['proa', 'meio', 'popa', 'praia', 'mata', 'santuario', 'cabine', 'altar', 'patio'].map((id) => [id, { v: [0, 1, 2] }]));
  const de = (o: any) => kitOf({ mode: 'historia', place: 1, sec: 0, room: { t: 'fight', plan: ['marujo'], look: 0 }, ...o }, todos);
  assert.deepEqual([0, 1, 2].map((sec) => de({ sec }).id), ['proa', 'meio', 'popa']);
  assert.deepEqual([0, 1, 2].map((sec) => de({ sec, place: 2 }).id), ['praia', 'mata', 'santuario']);
  assert.deepEqual([0, 0.2, 0.34, 0.6, 0.7, 1].map((look) => de({ room: { t: 'fight', look } }).v), [0, 0, 1, 1, 2, 2], 'os mesmos limiares dos efeitos do tema');
  assert.equal(de({ mode: 'treino' }).id, 'patio', 'treino e laboratório de builds');
  assert.equal(de({ sec: 2, room: { t: 'boss', plan: ['capitao', 'marujo'] } }).id, 'cabine');
  assert.equal(de({ sec: 2, place: 2, room: { t: 'boss', plan: ['fenix'] } }).id, 'altar');
  assert.equal(de({ sec: 2, room: { t: 'boss', plan: ['midna'] } }).id, 'popa', 'miniboss que é chefe de andar fica com o cenário do trecho');
  for (const t of ['start', 'fight', 'double', 'shop', 'rest', 'mini']) assert.equal(de({ room: { t } }).id, 'proa', t);
  assert.equal(de({ room: { t: 'safe' } }).id, 'popa', 'o andar seguro do navio é um camarote');
  assert.equal(de({ place: 2, room: { t: 'safe' } }).id, 'praia');
  // com os conjuntos de verdade: toda sala do jogo tem o seu
  for (const place of [1, 2]) for (const sec of [0, 1, 2]) { const k = kitOf({ mode: 'arcade', place, sec, room: { t: 'fight', look: 1 } }); assert.ok(k === null || (SALA_KITS[k.id] && k.v < SALA_KITS[k.id].v.length)); }
  assert.equal(kitOf({ mode: 'arcade', place: 1, sec: 0, room: { t: 'fight', look: 1 } }).id, 'proa');
  assert.deepEqual([1, 2].map((sec) => kitOf({ mode: 'historia', place: 1, sec, room: { t: 'fight', look: 0.5 } })), [{ id: 'meio', v: 1, tipo: null }, { id: 'popa', v: 1, tipo: null }]);
  assert.deepEqual(kitOf({ mode: 'historia', place: 1, sec: 2, room: { t: 'boss', plan: ['capitao', 'marujo'], look: 0.2 } }), { id: 'cabine', v: 0, tipo: null }, 'a Cabine do Capitão tem uma versão só e não é arena');
  // salas especiais: loja, descanso, andar seguro e arena (sala de miniboss, ou chefe de andar que é miniboss)
  const real = (sec: number, room: any, mode = 'historia') => kitOf({ mode, place: 1, sec, room });
  assert.deepEqual(['shop', 'rest', 'mini', 'fight', 'start'].map((t) => real(1, { t, look: 0 }).tipo), ['shop', 'rest', 'mini', null, null]);
  assert.deepEqual(real(2, { t: 'boss', plan: ['midna'], look: 1 }, 'arcade'), { id: 'popa', v: 2, tipo: 'mini' });
  assert.deepEqual(real(0, { t: 'safe', look: 0 }, 'arcade'), { id: 'popa', v: 0, tipo: 'safe' });
  assert.deepEqual(kitOf({ mode: 'treino', place: 1, sec: 0, room: { t: 'fight', plan: ['marujo'], look: 0 } }), { id: 'patio', v: 0, tipo: null }, 'treino e laboratório no pátio de pedra');
  // a ilha: Praia, Mata e Santuário pelo terço do mapa, o altar na sala da Fênix e o andar seguro na Praia
  const naIlha = (sec: number, room: any, mode = 'historia') => kitOf({ mode, place: 2, sec, room });
  assert.deepEqual([0, 1, 2].map((sec) => naIlha(sec, { t: 'fight', look: 0.5 })), [{ id: 'praia', v: 1, tipo: null }, { id: 'mata', v: 1, tipo: null }, { id: 'santuario', v: 1, tipo: null }]);
  assert.deepEqual(naIlha(2, { t: 'boss', plan: ['fenix'], look: 1 }), { id: 'altar', v: 0, tipo: null });
  assert.deepEqual(naIlha(0, { t: 'safe', look: 0 }, 'arcade'), { id: 'praia', v: 0, tipo: 'safe' });
  assert.deepEqual(['shop', 'rest', 'mini'].map((t) => naIlha(1, { t, look: 0 }).tipo), ['shop', 'rest', 'mini']);
});

test('salas: todo conjunto tem as peças que a montagem pede, dentro da folha, e as folhas estão na lista do service worker', async () => {
  const { SALA_KITS } = await load('data/sala-kits.js');
  const { QUADROS, TIPOS_DE_PORTA: DOOR_KINDS, quadro } = await load('art/sala.js');
  const arquivos = readdirSync(join(pub, 'salas')).filter((f) => f.endsWith('.png')).map((f) => `/salas/${f}`).sort();
  assert.deepEqual(arquivos, Object.entries<any>(SALA_KITS).flatMap(([id, K]) => K.v.map((_: any, v: number) => `/salas/${id}-${v}.png`)).sort());
  const bloco = readFileSync(join(pub, 'sw.js'), 'utf8').match(/const SALA_FILES = \[([\s\S]*?)\];/);
  assert.ok(bloco, 'SALA_FILES não encontrado em public/sw.js');
  assert.deepEqual([...bloco[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).sort(), arquivos);
  for (const [id, K] of Object.entries<any>(SALA_KITS)) {
    assert.ok(K.topo >= 1 && K.lado >= 0 && K.base >= 0 && K.obst.length >= 1, id);
    K.v.forEach((V: any, v: number) => {
      const png = readFileSync(join(pub, 'salas', `${id}-${v}.png`)), w = png.readUInt32BE(16), h = png.readUInt32BE(20), tem = (p: string) => assert.ok(V.pecas[p], `${id}-${v}: falta a peça ${p}`);
      for (const p of ['piso', 'fundo', K.sobra.fundo, ...(K.lado ? ['lado'] : []), ...(K.base ? ['borda'] : []), ...K.obst, ...V.lanternas, ...(V.lanternasLado || []), ...[...(V.enfeites || []), ...(V.enfeitesDivisa || [])].map((e: any) => e[0]), ...(V.fendas || [])]) tem(p);
      for (const [p, [x, y, pw, ph]] of Object.entries<number[]>(V.pecas)) assert.ok(x >= 0 && y >= 0 && pw > 0 && ph > 0 && x + pw <= w && y + ph <= h, `${id}-${v}: ${p} cabe na folha`);
      for (const p of [...V.lanternas, ...(V.lanternasLado || [])]) assert.ok(V.luzes[p] && V.luzes[p].r > 0 && V.luzes[p].cor.length === 3, `${id}-${v}: ${p} acende`);
      for (const p of K.obst) assert.equal(V.pecas[p][2], 16, `${id}-${v}: ${p} ocupa uma casa de largura`);
      assert.equal(V.pecas.fundo[3], K.topo * 16, `${id}-${v}: a parede do fundo tem a altura da margem`);
      assert.equal(V.marca.length, 2);
      // pontos animados: quem se mexe traz todos os quadros, do mesmo tamanho, e toda lanterna se mexe; peça parada devolve sempre o mesmo recorte
      for (const p of Object.keys(V.pecas).filter((n) => n.includes('~'))) { const [base, k] = p.split('~'); assert.ok(V.pecas[base] && +k >= 1 && +k < QUADROS, `${id}-${v}: ${p} é quadro de uma peça`);
        for (let q = 1; q < QUADROS; q++) assert.deepEqual((V.pecas[`${base}~${q}`] || []).slice(2), V.pecas[base].slice(2), `${id}-${v}: ${base} tem o quadro ${q}, do mesmo tamanho`); }
      for (const p of [...V.lanternas, ...(V.lanternasLado || [])]) assert.notDeepEqual(quadro(V.pecas, p, 1), V.pecas[p], `${id}-${v}: a chama de ${p} se mexe`);
      assert.deepEqual([-1, 0, 1, 2, QUADROS].map((k) => quadro(V.pecas, 'piso', k)), Array(5).fill(V.pecas.piso));
      for (const p of K.mare || []) assert.ok(V.pecas[`${p}~1`], `${id}-${v}: ${p} segue o passo do mar e se mexe`);
      assert.deepEqual([quadro(V.pecas, V.lanternas[0], -1), quadro(V.pecas, V.lanternas[0], QUADROS), quadro(V.pecas, V.lanternas[0], QUADROS + 2)], [V.pecas[V.lanternas[0]], V.pecas[V.lanternas[0]], V.pecas[V.lanternas[0] + '~2']]);
      // salas especiais: tudo o que elas pedem existe e, se trocam as lanternas, as novas acendem
      for (const [t, E] of Object.entries<any>(K.especiais || {})) { for (const p of [...(E.lanternas || []), ...(E.lanternasLado || []), ...(E.enfeites || []).map((e: any) => e[0]), ...(E.chao ? [E.chao] : [])]) tem(p);
        for (const p of [...(E.lanternas || []), ...(E.lanternasLado || [])]) assert.ok(V.luzes[p], `${id}-${v}: ${p} da sala ${t} acende`); }
      if (K.especiais) for (const p of ['barraca', 'rede', 'redeU', 'cama', 'escada']) tem(p); // os móveis que o render põe no lugar dos objetos da sala
      assert.equal(!!V.pecas.divisa, !!V.pecas.divisaB, `${id}-${v}: divisória de cima e de baixo andam juntas`);
      if (V.pecas.divisa) assert.deepEqual([V.pecas.divisa[3], V.pecas.divisaB[3]], [K.topo * 16, K.base * 16], `${id}-${v}: as divisórias têm a altura das margens`);
      // portas por direção: os sete tipos, em cima, de lado e embaixo; a trancada só fechada, o guardião também com a caveira apagada
      if (K.portas) { assert.deepEqual([...K.portas].sort(), [...DOOR_KINDS].sort(), `${id}: um desenho para cada tipo de porta`);
        for (const t of K.portas) for (const d of ['c', 'l', 'b']) { for (const e of t === 'locked' ? ['f'] : t === 'mini' || t === 'boss' ? ['a', 'f', 'ac', 'fc'] : ['a', 'f']) tem(`porta-${d}-${t}-${e}`);
          const [, , pw, ph] = V.pecas[`porta-${d}-${t}-f`]; if (d === 'l') assert.deepEqual([pw, ph], [K.lado * 16, 40], `${id}-${v}: a porta de lado cabe na margem`); if (d === 'c') assert.ok(ph >= 28 && pw % 2 === 0, `${id}-${v}: porta de cima`); if (d === 'b') assert.equal(ph, K.base * 16, `${id}-${v}: porta de baixo`); } }
    });
  }
});

test('salas: a montagem cobre o piso e as paredes em qualquer tamanho, e nenhum enfeite entra na grade', async () => {
  const { PT, planoDaSala, sementeDaSala, marcasDaGrade } = await load('art/sala.js');
  const { SALA_KITS } = await load('data/sala-kits.js');
  assert.equal(sementeDaSala('v1', 3, '2,1'), sementeDaSala('v1', 3, '2,1'));
  assert.notEqual(sementeDaSala('v1', 3, '2,1'), sementeDaSala('v1', 3, '3,1'));
  assert.notEqual(sementeDaSala('v1', 3, '2,1'), sementeDaSala('v2', 3, '2,1'));
  for (const [id, K] of Object.entries<any>(SALA_KITS)) for (let v = 0; v < K.v.length; v++) {
    const V = K.v[v], rasas = new Set(['piso', ...(V.fendas || [])]); let variou = false;
    for (let W = 6; W <= 20; W++) for (let H = 4; H <= 15; H++) {
      const P = planoDaSala(K, v, W, H, W * 31 + H), aqui = `${id}-${v} ${W}×${H}`, area = (p: string) => P.pecas.filter((o: any) => o.p === p).reduce((a: number, o: any) => a + o.sw * o.sh, 0);
      assert.deepEqual([P.w, P.h, P.ox, P.oy], [(W + 2 * K.lado) * PT, (H + K.topo + K.base) * PT, K.lado * PT, K.topo * PT], aqui);
      assert.equal(area('piso'), P.w * H * PT, `${aqui}: o piso cobre a sala e as margens de lado`);
      assert.equal(area('fundo'), P.w * K.topo * PT, `${aqui}: a parede do fundo vai de ponta a ponta`);
      if (K.base) assert.equal(area('borda'), P.w * K.base * PT, aqui);
      const midX = Math.floor(W / 2), midY = Math.floor(H / 2), gx0 = P.ox, gx1 = P.ox + W * PT, gy0 = P.oy, gy1 = P.oy + H * PT;
      for (const o of P.pecas) {
        assert.ok(o.sw > 0 && o.sh > 0 && o.x >= 0 && o.y >= 0 && o.x + o.sw <= P.w && o.y + o.sh <= P.h, `${aqui}: ${o.p} dentro do desenho`);
        const naGrade = o.x < gx1 && o.x + o.sw > gx0 && o.y < gy1 && o.y + o.sh > gy0;
        if (!rasas.has(o.p) && !['lado', 'fundo', 'borda', 'divisa', 'divisaB'].includes(o.p)) {
          assert.ok(!naGrade, `${aqui}: ${o.p} fora da grade`);
          if (o.y + o.sh <= gy0) assert.ok(o.x + o.sw <= gx0 + (midX - 1) * PT || o.x >= gx0 + (midX + 2) * PT, `${aqui}: ${o.p} longe da porta de cima`);
        }
        if ((V.fendas || []).includes(o.p)) { // estrago raso: nunca na coluna nem na fileira do meio, que ligam as portas
          assert.ok(o.x >= gx0 && o.x + o.sw <= gx1 && o.y >= gy0 && o.y + o.sh <= gy1, `${aqui}: ${o.p} dentro da sala`);
          assert.ok(o.x + o.sw <= gx0 + midX * PT || o.x >= gx0 + (midX + 1) * PT, `${aqui}: ${o.p} fora da coluna do meio`);
          assert.ok(o.y + o.sh <= gy0 + midY * PT || o.y >= gy0 + (midY + 1) * PT, `${aqui}: ${o.p} fora da fileira do meio`);
        }
      }
      assert.ok(P.luzes.length >= 2 && P.luzes.every((l: any) => l.r > 0 && l.x >= 0 && l.x < P.w), `${aqui}: tem luz`);
      assert.deepEqual(planoDaSala(K, v, W, H, W * 31 + H), P, `${aqui}: a mesma semente dá a mesma sala`);
      if (JSON.stringify(planoDaSala(K, v, W, H, 999)) !== JSON.stringify(P)) variou = true;
      // sala que não está na borda do navio: divisória no lugar da amurada e do costado, só com os enfeites dela
      if (V.pecas.divisa) { const D = planoDaSala(K, v, W, H, W * 31 + H, { cima: false, baixo: false }), areaD = (p: string) => D.pecas.filter((o: any) => o.p === p).reduce((a: number, o: any) => a + o.sw * o.sh, 0), daDivisa = new Set((V.enfeitesDivisa || []).map((e: any) => e[0])), parede = new Set((V.enfeites || []).map((e: any) => e[0]).filter((q: string) => !daDivisa.has(q))); // o que é só da beira do lugar (janela, rede na amurada)
        assert.deepEqual([areaD('divisa'), areaD('divisaB'), areaD('fundo'), areaD('borda')], [D.w * K.topo * PT, D.w * K.base * PT, 0, 0], `${aqui}: divisórias de ponta a ponta`);
        assert.ok(!D.pecas.some((o: any) => parede.has(o.p)), `${aqui}: divisória sem enfeite da beira do lugar`);
        assert.deepEqual([D.bordas, P.bordas], [{ cima: false, baixo: false }, { cima: true, baixo: true }]); }
      // sala especial: o símbolo fica no meio do chão, e as tochas no lugar das lanternas
      for (const [t, E] of Object.entries<any>(K.especiais || {})) { const S = planoDaSala(K, v, W, H, W * 31 + H, undefined, t), chao = S.pecas.filter((o: any) => o.p === E.chao);
        if (E.chao) { assert.equal(chao.length, 1, `${aqui}: um símbolo no chão`); const o = chao[0]; assert.ok(Math.abs(o.x + o.sw / 2 - (gx0 + gx1) / 2) <= 1 && Math.abs(o.y + o.sh / 2 - (gy0 + gy1) / 2) <= 1, `${aqui}: no meio da sala`); }
        if (E.lanternas) assert.ok(S.pecas.some((o: any) => E.lanternas.includes(o.p)) && !S.pecas.some((o: any) => V.lanternas.includes(o.p) && !E.lanternas.includes(o.p)), `${aqui}: sala ${t} só com as lanternas dela`);
        for (const [p, , , min] of E.enfeites || []) if (min && W >= 8) assert.ok(S.pecas.some((o: any) => o.p === p), `${aqui}: sala ${t} com ${p}`); }
      assert.ok(marcasDaGrade(P).every(([x, y]: number[]) => x >= gx0 - 2 && x <= gx1 + 2 && y >= gy0 - 2 && y <= gy1 + 2), `${aqui}: marcas da grade junto dos cantos`);
    }
    assert.ok(variou, `${id}-${v}: sementes diferentes dão salas diferentes`);
  }
});

test('salas: a luz das lanternas clareia só o que está pintado e dentro do alcance', async () => {
  const { iluminaSala } = await load('art/sala.js');
  const w = 40, h = 40, d = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) d.set(i % 7 === 0 ? [0, 0, 0, 0] : [100, 80, 60, 255], i * 4);
  const antes = d.slice(); iluminaSala(d, w, h, [{ x: 10, y: 10, r: 8, sy: 1, forca: 1, cor: [1.5, 1, 0.4] }]);
  const em = (x: number, y: number) => (y * w + x) * 4;
  assert.ok(d[em(10, 11)] > 100 && d[em(10, 11) + 2] > 60 && d[em(10, 11)] - 100 > d[em(10, 11) + 2] - 60, 'perto da lanterna, mais claro e mais quente');
  assert.deepEqual([...d.slice(em(30, 30), em(30, 30) + 4)], [...antes.slice(em(30, 30), em(30, 30) + 4)], 'fora do alcance nada muda');
  for (let i = 0; i < w * h; i += 7) assert.deepEqual([...d.slice(i * 4, i * 4 + 4)], [0, 0, 0, 0], 'ponto transparente continua transparente');
});
