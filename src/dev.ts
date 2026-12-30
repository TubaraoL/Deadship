/// <reference types="node" />
import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { createApp } from './api.js';
import { memoryRooms } from './rooms.js';

// Servidor local: a mesma API da Vercel + os arquivos de public/ (na Vercel, quem serve public/ é o CDN).
const port = Number(process.env.PORT) || 3000;
const dev = new Hono();

// Sem banco, as salas do coop ficam na memória: dá para testar a conexão entre dois aparelhos da mesma rede.
dev.route('/', createApp(undefined, process.env.DATABASE_URL ? undefined : memoryRooms()));
// O jogo é feito de vários módulos: sem isto o navegador pode reaproveitar um arquivo antigo depois de uma edição.
// Na Vercel o CDN já manda os arquivos estáticos com revalidação obrigatória.
dev.use('/*', async (c, next) => {
  await next();
  c.header('Cache-Control', 'no-cache');
});
dev.use('/*', serveStatic({ root: './public' }));

serve({ fetch: dev.fetch, port }, (info) => {
  console.log(`Deadship em http://localhost:${info.port}`);
  if (!process.env.DATABASE_URL) console.warn('DATABASE_URL ausente: o ranking vai responder 503.');
});
