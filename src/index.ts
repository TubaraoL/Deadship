import { Hono } from 'hono';
import { createApp } from './api.js';

// Entrada da função na Vercel (preset Hono). Os arquivos de public/ são servidos pelo CDN.
// A Vercel só aceita como entrada um arquivo que importe `hono` diretamente, e procura nesta ordem:
// app.*, index.*, server.*, src/app.*, src/index.*, src/server.*. Nenhum outro arquivo pode usar esses nomes.
const app = new Hono();
app.route('/', createApp());

export default app;
