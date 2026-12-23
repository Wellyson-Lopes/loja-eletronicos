// Modelo do service worker: o build troca a versão e a lista de arquivos.
const CACHE = 'carga-__VERSAO__'
const ARQUIVOS = __ARQUIVOS__

self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: 'reload' })))))
})

// versão nova assume na hora e apaga a antiga
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('carga-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()))
})

self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  // a página sempre vem da internet primeiro; sem sinal, usa a cópia guardada
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request, { cache: 'no-cache' }).catch(() => caches.match('./', { cacheName: CACHE, ignoreVary: true })))
    return
  }
  // o resto: cópia desta versão; se não houver, busca na rede
  e.respondWith(caches.match(request, { cacheName: CACHE, ignoreVary: true }).then((r) => r || fetch(request)))
})
