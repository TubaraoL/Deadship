// Servidor local do Ateliê do Vesbend.
// Uso: npm run atelie   (ou: node tools/atelie/servidor.mjs)
// Abre o ateliê em http://127.0.0.1:3131 e guarda os rascunhos em tools/atelie/rascunhos.json.
// Só aceita conexões desta máquina. Não faz parte do site: a Vercel publica apenas public/.
import http from 'node:http';
import { readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pasta = path.dirname(fileURLToPath(import.meta.url));
const ARQUIVO = path.join(pasta, 'rascunhos.json');
const REVISAO = path.join(pasta, 'armas-revisao.json'); // o que o autor marcou em /armas: { id: { nome, estado, texto, em } }
const PORTA = Number(process.env.PORT) || 3131;
const PUBLICO = path.join(pasta, '..', '..', 'public');
const CENAS = path.join(pasta, '..', 'cenas'); // lista das cenas de introdução e de transição (tools/cenas)
const PAGINAS = { '/': 'index.html', '/index.html': 'index.html', '/app.js': 'app.js', '/jogo.js': 'jogo.js', '/validacao.js': 'validacao.js', '/sons.js': 'sons.js', '/cena.js': 'cena.js', '/armas': 'armas.html', '/armas.js': 'armas.js', '/bonecos': 'bonecos.html', '/salas': 'salas.html' };
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.gif': 'image/gif', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8' };

// Ranking de exemplo para o preview das telas. É fixo e fictício: o Ateliê nunca fala com o banco.
const RANKING_EXEMPLO = {
  entries: [
    { nickname: 'Vesbend', classId: 'warrior', cycle: 4, rooms: 31, level: 12 },
    { nickname: 'Midna', classId: 'mage', cycle: 3, rooms: 27, level: 10 },
    { nickname: 'Nayru', classId: 'assassin', cycle: 3, rooms: 22, level: 9 },
    { nickname: 'Luna', classId: 'archer', cycle: 2, rooms: 18, level: 7 },
    { nickname: 'Minsay', classId: 'bard', cycle: 2, rooms: 15, level: 6 },
    { nickname: 'Grumete', classId: 'ladino', cycle: 1, rooms: 8, level: 4 },
  ],
  classStats: [
    { classId: 'warrior', runs: 14, bestCycle: 4, avgCycle: 2.1 }, { classId: 'mage', runs: 9, bestCycle: 3, avgCycle: 1.8 },
    { classId: 'archer', runs: 7, bestCycle: 2, avgCycle: 1.4 }, { classId: 'assassin', runs: 6, bestCycle: 3, avgCycle: 1.7 },
    { classId: 'bard', runs: 4, bestCycle: 2, avgCycle: 1.3 }, { classId: 'ladino', runs: 3, bestCycle: 1, avgCycle: 1 },
  ],
  total: 6, truncated: false,
};
const LIMITE = 64 * 1024;

// Copia do jogo os dados e a arte atuais antes de servir a página.
await import('./build.mjs');

async function leRascunhos(arquivo = ARQUIVO) {
  try {
    const dados = JSON.parse(await readFile(arquivo, 'utf8'));
    return dados && typeof dados === 'object' && !Array.isArray(dados) ? dados : {};
  } catch (erro) {
    if (erro.code === 'ENOENT') return {};
    throw erro;
  }
}

// Uma gravação por vez; escreve num arquivo temporário e troca, para nunca deixar o JSON pela metade.
let fila = Promise.resolve();
function altera(mudanca, arquivo = ARQUIVO) {
  const vez = fila.then(async () => {
    const dados = await leRascunhos(arquivo);
    mudanca(dados);
    const ordenado = Object.fromEntries(Object.entries(dados).sort(([a], [b]) => a.localeCompare(b)));
    await writeFile(arquivo + '.tmp', JSON.stringify(ordenado, null, 2) + '\n');
    await rename(arquivo + '.tmp', arquivo);
  });
  fila = vez.catch(() => {});
  return vez;
}

async function corpo(req, vale = (d) => ['sprite', 'item'].includes(d.tipo)) {
  let texto = '';
  for await (const parte of req) {
    texto += parte;
    if (texto.length > LIMITE) throw Object.assign(new Error('rascunho grande demais'), { status: 413 });
  }
  let dados;
  try { dados = JSON.parse(texto); } catch { throw Object.assign(new Error('JSON inválido'), { status: 400 }); }
  if (!dados || typeof dados !== 'object' || Array.isArray(dados) || !vale(dados)) {
    throw Object.assign(new Error('rascunho inválido'), { status: 400 });
  }
  return dados;
}

const json = (res, status, valor) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(valor));
};

const servidor = http.createServer(async (req, res) => {
  try {
    const host = String(req.headers.host || '');
    const origem = req.headers.origin;
    const local = /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host);
    if (!local || (origem && origem !== `http://${host}`)) return json(res, 403, { erro: 'acesso só por esta máquina' });

    const url = new URL(req.url, `http://${host}`);
    const rota = url.pathname.match(/^\/api\/rascunhos(?:\/([a-z0-9]{4,40}))?$/);
    if (rota) {
      const id = rota[1];
      if (req.method === 'GET' && !id) return json(res, 200, await leRascunhos());
      if (req.method === 'PUT' && id) {
        const dados = await corpo(req);
        await altera((todos) => { todos[id] = dados; });
        return json(res, 200, { ok: true, id });
      }
      if (req.method === 'DELETE' && id) {
        await altera((todos) => { delete todos[id]; });
        return json(res, 200, { ok: true });
      }
      return json(res, 405, { erro: 'método não permitido' });
    }

    // ---- Revisão do catálogo de armas (/armas): aprovada ou mudar, com o comentário do autor.
    const revisao = url.pathname.match(/^\/api\/armas-revisao(?:\/([a-z0-9]{2,40}))?$/);
    if (revisao) {
      const id = revisao[1];
      if (req.method === 'GET' && !id) return json(res, 200, await leRascunhos(REVISAO));
      if (req.method === 'PUT' && id) {
        const d = await corpo(req, (x) => ['', 'aprovada', 'mudar'].includes(x.estado) && typeof x.nome === 'string' && typeof x.texto === 'string');
        await altera((todos) => { todos[id] = { nome: d.nome.slice(0, 80), estado: d.estado, texto: d.texto.slice(0, 2000), em: new Date().toISOString() }; }, REVISAO);
        return json(res, 200, { ok: true, id });
      }
      return json(res, 405, { erro: 'método não permitido' });
    }

    // ---- Preview "Telas e menus": o jogo de verdade, servido por aqui, com um ranking de exemplo.
    if (url.pathname === '/api/leaderboard' && req.method === 'GET') return json(res, 200, RANKING_EXEMPLO);
    if (url.pathname === '/api/scores' && req.method === 'POST') return json(res, 200, { ok: true }); // finge que gravou; nada é guardado
    const leitura = req.method === 'GET' || req.method === 'HEAD';
    if (url.pathname === '/cena' && leitura) {
      // A página do jogo, trocando só a entrada: em vez de abrir a tela inicial, carrega a cena pedida.
      const pagina = await readFile(path.join(PUBLICO, 'index.html'), 'utf8');
      const entrada = '<script type="module" src="/js/main.js"></script>';
      if (!pagina.includes(entrada)) return json(res, 500, { erro: 'não achei a entrada do jogo em public/index.html' });
      res.writeHead(200, { 'Content-Type': TIPOS['.html'], 'Cache-Control': 'no-store' });
      return res.end(req.method === 'HEAD' ? undefined : pagina.replace(entrada, '<script type="module" src="/cena.js"></script>').replace(url.searchParams.has('app') ? '<link rel="manifest" href="/manifest.webmanifest">' : '\0', '')); // `&app=1`: instalada na Tela de Início, abre nesta cena
    }
    if (leitura && (/^\/(js|css|icons)\//.test(url.pathname) || /^\/(cenas|vila|salas)\/[a-z0-9-]+\.png$/.test(url.pathname) || url.pathname === '/manifest.webmanifest')) {
      const alvo = path.normalize(path.join(PUBLICO, decodeURIComponent(url.pathname)));
      const tipo = TIPOS[path.extname(alvo)];
      if (!alvo.startsWith(PUBLICO + path.sep) || !tipo) return json(res, 404, { erro: 'não encontrado' });
      try {
        const conteudo = await readFile(alvo);
        res.writeHead(200, { 'Content-Type': tipo, 'Cache-Control': 'no-store' });
        return res.end(req.method === 'HEAD' ? undefined : conteudo);
      } catch { return json(res, 404, { erro: 'não encontrado' }); }
    }

    // ---- Seção "Cenas": a lista (tools/cenas/cenas.json). As folhas de quadros vêm de public/cenas, logo acima.
    const cena = url.pathname.match(/^\/cenas\/(cenas\.json)$/);
    if (cena && leitura) {
      try {
        const conteudo = await readFile(path.join(CENAS, cena[1]));
        res.writeHead(200, { 'Content-Type': TIPOS[path.extname(cena[1])], 'Cache-Control': 'no-store' });
        return res.end(req.method === 'HEAD' ? undefined : conteudo);
      } catch { return json(res, 404, { erro: 'não encontrado' }); }
    }

    const arquivo = PAGINAS[url.pathname];
    if (!arquivo || (req.method !== 'GET' && req.method !== 'HEAD')) return json(res, 404, { erro: 'não encontrado' });
    const conteudo = await readFile(path.join(pasta, arquivo));
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arquivo)], 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : conteudo);
  } catch (erro) {
    json(res, erro.status || 500, { erro: erro.message });
  }
});

servidor.listen(PORTA, '127.0.0.1', () => console.log(`Ateliê do Vesbend em http://127.0.0.1:${PORTA}`));
