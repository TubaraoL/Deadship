// Service worker do jogo (O Navio Amaldiçoado do CAPITÃO!! Vesbend): deixa o jogo abrir offline. O ranking (/api) sempre vai à rede.
// A página, o CSS e os módulos do jogo (/css e /js) são buscados na rede primeiro, então mudanças neles chegam sozinhas.
// Ao trocar ícones ou o manifest, aumente VERSION para os aparelhos baixarem a versão nova.
// Arquivo novo em /css ou /js: inclua em GAME_FILES (o teste test/game-files.test.ts acusa o que faltar).
const VERSION = 'v53';
const SHELL = `deadship-shell-${VERSION}`;
const RUNTIME = `deadship-runtime-${VERSION}`;
const GAME_FILES = [
  '/css/game.css',
  '/css/hud.css',
  '/css/pc.css',
  '/css/telas.css',
  '/css/vila.css',
  '/css/duo.css',
  '/css/hud/borda.png',
  '/css/hud/campo.png',
  '/css/hud/carta0.png',
  '/css/hud/carta1.png',
  '/css/hud/carta2.png',
  '/css/hud/carta3.png',
  '/css/hud/carta4.png',
  '/css/hud/console.png',
  '/css/hud/escuro.png',
  '/css/hud/magia.png',
  '/css/hud/moeda.png',
  '/css/hud/painel.png',
  '/css/hud/tecla.png',
  '/css/hud/teclaBaixa.png',
  '/css/hud/vaga.png',
  '/js/ai.js',
  '/js/ambience.js',
  '/js/device.js',
  '/js/keys.js',
  '/js/screens/controls.js',
  '/js/screens/sound.js',
  '/js/screens/pc.js',
  '/js/arcade-floors.js',
  '/js/arcade-map.js',
  '/js/allies.js',
  '/js/party.js',
  '/js/net.js',
  '/js/wire.js',
  '/js/duo-sync.js',
  '/js/duo.js',
  '/js/screens/duo.js',
  '/js/screens/dream.js',
  '/js/trip.js',
  '/js/areas.js',
  '/js/attack-shape.js',
  '/js/art/altos.js',
  '/js/art/canvas.js',
  '/js/art/dice-panel.js',
  '/js/art/doors.js',
  '/js/art/hand.js',
  '/js/art/hero-anim.js',
  '/js/art/hero-art.js',
  '/js/art/hero-pose.js',
  '/js/art/sala.js',
  '/js/art/hud-atlas.js',
  '/js/art/projectiles.js',
  '/js/art/shot-draw.js',
  '/js/art/sprites.js',
  '/js/cards.js',
  '/js/cards/archer.js',
  '/js/cards/kit.js',
  '/js/cards/mage.js',
  '/js/cards/warrior.js',
  '/js/chars.js',
  '/js/combat.js',
  '/js/config.js',
  '/js/crew-plan.js',
  '/js/crew.js',
  '/js/data/builds.js',
  '/js/data/cards.js',
  '/js/data/classes.js',
  '/js/data/cutscenes.js',
  '/js/data/foes.js',
  '/js/data/ghost.js',
  '/js/data/item-list.js',
  '/js/data/items.js',
  '/js/data/map.js',
  '/js/data/scene-list.js',
  '/js/data/sound-bank.js',
  '/js/data/sounds.js',
  '/js/data/subclasses.js',
  '/js/data/sala-kits.js',
  '/js/data/vila-places.js',
  '/js/data/vila.js',
  '/js/data/weapon-list.js',
  '/js/dice.js',
  '/js/effects.js',
  '/js/fenix.js',
  '/js/forge.js',
  '/js/input.js',
  '/js/isle.js',
  '/js/level.js',
  '/js/loot.js',
  '/js/main.js',
  '/js/mana.js',
  '/js/map.js',
  '/js/pet.js',
  '/js/pwa.js',
  '/js/ranking.js',
  '/js/render.js',
  '/js/rolls.js',
  '/js/save.js',
  '/js/screens/builds.js',
  '/js/screens/console.js',
  '/js/screens/cutscene.js',
  '/js/screens/carousel.js',
  '/js/screens/deck.js',
  '/js/screens/equip.js',
  '/js/screens/hand.js',
  '/js/screens/shelf.js',
  '/js/screens/finale.js',
  '/js/screens/ghost.js',
  '/js/screens/hud.js',
  '/js/screens/menu.js',
  '/js/screens/nick.js',
  '/js/screens/ranking.js',
  '/js/screens/seal.js',
  '/js/screens/shop.js',
  '/js/screens/subclass.js',
  '/js/screens/title.js',
  '/js/screens/vila.js',
  '/js/seal.js',
  '/js/shots.js',
  '/js/sound.js',
  '/js/sound-worker.js',
  '/js/synth.js',
  '/js/skills.js',
  '/js/state.js',
  '/js/status.js',
  '/js/story/difficulty.js',
  '/js/story/loot.js',
  '/js/story/map.js',
  '/js/story/run.js',
  '/js/theme.js',
  '/js/training.js',
  '/js/upgrades.js',
  '/js/util.js',
  '/js/vila.js',
  '/js/weapons.js',
];
// Folhas de quadros das cenas (geradas por tools/cenas). O teste test/game-files.test.ts acusa a que faltar aqui.
const SCENE_FILES = [
  '/cenas/abertura-1.png',
  '/cenas/abertura-2.png',
  '/cenas/abertura-3.png',
  '/cenas/abertura-4.png',
  '/cenas/abertura-5.png',
  '/cenas/amuleto.png',
  '/cenas/entrada-luna-xablau.png',
  '/cenas/entrada-luna.png',
  '/cenas/entrada-midna-xablau.png',
  '/cenas/entrada-midna.png',
  '/cenas/entrada-nayru-xablau.png',
  '/cenas/entrada-nayru.png',
  '/cenas/fenix-1.png',
  '/cenas/fenix-2.png',
  '/cenas/ilha-1.png',
  '/cenas/ilha-2.png',
  '/cenas/ilha-3.png',
  '/cenas/ilha-4.png',
  '/cenas/selo-resiste.png',
  '/cenas/selo-rompido.png',
  '/cenas/sub-barbaro.png',
  '/cenas/sub-cacador.png',
  '/cenas/sub-fogo.png',
  '/cenas/sub-gelo.png',
  '/cenas/sub-patrulheiro.png',
  '/cenas/sub-templario.png',
  '/cenas/vesbend-1.png',
  '/cenas/vesbend-2.png',
];
// Cenários da vila (gerados por tools/vila). O mesmo teste acusa o que faltar.
const VILA_FILES = [
  '/vila/casa-1-mov.png',
  '/vila/casa-1.png',
  '/vila/casa-2-mov.png',
  '/vila/casa-2.png',
  '/vila/casa-mov.png',
  '/vila/casa.png',
  '/vila/floresta-frente.png',
  '/vila/floresta-mov.png',
  '/vila/floresta.png',
  '/vila/maga-1-mov.png',
  '/vila/maga-1.png',
  '/vila/maga-2-mov.png',
  '/vila/maga-2.png',
  '/vila/maga-mov.png',
  '/vila/maga.png',
  '/vila/mercado-1-frente.png',
  '/vila/mercado-1-mov.png',
  '/vila/mercado-1.png',
  '/vila/mercado-2-frente.png',
  '/vila/mercado-2-mov.png',
  '/vila/mercado-2.png',
  '/vila/mercado-frente.png',
  '/vila/mercado-mov.png',
  '/vila/mercado.png',
  '/vila/patio-1-mov.png',
  '/vila/patio-1.png',
  '/vila/patio-2-mov.png',
  '/vila/patio-2.png',
  '/vila/patio-mov.png',
  '/vila/patio.png',
  '/vila/porto-barquinho-2-mov.png',
  '/vila/porto-barquinho-2.png',
  '/vila/porto-barquinho-mov.png',
  '/vila/porto-barquinho.png',
  '/vila/porto-navio-mov.png',
  '/vila/porto-navio.png',
  '/vila/praca-1-frente.png',
  '/vila/praca-1-mov.png',
  '/vila/praca-1.png',
  '/vila/praca-2-frente.png',
  '/vila/praca-2-mov.png',
  '/vila/praca-2.png',
  '/vila/praca-frente.png',
  '/vila/praca-mov.png',
  '/vila/praca.png',
];
// Peças dos cenários das salas (geradas por tools/salas). O mesmo teste acusa o que faltar.
const SALA_FILES = [
  '/salas/altar-0.png',
  '/salas/cabine-0.png',
  '/salas/mata-0.png',
  '/salas/mata-1.png',
  '/salas/mata-2.png',
  '/salas/meio-0.png',
  '/salas/meio-1.png',
  '/salas/meio-2.png',
  '/salas/patio-0.png',
  '/salas/popa-0.png',
  '/salas/popa-1.png',
  '/salas/popa-2.png',
  '/salas/praia-0.png',
  '/salas/praia-1.png',
  '/salas/praia-2.png',
  '/salas/proa-0.png',
  '/salas/proa-1.png',
  '/salas/proa-2.png',
  '/salas/santuario-0.png',
  '/salas/santuario-1.png',
  '/salas/santuario-2.png',
];
const SHELL_FILES = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-512.png', ...GAME_FILES, ...SCENE_FILES, ...VILA_FILES, ...SALA_FILES];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const NAVIGATION_TIMEOUT_MS = 4000;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then((cache) => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== SHELL && key !== RUNTIME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) return;
  if (url.origin === self.location.origin && (url.pathname.startsWith('/teste') || url.search === '?teste')) return; // páginas de teste do coop: fora do cache, senão uma delas viraria a página inicial offline
  if (request.mode === 'navigate') return event.respondWith(networkFirst(request, '/'));
  const sameOrigin = url.origin === self.location.origin;
  if (sameOrigin && (url.pathname.startsWith('/js/') || url.pathname.startsWith('/css/'))) return event.respondWith(networkFirst(request, request));
  if (FONT_HOSTS.includes(url.hostname)) return event.respondWith(staleWhileRevalidate(request));
  if (sameOrigin) event.respondWith(cacheFirst(request));
});

// Página, CSS e módulos: tenta a rede (para pegar versões novas do jogo) e cai para o cache se estiver offline ou lenta.
async function networkFirst(request, cacheKey) {
  const cache = await caches.open(SHELL);
  try {
    const response = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), NAVIGATION_TIMEOUT_MS)),
    ]);
    if (response.ok) cache.put(cacheKey, response.clone());
    return response;
  } catch {
    return (await cache.match(cacheKey)) || Response.error();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(RUNTIME)).put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || network;
}
