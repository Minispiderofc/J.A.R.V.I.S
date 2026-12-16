// Service worker do J.A.R.V.I.S: deixa o app abrir offline e sempre busca a versão nova quando há internet.
const CACHE = 'jarvis-v3';
const BASICO = ['./', 'index.html', 'holo.js', 'ilustra.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICO)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  // Só cuida do que é do próprio site. IA, clima, mapas e notícias vão direto para a rede.
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Páginas: rede primeiro (versão nova), cache se estiver offline.
    e.respondWith(
      fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('index.html', c)); return r; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }
  // Ícones e manifesto: cache com atualização em segundo plano.
  e.respondWith(
    caches.match(req).then(c => {
      const rede = fetch(req).then(r => { caches.open(CACHE).then(x => x.put(req, r.clone())); return r; }).catch(() => c);
      return c || rede;
    })
  );
});
