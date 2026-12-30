// Jogador automático: joga uma sala inteira usando as funções que os botões do jogo chamam (step, atkA, tapCard, wait, usePotion).
// É razoável, não ótimo: anda para ter alvo e apanhar pouco, monta o combo que mais rende com a mana do turno e bebe a poção quando aperta.
// Todas as classes são jogadas pela mesma cabeça; por isso a nota compara classes entre si melhor do que mede a dificuldade para gente.
import { espera } from './jogo.mjs';
import { VALOR, VIDA } from './cartas.mjs';

const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const semValor = new Set(); // cartas da mão sem linha em cartas.mjs: o simulador avisa no fim

export function criaJogador(M, opcoes = {}) {
  const { S, Mapa, C, Sk, Pet, U, Cartas, Efeitos, Forma, Armas } = M, usos = {}, mana = {}; // mana: por faixa de nível, [turnos com 2 cartas prontas ou mais, em quantos a mana pagou todas, em quantos a mão inteira saía]
  const G = () => S.G, vivos = () => G().es.filter((e) => !e.under);
  const livre = () => { const g = G(); return !g || g.over || g.modal || (g.turn === 'p' && !g.pend); };
  let parado = 0; // turnos seguidos em que nenhum inimigo se feriu: depois de dois, ele vai atrás do inimigo em vez de esperar (os inimigos evitam espinhos e às vezes não saem do lugar)
  const media = (d) => (d + 1) / 2;
  // dano esperado de um inimigo no herói, num turno em que ele ataca
  const golpe = (e) => { const h = G().h, v = e.atk + media(e.die || 4) * 1.3 - media(h.die || 6) - C.heroArmor(); return Math.max(0.6, v) * 0.85 * (e.attacks || 1); };
  const podeAtacar = (e, onde) => !(e.stun > 0) && U.man(e, onde) <= (e.root > 0 ? 0 : e.mov) + e.rng;

  function contexto() {
    const g = G(), h = g.h, es = vivos(), atq = S.atkNow(), basico = atq + media(h.die || 6) * 0.6, alvoBasico = g.attacksLeft > 0 ? C.tgt() : null;
    const amea = es.filter((e) => podeAtacar(e, h) && Pet.petTargetFor(e) === h);
    return {
      g, h, atq, basico, alvoBasico, pet: S.petUp(), golpe, dist: U.man, faltas: S.missingSteps(),
      perto: es.filter((e) => U.man(e, h) === 1), golpes: amea.length, ameaca: amea.reduce((a, e) => a + golpe(e), 0),
      ataques: alvoBasico ? g.attacksLeft : 0, fracos: es.filter((e) => e.hp <= basico && U.man(e, h) <= S.heroRange()).length, vida: es.reduce((a, e) => a + e.hp, 0),
      preso: (e) => !!(e.slow || e.blind || e.root || e.bleed || e.burn),
      nota: { mata: false }, // a carta que está sendo avaliada mata o alvo?
      bate(e, mult) { if (!mult) return 0; const v = Math.max(1, Math.ceil(atq * (mult + (this.soma || 0))) + Efeitos.bonusVs(e, true) + (h.carta || 0) - (e.die || 4) / 4 - (e.red || 0)); if (v >= e.hp) this.nota.mata = true; return v >= e.hp ? e.hp + golpe(e) * 0.7 : v; },
    };
  }
  // Três armas mudam a conta: com o Espelho, a primeira carta do turno vale uma vez e meia; com o Livro em Branco, a última carta sai de novo
  // se sobrar mana; com a Adaga do Pacto, a mana que falta sai da vida, que volta se a carta matar.
  // O combo do turno: entre as cartas ainda não usadas, o conjunto que mais rende com a mana que há. Carta que só dá mana vale o que ela
  // deixa pagar a mais. Devolve as cartas do conjunto na ordem de uso; é refeito a cada carta, porque a luta muda.
  function combo() {
    const g = G(), x = contexto(), MANA = M.config.CONFIG_MANA, lista = [], dao = [];
    x.imune = (e) => !!(e.boss || e.mini || e.noStun > 0); x.rende = (id, v) => (v * MANA.fade[Math.min(g.uses[id] || 0, MANA.fade.length - 1)]) / 100;
    const encadeia = g.h.classId === 'mage', jaUsou = Object.keys(g.used).length > 0; if (encadeia && jaUsou) x.soma = MANA.chain;
    const espelho = Armas.armed('espelho') && !jaUsou, livro = Armas.armed('embranco') && !g.wt.rewrote, pacto = Armas.armed('pacto'), folga = g.h.hp - g.h.max * 0.4;
    g.hand.skills.forEach((id, i) => {
      if (!S.cardReady(id)) return; const V = VALOR[id]; if (!V) { semValor.add(id); return; }
      const custo = Sk.cardCost(id), mp = g.h.mp; g.h.mp = 99; const pode = Sk.cardUsable(id); g.h.mp = mp; if (!pode) return;
      if (V.mana) { dao.push({ i, id, custo, quando: V.quando, v: V.v(x), mana: V.mana }); return; }
      g.cardSel = i; g.skillPreview = true;
      const casas = Sk.previewCells(), alvo = Sk.previewTarget();
      g.cardSel = null; g.skillPreview = false;
      const atingidos = vivos().filter((e) => [...casas].some((k) => { const [a, b] = k.split(',').map(Number); return U.covers(e, a, b); }));
      const conta = () => { try { return V.v({ ...x, alvo, casas: atingidos }); } catch { return 0; } };
      x.nota.mata = false; const v = conta(), mata = x.nota.mata; let ligada = v; if (encadeia && !jaUsou) { x.soma = MANA.chain; ligada = conta(); x.soma = 0; }
      if (v > 0.5) lista.push({ i, id, custo, quando: V.quando, v, ligada, mata, bis: livro && !Armas.rewrites(id), eco: espelho && !V.afasta && Armas.mirrors(id) ? v * 0.5 : 0 });
    });
    const melhor = (mp) => { let top = { v: 0, l: [] };
      for (let m = 1; m < 1 << lista.length; m++) { const l = lista.filter((_, k) => m & (1 << k)), custo = l.reduce((a, c) => a + c.custo, 0); const falta = Math.max(0, custo - mp), sangue = falta * 4; if (falta && (!pacto || sangue > folga)) continue;
        const v = l.reduce((a, c) => a + c.v, 0) + (l.length > 1 ? Math.max(...l.map((p) => l.reduce((a, c) => a + (c === p ? 0 : c.ligada - c.v), 0))) : 0) - custo * 0.01
          + Math.max(...l.map((c) => c.eco)) + Math.max(0, ...l.filter((c) => c.bis && custo + c.custo <= mp).map((c) => c.v)) - sangue * VIDA * (l.some((c) => c.mata) ? 0.4 : 1); if (v > top.v) top = { v, l, falta }; }
      return top; };
    let top = melhor(g.h.mp);
    for (const d of dao) { const com = melhor(g.h.mp - d.custo + d.mana), bonus = encadeia && !jaUsou ? com.l.reduce((a, c) => a + c.ligada - c.v, 0) * 0.5 : 0; if (com.v + bonus + d.v > top.v + 0.5) return [d]; }
    if (espelho) return top.l.sort((a, b) => b.eco - a.eco || b.v - a.v);
    if (livro) { const de = (c) => (Armas.rewrites(c.id) ? 2 : c.bis ? 0 : 1) * 1e3 + c.v; return top.l.sort((a, b) => de(b) - de(a)); } // reescreve logo, antes de outra carta tomar o lugar
    if (pacto && top.falta) return top.l.sort((a, b) => a.mata - b.mata || b.v - a.v); // a que mata por último: é a paga com sangue
    // Encadear: abre o turno com a carta que menos ganha com isso
    return top.l.sort((a, b) => (encadeia && !jaUsou && top.l.length > 1 ? a.ligada - a.v - (b.ligada - b.v) : 0) || b.v - a.v);
  }
  // Joga as cartas do combo que cabem agora: 'antes' dos ataques básicos ou 'fim', depois deles.
  async function usaCartas(quando) {
    const g = G(), t = g.t, mago = g.h.classId === 'mage';
    for (let n = 0; n < 6 && !g.over && g.es.length && g.turn === 'p' && g.t === t; n++) {
      const l = combo(), golpe1 = l.find((o) => o.quando === 'antes'), abre = golpe1 && !Object.keys(g.used).length && !VALOR[l[0].id].move && (mago || l[0].eco > 0); // o Mago abre com uma defesa, para o golpe já sair encadeado
      const c = quando === 'fim' || abre ? l[0] : golpe1; if (!c) return;
      usos[c.id] = (usos[c.id] || 0) + 1; const feitas = () => Object.keys(g.used).length + (g.wt.rewrote || 0), antes = feitas(); Sk.tapCard(c.i); Sk.tapCard(c.i); await espera(livre);
      if (g.t === t && feitas() === antes) return; // não saiu: não insiste
    }
  }

  // ---------- movimento ----------
  const emLinha = (x, y, alcance) => { // inimigos que o herói acertaria desta casa
    const g = G(), out = [];
    for (const [dx, dy] of D4) for (let n = 1; n <= alcance; n++) { const a = x + dx * n, b = y + dy * n; if (a < 0 || b < 0 || a >= Mapa.W || b >= Mapa.H || g.obs.has(a + ',' + b) || g.doors.some((d) => d.x === a && d.y === b)) break; const e = S.foeAt(a, b); if (e) { out.push(e); break; } }
    return out;
  };
  function passos(x0, y0) { // distância pelo caminho, contornando obstáculos
    const g = G(), m = { [x0 + ',' + y0]: 0 }, q = [[x0, y0]];
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of D4) { const a = x + dx, b = y + dy, k = a + ',' + b; if (a < 0 || b < 0 || a >= Mapa.W || b >= Mapa.H || k in m || g.obs.has(k) || g.doors.some((d) => d.x === a && d.y === b)) continue; m[k] = m[x + ',' + y] + 1; q.push([a, b]); } }
    return m;
  }
  function casaBoa(querAlvo) {
    const g = G(), h = g.h, alc = S.heroRange(), longe = alc > 1, es = vivos(); if (!es.length) return null;
    const marcadas = new Set([...g.es.flatMap((e) => (e.area ? e.area.cells : [])), ...g.kegs.filter((k) => k.t <= 1).flatMap(M.Tripulacao.kegCells)]); // golpes em área e barris que explodem nesta fase
    const alvo = [...es].sort((a, b) => U.man(a, h) - U.man(b, h))[0], cam = passos(alvo.x, alvo.y); let best = null, bs = -1e9;
    for (const [x, y, custo] of Object.values(S.reach(h, g.mvLeft))) {
      const aqui = { x, y }, forma = Forma.aim(null, aqui), mira = forma ? forma.list : emLinha(x, y, alc), nota0 = mira.length ? Math.max(...mira.map((e) => 6 + (e.hp <= S.atkNow() * 1.4 ? 3 : 0))) + (forma ? (mira.length - 1) * 3 : 0) : 0; // arma que acerta vários: melhor onde pega mais gente
      const dor = es.filter((e) => podeAtacar(e, aqui)).reduce((a, e) => a + golpe(e), 0), colados = es.filter((e) => U.man(e, aqui) === 1).length;
      const medo = parado >= 2 ? 0.05 : 1; let nota = -dor * (longe ? 0.7 : 0.35) * medo - custo * 0.05 - (longe ? colados * 2.5 : 0);
      if (querAlvo) nota += nota0; // com ataque ou carta para usar, ter alvo vale mais que apanhar menos
      if (querAlvo && !mira.length) nota -= (cam[x + ',' + y] ?? 30) * (parado >= 2 ? 4 : 1.2); // sem alvo: aproxima
      if (Mapa.spikeAt(x, y) && custo) nota -= 6 * medo;
      if (marcadas.has(x + ',' + y)) nota -= 40;
      if (g.embers.some((z) => z.x === x && z.y === y)) nota -= 5 * medo; // chão em brasa
      if (nota > bs) { bs = nota; best = [x, y]; }
    }
    return best;
  }
  async function vaiPara(c) {
    if (!c) return;
    for (let n = 0; n < 12; n++) {
      const g = G(), h = g.h; if (g.over || g.turn !== 'p' || g.blocked || g.mvLeft <= 0 || (h.x === c[0] && h.y === c[1])) return;
      if (U.man(h, { x: c[0], y: c[1] }) === 1 && S.free(c[0], c[1])) { C.step(c[0] - h.x, c[1] - h.y); await espera(livre); return; }
      // próximo passo do caminho mais curto por casas livres, evitando espinhos quando dá
      const cust = { [h.x + ',' + h.y]: 0 }, de = {}, q = [[h.x, h.y]];
      while (q.length) { q.sort((a, b) => cust[a] - cust[b]); const p = q.shift(); for (const [dx, dy] of D4) { const a = p[0] + dx, b = p[1] + dy, k = a + ',' + b, v = cust[p] + 1 + (Mapa.spikeAt(a, b) ? 3 : 0); if (!S.free(a, b) || (k in cust && cust[k] <= v)) continue; cust[k] = v; de[k] = p; q.push([a, b]); } }
      let p = c; if (!(c[0] + ',' + c[1] in de)) return;
      while (de[p] && !(de[p][0] === h.x && de[p][1] === h.y)) p = de[p];
      const ox = h.x, oy = h.y; C.step(p[0] - h.x, p[1] - h.y); await espera(livre);
      if (G().over || !G().es.length || (G().h.x === ox && G().h.y === oy)) return;
    }
  }

  // ---------- um turno e a sala ----------
  const prontas = () => { const g = G(); return g.hand.skills.filter((id) => id && S.cardReady(id)).map(Sk.cardCost); };
  function medeMana() { const l = prontas(), n = G().h.level, f = n < 4 ? '1-3' : n < 8 ? '4-7' : n < 12 ? '8-11' : n < 16 ? '12-15' : '16+'; if (l.length < 2) return; const m = mana[f] ||= [0, 0, 0]; m[0]++; if (l.reduce((a, b) => a + b, 0) <= G().h.mp) { m[1]++; if (l.length === G().hand.skills.filter(Boolean).length) m[2]++; } }
  async function turno() {
    medeMana(); const g = G(), acabou = () => g.over || !g.es.length, t = g.t, quem = g.who, meu = () => !acabou() && g.turn === 'p' && g.t === t && g.who === quem; // em dupla, a vez pode passar ao parceiro no meio
    if (g.h.hp < g.h.max * 0.35 && g.pots.hp > 0) { C.usePotion('hp'); await espera(livre); return; }
    if (g.pots.mp > 0 && (g.es[0].boss || g.es[0].mini) && prontas().reduce((a, b) => a + b, 0) >= g.h.mp + 2) C.usePotion('mp'); // mana extra, sem gastar o turno
    await vaiPara(casaBoa(true)); if (!meu()) return;
    await usaCartas('antes'); if (!meu()) return;
    for (let i = 0; i < 8 && meu() && g.attacksLeft > 0; i++) {
      if (!C.tgt()) { if (g.mvLeft <= 0 || g.blocked) break; const n = g.mvLeft; await vaiPara(casaBoa(true)); if (!meu() || !C.tgt() || g.mvLeft === n) { if (!meu() || !C.tgt()) break; } }
      C.atkA(); await espera(livre);
    }
    if (!meu()) return;
    await usaCartas('antes'); if (!meu()) return;
    await usaCartas('fim'); if (!meu()) return;
    if (S.heroRange() > 1 && g.mvLeft > 0 && !g.blocked && parado < 2) await vaiPara(casaBoa(false)); // quem atira recua com o que sobrou
    if (!meu()) return;
    C.wait(); await espera(livre);
  }
  // Joga a sala em que o herói está. Devolve o que aconteceu.
  async function sala(maxTurnos = 60, segue = false) { // `segue`: continua a luta de antes, sem esquecer há quantos turnos nada acontece
    const g = G(), pv0 = g.h.hp; if (!segue) parado = 0; let turnos = 0, sofrido = 0, antes = 0;
    // no História a Fênix não cai: a luta acaba aos 25% da vida dela
    const fenix = g.es.find((e) => e.kind === 'fenix'), caiu = () => !!fenix && g.mode === 'historia' && g.h.hp > 0 && fenix.hp <= fenix.max * M.config.CONFIG_FENIX.endPct / 100;
    while (!g.over && g.es.length && !caiu() && turnos < maxTurnos) {
      const total = () => g.es.reduce((a, e) => a + e.hp, 0) + g.es.length, antesDoTurno = total();
      turnos++; await turno(); if (!livre()) await espera(livre); sofrido += Math.max(0, (g.roomDmg || 0) - antes); antes = g.roomDmg || 0;
      parado = total() === antesDoTurno ? parado + 1 : 0;
      if (opcoes.ver) console.log(`  turno ${turnos}: PV ${g.h.hp}/${g.h.max} · MP ${g.h.mp} · ${g.es.map((e) => `${e.n} ${e.hp}`).join(', ')}`);
    }
    const fim = caiu();
    return { venceu: fim || (g.h.hp > 0 && !g.es.length), empate: !fim && !g.over && g.es.length > 0, turnos, sofrido, pv: Math.max(0, g.h.hp), pvMax: g.h.max, pvAntes: pv0 };
  }
  return { sala, usos, mana };
}
