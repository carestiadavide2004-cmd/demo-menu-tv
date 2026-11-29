/* OTTONE · sito.js — parti comuni delle pagine del sito (non dello schermo TV):
   dati legali nel piè di pagina, comparse allo scorrimento, carosello delle scene,
   fasce orarie della presentazione e il menù completo (menu.html, la pagina del QR). */
(function () {
  'use strict';
  const C = window.CONFIG, OT = window.OT;
  if (!C) return;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Dati legali (tutti in config.js) ---------- */
  const lg = C.legale;
  $$('[data-legale]').forEach(el => { el.textContent = `${lg.ragioneSociale} · P.IVA ${lg.piva} · ${lg.sede}`; });
  $$('[data-l]').forEach(el => {
    const k = el.dataset.l;
    const v = k in lg ? lg[k] : (C.attivita[k] || '');
    if (el.tagName === 'A' && k === 'emailPrivacy') el.href = 'mailto:' + v;
    el.textContent = v;
  });
  $$('[data-anno]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Comparsa allo scorrimento (solo transform e opacity) ---------- */
  const daRivelare = $$('[data-rivela]');
  if (daRivelare.length) {
    if (RIDOTTO || !('IntersectionObserver' in window)) daRivelare.forEach(el => el.classList.add('is-visto'));
    else {
      const io = new IntersectionObserver(voci => voci.forEach(v => {
        if (v.isIntersecting) { v.target.classList.add('is-visto'); io.unobserve(v.target); }
      }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
      daRivelare.forEach(el => io.observe(el));
    }
  }

  /* ---------- Carosello delle scene (presentazione) ---------- */
  $$('.carosello').forEach(car => {
    const bin = $('.carosello__binario', car), schede = $$('.scheda-scena', bin);
    const prec = $('[data-car="prec"]', car), succ = $('[data-car="succ"]', car), conta = $('.carosello__conta', car);
    if (!bin || !schede.length) return;
    const passo = () => schede.length > 1 ? schede[1].offsetLeft - schede[0].offsetLeft : bin.clientWidth;
    const indice = () => Math.round(bin.scrollLeft / passo());
    function aggiorna() {
      const i = Math.min(schede.length - 1, Math.max(0, indice()));
      if (conta) conta.textContent = `${i + 1} / ${schede.length}`;
      if (prec) prec.disabled = bin.scrollLeft < 8;
      if (succ) succ.disabled = bin.scrollLeft + bin.clientWidth >= bin.scrollWidth - 8;
    }
    let rq = 0;
    bin.addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; aggiorna(); }); }, { passive: true });
    const vai = d => bin.scrollBy({ left: d * passo(), behavior: RIDOTTO ? 'auto' : 'smooth' });
    if (prec) prec.addEventListener('click', () => vai(-1));
    if (succ) succ.addEventListener('click', () => vai(1));
    let w = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; aggiorna(); } }); // solo se cambia la larghezza
    aggiorna();
  });

  /* ---------- Fasce orarie (presentazione) ---------- */
  const giornata = $('#giornata');
  if (giornata && OT) {
    const d = OT.carica();
    // nomi brevi con l'articolo, per frasi scorrevoli
    const BREVE = { caffetteria: 'la caffetteria', aperitivi: 'gli aperitivi', promo: 'la promozione', eventi: 'gli eventi', qr: 'il QR del menù', social: 'i social' };
    const nome = id => BREVE[id] || C.nomiScene[id] || id;
    const elenco = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
    const fasce = d.fasce.filter(f => f.attiva).sort((a, b) => OT.minuti(a.dalle) - OT.minuti(b.dalle));
    giornata.innerHTML = fasce.map(f => `
      <li class="giornata__fascia">
        <p class="giornata__ore">${esc(f.dalle)} – ${esc(f.alle)}</p>
        <h3>${esc(f.nome)}</h3>
        <p>Soprattutto <strong>${esc(nome(f.principale))}</strong>${f.altre && f.altre.length ? ', con ' + esc(elenco(f.altre.map(nome))) : ''}.</p>
      </li>`).join('') + `
      <li class="giornata__fascia giornata__fascia--fuori">
        <p class="giornata__ore">Il resto della giornata</p>
        <h3>Rotazione</h3>
        <p>Tutte le scene accese, una dopo l'altra.</p>
      </li>`;
    const barra = $('#barraOre');
    if (barra) {
      const da = 6 * 60, a = 24 * 60;
      barra.innerHTML = fasce.map(f => {
        const s = Math.max(da, OT.minuti(f.dalle)), e = Math.min(a, OT.minuti(f.alle));
        return `<span class="barra-ore__seg" style="left:${((s - da) / (a - da) * 100).toFixed(2)}%;width:${((e - s) / (a - da) * 100).toFixed(2)}%">${esc(f.nome)}</span>`;
      }).join('');
    }
  }

  /* ---------- Barra in basso sul telefono: compare quando i pulsanti principali non si vedono ---------- */
  const barra = $('.barra-mobile');
  const doppioni = $$('.hero__azioni, .finale__azioni');
  if (barra && doppioni.length && 'IntersectionObserver' in window) {
    const visti = new Set();
    barra.classList.add('is-nascosta');
    const io = new IntersectionObserver(voci => {
      voci.forEach(v => { if (v.isIntersecting) visti.add(v.target); else visti.delete(v.target); });
      barra.classList.toggle('is-nascosta', visti.size > 0);
    });
    doppioni.forEach(el => io.observe(el));
  }

  /* ---------- Menù completo (menu.html): legge gli stessi dati dello schermo ---------- */
  const menu = $('#menuCompleto');
  if (menu && OT) {
    const d = OT.carica(), now = new Date(), a = C.attivita;
    const stato = OT.statoApertura(now);
    const st = $('#menuStato');
    // "Aperto ora · fino alle 01:30" (senza ripetere "Aperto")
    const orario = stato.aperto ? OT.testoApertura(now).replace(/^Aperto\s+/i, '') : OT.testoApertura(now);
    if (st) st.innerHTML = `<strong class="${stato.aperto ? '' : 'is-chiuso'}">${stato.aperto ? 'Aperto ora' : 'Chiuso ora'}</strong><span>${esc(orario)}</span><span>${esc(a.indirizzo)}</span>`;
    const voci = l => OT.vociVisibili(l).map(v => `
      <li class="menu-voce"><span class="menu-voce__nome">${esc(v.nome)}</span><span class="menu-voce__prezzo">${OT.euro(v.prezzo)}</span>${v.nota ? `<span class="menu-voce__nota">${esc(v.nota)}</span>` : ''}</li>`).join('');
    $('#menuCaffetteria').innerHTML = voci(d.caffetteria);
    $('#menuAperitivi').innerHTML = voci(d.aperitivi);
    const p = d.promo, g = C.galleria.find(x => x.id === p.foto) || C.galleria[0];
    const boxPromo = $('#menuPromo');
    if (boxPromo) {
      if (d.scene.promo.attiva && String(p.titolo).trim()) {
        boxPromo.innerHTML = `
          <img src="assets/img/promo/${g.id}-640.webp" srcset="assets/img/promo/${g.id}-640.webp 640w, assets/img/promo/${g.id}-1280.webp 1280w" sizes="(min-width: 760px) 680px, 100vw" alt="${esc(g.nome)}" width="640" height="360" loading="lazy" decoding="async" style="object-position:${g.pos}">
          <div class="menu-promo__testo"><h3>${esc(p.titolo)}</h3>${p.sottotitolo ? `<p>${esc(p.sottotitolo)}</p>` : ''}${p.prezzo !== '' && !isNaN(Number(p.prezzo)) ? `<p class="menu-promo__prezzo">${OT.euroTv(p.prezzo)}${p.nota ? `<span>${esc(p.nota)}</span>` : ''}</p>` : ''}</div>`;
      } else boxPromo.closest('section').hidden = true;
    }
    const ev = OT.eventiProssimi(d, now, 8);
    const boxEv = $('#menuEventi');
    if (boxEv) {
      if (ev.length) boxEv.innerHTML = ev.map(e => {
        const g2 = OT.daIso(e.data);
        return `<li class="menu-evento"><p class="menu-evento__data"><b>${g2.getDate()}</b><span>${OT.MESI[g2.getMonth()].slice(0, 3)}</span></p><div><h3>${esc(e.titolo)}</h3><p>${esc(OT.etichettaGiorno(e.data, now))}${e.ora ? ' alle ' + esc(e.ora) : ''}${e.descrizione ? ' · ' + esc(e.descrizione) : ''}</p></div></li>`;
      }).join('');
      else boxEv.closest('section').hidden = true;
    }
    $$('[data-tel]').forEach(el => { el.href = 'tel:' + a.telefonoLink; });
    $$('[data-wa]').forEach(el => { el.href = `https://wa.me/${a.whatsapp}?text=${encodeURIComponent('Ciao Ottone, vorrei prenotare un tavolo per ')}`; });
    $$('[data-ig]').forEach(el => { el.textContent = a.instagram; });
  }
})();
