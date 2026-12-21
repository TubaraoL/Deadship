const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const mysql = require('mysql2/promise');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_ROOT = path.resolve(__dirname, 'public');
const DB_URL = process.env.DATABASE_URL || '';
const CLASSES = new Set(['warrior', 'mage', 'archer', 'assassin', 'bard', 'ladino']);
const MAX_BODY = 4096;

function poolConfig(raw) {
  const u = new URL(raw);
  if (!['mysql:', 'mariadb:'].includes(u.protocol)) throw new Error('DATABASE_URL precisa usar mysql:// ou mariadb://');
  const hostname = u.hostname.toLowerCase();
  const local = ['localhost', '127.0.0.1', '::1'].includes(hostname);
  const config = {
    host: u.hostname,
    port: Number(u.port) || 3306,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: decodeURIComponent(u.pathname.replace(/^\//, '')),
    waitForConnections: true,
    connectionLimit: 4,
    maxIdle: 2,
    idleTimeout: 240000,
    queueLimit: 50,
    enableKeepAlive: true,
  };
  if (!local) config.ssl = { rejectUnauthorized: true };
  return config;
}

const pool = DB_URL ? mysql.createPool(poolConfig(DB_URL)) : null;
let schemaPromise;
async function ensureSchema() {
  if (!pool) throw new Error('database_unavailable');
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await pool.execute(`CREATE TABLE IF NOT EXISTS shipdead_leaderboard (
        nick_key VARCHAR(64) NOT NULL PRIMARY KEY,
        nickname VARCHAR(32) NOT NULL,
        class_id VARCHAR(16) NOT NULL,
        cycle SMALLINT UNSIGNED NOT NULL,
        rooms SMALLINT UNSIGNED NOT NULL,
        level SMALLINT UNSIGNED NOT NULL,
        rank_score BIGINT UNSIGNED NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY rank_order (rank_score, updated_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
      await pool.execute(`CREATE TABLE IF NOT EXISTS shipdead_runs (
        run_id CHAR(36) NOT NULL PRIMARY KEY,
        class_id VARCHAR(16) NOT NULL,
        cycle SMALLINT UNSIGNED NOT NULL,
        rooms SMALLINT UNSIGNED NOT NULL,
        level SMALLINT UNSIGNED NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        KEY class_history (class_id, created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
      return true;
    })().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  return schemaPromise;
}

function json(res, status, value) {
  const body = JSON.stringify(value);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(body);
}

async function readJson(req) {
  const declared = Number(req.headers['content-length'] || 0);
  if (declared > MAX_BODY) throw Object.assign(new Error('body_too_large'), { status: 413 });
  let raw = '';
  for await (const chunk of req) {
    raw += chunk.toString('utf8');
    if (Buffer.byteLength(raw) > MAX_BODY) throw Object.assign(new Error('body_too_large'), { status: 413 });
  }
  try { return JSON.parse(raw || '{}'); }
  catch { throw Object.assign(new Error('invalid_json'), { status: 400 }); }
}

const submissions = new Map();
function tooManySubmissions(req) {
  const ip = req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const old = submissions.get(ip);
  if (!old || now - old.windowStart > 10 * 60 * 1000) {
    submissions.set(ip, { windowStart: now, count: 1 });
    return false;
  }
  old.count += 1;
  return old.count > 8;
}
setInterval(() => {
  const cutoff = Date.now() - 10 * 60 * 1000;
  for (const [ip, item] of submissions) if (item.windowStart < cutoff) submissions.delete(ip);
}, 10 * 60 * 1000).unref();

function validNickname(value) {
  if (typeof value !== 'string') return null;
  const nickname = value.normalize('NFKC').trim().replace(/\s+/g, ' ');
  if ([...nickname].length < 2 || [...nickname].length > 16 || !/^[\p{L}\p{N}_. -]+$/u.test(nickname)) return null;
  return nickname;
}

async function handleApi(req, res, url) {
  if (req.method === 'GET' && url.pathname === '/api/leaderboard') {
    await ensureSchema();
    const showAll = url.searchParams.get('all') === '1';
    const [countRows] = await pool.execute('SELECT COUNT(*) AS total FROM shipdead_leaderboard');
    const [rows] = await pool.execute(`SELECT nickname, class_id AS classId, cycle, rooms, level,
      DATE_FORMAT(updated_at, '%Y-%m-%dT%H:%i:%sZ') AS updatedAt
      FROM shipdead_leaderboard ORDER BY rank_score DESC, updated_at ASC, nick_key ASC LIMIT ${showAll ? 5000 : 10}`);
    const [stats] = await pool.execute(`SELECT class_id AS classId, COUNT(*) AS runs,
      ROUND(AVG(cycle), 1) AS avgCycle, MAX(cycle) AS bestCycle, ROUND(AVG(rooms), 1) AS avgRooms
      FROM shipdead_runs GROUP BY class_id ORDER BY AVG(cycle) DESC, MAX(cycle) DESC, class_id ASC`);
    return json(res, 200, { entries: rows, total: Number(countRows[0].total), truncated: showAll && Number(countRows[0].total) > 5000, classStats: stats });
  }

  if (req.method === 'POST' && url.pathname === '/api/scores') {
    if (tooManySubmissions(req)) return json(res, 429, { error: 'Muitas tentativas. Aguarde antes de enviar outro resultado.' });
    const body = await readJson(req);
    const nickname = validNickname(body.nickname);
    const classId = body.classId;
    const cycle = Number(body.cycle);
    const rooms = Number(body.rooms);
    const level = Number(body.level);
    const runId = typeof body.runId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.runId) ? body.runId.toLowerCase() : null;
    if (!nickname) return json(res, 400, { error: 'Use um Nick de 2 a 16 caracteres: letras, números, espaço, ponto, hífen e sublinhado.' });
    if (!runId || !CLASSES.has(classId) || !Number.isSafeInteger(cycle) || cycle < 1 || cycle > 9999 ||
        !Number.isSafeInteger(rooms) || rooms < 0 || rooms > 999 ||
        !Number.isSafeInteger(level) || level < 1 || level > 999) {
      return json(res, 400, { error: 'Resultado inválido.' });
    }

    await ensureSchema();
    const nickKey = nickname.normalize('NFKC').toLocaleLowerCase('pt-BR');
    const rankScore = cycle * 1000000 + rooms * 1000 + level;
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute('INSERT IGNORE INTO shipdead_runs (run_id, class_id, cycle, rooms, level) VALUES (?, ?, ?, ?, ?)', [runId, classId, cycle, rooms, level]);
      await conn.execute(`INSERT INTO shipdead_leaderboard
        (nick_key, nickname, class_id, cycle, rooms, level, rank_score)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          nickname = IF(VALUES(rank_score) > rank_score, VALUES(nickname), nickname),
          class_id = IF(VALUES(rank_score) > rank_score, VALUES(class_id), class_id),
          cycle = IF(VALUES(rank_score) > rank_score, VALUES(cycle), cycle),
          rooms = IF(VALUES(rank_score) > rank_score, VALUES(rooms), rooms),
          level = IF(VALUES(rank_score) > rank_score, VALUES(level), level),
          updated_at = IF(VALUES(rank_score) > rank_score, CURRENT_TIMESTAMP, updated_at),
          rank_score = GREATEST(rank_score, VALUES(rank_score))`,
        [nickKey, nickname, classId, cycle, rooms, level, rankScore]);
      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
    return json(res, 200, { ok: true });
  }

  return json(res, 404, { error: 'Rota da API não encontrada.' });
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.woff2': 'font/woff2',
};

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/healthz') return json(res, 200, { ok: true });
  if (url.pathname.startsWith('/api/')) {
    try { return await handleApi(req, res, url); }
    catch (error) {
      const status = error.status || 503;
      if (status === 413 || status === 400) return json(res, status, { error: error.message });
      console.error('Ranking API error:', error.code || error.message);
      return json(res, status, { error: 'Ranking temporariamente indisponível.' });
    }
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Método não permitido.' });

  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch { return json(res, 400, { error: 'Caminho inválido.' }); }
  if (pathname === '/') pathname = '/index.html';
  const filename = path.resolve(PUBLIC_ROOT, `.${pathname}`);
  if (!filename.startsWith(PUBLIC_ROOT + path.sep)) return json(res, 403, { error: 'Acesso negado.' });
  fs.stat(filename, (statErr, stat) => {
    if (statErr || !stat.isFile()) return json(res, 404, { error: 'Arquivo não encontrado.' });
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filename).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': path.extname(filename) === '.html' ? 'no-cache' : 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filename).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error('HTTP handler error:', error.code || error.message);
    if (!res.headersSent) json(res, 500, { error: 'Erro interno.' });
    else res.destroy();
  });
});

if (require.main === module) {
  server.listen(PORT, '0.0.0.0', () => console.log(`Shipdead server listening on ${PORT}`));
}

module.exports = { server, handle, validNickname };
