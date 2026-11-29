/* OTTONE · tv.js — lo schermo del locale.
   Modalità:  tv.html               schermo vero (TV)
              tv.html?anteprima=1   miniatura dentro il pannello (riceve la bozza mentre scrivi)
              tv.html?vetrina=1     miniatura nella pagina di presentazione */
(function () {
  'use strict';
  const OT = window.OT, C = OT.C, esc = OT.esc;
  const q = new URLSearchParams(location.search);
  const ANTEPRIMA = q.has('anteprima');
  const VETRINA = q.has('vetrina');
  const NORMALE = !ANTEPRIMA && !VETRINA;
  const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);
  const stage = $('#stage'), sceneEl = $('#scene'), shift = $('#shift');
  const ORDINE = Object.keys(C.nomiScene);

  let dati = OT.carica();
  let versioneVista = OT.versione();
  let coda = [], indice = 0, attuale = null, timer = null, fissa = null, avviata = false;
  const durata = id => (dati.scene[id] && dati.scene[id].durata) || 12;

  /* ---------- Scala: il palco 1920×1080 si adatta a qualsiasi schermo ---------- */
  function scala() {
    stage.style.setProperty('--s', Math.min(innerWidth / 1920, innerHeight / 1080));
    const r = $('#ruota');
    if (r) r.hidden = !(NORMALE && innerHeight > innerWidth && innerWidth < 900);
  }

  /* ---------- QR generati nel browser ---------- */
  const cacheQr = {};
  function qrSvg(url) {
    if (cacheQr[url]) return cacheQr[url];
    let html = '';
    try {
      const qr = window.qrcode(0, 'M'); qr.addData(url); qr.make();
      const n = qr.getModuleCount(); let d = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
      html = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}" fill="#0F1412"/></svg>`;
    } catch (e) { html = ''; }
    return (cacheQr[url] = html);
  }

  /* ---------- Scene ---------- */
  const srcset = (dir, id, misure) => (misure || [640, 1280, 1920]).map(w => `assets/img/${dir}/${id}-${w}.webp ${w}w`).join(', ');
  const htmlVoci = l => l.map(v => `<li class="voce"><span class="voce__nome">${esc(v.nome)}</span><span class="voce__punti" aria-hidden="true"></span><span class="voce__prezzo">${OT.euro(v.prezzo)}</span>${v.nota ? `<span class="voce__nota">${esc(v.nota)}</span>` : ''}</li>`).join('');

  function giornoEvento(e, now) {
    const t = OT.etichettaGiorno(e.data, now);
    return t === 'Oggi' && OT.minuti(e.ora) >= 17 * 60 ? 'Stasera' : t;
  }

  function haContenuto(id, now) {
    if (id === 'caffetteria') return OT.vociVisibili(dati.caffetteria).length > 0;
    if (id === 'aperitivi') return OT.vociVisibili(dati.aperitivi).length > 0;
    if (id === 'promo') return !!String(dati.promo.titolo || '').trim();
    if (id === 'eventi') return OT.eventiProssimi(dati, now, 4).length > 0;
    return true;
  }

  function render() {
    const now = new Date();
    const g = C.galleria.find(x => x.id === dati.promo.foto) || C.galleria[0];
    const caff = OT.vociVisibili(dati.caffetteria), aper = OT.vociVisibili(dati.aperitivi);
    const ev = OT.eventiProssimi(dati, now, 4);
    const fa = (dati.fasce || []).find(f => f.id === 'aperitivo' && f.attiva);
    const prezzo = Number(dati.promo.prezzo);
    const a = C.attivita;

    sceneEl.innerHTML = `
    <section class="scena scena--caffetteria" data-scena="caffetteria" aria-label="${esc(C.nomiScene.caffetteria)}">
      <div class="caff__head">
        <div><p class="eyebrow">Al banco e al tavolo</p><h2 class="sc-title">Caffetteria</h2></div>
        <p class="sc-note">Latte d'avena e di soia<br>senza sovrapprezzo</p>
      </div>
      <ul class="carta carta--due" style="--righe:${Math.max(1, Math.ceil(caff.length / 2))}">${htmlVoci(caff)}</ul>
    </section>

    <section class="scena scena--aperitivi" data-scena="aperitivi" aria-label="${esc(C.nomiScene.aperitivi)}">
      <div class="aper__testo">
        <p class="eyebrow">${fa ? `Dalle ${esc(fa.dalle)} alle ${esc(fa.alle)}` : 'Tutto il giorno'}</p>
        <h2 class="sc-title">Aperitivo</h2>
        <ul class="carta carta--una" style="--righe:${Math.max(1, aper.length)}">${htmlVoci(aper)}</ul>
      </div>
      <div class="aper__foto kb"><img src="assets/img/scene/spritz-tramonto-1280.webp" srcset="${srcset('scene', 'spritz-tramonto')}" sizes="910px" alt="" width="1280" height="1561" decoding="async" style="object-position:50% 60%"></div>
    </section>

    <section class="scena scena--promo" data-scena="promo" aria-label="${esc(C.nomiScene.promo)}">
      <div class="promo__foto kb"><img src="assets/img/promo/${g.id}-1920.webp" srcset="${srcset('promo', g.id)}" sizes="1920px" alt="" width="1920" height="1080" decoding="async" style="object-position:${g.pos}"></div>
      <div class="promo__velo"></div>
      <div class="promo__testo">
        <p class="eyebrow">Proposta del giorno</p>
        <h2 class="promo__titolo fit">${esc(dati.promo.titolo)}</h2>
        ${dati.promo.sottotitolo ? `<p class="promo__sotto fit">${esc(dati.promo.sottotitolo)}</p>` : ''}
      </div>
      ${isNaN(prezzo) || dati.promo.prezzo === '' ? '' : `<div class="bollino"><span class="bollino__prezzo">${OT.euroTv(prezzo)}</span>${dati.promo.nota ? `<span class="bollino__nota fit">${esc(dati.promo.nota)}</span>` : ''}</div>`}
    </section>

    <section class="scena scena--eventi" data-scena="eventi" aria-label="${esc(C.nomiScene.eventi)}">
      <p class="eyebrow">In agenda</p>
      <h2 class="sc-title">Questa settimana</h2>
      <ol class="eventi" style="--n:${Math.max(3, ev.length)}">${ev.map(e => {
        const d = OT.daIso(e.data);
        return `<li class="evento">
          <p class="evento__giorno">${giornoEvento(e, now)}</p>
          <p class="evento__data"><span class="evento__num">${d.getDate()}</span><span class="evento__mese">${OT.MESI[d.getMonth()].slice(0, 3)}</span></p>
          <p class="evento__ora">${esc(e.ora || '')}</p>
          <h3 class="evento__titolo fit">${esc(e.titolo)}</h3>
          ${e.descrizione ? `<p class="evento__desc fit">${esc(e.descrizione)}</p>` : ''}
        </li>`; }).join('')}</ol>
    </section>

    <section class="scena scena--qr" data-scena="qr" aria-label="${esc(C.nomiScene.qr)}">
      <div>
        <p class="eyebrow">Menù completo</p>
        <h2 class="qr__titolo">Inquadra e sfoglia<br><em>il menù</em></h2>
        <p class="qr__sotto">Prezzi, allergeni e tutti i cocktail sul tuo telefono.<br>Senza scaricare nessuna app.</p>
      </div>
      <figure class="qr__box">
        <div class="qr__code">${qrSvg(C.qr.menu)}</div>
        <figcaption class="qr__didascalia"><svg class="i" aria-hidden="true"><use href="#i-camera"/></svg>Apri la fotocamera e inquadra</figcaption>
      </figure>
    </section>

    <section class="scena scena--social" data-scena="social" aria-label="${esc(C.nomiScene.social)}">
      <div>
        <p class="eyebrow">Seguici</p>
        <h2 class="sc-title">Le serate,<br>i nuovi cocktail,<br><em>la proposta del giorno</em></h2>
        <p class="soc__handle"><svg class="i" aria-hidden="true"><use href="#i-insta"/></svg>${esc(a.instagram)}</p>
        <div class="soc__qr"><div class="qr__code">${qrSvg(C.qr.social)}</div><p>Inquadra il codice per seguirci su Instagram</p></div>
      </div>
      <div class="soc__foto" aria-hidden="true">
        <figure class="polaroid"><img src="assets/img/promo/cornetto-cappuccino-640.webp" srcset="${srcset('promo', 'cornetto-cappuccino', [640, 1280])}" sizes="364px" alt="" width="640" height="360" decoding="async" style="object-position:40% 50%"></figure>
        <figure class="polaroid"><img src="assets/img/promo/cocktail-bancone-640.webp" srcset="${srcset('promo', 'cocktail-bancone', [640, 1280])}" sizes="364px" alt="" width="640" height="360" decoding="async" style="object-position:50% 50%"></figure>
        <figure class="polaroid"><img src="assets/img/sito/bartender-640.webp" srcset="${srcset('sito', 'bartender', [640, 1280])}" sizes="364px" alt="" width="640" height="427" decoding="async" style="object-position:22% 50%"></figure>
      </div>
    </section>`;

    adattaTutto();
    if (attuale) {
      const el = sceneEl.querySelector(`[data-scena="${attuale}"]`);
      if (el) el.classList.add('is-attiva');
    }
    preparaTicker();
  }

  /* ---------- Testi che non escono mai dal riquadro ----------
     Prima si rimpicciolisce il testo fino a un minimo; oltre il minimo si taglia con i puntini.
     Le misure usano clientHeight (righe reali), non scrollHeight: le grazie del font "sbordano" di qualche pixel. */
  function adattaTesto(el, max, min, righe) {
    if (!el) return max;
    let fs = max;
    el.classList.remove('taglia'); el.style.webkitLineClamp = '';
    el.style.fontSize = fs + 'px';
    const troppo = () => {
      const lh = parseFloat(getComputedStyle(el).lineHeight) || fs * 1.2;
      return el.clientHeight > lh * righe + 2 || el.scrollWidth > el.clientWidth + 2;
    };
    while (troppo() && fs > min) { fs = Math.max(min, fs - 2); el.style.fontSize = fs + 'px'; }
    if (troppo()) { el.classList.add('taglia'); el.style.webkitLineClamp = righe; }
    return fs;
  }
  // stessi elementi in colonne vicine (es. eventi): tutti alla stessa grandezza, quella del più lungo
  function adattaGruppo(els, max, min, righe) {
    if (!els.length) return;
    let fs = max;
    els.forEach(el => { fs = Math.min(fs, adattaTesto(el, max, min, righe)); });
    els.forEach(el => adattaTesto(el, fs, fs, righe));
  }
  const spazioUtile = ul => { const cs = getComputedStyle(ul); return ul.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); };
  function altezzaContenuto(ul) {
    const inizio = ul.offsetTop + parseFloat(getComputedStyle(ul).paddingTop);
    let fine = inizio;
    for (const li of ul.children) fine = Math.max(fine, li.offsetTop + li.offsetHeight);
    return fine - inizio;
  }
  // liste: prima rimpicciolisce, poi toglie le note, poi (solo per nomi lunghissimi) mette i puntini
  function adattaLista(ul, max, min, minConNote) {
    if (!ul || !ul.children.length) return;
    const righe = Math.max(1, parseInt(ul.style.getPropertyValue('--righe'), 10) || ul.children.length);
    const imposta = fs => { ul.style.setProperty('--fs', fs + 'px'); ul.style.setProperty('--gap', Math.round(fs * .3) + 'px'); };
    const troppo = () => altezzaContenuto(ul) > spazioUtile(ul) + 1 ||
      [...ul.querySelectorAll('.voce__nome')].some(n => n.scrollWidth > n.clientWidth + 1);
    const prova = (da, a) => { let fs = da; imposta(fs); while (troppo() && fs > a) { fs -= 2; imposta(fs); } return fs; };
    ul.classList.remove('senza-note');
    let fs = prova(max, minConNote || min);
    if (troppo() && ul.querySelector('.voce__nota')) { ul.classList.add('senza-note'); fs = prova(max, min); }
    // lo spazio che avanza va tra le righe (con un massimo, così la lista non si "sfilaccia")
    if (righe > 1) {
      const libero = spazioUtile(ul) - altezzaContenuto(ul);
      ul.style.setProperty('--gap', Math.round(fs * .3 + Math.min(fs * .9, Math.max(0, libero) / (righe - 1))) + 'px');
    }
  }
  function adattaTutto() {
    adattaLista(sceneEl.querySelector('.carta--due'), 46, 38, 40);
    adattaLista(sceneEl.querySelector('.carta--una'), 46, 38, 40);
    adattaTesto(sceneEl.querySelector('.promo__titolo'), 150, 96, 2);
    adattaTesto(sceneEl.querySelector('.promo__sotto'), 40, 32, 2);
    adattaTesto(sceneEl.querySelector('.bollino__prezzo'), 104, 56, 1);
    adattaTesto(sceneEl.querySelector('.bollino__nota'), 30, 24, 2);
    adattaGruppo([...sceneEl.querySelectorAll('.evento__titolo')], 58, 44, 3);
    adattaGruppo([...sceneEl.querySelectorAll('.evento__desc')], 32, 28, 3);
  }

  /* ---------- Striscia scorrevole ---------- */
  let tickerFatto = '';
  function preparaTicker() {
    const track = $('#tickerTrack'), box = $('#tickerMsg');
    const msg = String(dati.messaggio || '').trim();
    const firma = msg + '|' + box.offsetWidth;
    if (firma === tickerFatto) return; // stesso testo: la striscia continua senza ripartire
    tickerFatto = firma;
    track.classList.remove('is-scorre');
    if (!msg) { track.innerHTML = ''; return; }
    if (RIDOTTO) { track.innerHTML = `<span class="ticker__fermo">${esc(msg)}</span>`; track.style.width = '100%'; return; }
    const blocco = `<span class="ticker__blocco"><span class="ticker__testo">${esc(msg)}</span><span class="ticker__sep" aria-hidden="true"></span></span>`;
    track.innerHTML = blocco;
    const w = track.firstElementChild.offsetWidth || 1000;
    const copie = Math.ceil(box.offsetWidth / w) + 1;
    track.innerHTML = blocco.repeat(copie);
    track.style.setProperty('--w', w + 'px');
    track.style.setProperty('--t', (w / 110).toFixed(2) + 's'); // 110 px al secondo, costante
    void track.offsetWidth;
    track.classList.add('is-scorre');
  }

  /* ---------- Orologio, stato del locale, fascia ---------- */
  function orologio() {
    const now = new Date();
    $('#ora').textContent = OT.hhmm(now.getHours() * 60 + now.getMinutes());
    $('#data').textContent = `${OT.maiuscola(OT.GIORNI[now.getDay()])} ${now.getDate()} ${OT.MESI[now.getMonth()]}`;
    $('#statoLocale').textContent = OT.testoApertura(now);
    const f = OT.fasciaAttiva(dati, now);
    document.querySelectorAll('[data-fascia]').forEach(el => { el.textContent = f ? `${f.nome} · fino alle ${f.alle}` : ''; });
  }

  /* ---------- Rotazione delle scene ---------- */
  function costruisciCoda() {
    const now = new Date();
    const disp = ORDINE.filter(id => dati.scene[id] && dati.scene[id].attiva && haContenuto(id, now));
    if (!disp.length) return [ORDINE.find(id => haContenuto(id, now)) || 'qr'];
    const f = OT.fasciaAttiva(dati, now);
    if (f) {
      const altre = (f.altre || []).filter(id => disp.includes(id) && id !== f.principale);
      if (disp.includes(f.principale)) {
        if (!altre.length) return [f.principale];
        const c = [];
        altre.forEach(x => c.push(f.principale, x));
        return c;
      }
      if (altre.length) return altre;
    }
    return disp;
  }
  function riavviaProgress() {
    const p = $('.progress');
    p.classList.remove('is-on');
    p.classList.toggle('is-ferma', !!fissa);
    void p.offsetWidth;
    if (!fissa) p.classList.add('is-on');
  }
  function mostra(id) {
    const nuovo = sceneEl.querySelector(`[data-scena="${id}"]`);
    const vecchio = attuale && attuale !== id ? sceneEl.querySelector(`[data-scena="${attuale}"]`) : null;
    sceneEl.querySelectorAll('.scena').forEach(s => { if (s !== nuovo && s !== vecchio) s.classList.remove('is-attiva', 'is-uscita'); });
    if (vecchio) {
      vecchio.classList.add('is-uscita'); vecchio.classList.remove('is-attiva');
      setTimeout(() => vecchio.classList.remove('is-uscita'), 1400);
    }
    if (nuovo && !nuovo.classList.contains('is-attiva')) { nuovo.classList.remove('is-uscita'); void nuovo.offsetWidth; nuovo.classList.add('is-attiva'); }
    attuale = id;
    stage.dataset.scena = id;
    if (ANTEPRIMA && parent !== window) parent.postMessage({ tipo: 'scena', id }, location.origin);
    stage.style.setProperty('--durata', durata(id) + 's');
    riavviaProgress();
  }
  function prossima() {
    clearTimeout(timer);
    if (fissa) { timer = null; return; }
    if (indice >= coda.length) { coda = costruisciCoda(); indice = 0; }
    let id = coda[indice++];
    if (id === attuale && coda.length > 1) {
      if (indice >= coda.length) { coda = costruisciCoda(); indice = 0; }
      id = coda[indice++];
    }
    mostra(id);
    timer = setTimeout(prossima, durata(id) * 1000);
  }

  /* ---------- Nuovi contenuti (dal pannello) ---------- */
  function applica(nuovi) {
    const cambiaAspetto = nuovi.aspetto.tema !== dati.aspetto.tema || nuovi.aspetto.accento !== dati.aspetto.accento;
    const vecchiaCoda = JSON.stringify(costruisciCoda());
    dati = nuovi;
    const fatto = () => {
      OT.applicaAspetto(dati);
      render(); orologio();
      const now = new Date();
      if (fissa) { mostra(fissa); return; }
      if (JSON.stringify(costruisciCoda()) !== vecchiaCoda) { coda = costruisciCoda(); indice = 0; }
      if (!attuale || !(dati.scene[attuale] && dati.scene[attuale].attiva && haContenuto(attuale, now))) prossima();
    };
    if (!avviata) { fatto(); return; }
    if (cambiaAspetto) {
      stage.classList.add('is-cambio');
      setTimeout(() => { fatto(); stage.classList.remove('is-cambio'); }, RIDOTTO ? 0 : 600);
    } else if (ANTEPRIMA) {
      fatto();
    } else {
      sceneEl.classList.add('is-aggiorna');
      setTimeout(() => { fatto(); sceneEl.classList.remove('is-aggiorna'); }, RIDOTTO ? 0 : 500);
    }
  }
  function controllaVersione() {
    if (ANTEPRIMA) return;
    const v = OT.versione();
    if (v !== versioneVista) { versioneVista = v; applica(OT.carica()); }
  }

  /* ---------- Protezioni per le TV ---------- */
  function protezioni() {
    // spostamento di pochi pixel ogni 4 minuti, contro il segno permanente
    const passi = [[0, 0], [3, 2], [-2, 3], [-3, -2], [2, -3], [4, 1], [-1, -4]];
    let n = 0;
    setInterval(() => { n = (n + 1) % passi.length; shift.style.setProperty('--sx', passi[n][0] + 'px'); shift.style.setProperty('--sy', passi[n][1] + 'px'); }, 4 * 60 * 1000);
    // cursore nascosto, pulsante "Schermo intero" solo muovendo il mouse (3 secondi)
    let t;
    const comandi = () => { document.body.classList.add('mostra-comandi'); clearTimeout(t); t = setTimeout(() => document.body.classList.remove('mostra-comandi'), 3000); };
    ['mousemove', 'pointerdown', 'keydown'].forEach(e => addEventListener(e, comandi, { passive: true }));
    const btn = $('#btnSchermoIntero');
    if (document.fullscreenEnabled) {
      btn.hidden = false;
      btn.addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else document.documentElement.requestFullscreen().catch(() => {});
      });
      document.addEventListener('fullscreenchange', () => {
        btn.querySelector('span').textContent = document.fullscreenElement ? 'Esci dallo schermo intero' : 'Schermo intero';
      });
    }
    // schermo sempre acceso, se il dispositivo lo permette
    const tieniAcceso = () => { try { if ('wakeLock' in navigator && document.visibilityState === 'visible') navigator.wakeLock.request('screen').catch(() => {}); } catch (e) { /* non supportato */ } };
    tieniAcceso();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tieniAcceso(); });
    // ricarica da sola una volta al giorno, alle 4:00
    const now = new Date();
    const alle4 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (now.getHours() >= 4 ? 1 : 0), 4, 0, 0);
    setTimeout(() => location.reload(), alle4 - now);
  }

  /* ---------- Avvio ---------- */
  if (ANTEPRIMA) document.documentElement.classList.add('in-anteprima');
  OT.applicaAspetto(dati);
  scala();
  addEventListener('resize', scala);

  if (ANTEPRIMA) {
    addEventListener('message', e => {
      if (e.origin !== location.origin || !e.data || e.data.tipo !== 'anteprima') return;
      const prima = fissa;
      if ('scena' in e.data) fissa = e.data.scena || null;
      applica(OT.normalizza(e.data.dati));
      if (prima && !fissa && avviata) prossima();
    });
  } else {
    addEventListener('storage', e => { if (e.key === null || e.key === 'ottone:versione' || e.key === 'ottone:dati') controllaVersione(); });
    setInterval(controllaVersione, 30000);
  }
  if (NORMALE) protezioni();
  // il service worker serve solo allo schermo vero (non alle miniature nel pannello e nella presentazione)
  if (NORMALE && 'serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js', { scope: 'tv.html' }).catch(() => {});

  const avvia = () => {
    if (avviata) return;
    render(); orologio();
    avviata = true;
    coda = costruisciCoda(); indice = 0;
    prossima();
    setInterval(orologio, 10000);
    if (ANTEPRIMA && parent !== window) parent.postMessage({ tipo: 'tv-pronta' }, location.origin);
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(avvia);
  setTimeout(avvia, 2500); // se i font tardano, si parte comunque

  // per i controlli automatici
  window.TV = { attuale: () => attuale, coda: () => coda.slice(), dati: () => dati, mostra: id => { fissa = id; mostra(id); clearTimeout(timer); }, riprendi: () => { fissa = null; prossima(); } };
})();
