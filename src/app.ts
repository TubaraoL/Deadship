import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { HTTPException } from 'hono/http-exception';
import { zValidator } from '@hono/zod-validator';
import { neonRepository, type RankingRepository } from './db.js';
import { NICKNAME_ERROR, RESULT_ERROR, scoreSchema } from './score.js';

const MAX_BODY = 4096;
const TOP_LIMIT = 10;
const FULL_LIMIT = 5000;

// O limite de envios por IP fica na regra de rate limit do firewall da Vercel (POST /api/scores),
// porque memória de processo não é compartilhada entre instâncias serverless.
export function createApp(repo: RankingRepository = neonRepository()) {
  const app = new Hono();

  app.get('/healthz', (c) => c.json({ ok: true }));

  const api = new Hono();

  api.use(async (c, next) => {
    await next();
    c.header('Cache-Control', 'no-store');
    c.header('X-Content-Type-Options', 'nosniff');
  });

  api.get('/leaderboard', async (c) => {
    const showAll = c.req.query('all') === '1';
    const board = await repo.getLeaderboard(showAll ? FULL_LIMIT : TOP_LIMIT);
    return c.json({ ...board, truncated: showAll && board.total > FULL_LIMIT });
  });

  api.post(
    '/scores',
    bodyLimit({ maxSize: MAX_BODY, onError: (c) => c.json({ error: 'body_too_large' }, 413) }),
    zValidator('json', scoreSchema, (result, c) => {
      if (result.success) return;
      const nickIssue = result.error.issues.some((issue) => issue.path[0] === 'nickname');
      return c.json({ error: nickIssue ? NICKNAME_ERROR : RESULT_ERROR }, 400);
    }),
    async (c) => {
      await repo.saveRun(c.req.valid('json'));
      return c.json({ ok: true });
    },
  );

  // notFound() de sub-app não é usado pelo Hono; o catch-all garante o 404 em JSON dentro de /api.
  api.all('/*', (c) => c.json({ error: 'Rota da API não encontrada.' }, 404));

  app.route('/api', api);

  app.onError((err, c) => {
    if (err instanceof HTTPException && err.status === 400) return c.json({ error: 'invalid_json' }, 400);
    if (err instanceof HTTPException && err.status < 500) return err.getResponse();
    console.error('Ranking API error:', err instanceof Error ? err.message : err);
    return c.json({ error: 'Ranking temporariamente indisponível.' }, 503);
  });

  return app;
}
