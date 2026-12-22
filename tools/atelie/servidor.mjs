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
const PORTA = Number(process.env.PORT) || 3131;
const PAGINAS = { '/': 'index.html', '/index.html': 'index.html', '/app.js': 'app.js', '/jogo.js': 'jogo.js', '/arte16.js': 'arte16.js' };
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const LIMITE = 64 * 1024;

// Copia do jogo os dados e a arte atuais antes de servir a página.
await import('./build.mjs');

async function leRascunhos() {
  try {
    const dados = JSON.parse(await readFile(ARQUIVO, 'utf8'));
    return dados && typeof dados === 'object' && !Array.isArray(dados) ? dados : {};
  } catch (erro) {
    if (erro.code === 'ENOENT') return {};
    throw erro;
  }
}

// Uma gravação por vez; escreve num arquivo temporário e troca, para nunca deixar o JSON pela metade.
let fila = Promise.resolve();
function altera(mudanca) {
  const vez = fila.then(async () => {
    const dados = await leRascunhos();
    mudanca(dados);
    const ordenado = Object.fromEntries(Object.entries(dados).sort(([a], [b]) => a.localeCompare(b)));
    await writeFile(ARQUIVO + '.tmp', JSON.stringify(ordenado, null, 2) + '\n');
    await rename(ARQUIVO + '.tmp', ARQUIVO);
  });
  fila = vez.catch(() => {});
  return vez;
}

async function corpo(req) {
  let texto = '';
  for await (const parte of req) {
    texto += parte;
    if (texto.length > LIMITE) throw Object.assign(new Error('rascunho grande demais'), { status: 413 });
  }
  let dados;
  try { dados = JSON.parse(texto); } catch { throw Object.assign(new Error('JSON inválido'), { status: 400 }); }
  if (!dados || typeof dados !== 'object' || Array.isArray(dados) || !['sprite', 'item'].includes(dados.tipo)) {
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
