// VERSIONE ed elenco dei file li scrive la build (vedi vite.config.ts).
const PREFIX = 'schiantometro-';
const CACHE = `${PREFIX}__VERSION__`;
const PRECACHE = [/* __PRECACHE__ */];
const INDEX = new URL('./', self.location).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // L'origine *.github.io è condivisa: si toccano solo le cache di questa app.
      const old = (await caches.keys()).filter((key) => key.startsWith(PREFIX) && key !== CACHE);
      await Promise.all(old.map((key) => caches.delete(key)));
      await self.clients.claim();
      // La v1 serviva per sempre la vecchia index.html e lasciava la pagina bianca
      // dopo ogni deploy: chi ci è rimasto bloccato viene ricaricato una volta.
      if (old.includes(`${PREFIX}v1`)) {
        const pages = await self.clients.matchAll({ type: 'window' });
        // Senza await: la navigazione aspetta la fine di questo evento, attenderla qui bloccherebbe tutto.
        for (const page of pages) page.navigate(page.url).catch(() => {});
      }
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  // Pagina: prima la rete, così gli aggiornamenti arrivano subito; la cache serve solo offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { signal: AbortSignal.timeout(5000) }).catch(async () => (await caches.match(INDEX)) ?? Response.error()),
    );
    return;
  }

  // File con hash nel nome: non cambiano mai, quindi prima la cache.
  event.respondWith(caches.match(request).then((hit) => hit ?? fetch(request)));
});
