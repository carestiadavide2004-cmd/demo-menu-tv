/* OTTONE · sw.js — salva i file dello schermo TV, così se il wifi del locale salta lo schermo continua a girare.
   Quando si pubblica una nuova versione del sito, cambiare il numero in VERSIONE. */
const VERSIONE = 'ottone-v1';
const FILE = [
  './tv.html', './config.js', './js/dati.js', './js/tv.js', './js/vendor/qrcode.js', './css/tv.css',
  './favicon.ico', './img/favicon-32.png', './img/icon-192.png',
  './fonts/instrument-sans-var-latin.woff2',
  './fonts/instrument-serif-italic-latin.woff2',
  './fonts/instrument-serif-latin.woff2',
  './assets/img/promo/cannoli-1280.webp',
  './assets/img/promo/cannoli-1920.webp',
  './assets/img/promo/club-sandwich-1280.webp',
  './assets/img/promo/club-sandwich-1920.webp',
  './assets/img/promo/cocktail-bancone-1280.webp',
  './assets/img/promo/cocktail-bancone-1920.webp',
  './assets/img/promo/cornetto-cappuccino-1280.webp',
  './assets/img/promo/cornetto-cappuccino-1920.webp',
  './assets/img/promo/espresso-1280.webp',
  './assets/img/promo/espresso-1920.webp',
  './assets/img/promo/tagliere-1280.webp',
  './assets/img/promo/tagliere-1920.webp',
  './assets/img/scene/spritz-tramonto-1280.webp',
  './assets/img/scene/spritz-tramonto-1920.webp',
  './assets/img/scene/spritz-tramonto-640.webp',
  './assets/img/promo/cornetto-cappuccino-640.webp', './assets/img/promo/cocktail-bancone-640.webp',
  './assets/img/sito/bartender-640.webp', './assets/img/sito/bartender-1280.webp'
];

self.addEventListener('install', e => {
  // ogni file è salvato da solo: se uno manca, gli altri restano comunque in memoria
  e.waitUntil(caches.open(VERSIONE).then(c => Promise.all(FILE.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.indexOf('ottone-') === 0 && n !== VERSIONE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const salva = r => { if (r && r.ok && r.type === 'basic') { const copia = r.clone(); caches.open(VERSIONE).then(c => c.put(req, copia)); } return r; };

  // foto e font: prima la copia salvata (non cambiano)
  if (/\.(webp|png|jpg|jpeg|ico|svg|woff2)$/i.test(url.pathname)) {
    e.respondWith(caches.match(req).then(c => c || fetch(req).then(salva)));
    return;
  }
  // pagine, script e stili: subito la copia salvata, intanto si scarica quella nuova per la prossima volta
  e.respondWith(caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(c => {
    const rete = fetch(req).then(salva).catch(() => c);
    return c || rete;
  }));
});
