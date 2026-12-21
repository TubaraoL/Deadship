/// <reference types="node" />
import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { createApp } from './api.js';

// Servidor local: a mesma API da Vercel + os arquivos de public/ (na Vercel, quem serve public/ é o CDN).
const port = Number(process.env.PORT) || 3000;
const dev = new Hono();

dev.route('/', createApp());
dev.use('/*', serveStatic({ root: './public' }));

serve({ fetch: dev.fetch, port }, (info) => {
  console.log(`Deadship em http://localhost:${info.port}`);
  if (!process.env.DATABASE_URL) console.warn('DATABASE_URL ausente: o ranking vai responder 503.');
});
