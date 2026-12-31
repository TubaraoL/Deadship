// Coloca o jogo numa tela específica, para o preview "Telas e menus" do Ateliê.
// Este arquivo roda DENTRO do jogo de verdade (os módulos de public/js), servido pelo servidor do Ateliê em /cena.
// Nada aqui vai para o site: só monta um estado de exemplo e chama as funções que o jogo já tem.
const params = new URLSearchParams(location.search);
const cena = params.get('cena') || 'titulo';
const classe = params.get('classe') || 'warrior';

// Cada preview começa do zero. O armazenamento é o do endereço do Ateliê, separado do jogo publicado.
for (const chave of ['shipdeadSave', 'shipdeadPendingRuns', 'cp5']) localStorage.removeItem(chave);
if (cena === 'nick') localStorage.removeItem('shipdeadNick'); else localStorage.setItem('shipdeadNick', 'Vesbend');

// Dentro do ateliê a prévia é muda: sem Web Audio, o jogo não toca nada, e o ambiente não fica soando sem botão de parar. Aberta sozinha, tem som.
if (window !== window.parent) { window.AudioContext = undefined; window.webkitAudioContext = undefined; }
await import('/js/main.js');
const [Vl, Vs, Sv, Ti, Tr, Cw, Is] = await Promise.all(['vila', 'screens/vila', 'save', 'screens/title', 'training', 'crew', 'isle'].map((f) => import(`/js/${f}.js`)));
const [S, Mp, C, Lv, Sh, Mn, Dk, Rk, St, Cd, I, Hud, Cut, Cs] = await Promise.all([
  import('/js/state.js'), import('/js/map.js'), import('/js/combat.js'), import('/js/level.js'), import('/js/screens/shop.js'),
  import('/js/screens/menu.js'), import('/js/screens/deck.js'), import('/js/screens/ranking.js'), import('/js/story/run.js'),
  import('/js/cards.js'), import('/js/data/items.js'), import('/js/screens/hud.js'), import('/js/screens/cutscene.js'), import('/js/data/cards.js'),
]);

const G = () => S.G;
const botao = (texto) => [...document.querySelectorAll('#m button')].find((b) => b.textContent.includes(texto));
// A vila depois de `arcos` concluídos: a maldição cresce a cada um.
function amaldicoada(arcos, lugar, de) { naVila(lugar, de); Vl.closeVila(); Sv.change((s) => { s.historia.checkpoint = { arc: arcos }; s.vila.maldicao = arcos; }); Vl.openVila(lugar, de); Vl.V.fade = null; }
// A vila com a primeira visita já feita (ou no passo pedido), num lugar dela.
function naVila(lugar, de, vila = { step: 'livre', porto: true, treinou: true, perolas: true, barco: true }, perolas = 180) {
  Sv.useChar(classe); Sv.change((s) => { s.vila = vila; s.me.pearls = perolas; s.me.best = 7; }); Ti.showTitle(); Vl.openVila(lugar, de); Vl.V.fade = null;
}
const usa = (coisa) => Vs.useThing(coisa);
// Vila livre com `n` peças no baú, as `on` primeiras marcadas para o próximo pesadelo.
function comBau(n, on = 0) { naVila('casa', 'cama'); Vl.closeVila(); const l = I.ITEMS.filter((i) => I.itemFits(i, { classId: classe }) && i.n !== I.PENA), usados = new Set(), escolha = []; for (let k = 0; escolha.length < n; k++) { const it = l[(k * 7) % l.length]; if (!usados.has(it.n)) { usados.add(it.n); escolha.push(it); } } const espacos = new Set(); let marcadas = 0; Sv.change((s) => { s.me.forge = 1; s.vila.ouviu = ['ferreiro', 'general']; s.me.chest = escolha.map((it, k) => { const vai = marcadas < on && !espacos.has(it.sl); if (vai) { espacos.add(it.sl); marcadas++; } return { n: it.n, ...(k % 2 ? {} : { f: 1 }), ...(vai ? { on: 1 } : {}) }; }); }); }
function abreForja() { usa('ferreiro'); for (let i = 0; i < 6 && Vl.V.talk; i++) Vl.vilaPress('A'); document.querySelector('#m [data-act="forja"]').click(); }
function noAndarSeguro() { S.newGame(classe); exemplo(); G().cy = 3; G().cleared = 29; C.safeFloor(); }
// Conversa com quem explica, já no menu de perguntas.
function explica(lugar, quem) { naVila(lugar, 'praca'); usa(quem); for (let i = 0; i < 6 && Vl.V.talk; i++) Vl.vilaPress('A'); }
const sala = (tipo) => Object.keys(G().rooms).find((k) => G().rooms[k].t === tipo);
const item = (nome) => I.ITEM_BY_NAME[nome];
// Toda tela do História começa de uma história zerada: várias molduras do Ateliê abrem ao mesmo tempo e dividem o mesmo armazenamento.
const comeca = () => { Sv.useChar(classe); St.resetStory(); St.startArc(classe); };
const fechaJanela = () => { G().modal = null; Hud.R(); };
const abreCartas = () => { Cut.skipCutscene(); fechaJanela(); Dk.toggleDeck(); document.querySelector('#toast').hidden = true; }; // a cena da subclasse segura o jogo até acabar

// Herói de exemplo: alguns itens equipados, outros na mochila, cartas na mão e dobrões.
function exemplo() {
  const g = G();
  const [arma, armadura, reserva] = { archer: ['Arco Longo de Convés', 'Casaco de Oficial', 'Gibão de Lona'], mage: ['Cajado de Lampião', 'Manto de Vela', 'Camisa Listrada'] }[g.h.classId] || ['Sabre Enferrujado', 'Cota de Escamas', 'Colete de Cordame'];
  g.inv.push(item(arma), item(armadura), item('Pérola Turva'), item('Botas de Convés'), item('Anzol da Sorte'), item(reserva));
  g.back = fechaJanela;
  for (let i = 0; i < 4; i++) Sh.eqp(0);
  fechaJanela();
  const base = Cs.skillPool(g.h); // cartas base da classe do herói (as genéricas deixaram de existir na Fase 6.5)
  g.own.push(...base.slice(0, 2), 'ancora');
  g.hand.skills[1] = base[0] || null;
  Cd.equipCard('ancora', 0);
  g.gold = 64;
}
// Herói já com a primeira subclasse da classe escolhida (Fase 6.5).
function comSub(qual = 0) { G().h.level = 9; Lv.levelThen(null); document.querySelectorAll('#m .subOpt')[qual].click(); botao('Seguir como').click(); }
// Enche a coleção com as cartas da subclasse do herói e põe três na mão (Fase 6.5).
function cartasDaSub() { const g = G(), pool = Cs.skillPool(g.h).filter((id) => Cs.CARDS[id].sub); g.own = [...new Set([...g.own, ...pool])]; g.hand.skills[1] = pool[0]; g.hand.skills[2] = pool[4]; g.hand.skills[3] = pool[8]; g.h.mp = g.h.maxMp; }
// Luta com uma carta da subclasse selecionada e a prévia dela acesa; três inimigos juntos à direita do herói.
function previa(cls, qual, carta) {
  S.newGame(cls); exemplo(); comSub(qual); const g = G(), h = g.h; g.own.push(carta); g.hand.skills[2] = carta; h.mp = h.maxMp;
  Mp.enter(sala('fight'), 'w'); g.es.length = 0; g.obs.clear(); g.spk.clear(); h.x = h.vx = 1; h.y = h.vy = 2; g.face = [1, 0];
  for (const [id, x, y] of [['marujo', 4, 2], ['craca', 5, 1], ['marujo', 4, 3]]) { const e = Mp.mk(id, x, y); e.vx = x; e.vy = y; g.es.push(e); }
  g.cardSel = 2; g.skillPreview = true; Hud.R();
}
// Sala de luta 10×8 vazia, com o herói em (x, y); `poe` coloca um inimigo.
function convoca([x, y], ilha = null) { // `ilha`: { arvores, look } monta a sala no andar 21, que é na ilha
  S.newGame(classe); exemplo(); if (ilha) G().cy = 20; const g = G(), h = g.h, k = sala('fight'); Object.assign(g.rooms[k], { dim: ilha ? [11, 8] : [10, 8], obs: ilha ? ilha.arvores : ['5,7'], spikes: ['8,6'], look: ilha ? ilha.look : 0 }); Mp.enter(k, 'w'); g.es.length = 0; g.obs = new Set(g.rooms[k].obs); h.x = h.vx = x; h.y = h.vy = y; g.face = [1, 0]; document.querySelector('#toast').hidden = true;
  return { g, h, poe: (id, ex, ey, o) => { const e = Mp.mk(id, ex, ey); e.vx = ex; e.vy = ey; Object.assign(e, o); g.es.push(e); return e; } };
}
const mochila = (n) => G().inv.push(...Object.values(I.ITEM_BY_NAME).filter((i) => i.sl && I.itemFits(i, { classId: classe })).filter((_, i) => i % 7 === 0).slice(0, Number(params.get('n')) || n));
// Limpa algumas salas de combate, para o mapa e o resumo terem o que mostrar.
function avanca(quantas) {
  const salas = Object.keys(G().rooms).filter((k) => G().rooms[k].t === 'fight').slice(0, quantas);
  for (const k of salas) { Mp.enter(k, 'w'); G().es.length = 0; G().rooms[k].cleared = true; G().cleared++; }
}
function venceChefe() { Mp.enter(sala('boss'), 'w'); G().es.length = 0; C.win(); }
// Dá os minibosses como derrotados, sem lutar (todos, ou só os primeiros `quantos`).
function derrotaMinis(quantos = 3) {
  Object.values(G().rooms).filter((r) => r.t === 'mini').slice(0, quantos).forEach((r) => { r.cleared = true; r.visited = 1; });
}
// Sala vizinha da porta trancada do História: a que fica logo antes da Loja final.
// Viagem do Arcade já no andar pedido (o mapa e o chefe do andar são sorteados de novo).
function noAndar(andar) { S.newGame(classe); exemplo(); G().cy = andar - 1; Mp.genMap(); }
// Sala do chefe do andar, no Arcade, com um miniboss escolhido, parado a duas casas do herói.
function comMini(id) {
  S.newGame(classe); exemplo(); Mp.enter(sala('boss'), 'w');
  const g = G(), h = g.h, e = Mp.mk(id, h.x + 2, h.y); e.vx = e.x; e.vy = e.y;
  g.es.length = 0; g.es.push(e); g.obs.clear(); g.spk.clear();
  return e;
}
// Arco 2 de verdade: conclui o Arco 1 e segue para a ilha (a cena de chegada é pulada, a não ser nas telas "cena-...").
function naIlha() { comeca(); exemplo(); derrotaMinis(); venceChefe(); botao('Seguir para a ilha').click(); if (!cena.startsWith('cena-')) Cut.skipCutscene(); }
// Sala de uma miniboss XABLAU!!, com ela a duas casas do herói e o golpe em área já marcado no chão.
async function comXablau(id) {
  naIlha();
  const k = Object.keys(G().rooms).find((x) => G().rooms[x].mini === id); Mp.enter(k, 'w');
  const g = G(), h = g.h, e = g.es[0], Ar = await import('/js/areas.js'); g.obs.clear(); g.spk.clear();
  h.x = h.vx = 2; h.y = h.vy = 2; e.x = e.vx = 5; e.y = e.vy = 3;
  if (id === 'midnaX') e.area = { k: 'tide', cells: Ar.tideCells(h, Mp.W, Mp.H) };
  if (id === 'nayruX') e.area = { k: 'gust', cells: Ar.gustCells(e, h, Mp.W, Mp.H) };
  if (id === 'lunaX') { e.area = { k: 'tremor', cells: Ar.tremorCells(h, Mp.W, Mp.H) }; e.ux = e.x; e.uy = e.y; e.x = e.y = e.vx = e.vy = -99; e.under = true; }
  Hud.R();
}
// Sala da Fênix: o Arco 2 com as minibosses derrotadas. A cena de entrada só toca nas telas "cena-...". Devolve a Fênix.
function naFenix() { naIlha(); avanca(4); derrotaMinis(); Mp.enter(sala('boss'), 'w'); if (!cena.startsWith('cena-')) Cut.skipCutscene(); return G().es[0]; }
// Sala com uma porta de cada lado, para as salas pedidas: [em cima, à esquerda, à direita, embaixo].
function mostraPortas(lugar, tipos, luta) {
  S.newGame(classe); exemplo(); const g = G(); if (lugar === 2) g.cy = 20;
  g.rooms = { '1,1': { t: 'fight', plan: [], dim: [6, 5], obs: [], spikes: [], cleared: true, visited: 1, look: 0 } };
  ['1,0', '0,1', '2,1', '1,2'].forEach((k, i) => { const t = tipos[i]; g.rooms[k] = { cleared: t === 'shop' || t === 'rest', ...(typeof t === 'string' ? { t } : t), ...(t === 'boss' ? { plan: [lugar === 2 ? 'fenix' : 'capitao'] } : {}) }; });
  g.cur = '1,1'; Mp.enter('1,1', 'w'); g.h.x = g.h.vx = 2; g.h.y = g.h.vy = 2; if (luta) { const e = Mp.mk(lugar === 2 ? 'curupira' : 'marujo', 4, 1); e.vx = 4; e.vy = 1; g.es.push(e); } document.querySelector('#toast').hidden = true; Hud.R();
}
const QUATRO = ['double', 'shop', { t: 'mini', mini: 'midna' }, 'fight'];
// O painel dos dados com uma luta de exemplo em laço; `quadro` (de 0 a 5) para num duelo só.
async function mostraDados() {
  const Ro = await import('/js/rolls.js'), { h, poe } = convoca([4, 3]), e = poe('marujo', 5, 3), o = poe('craca', 4, 5), D = (die, rolls, pick, mais) => ({ die, rolls, pick, ...mais }), def = (die, v) => ({ die, v, none: v === 1 });
  const L = [
    () => Ro.resultHit(Ro.showRoll({ a: h, atk: D(6, [5, 2], 0), b: e, def: def(4, 2) }), 7), () => Ro.resultHit(Ro.showRoll({ a: e, atk: D(4, [3], 0), b: h, def: def(6, 6) }), 0), () => Ro.resultHit(Ro.showRoll({ a: h, atk: D(20, [20, 11], 0, { crit: true }), b: e, def: def(8, 1) }), 38, { crit: true, none: true }),
    () => Ro.resultMiss(Ro.showRoll({ a: h, atk: D(12, [1, 9], 0, { miss: true }), b: e, def: def(6, 4) })), () => Ro.resultDodge(Ro.showRoll({ a: h, atk: D(8, [3, 7], 1, { ok: true }) }), true), () => { for (const [u, v] of [[e, 5], [o, 6]]) Ro.resultHit(Ro.showRoll({ a: h, ic: '✶', b: u, def: def(6, 3) }), v); },
  ], fixo = params.get('quadro'); let i = 0; const toca = () => { L[fixo == null ? i++ % L.length : +fixo](); Hud.R(); }; toca(); setInterval(toca, 1500);
}
// ---- Prova em dupla (coop): as telas de verdade, com um parceiro de mentira no lugar da conexão ----
async function naDupla({ papel = 'host', foe = 'midna', fase = 'meio', luta = false } = {}) {
  const [Du, Sd, Bd] = await Promise.all(['duo', 'screens/duo', 'data/builds'].map((f) => import(`/js/${f}.js`))), elo = { send() {}, close() {}, pc: {}, room: { code: 'K7RMX', key: '' } }, amigo = { warrior: 'mage', archer: 'warrior' }[classe] || 'archer';
  Sv.useChar(classe); Sd.openDuo(); document.querySelector(`#m [data-act="cls"][data-id="${classe}"]`).click();
  Sd.start(elo, papel); elo.onmessage({ k: 'oi', v: Du.VERSION, nick: 'Luck', sid: '1', build: Bd.suggest(amigo, fase) }); if (papel === 'host') Du.choose({ foe, phase: fase }); else elo.onmessage({ k: 'sala', foe, phase: fase });
  Du.session().on.lobby(); if (!luta) return { Du, Sd, elo }; Du.begin(); const g = G(), [a, b] = [0, 1].map((i) => (i ? g.party[1].h : g.h)), e = g.es[0]; Object.assign(a, { x: 3, y: 3, vx: 3, vy: 3 }); Object.assign(b, { x: 5, y: 2, vx: 5, vy: 2 }); if (e) Object.assign(e, { x: 5, y: 4, vx: 5, vy: 4, hp: Math.ceil(e.max * 0.7) });
  a.hp = Math.ceil(a.max * 0.8); b.hp = Math.ceil(b.max * 0.45); document.querySelector('#toast').hidden = true; Hud.R(); return { Du, Sd, elo, g };
}
// Pesadelos unidos: o mesmo parceiro de mentira, na viagem.
async function noSonho({ papel = 'host', salva = false, comeca = true } = {}) {
  const [Du, Sd, Tr, Pt] = await Promise.all(['duo', 'screens/duo', 'trip', 'party'].map((f) => import(`/js/${f}.js`))), elo = { send() {}, close() {}, pc: {}, room: { code: 'K7RMX', key: '' } }, amigo = { warrior: 'mage', archer: 'warrior' }[classe] || 'archer', bag = (cls, n) => Tr.tidyBag({ cls, gear: [{ n }] });
  Sv.useChar(classe); if (salva) { Tr.startTrip([bag(classe, 'Botas de Maré'), bag(amigo, 'Botas de Convés')], ['Vesbend', 'Luck']); Object.assign(G(), { cy: 2, cleared: 19 }); G().h.level = 8; G().party[1].h.level = 8; Sv.saveRun(true); } else Sv.change((s) => { s.me.dupla.run = null; });
  const run = Tr.savedTrip(); Sd.openDream(); if (!comeca) return { Du, Sd, Tr, Pt }; Sd.start(elo, papel); elo.onmessage({ k: 'oi', v: Du.VERSION, nick: 'Luck', sid: '1', bag: bag(amigo, 'Botas de Convés'), run: run && { id: run.runId, seq: run.seq }, done: [] });
  const dorme = () => { Du.sleepTogether(); const g = G(), b = g.party[1].h; Object.assign(g.h, { x: 2, y: 3, vx: 2, vy: 3 }); Object.assign(b, { x: 3, y: 2, vx: 3, vy: 2 }); document.querySelector('#toast').hidden = true; Hud.R(); return g; };
  return { Du, Sd, Tr, Pt, elo, dorme, amigo };
}
const abreCama = async () => { Sv.change((s) => { s.vila.step = 'livre'; }); Vs.backToVila('casa', 'cama'); Vs.useThing('casa:B'); };
function antessala() { const [c, r] = sala('boss').split(',').map(Number); return `${c - 2},${r}`; }

const CENAS = {
  'nick': () => {},
  // Prova em dupla (coop, etapa 3). Ainda sem entrada no jogo.
  'sono-cama': abreCama,
  'sono-entrada': () => noSonho({ comeca: false }),
  'sono-guardado': () => noSonho({ comeca: false, salva: true }),
  'sono-dupla': () => noSonho(),
  'sono-convidado': () => noSonho({ papel: 'guest', salva: true }),
  'sono-pedido': async () => { const { dorme, Tr, Pt } = await noSonho(), g = dorme(); Pt.asHero(1, () => Tr.want('porta:' + g.doors[0].to)); },
  'sono-pedi': async () => { const { dorme, Tr } = await noSonho(), g = dorme(); Tr.want('porta:' + g.doors[0].to); },
  'sono-chao': async () => { const { dorme } = await noSonho(), g = dorme(); g.obs.clear(); g.drops = g.rooms[g.cur].drops = [{ id: 'passo_rapido', x: 1, y: 1, by: 0, t0: 0 }, { item: 'Botas de Maré', x: 4, y: 1, by: 1, t0: 0 }]; g.traps = [{ k: 'rede', x: 4, y: 2, by: 1 }, { k: 'caca', x: 1, y: 2, by: 0 }]; g.party[1].allies = [{ k: 'ghost', s: 'marujo', x: 4, y: 3, vx: 4, vy: 3, hp: 6, max: 9, t: 3 }]; Hud.R(); },
  'sono-andar': async () => { const { dorme, Tr, Pt } = await noSonho(), g = dorme(), r = g.rooms[g.cur]; Object.assign(r, { t: 'boss', plan: ['midna'] }); Tr.endRoom(r); Hud.R(); Pt.asHero(1, () => Tr.want('sobe')); },
  'sono-sair': async () => { const { dorme } = await noSonho(); dorme(); (await import('/js/screens/menu.js')).exitRun(); },
  'sono-sair-pedido': async () => { const { dorme, Tr, Pt } = await noSonho(); dorme(); Pt.asHero(1, () => Tr.want('sai')); },
  'sono-cama-segura': async () => { const { dorme } = await noSonho(); const g = dorme(), C = await import('/js/combat.js'); g.cy = 3; C.safeFloor(); (await import('/js/screens/shop.js')).interact({ k: 'cama' }); },
  'sono-selo': async () => { const { dorme, Pt } = await noSonho(), g = dorme(), M = await import('/js/map.js'), k = g.doors[0].to; g.cy = 23; g.rooms[k] = { t: 'boss', plan: ['fenix'] }; M.enter(k, 'w'); (await import('/js/screens/cutscene.js')).skipCutscene(); g.watch = null; g.turn = 'p'; const e = g.es[0]; e.hp = Math.floor(e.max * 0.45); (await import('/js/fenix.js')).fenixGate(); setTimeout(async () => { const { SEAL_DO } = await import('/js/screens/seal.js'); Pt.asHero(1, () => SEAL_DO.brasa(1)); }, 2000); },
  'sono-queda': async () => { const { dorme, Du, Sd } = await noSonho(); dorme(); Du.session().since = Date.now() - 23000; Sd.paused(true); },
  'sono-encerrar': async () => { const { dorme, Sd } = await noSonho(); dorme(); Sd.paused(true, true); document.querySelector('#duoWait [data-w="acaba"]').click(); },
  'sono-guardou': async () => { const { dorme, Sd } = await noSonho(), g = dorme(); g.cy = 2; g.over = 1; g.end = { how: 'guardou' }; Sd.result(); },
  'sono-acordou': async () => { const { dorme, Sd } = await noSonho(), g = dorme(); g.cy = 3; g.cleared = 31; (await import('/js/combat.js')).safeFloor(); g.over = 1; g.end = { how: 'acordou' }; Sd.result(); },
  'sono-caiu': async () => { const { dorme, Sd } = await noSonho(), g = dorme(); g.cy = 6; g.cleared = 52; g.over = 1; g.end = { how: 'caiu' }; Sd.result(); },
  'dupla-entrada': async () => { Sv.useChar(classe); (await import('/js/screens/duo.js')).openDuo(); },
  'dupla-codigo': async () => { Vs.win('<h2>Sala aberta</h2><p>Diga este código ao seu amigo:</p><div class="duoBig">K7RMX</div><p><small>Ele escolhe «Prova em dupla», digita o código e entra. Vale por 10 minutos.</small></p><p class="dots">Esperando</p>' + Vs.btn('copia', 'Copiar código') + Vs.btn('cancela', 'Cancelar')); },
  'dupla-sala': () => naDupla(),
  'dupla-sala-convidado': () => naDupla({ papel: 'guest', foe: 'capitao' }),
  'dupla-luta': () => naDupla({ luta: true }),
  'dupla-encerrei': async () => { const { g } = await naDupla({ luta: true, foe: 'sala' }); g.done[0] = true; Hud.R(); },
  'dupla-caido': async () => { const { g } = await naDupla({ luta: true, foe: 'nayru' }); g.party[1].h.hp = 0; g.party[1].down = true; Hud.R(); },
  'dupla-espera': async () => { const { Du, Sd } = await naDupla({ luta: true }); Du.session().since = Date.now() - 23000; Sd.paused(true); },
  'dupla-fim': async () => { const { g, Sd } = await naDupla({ luta: true }); g.party[0].dmg = 214; g.party[1].dmg = 187; g.over = 1; g.turn = 'e'; g.es = []; g.end = { how: 'venceu', turns: 7 }; Sd.result(); },
  'titulo': () => {},
  'titulo-viagem': () => { S.newGame(classe); exemplo(); G().cy = 2; Sv.saveRun(true); Ti.showTitle(); },
  // A vila (Fase 8).
  'vila-casa': () => naVila('casa', 'cama'),
  'vila-praca': () => naVila('praca', 'casa'),
  'vila-praca-primeira': () => naVila('praca', 'casa', { step: 'fantasma' }),
  'vila-fantasma': () => { naVila('praca', 'casa', { step: 'fantasma' }); usa('fantasma'); for (let i = 0; i < 12 && Vl.V.talk; i++) Vl.vilaPress('A'); },
  'vila-controles': () => { naVila('praca', 'casa', { step: 'fantasma' }); usa('fantasma'); for (let i = 0; i < 12 && Vl.V.talk; i++) Vl.vilaPress('A'); botao('meu palpite').click(); for (let i = 0; i < 8 && Vl.V.talk; i++) Vl.vilaPress('A'); },
  'vila-bancada': () => { naVila('mercado', 'praca', { step: 'ferreiro' }); usa('ferreiro'); for (let i = 0; i < 9 && Vl.V.talk; i++) Vl.vilaPress('A'); },
  'vila-builds': () => { explica('patio', 'general'); document.querySelector('#m [data-act="builds"]').click(); },
  'teste-boneco': () => { explica('patio', 'general'); document.querySelector('#m [data-act="builds"]').click(); document.querySelector('#m [data-act="phase"][data-id="fim"]').click(); document.querySelector('#m [data-act="luta"][data-id="boneco"]').click(); },
  'vila-forja': () => { comBau(3); Vl.openVila('mercado', 'praca'); Vl.V.fade = null; abreForja(); },
  'vila-forja-peca': () => { comBau(3); Sv.change((s) => { s.me.bench = { warrior: 'Machadinha de Abordagem', archer: 'Arco de Tentáculo', mage: 'Cajado de Lampião' }[classe]; }); Vl.openVila('mercado', 'praca'); Vl.V.fade = null; abreForja(); },
  'vila-cama-pecas': () => { comBau(5, 2); Vl.openVila('casa', 'cama'); Vl.V.fade = null; usa('casa:B'); },
  'vila-bau-cheio': () => { comBau(10); Vl.openVila('casa', 'cama'); Vl.V.fade = null; usa('casa:D'); },
  'andar-seguro': () => noAndarSeguro(),
  'andar-seguro-cama': () => { noAndarSeguro(); Sh.interact(G().rooms[G().cur].o); },
  'andar-seguro-acordou': () => { noAndarSeguro(); C.wake(); },
  'vila-mercado': () => naVila('mercado', 'praca'),
  'vila-patio': () => naVila('patio', 'praca'),
  'vila-mercado-2': () => amaldicoada(2, 'mercado', 'praca'),
  'vila-patio-2': () => amaldicoada(2, 'patio', 'praca'),
  'vila-ferreiro': () => explica('mercado', 'ferreiro'),
  'vila-general': () => explica('patio', 'general'),
  'vila-classes': () => { explica('patio', 'general'); document.querySelector('#m [data-act="classe"]').click(); },
  'vila-maga': () => naVila('maga', 'porta'),
  'vila-praca-1': () => amaldicoada(1, 'praca', 'casa'),
  'vila-praca-2': () => amaldicoada(2, 'praca', 'casa'),
  'vila-casa-2': () => amaldicoada(2, 'casa', 'cama'),
  'vila-maga-2': () => amaldicoada(2, 'maga', 'porta'),
  'vila-porto-2': () => amaldicoada(2, 'porto', 'praca'),
  'vila-floresta': () => { naVila('floresta', 'praca', { step: 'livre' }); Vl.V.escort = true; for (const x of [2, 3, 4, 5]) { Vl.V.trail.unshift([x - 1, 8]); Vl.V.x = x; } Vl.V.px = 80; },
  'vila-porto': () => naVila('porto', 'praca'),
  'vila-porto-barquinho': () => { comeca(); exemplo(); derrotaMinis(); venceChefe(); naVila('porto', 'praca'); },
  'vila-fala': () => { naVila('maga', 'amuleto'); Vl.say('magaVolta'); },
  'vila-cama': () => { naVila('casa', 'cama'); usa('casa:B'); },
  'vila-cama-viagem': () => { S.newGame(classe); G().cy = 4; G().cleared = 31; Sv.saveRun(true); naVila('casa', 'cama'); usa('casa:B'); },
  'vila-navio': () => { naVila('porto', 'praca'); usa('porto:N'); },
  'vila-barquinho': () => { comeca(); exemplo(); derrotaMinis(); venceChefe(); naVila('porto', 'praca'); usa('porto:N'); },
  'vila-licao': () => { naVila('mercado', 'praca', { step: 'mercador', dobroes: 10, compras: [] }); usa('mercador'); },
  'vila-provisoes': () => { naVila('mercado', 'praca'); usa('mercador'); },
  'vila-caldeirao': () => { naVila('maga', 'porta'); usa('maga:C'); },
  'vila-troca': () => { naVila('patio', 'praca'); usa(classe === 'archer' ? 'warrior' : 'archer'); for (let i = 0; i < 6; i++) Vl.vilaPress('A'); },
  'vila-bau': () => { naVila('casa', 'cama'); usa('casa:D'); },
  'som': async () => { naVila('praca', 'casa'); (await import('/js/screens/sound.js')).openSound(); },
  'vila-menu': () => { naVila('praca', 'casa'); Vs.vilaMenu(); },
  'treino': () => { naVila('praca', 'casa'); Vl.closeVila(); Tr.startTraining(classe); },
  'tabuleiro': () => { S.newGame(classe); exemplo(); Mp.enter(sala('fight'), 'w'); },
  'miniboss': () => { comeca(); exemplo(); avanca(3); derrotaMinis(1); Mp.enter(Object.keys(G().rooms).find((k) => G().rooms[k].t === 'mini' && !G().rooms[k].cleared), 'w'); },
  'miniboss-arcade': () => { S.newGame(classe); exemplo(); Mp.enter(sala('boss'), 'w'); },
  'chefe-andar-8': () => { noAndar(8); Mp.enter(sala('boss'), 'w'); },
  'chefe-andar-12': () => { noAndar(12); Mp.enter(sala('boss'), 'w'); },
  'chefe-andar-20': () => { noAndar(20); Mp.enter(sala('boss'), 'w'); },
  // A ilha no Arcade: andares 21 a 40.
  'andar-21': () => { noAndar(21); Mp.enter(sala('fight'), 'w'); },
  'chefe-andar-21': () => { noAndar(21); Mp.enter(sala('boss'), 'w'); },
  'chefe-andar-24': () => { noAndar(24); Mp.enter(sala('boss'), 'w'); },
  'chefe-andar-28': () => { noAndar(28); Mp.enter(sala('boss'), 'w'); },
  'chefe-andar-40': () => { noAndar(40); Mp.enter(sala('boss'), 'w'); },
  'ciclo-fenix': () => { noAndar(24); venceChefe(); },
  'midna-jato': () => { comMini('midna').warn = 'jet'; Hud.R(); },
  'luna-terra': () => { const e = comMini('luna'); e.ux = e.x; e.uy = e.y; e.x = e.y = e.vx = e.vy = -99; e.under = true; Hud.R(); },
  'bloqueado': () => { const e = comMini('nayru'); e.x = e.vx = G().h.x + 1; G().blocked = true; G().mvLeft = 0; Hud.R(); },
  'porta-trancada': () => { comeca(); exemplo(); avanca(4); derrotaMinis(1); Mp.enter(antessala(), 'w'); const g = G(), h = g.h, d = g.doors.find((x) => x.dx === 1); g.es.length = 0; h.x = h.vx = d.x - 1; h.y = h.vy = d.y; C.step(1, 0); },
  'menu-status': () => { S.newGame(classe); exemplo(); Mn.openMenu(); },
  'menu-mensagens': () => { S.newGame(classe); exemplo(); avanca(2); Mn.openMenu(); botao('Mensagens').click(); },
  'menu-mapa': () => { comeca(); avanca(5); Mn.openMenu(); botao('Mapa').click(); },
  'mapa': () => { comeca(); avanca(5); Mn.openMap(); },
  'mapa-arcade': () => { S.newGame(classe); exemplo(); avanca(3); Mn.openMap(); },
  'equipamentos': () => { S.newGame(classe); exemplo(); Mn.openEq(); },
  'loja': () => { S.newGame(classe); exemplo(); const k = sala('shop'); Mp.enter(k, 'w'); Sh.interact(G().rooms[k].o); },
  'loja-venda': () => { S.newGame(classe); exemplo(); const k = sala('shop'); Mp.enter(k, 'w'); Sh.interact(G().rooms[k].o); botao('Vender').click(); },
  'baralho': () => { S.newGame(classe); exemplo(); Dk.toggleDeck(); },
  // Fase 6.5: subclasses. A escolha abre no nível 9; depois dela, a mão ganha o quarto espaço.
  // Marcas no tabuleiro e estados (Fase 6.5). Dados de exemplo: as regras ainda não estão no jogo.
  // Monstros do navio (29/12/2026). As marcas são postas à mão, no estado em que o jogo as deixaria.
  'monstros': () => {
    const { g, h, poe } = convoca([3, 3]), b = poe('barril', 4, 3); poe('naufragado', 3, 6, { warn: 'pull' }); poe('rato', 6, 5, { warn: 'fuse' }); poe('rato', 7, 5, { warn: 'fuse' }); g.curse = poe('praga', 6, 1); poe('enxame', 8, 3);
    g.held = b; g.blocked = true; g.mvLeft = 0; g.kegs = [{ x: 1, y: 1, t: 1, foe: b }]; g.obs.add('1,1'); Hud.R();
  },
  'monstros-canto': () => { const { poe } = convoca([2, 3]); poe('sereia', 7, 3, { area: { k: 'song', cells: ['2,3', '1,3', '3,3', '2,2', '2,4'] } }); poe('marujo', 4, 5); poe('papagaio', 6, 5); poe('atirador', 7, 1); Hud.R(); },
  // Monstros da ilha (29/12/2026)
  'ilha': () => {
    const { g, poe } = convoca([3, 3], { arvores: ['2,2', '6,1'], look: 0 }); poe('curupira', 9, 1, { area: { k: 'tree', tree: '2,2', cells: ['1,1', '2,1', '3,1', '1,2', '3,2', '1,3', '2,3', '3,3'] } });
    poe('boitata', 7, 4); const b = g.es.at(-1); Is.isleEnter(); for (const c of b.tail) g.obs.delete(c.join()); b.tail = [[8, 4], [8, 5], [9, 5]]; for (const c of b.tail) g.obs.add(c.join()); g.embers = [[10, 5], [10, 6], [9, 6], [4, 5], [5, 5]].map(([x, y]) => ({ x, y, t: 2 })); poe('onca', 1, 6); poe('onca', 6, 7); poe('saci', 5, 1); Hud.R();
  },
  'ilha-investida': () => { const { g, poe } = convoca([4, 3], { arvores: ['1,3', '6,1', '9,6'], look: 1 }); poe('mula', 8, 3, { area: { k: 'run', cells: ['7,3', '6,3', '5,3', '4,3', '3,3', '2,3', '1,3'], dir: [-1, 0] } }); poe('colmeia', 6, 5); poe('vespa', 5, 6); poe('vespa', 7, 6); poe('maeOuro', 9, 1); g.embers = [[3, 5], [3, 6]].map(([x, y]) => ({ x, y, t: 2 })); Hud.R(); },
  'monstros-aviso': () => { const { poe } = convoca([2, 3]); poe('barril', 5, 3); poe('sereia', 7, 4); Sv.change((s) => { s.vila = { ...s.vila, vistos: {} }; }); Hud.R(); Cw.meet(['barril', 'sereia']); },
  'portas-navio': () => mostraPortas(1, QUATRO), 'portas-navio-luta': () => mostraPortas(1, QUATRO, true), 'portas-ilha': () => mostraPortas(2, QUATRO), 'portas-ilha-luta': () => mostraPortas(2, QUATRO, true),
  'portas-raras': () => { mostraPortas(1, ['boss', 'rest', { t: 'mini', mini: 'luna', cleared: true, visited: 1 }, { t: 'shop', lock: 1 }]); G().mode = 'historia'; G().arc = 1; G().rooms['3,1'] = { t: 'mini', mini: 'midna' }; Hud.R(); },
  'dados': () => mostraDados(),
  'estados': () => {
    S.newGame('archer'); exemplo(); comSub(); Mp.enter(sala('fight'), 'w');
    const g = G(), h = g.h, poe = (id, x, y, extra) => { const e = Mp.mk(id, x, y); e.vx = x; e.vy = y; Object.assign(e, extra); g.es.push(e); };
    g.es.length = 0; g.obs.clear(); g.spk.clear(); h.x = h.vx = 1; h.y = h.vy = 2;
    poe('marujo', 3, 0, { burn: { dmg: 2, turns: 3 } }); poe('craca', 4, 0, { bleed: { dmg: 2, turns: 3 } }); poe('canh', 5, 0, { blind: 2 });
    poe('marujo', 3, 2, { root: 2 }); poe('craca', 4, 2, { stun: 1, stunK: 'stun' }); poe('marujo', 5, 2, { stun: 1, stunK: 'ice' });
    poe('craca', 3, 4, { mark: 3, slow: { pct: 50, turns: 2 } }); poe('marujo', 5, 4, { burn: { dmg: 2, turns: 2 }, bleed: { dmg: 2, turns: 1 }, blind: 1 });
    g.pet = { n: 'Lobo', s: 'lobo', x: 2, y: 3, vx: 2, vy: 3, hp: 11, max: 15 };
    g.traps = [{ k: 'caca', x: 0, y: 0 }, { k: 'fumaca', x: 1, y: 0 }, { k: 'espinhos', x: 0, y: 1 }, { k: 'rede', x: 1, y: 1 }];
    g.zones = [{ k: 'fire', x: 0, y: 3, t: 2 }, { k: 'fire', x: 0, y: 4, t: 2 }, { k: 'fire', x: 1, y: 4, t: 2 }, { k: 'holy', x: 4, y: 3, t: 3 }, { k: 'holy', x: 4, y: 4, t: 3 }, { k: 'holy', x: 3, y: 3, t: 3 }];
    Hud.R();
  },
  'carrossel': () => Ti.play(),
  'carrossel-bloqueada': () => { Ti.play(); window.shiftClass(3); },
  'subclasse': () => { S.newGame(classe); exemplo(); G().h.level = 9; Lv.levelThen(null); },
  'subclasse-escolhida': () => { S.newGame(classe); exemplo(); G().h.level = 9; Lv.levelThen(null); document.querySelector('#m .subOpt').click(); },
  'mao-sub': () => { S.newGame(classe); exemplo(); Mp.enter(sala('fight'), 'w'); },
  'mao-sub-aberta': () => { S.newGame(classe); exemplo(); comSub(); Mp.enter(sala('fight'), 'w'); },
  'baralho-sub': () => { S.newGame(classe); exemplo(); comSub(); abreCartas(); },
  'menu-status-sub': () => { S.newGame(classe); exemplo(); comSub(); Mn.openMenu(); },
  // Herói com a subclasse e a mão cheia de cartas dela, numa luta (o Caçador entra com o lobo).
  'luta-sub': () => { S.newGame(classe); exemplo(); comSub(); cartasDaSub(); Mp.enter(sala('fight'), 'w'); },
  'baralho-cheio': () => { S.newGame(classe); exemplo(); comSub(); cartasDaSub(); abreCartas(); },
  // Efeitos de carta valendo agora, em etiquetas sobre o tabuleiro (aqui, um Bárbaro ferido com várias cartas usadas).
  'efeitos-ativos': () => { S.newGame('warrior'); exemplo(); comSub(0); Mp.enter(sala('fight'), 'w'); const g = G(); g.h.hp = Math.ceil(g.h.max * 0.4); g.tb.leech = 0.5; g.tb.atk = 3; g.tb.pierce = true; g.pb.takeMore = 2; g.pb.thick = 1; g.cardArmor = 2; Hud.R(); },
  // Prévia de uma carta em área: o Golpe Circular do Templário acende as 8 casas em volta antes de confirmar.
  'previa-area': () => { S.newGame('warrior'); exemplo(); comSub(1); const g = G(); g.own.push('golpe_circular'); g.hand.skills[2] = 'golpe_circular'; Mp.enter(sala('fight'), 'w'); g.cardSel = 2; g.skillPreview = true; Hud.R(); },
  'previa-area-arqueiro': () => previa('archer', 1, 'chuva_flechas'),
  'previa-area-mago': () => previa('mage', 0, 'parede_fogo'),
  // Cartas de equipamento das faixas mais altas na mão.
  'baralho-epico': () => { S.newGame(classe); exemplo(); Cd.unequipCard(0); G().own.push('pirata', 'polvora', 'gancho', 'chapeu'); Cd.equipCard('pirata', 0); Cd.equipCard('polvora', 1); Dk.toggleDeck(); },
  // Telas de cartas e itens cheios. `&n=` muda quantos itens entram na mochila.
  'mao-cartas': () => { S.newGame(classe); exemplo(); comSub(); cartasDaSub(); Mp.enter(sala('fight'), 'w'); document.querySelector('#toast').hidden = true; },
  'baralho-equip': () => { S.newGame(classe); exemplo(); comSub(); G().own.push('pirata', 'polvora', 'gancho', 'chapeu'); abreCartas(); botao('Equipamentos').click(); },
  'equipamentos-cheio': () => { S.newGame(classe); exemplo(); mochila(24); Mn.openEq(); },
  'equipamentos-luta': () => { S.newGame(classe); exemplo(); mochila(24); Mp.enter(sala('fight'), 'w'); Mn.openEq(); },
  'loja-venda-cheia': () => { S.newGame(classe); exemplo(); mochila(24); const k = sala('shop'); Mp.enter(k, 'w'); Sh.interact(G().rooms[k].o); botao('Vender').click(); },
  'nivel': () => { S.newGame(classe); Lv.awardXP(60, 'exemplo'); Lv.levelThen(null); },
  'fim-viagem': () => { S.newGame(classe); exemplo(); avanca(3); C.lose(); },
  'ciclo': () => { S.newGame(classe); exemplo(); venceChefe(); },
  'ciclo-vesbend': () => { noAndar(4); venceChefe(); },
  'ciclo-dobroes': () => { noAndar(8); G().inv.push(I.ITEMS.find((i) => i.tier === 'epico')); venceChefe(); },
  'caiu': () => { comeca(); avanca(2); C.lose(); },
  'arco': () => { comeca(); exemplo(); derrotaMinis(); venceChefe(); },
  'ranking': () => { naVila('praca', 'casa'); Rk.openRanking(); },
  'cena-abertura': () => { naVila('casa', 'cama', {}); Cut.playCutscene('abertura'); },
  'cena-maga': () => { naVila('maga', 'porta'); Cut.playCutscene('maga'); },
  'cena-porto': () => { naVila('porto', 'praca'); Cut.playCutscene('porto'); },
  'cena-amuleto': () => { naVila('maga', 'amuleto'); Cut.playCutscene('amuleto'); },
  'cena-barquinho': () => { naVila('porto', 'praca'); Cut.playCutscene('barquinho'); },
  'cena-midna': () => { comMini('midna'); Cut.playCutscene('mini-midna'); },
  'cena-nayru': () => { comMini('nayru'); Cut.playCutscene('mini-nayru'); },
  'cena-luna': () => { comMini('luna'); Cut.playCutscene('mini-luna'); },
  'cena-vesbend': () => { noAndar(4); Mp.enter(sala('boss'), 'w'); },
  'cena-ilha': () => naIlha(),
  'cena-midna-xablau': () => { naIlha(); Mp.enter(Object.keys(G().rooms).find((x) => G().rooms[x].mini === 'midnaX'), 'w'); },
  'cena-nayru-xablau': () => { naIlha(); Mp.enter(Object.keys(G().rooms).find((x) => G().rooms[x].mini === 'nayruX'), 'w'); },
  'cena-luna-xablau': () => { naIlha(); Mp.enter(Object.keys(G().rooms).find((x) => G().rooms[x].mini === 'lunaX'), 'w'); },
  // Salas do História para ver o tema da maldição na seção "Maldição do navio" (o nível vem do Ateliê, por setTema).
  'tema-combate': () => { comeca(); exemplo(); Mp.enter(sala('fight'), 'w'); },
  // Uma sala de combate em cada terço do navio, para ver o conjunto de peças do trecho (art/sala.js): Proa, Meio e Popa.
  ...Object.fromEntries([['sala-proa', 0], ['sala-meio', 4], ['sala-popa', 8]].map(([id, col]) => [id, () => { comeca(); exemplo(); Mp.enter(Object.keys(G().rooms).find((k) => G().rooms[k].t === 'fight' && +k.split(',')[0] >= col && +k.split(',')[0] < col + 4), 'w'); }])),
  // O mesmo na ilha: Praia, Mata e Santuário.
  ...Object.fromEntries([['sala-praia', 0], ['sala-mata', 4], ['sala-santuario', 8]].map(([id, col]) => [id, () => { naIlha(); Mp.enter(Object.keys(G().rooms).find((k) => G().rooms[k].t === 'fight' && +k.split(',')[0] >= col && +k.split(',')[0] < col + 4), 'w'); }])),
  'tema-chefe': () => { comeca(); exemplo(); derrotaMinis(); Mp.enter(sala('boss'), 'w'); },
  'tema-livre': () => { comeca(); exemplo(); avanca(1); },
  // A ilha (Fase 5A): o Arco 2 de verdade.
  'ilha-combate': () => { naIlha(); Mp.enter(sala('fight'), 'w'); },
  'ilha-loja': () => { naIlha(); const k = Object.keys(G().rooms).find((x) => G().rooms[x].t === 'shop' && !G().rooms[x].lock); Mp.enter(k, 'w'); },
  'ilha-loja-aberta': () => { naIlha(); const k = Object.keys(G().rooms).find((x) => G().rooms[x].t === 'shop' && !G().rooms[x].lock); Mp.enter(k, 'w'); Sh.interact(G().rooms[k].o); },
  'ilha-descanso': () => { naIlha(); Mp.enter(sala('rest'), 'w'); },
  'ilha-livre': () => { naIlha(); avanca(1); },
  'ilha-mapa': () => { naIlha(); avanca(5); derrotaMinis(1); Mn.openMap(); },
  'ilha-caiu': () => { naIlha(); avanca(2); C.lose(); },
  // A Fênix (Fase 5B): a sala da chefe de verdade, com as três minibosses derrotadas.
  'cena-fenix': () => { naFenix(); },
  'cena-sub-barbaro': () => { S.newGame('warrior'); exemplo(); comSub(0); },
  'cena-sub-templario': () => { S.newGame('warrior'); exemplo(); comSub(1); },
  'cena-sub-cacador': () => { S.newGame('archer'); exemplo(); comSub(0); },
  'cena-sub-patrulheiro': () => { S.newGame('archer'); exemplo(); comSub(1); },
  'cena-sub-fogo': () => { S.newGame('mage'); exemplo(); comSub(0); },
  'cena-sub-gelo': () => { S.newGame('mage'); exemplo(); comSub(1); },
  'fenix-luta': () => { naFenix(); },
  'fenix-voo': async () => { naFenix(); C.wait(); await new Promise((r) => setTimeout(r, 1600)); },
  'fenix-selo': async () => { const e = naFenix(); e.hp = Math.floor(e.max / 2); (await import('/js/fenix.js')).fenixGate(); },
  'fenix-final': async () => { const e = naFenix(); e.hp = Math.floor(e.max / 4); e.sealArmed = false; (await import('/js/fenix.js')).fenixGate(); },
  'retrato': () => { naFenix(); const o = G().rooms[G().cur].o, h = G().h; h.x = h.vx = o.x - 1; h.y = h.vy = o.y; G().face = [1, 0]; C.atkA(); },
  'xablau-mare': () => comXablau('midnaX'),
  'xablau-rajada': () => comXablau('nayruX'),
  'xablau-tremor': () => comXablau('lunaX'),
  'console-atacou': () => { S.newGame(classe); exemplo(); Mp.enter(sala('fight'), 'w'); const g = G(); g.attacksLeft = 0; for (const id of g.hand.skills) if (id) g.used[id] = 1; g.mvLeft = 1; Hud.R(); },
  'sair': () => { S.newGame(classe); exemplo(); Mp.enter(sala('fight'), 'w'); Mn.exitRun(); },
};

let erro = null;
try {
  await (CENAS[cena] || CENAS.titulo)();
  // Só as telas "cena-..." mostram a cena de introdução; nas outras ela é pulada, para a tela pedida aparecer.
  if (!cena.startsWith('cena-')) Cut.skipCutscene();
} catch (e) { erro = e.message; console.error(e); }

// Maldição do navio e queimada da ilha: o Ateliê pode fixar o nível (0 a 1) e o lugar (1 = navio, 2 = ilha) da sala mostrada. `capturaTema` redesenha na hora
// e devolve a imagem do tabuleiro, para a comparação lado a lado.
const Rn = await import('/js/render.js');
const lugarDe = (lugar) => (lugar == null ? null : Number(lugar));
window.setTema = (nivel, lugar) => Rn.setThemePreview(nivel, lugarDe(lugar));
window.capturaTema = (nivel, lugar) => { Rn.setThemePreview(nivel, lugarDe(lugar)); Rn.draw(); return document.querySelector('#b').toDataURL(); };
if (params.get('tema') != null) Rn.setThemePreview(Number(params.get('tema')), lugarDe(params.get('lugar')));

// Conta ao Ateliê que dados montaram a tela.
function resumo() {
  const g = G();
  if (Vl.V) { const e = Sv.readStore(); return { 'Lugar': Vl.V.place, 'Personagem': Vl.V.char, 'Passo da primeira visita': Vl.V.vila.step || 'começo', 'Dobrões negros': e.me.pearls }; }
  if (!g) return { 'Nick': localStorage.getItem('shipdeadNick') || '(nenhum)', 'Viagem': 'nenhuma em andamento na tela' };
  const h = g.h, nomes = (lista) => lista.map((x) => x.n).join(', ') || 'nada';
  return {
    'Modo': g.mode === 'historia' ? `História, arco ${g.arc}` : `Arcade, andar ${g.cy + 1}`,
    'Classe': h.n,
    'Nível': `${h.level} (${h.xp}/${h.xpNext} de experiência)`,
    'Vida e mana': `${h.hp}/${h.max} · ${h.mp}/${h.maxMp}`,
    'Ataque, redução e movimento': `${h.atk} · ${h.red} · ${h.mov}`,
    'Dado': 'D' + h.die,
    'Dobrões': g.gold,
    'Equipados': nomes(Object.values(h.eq)),
    'Mochila': nomes(g.inv),
    'Cartas': g.own.join(', ') || 'só a de classe',
    'Salas limpas': g.cleared,
    'Minibosses': Object.values(g.rooms).filter((r) => r.t === 'mini').map((r) => `${r.mini}${r.cleared ? ' (derrotado)' : ''}`).join(', ') || 'nenhum neste mapa',
  };
}
if (parent !== window) parent.postMessage({ tipo: 'atelie-cena', cena, erro, dados: resumo() }, location.origin);
