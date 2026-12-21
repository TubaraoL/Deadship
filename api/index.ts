import { createApp } from '../src/api.js';

// Função única da Vercel para toda a API. O vercel.json reescreve /api/* para cá,
// passando o caminho original em __path; aqui ele é restaurado antes de chegar ao Hono.
// O jogo (public/) é servido como site estático pelo CDN e não passa por esta função.
const app = createApp();

export default {
  fetch(request: Request) {
    const url = new URL(request.url);
    const path = url.searchParams.get('__path');
    if (path !== null) {
      url.searchParams.delete('__path');
      if (url.pathname === '/api' || url.pathname === '/api/') url.pathname = `/api/${path}`;
      request = new Request(url, request);
    }
    return app.fetch(request);
  },
};
