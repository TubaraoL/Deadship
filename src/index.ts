import { createApp } from './api.js';

// Entrada da função na Vercel (preset Hono). Os arquivos de public/ são servidos pelo CDN.
// A Vercel procura a entrada nesta ordem: app.*, index.*, server.*, src/app.*, src/index.*, src/server.*.
// Por isso nenhum outro arquivo do projeto pode usar esses nomes.
export default createApp();
