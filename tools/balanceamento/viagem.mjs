// A viagem inteira, do primeiro passo ao fim: explora o mapa, pega o que cai, compra, equipa, descansa, sobe de nível, escolhe a
// subclasse e enfrenta os chefes, pelas funções dos botões do jogo. É por ela que se mede a dificuldade (docs/guias/1-balanceamento-de-classes.md).
// História: morreu, tenta o arco de novo, como no jogo, até `tentativas`. Arcade: acaba na primeira queda ou ao vencer o andar `ate`.
import { espera, limpaFila, semear } from './jogo.mjs';

const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const ACERTA_SELO = 0.7; // o Selo da Fênix é um enigma para gente: aqui ele é resolvido nesta fração das vezes
const VALE = { carta: 2.5, contra: 2, abre: 0.9, ferido: 1.6, perto: 2.5, escudo: 2, limpa: 0.7, ouro: 0.3 }; // os atributos das armas, na mesma escala, pelo que a medição de 28/12/2026 mostrou
const valor = ({ m, fx }) => (fx ? 8 : 0) + Object.keys(VALE).reduce((a, k) => a + (m[k] || 0) * VALE[k], 0) + (m.atk || 0) * 6 + (m.max || 0) * 0.8 + (m.red || 0) * 8 + (m.mov || 0) * 4 + (m.range || 0) * 5 + (m.maxMp || 0) * 3 + (m.healKill || 0) * 3 + (m.revive ? 25 : 0);

export async function criaViajante(M, J) {
  const { S, C, Cd, Cena, Cartas, Itens, Subs } = M, W = globalThis, js = (f) => import(new URL(`../../public/js/${f}.js`, import.meta.url).href), Run = await js('story/run'), Salvo = await js('save'), Ups = await js('upgrades'), Loja = await js('screens/shop');
  // O painel do Selo e o final da história são telas: aqui um elemento de mentira guarda o que elas escrevem e aperta os botões delas.
  const base = W.document, els = {};
  const el = (s) => els[s] ||= { l: {}, addEventListener(t, f) { this.l[t] = f; if (s === '#sealGo') setTimeout(resolveSelo, 10); }, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, remove() {}, textContent: '', innerHTML: '' };
  const aperta = (o) => new Proxy(function () {}, { get: (_, k) => (k === 'addEventListener' ? (t, f) => { if (t === 'click' || t === 'pointerdown') setTimeout(f, 50); } : o[k]), set: () => true });
  W.document = new Proxy(base, { get: (_, k) => (k === 'querySelector' ? (s) => (s.startsWith('#seal') ? el(s) : base.querySelector(s)) : k === 'createElement' ? (n) => aperta(base.createElement(n)) : base[k]) });
  function resolveSelo() {
    if (S.G.party) return seloDaDupla();
    const dados = [...el('#sealDice').innerHTML.matchAll(/<b>(\d+)<\/b>/g)].map((m) => +m[1]), alvo = +el('#sealRing').textContent, toca = (i) => el('#sealDice').l.click({ target: { closest: () => ({ dataset: { i } }) } }), rompe = () => el('#sealGo').l.click();
    let certos = []; for (let m = 1; m < 64 && !certos.length; m++) { const p = dados.map((_, i) => i).filter((i) => m & (1 << i)); if (p.reduce((a, i) => a + dados[i], 0) === alvo) certos = p; }
    if (Math.random() < ACERTA_SELO) { certos.forEach(toca); rompe(); } else for (let n = 0; n < 3; n++) { toca(0); rompe(); } // um dado sozinho nunca é a resposta
    rompe(); setTimeout(() => Cena.skipCutscene(), 20);
  }
  // Em dupla, cada um mexe nas brasas dele, e os dois confirmam.
  async function seloDaDupla() {
    const { SEAL_DO } = await js('screens/seal'), { sealSolution } = await js('seal'), P = await js('party'), s = S.G.seal, vivos = P.living(), rompe = () => vivos.forEach((i) => P.asHero(i, SEAL_DO.rompe)), certos = sealSolution(s), acerta = Math.random() < ACERTA_SELO;
    for (let n = 0; n < 3 && !s.ended; n++) { for (const b of acerta ? certos : [0]) P.asHero(vivos.length > 1 ? b % 2 : vivos[0], () => SEAL_DO.brasa(b)); rompe(); }
    rompe(); setTimeout(() => Cena.skipCutscene(), 20);
  }
  const livre = () => { const g = S.G; return !g || g.over || g.modal || (g.turn === 'p' && !g.pend); };
  async function anda(alvo, entra) { // por casas livres; `entra`: o alvo é uma porta ou um objeto
    for (let n = 0; n < 60; n++) {
      const g = S.G, h = g.h, sala = g.cur; if (h.x === alvo[0] && h.y === alvo[1]) return;
      const de = { [h.x + ',' + h.y]: null }, q = [[h.x, h.y]], ok = (x, y) => S.free(x, y) || (S.petUp() && g.pet.x === x && g.pet.y === y); let achou = false;
      while (q.length && !achou) { const p = q.shift(); for (const [dx, dy] of D4) { const x = p[0] + dx, y = p[1] + dy, k = x + ',' + y, fim = x === alvo[0] && y === alvo[1]; if (k in de || (!fim && (!ok(x, y) || g.doors.some((d) => d.x === x && d.y === y))) || (fim && !entra && !ok(x, y))) continue; de[k] = p; if (fim) { achou = true; break; } q.push([x, y]); } }
      if (!achou) return;
      let p = alvo; for (let a = de[p + '']; !(a[0] === h.x && a[1] === h.y); a = de[p + '']) p = a;
      C.step(p[0] - h.x, p[1] - h.y); await espera(livre); if (S.G !== g || g.cur !== sala || g.modal || (entra && p[0] === alvo[0] && p[1] === alvo[1])) return;
    }
  }
  const LUTA = ['fight', 'double', 'mini', 'boss'], vizinhas = (k) => { const [c, r] = k.split(',').map(Number); return D4.map(([a, b]) => c + a + ',' + (r + b)).filter((x) => S.G.rooms[x]); };
  function rota(quer) { // primeira porta do caminho até a sala mais próxima que serve, sem atravessar luta nem porta trancada
    const g = S.G, de = { [g.cur]: null }, q = [g.cur];
    while (q.length) { const k = q.shift(), r = g.rooms[k]; if (k !== g.cur) { if (quer(r)) { let p = k; while (de[p] !== g.cur) p = de[p]; return p; } if (!r.cleared && LUTA.includes(r.t)) continue; } for (const v of vizinhas(k)) if (!(v in de) && !S.doorLocked(v) && (g.rooms[v].t !== 'boss' || quer(g.rooms[v]))) { de[v] = k; q.push(v); } }
    return null;
  }
  const melhor = (it) => Itens.itemFits(it, S.G.h) && valor(it) > (S.G.h.eq[it.sl] ? valor(S.G.h.eq[it.sl]) : 0);
  function arruma() { // equipa o que for melhor e monta a mão: as cartas da subclasse na frente
    const g = S.G, h = g.h; for (let n = 0, j; n < 40 && (j = g.inv.findIndex(melhor)) >= 0; n++) { const antes = g.inv.length, nome = g.inv[j].n; Loja.eqp(j); if (h.eq[Itens.ITEM_BY_NAME[nome].sl]?.n !== nome && g.inv.length === antes) break; }
    g.modal = null; const acoes = g.own.filter((i) => Cartas.CARDS[i].t === 'skill');
    if (h.sub) { const l = [...acoes.filter((i) => Cartas.CARDS[i].sub), ...acoes.filter((i) => !Cartas.CARDS[i].sub)]; g.hand.skills = [g.hand.skills[0], l[0] || null, l[1] || null, l[2] || null]; }
    for (const id of g.own) if (Cartas.CARDS[id].t === 'equip' && !g.hand.equips.includes(id)) { const i = g.hand.equips.indexOf(null); if (i >= 0 && !Cd.cantPayMov(id)) Cd.equipCard(id, i); }
  }
  function loja(g) { // poções primeiro, depois o item que melhora algum espaço
    g.modal = null; // a prateleira é tela: aqui não há o que desenhar
    const g2 = () => (g.party ? g.rooms[g.cur].stocks[g.who] : g.stock);
    for (let n = 0; n < 12; n++) { let i = g2().findIndex((it) => it && it.potion === 'hp' && it.p <= g.gold); if (i < 0) i = g2().findIndex((it) => it && it.sl && it.p <= g.gold && melhor(it)); if (i < 0) break; Loja.buy(i); arruma(); }
    g.modal = null;
  }
  function janelas(sub, ate) { // melhorias de nível, subclasse e fim de andar ou de arco; devolve o que parou a viagem
    for (let n = 0; n < 60 && S.G && S.G.modal; n++) { const g = S.G, m = g.modal;
      if (/applyUpgrade/.test(m)) { const l = [...m.matchAll(/applyUpgrade\('(\w+)'\)/g)].map((x) => x[1]); W.applyUpgrade(l.includes('attacks') ? 'attacks' : l[g.h.level % l.length]); }
      else if (/pickSub/.test(m)) { W.pickSub(sub); W.confirmSub(); Cena.skipCutscene(); }
      else if (/loop\(\)|safeFloor\(\)/.test(m)) { if (g.cy + 1 >= ate) return 'andar'; W.loop(); Cena.skipCutscene(); } else if (/Arco \d conclu/.test(m)) return 'arco'; else g.modal = null; }
    return null;
  }
  criaViajante.partes = { livre, anda, rota, arruma, loja };
  // Devolve { arcos: [{arco, tentativa}], mortes: [{onde, sala, ponto}], salas: [[onde, tipo, dano em fração da vida, turnos]], andar, travou }.
  return async function viagem(semente, modo, sub, { ate = 40, tentativas = 12, melhorias = false, pecas = '' } = {}) {
    semear(semente); limpaFila(); localStorage.removeItem('shipdeadSave'); const cls = Subs.SUBS[sub].cls;
    if (melhorias) { Salvo.useChar(cls); Salvo.change((s) => { for (const u of Ups.UPGRADES) s.me.ups[u.id] = Ups.upMax(u.id); }); }
    if (pecas) { const Itens = await import('../../public/js/data/items.js'), sorteia = (l) => l[Math.floor(Math.random() * l.length)]; Salvo.useChar(cls); Salvo.change((s) => { s.me.chest = Itens.SLOTS.map((sl) => sorteia(Itens.ITEMS.filter((i) => i.sl === sl && i.tier === pecas && i.n !== Itens.PENA && Itens.itemFits(i, { classId: cls })))).filter(Boolean).map((i) => ({ n: i.n, f: 1, on: 1 })); }); } // forja: quatro peças da faixa pedida
    const out = { arcos: [], mortes: [], salas: [], andar: 1 }, hist = modo === 'historia', onde = () => (hist ? S.G.arc : S.G.cy + 1);
    if (hist) Run.startArc(cls); else S.newGame(cls); Cena.skipCutscene(); let tent = 1;
    for (let passo = 0; passo < 6000; passo++) {
      const g = S.G; if (!g) return out; const r = g.rooms[g.cur]; if (!hist) out.andar = g.cy + 1;
      if (g.es.length) {
        const fenix = g.es.some((e) => e.kind === 'fenix'), lugar = onde(), s = await J.sala(120), tipo = r.t === 'mini' || (r.t === 'boss' && !r.plan.some((k) => M.Foes.FOES[k].boss)) ? 'mini' : r.t; out.salas.push([lugar, tipo, s.sofrido / s.pvMax, s.turnos]);
        if (hist && fenix && g.over && g.h.hp > 0) { await espera(() => !S.G, 3000); out.arcos.push({ arco: 2, tentativa: tent }); return out; }
        if (g.h.hp <= 0) { out.mortes.push({ onde: lugar, sala: tipo, ponto: g.maxTier ? r.tier / g.maxTier : 0 }); if (!hist || ++tent > tentativas) return out; Run.retryArc(); Cena.skipCutscene(); janelas(sub, ate); continue; }
        if (s.empate) { out.travou = 'luta sem fim'; return out; }
        await espera(() => livre() && r.cleared);
      }
      const j = janelas(sub, ate); if (j === 'andar') return { ...out, venceu: true };
      if (j === 'arco') { out.arcos.push({ arco: 1, tentativa: tent }); tent = 1; Run.retryArc(); Cena.skipCutscene(); janelas(sub, ate); continue; }
      if (S.G !== g || g.cur !== Object.keys(g.rooms).find((k) => g.rooms[k] === r)) continue;
      for (const d of [...g.drops]) await anda([d.x, d.y]); arruma();
      if (r.o && r.o.k === 'mer' && !r.vista) { r.vista = true; await anda([r.o.x, r.o.y], true); if (g.modal) loja(g); }
      if (r.o && r.o.k === 'rede' && !r.used && g.h.hp < g.h.max * 0.6) await anda([r.o.x, r.o.y], true);
      const porta = (g.h.hp < g.h.max * 0.45 && rota((q) => q.t === 'rest' && q.visited && !q.used)) || rota((q) => !q.visited && q.t !== 'boss') || rota((q) => q.t === 'boss' && !q.cleared), d = g.doors.find((x) => x.to === porta);
      if (!d) { out.travou = 'sem caminho'; return out; } await anda([d.x, d.y], true); Cena.skipCutscene();
    }
    out.travou = 'viagem sem fim'; return out;
  };
}
