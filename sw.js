// Modelo do service worker: o build troca a versão e a lista de arquivos.
const CACHE = 'carga-df77141296'
const ARQUIVOS = ["./","./assets/index-BCXGBRj1.js","./assets/Correntes-Cv86P85d.js","./assets/drag-measure-uGjKiQyj.js","./assets/layout-fetched-CrDVjPqT.js","./assets/measure-_rEbldpM.js","./assets/rolldown-runtime-Dl_DZoUm.js","./assets/index-ChBqhihN.css","./assets/instrument-sans-latin-ext-wght-normal-B5bTHO_g.woff2","./assets/instrument-sans-latin-wght-normal-BbzFLZTg.woff2","./assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","./assets/unbounded-latin-ext-wght-normal-D6H-S6MW.woff2","./assets/unbounded-latin-wght-normal-D5afBTBx.woff2","./assets/unbounded-vietnamese-wght-normal-rat7GD3o.woff2","./compartilhar.jpg","./manifest.webmanifest","./icones/apple-touch-icon.png","./icones/icone-192.png","./icones/icone-512.png","./icones/maskable-512.png","./img/cabo-lightning-1m.webp","./img/cabo-usbc-60w.webp","./img/carregador-agold-30w.webp","./img/carregador-hrebos-30w.webp","./img/fone-br50.webp","./img/fone-bt10.webp","./img/kit-carregador-40w.webp","./img/powerbank-10000.webp","./img/powerbank-5000.webp","./logo/icone.svg","./logo/logo-fundo-claro.svg","./logo/logo-fundo-escuro.svg"]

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
