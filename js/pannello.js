/* OTTONE · pannello.js — il titolare cambia i contenuti dello schermo dal telefono.
   "bozza" = quello che si sta scrivendo (va subito nell'anteprima); "salvati" = quello che vede la TV.
   Nella demo il salvataggio è nel browser (localStorage, vedi dati.js). */
(function () {
  'use strict';
  const OT = window.OT, C = OT.C, esc = OT.esc, L = C.limiti;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const form = $('#pannello');
  const ORDINE = Object.keys(C.nomiScene);
  const limite = k => L[k] || 0;

  let salvati = OT.carica();
  let bozza = OT.clona(salvati);

  const leggi = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const scrivi = (o, p, v) => { const k = p.split('.'); const u = k.pop(); k.reduce((a, x) => a[x], o)[u] = v; };
  const oggiIso = () => OT.isoData(new Date());
  const nomeScena = id => C.nomiScene[id] || id;

  /* ---------- Avvisi brevi (toast) ---------- */
  const toast = $('#toast');
  let tToast;
  function avviso(testo, opz) {
    opz = opz || {};
    clearTimeout(tToast);
    toast.innerHTML = `${opz.ok ? '<svg class="i" aria-hidden="true"><use href="#i-spunta"/></svg>' : ''}<span>${esc(testo)}</span>${opz.azione ? `<button type="button">${esc(opz.azione)}</button>` : ''}`;
    if (opz.azione) toast.querySelector('button').addEventListener('click', () => { chiudiAvviso(); opz.suAzione(); });
    toast.classList.add('is-on');
    tToast = setTimeout(chiudiAvviso, opz.durata || 3200);
  }
  function chiudiAvviso() { toast.classList.remove('is-on'); }

  /* ---------- Contatori e messaggi d'errore dei campi ---------- */
  function contatore(input) {
    const k = input.dataset.limite; if (!k) return;
    const max = limite(k), n = input.value.length;
    const c = input.closest('.campo').querySelector('.contatore'); if (!c) return;
    c.textContent = `${n}/${max}`;
    c.classList.toggle('is-quasi', n >= max * .85 && n < max);
    c.classList.toggle('is-pieno', n >= max);
  }
  function errore(input, msg) {
    const campo = input.closest('.campo'); if (!campo) return;
    const box = campo.querySelector('.campo__errore');
    campo.classList.toggle('is-errore', !!msg);
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    if (box) { box.textContent = msg || ''; box.hidden = !msg; }
  }
  function preparaCampo(input) {
    const k = input.dataset.limite;
    if (k) { input.maxLength = limite(k); contatore(input); }
  }

  /* ---------- Costruzione delle sezioni ---------- */
  function riempiCampiFissi() {
    $$('[data-campo]', form).forEach(el => { el.value = leggi(bozza, el.dataset.campo) || ''; preparaCampo(el); errore(el, ''); });
    $$('[data-prezzo]', form).forEach(el => { el.value = OT.prezzoInCampo(leggi(bozza, el.dataset.prezzo)); errore(el, ''); });
    $$('input[name="tema"]').forEach(r => { r.checked = r.value === bozza.aspetto.tema; });
  }

  function costruisciGalleria() {
    $('#galleriaFoto').innerHTML = C.galleria.map(g => `
      <label>
        <input type="radio" name="promoFoto" value="${g.id}" ${g.id === bozza.promo.foto ? 'checked' : ''}>
        <img src="assets/img/promo/${g.id}-640.webp" alt="" width="640" height="360" loading="lazy" decoding="async" style="object-position:${g.pos}">
        <span class="spunta" aria-hidden="true"><svg class="i"><use href="#i-spunta"/></svg></span>
        <span class="nome">${esc(g.nome)}</span>
      </label>`).join('');
  }

  function statoEvento(e, prossimi) {
    if (!e.data) return { testo: 'Scegli la data', fuori: true };
    const now = new Date();
    if (e.data < oggiIso()) return { testo: 'Passato · non compare sullo schermo', fuori: true, passato: true };
    const d = OT.daIso(e.data);
    const quando = `${OT.etichettaGiorno(e.data, now)} ${d.getDate()} ${OT.MESI[d.getMonth()]}${e.ora ? ', ' + e.ora : ''}`;
    if (prossimi.some(x => x.id === e.id)) return { testo: `Sullo schermo · ${quando}` };
    if (!String(e.titolo || '').trim()) return { testo: `Senza titolo · ${quando}`, fuori: true };
    return { testo: `In coda · ${quando}` };
  }
  function aggiornaStatiEventi() {
    const prossimi = OT.eventiProssimi(bozza, new Date(), 4);
    $$('#listaEventi .ev-card').forEach(card => {
      const e = bozza.eventi.find(x => x.id === card.dataset.id); if (!e) return;
      const s = statoEvento(e, prossimi);
      const q = card.querySelector('[data-quando]');
      q.textContent = s.testo; q.classList.toggle('is-fuori', !!s.fuori);
      card.classList.toggle('is-passato', !!s.passato);
    });
  }
  function costruisciEventi(fuoco) {
    const lista = $('#listaEventi');
    const n = bozza.eventi.length;
    lista.innerHTML = n ? bozza.eventi.map((e, i) => `
      <li class="ev-card" data-id="${esc(e.id)}">
        <div class="ev-card__testa">
          <span class="ev-card__num" aria-hidden="true">${i + 1}</span>
          <p class="ev-card__quando" data-quando></p>
        </div>
        <div class="campo-riga">
          <div class="campo" data-scroll-margine><label for="${e.id}-data">Data</label><input id="${e.id}-data" type="date" data-ev="data" value="${esc(e.data || '')}"><p class="campo__sotto"><span class="campo__errore" hidden></span></p></div>
          <div class="campo" data-scroll-margine><label for="${e.id}-ora">Ora</label><input id="${e.id}-ora" type="time" data-ev="ora" value="${esc(e.ora || '')}"><p class="campo__sotto"><span class="campo__errore" hidden></span></p></div>
        </div>
        <div class="campo" data-scroll-margine><label for="${e.id}-titolo">Titolo</label><input id="${e.id}-titolo" type="text" data-ev="titolo" data-limite="eventoTitolo" value="${esc(e.titolo || '')}" autocomplete="off" placeholder="es. Jazz al bancone"><p class="campo__sotto"><span class="campo__errore" hidden></span><span class="contatore"></span></p></div>
        <div class="campo" data-scroll-margine><label for="${e.id}-desc">Descrizione breve</label><input id="${e.id}-desc" type="text" data-ev="descrizione" data-limite="eventoDescrizione" value="${esc(e.descrizione || '')}" autocomplete="off" placeholder="es. Ingresso libero"><p class="campo__sotto"><span class="campo__errore" hidden></span><span class="contatore"></span></p></div>
        <div class="ev-card__azioni">
          <button type="button" class="icon-btn" data-azione="su" aria-label="Sposta su l'evento ${i + 1}" ${i === 0 ? 'disabled' : ''}><svg class="i" aria-hidden="true"><use href="#i-su"/></svg></button>
          <button type="button" class="icon-btn" data-azione="giu" aria-label="Sposta giù l'evento ${i + 1}" ${i === n - 1 ? 'disabled' : ''}><svg class="i" aria-hidden="true"><use href="#i-giu"/></svg></button>
          <button type="button" class="btn btn--piccolo ev-card__elimina" data-azione="elimina" aria-label="Elimina l'evento ${i + 1}"><svg class="i" aria-hidden="true"><use href="#i-cestino"/></svg>Elimina</button>
        </div>
      </li>`).join('') : '<li class="ev-vuoto">Nessun evento. Aggiungine uno: comparirà nella scena "Eventi della settimana".</li>';
    $$('input', lista).forEach(preparaCampo);
    aggiornaStatiEventi();
    const max = L.maxEventi || 8;
    const btn = $('#btnAggiungiEvento');
    btn.disabled = n >= max;
    btn.title = n >= max ? `Al massimo ${max} eventi` : '';
    $('#btnOrdinaEventi').hidden = n < 2;
    if (fuoco) { const el = $(fuoco, lista); if (el) el.focus(); }
  }

  function costruisciVoci(chiave) {
    const ul = chiave === 'caffetteria' ? $('#vociCaffetteria') : $('#vociAperitivi');
    ul.innerHTML = bozza[chiave].map(v => `
      <li class="voce-riga${v.nascosta ? ' is-nascosta' : ''}" data-id="${esc(v.id)}">
        <div class="campo" data-scroll-margine><label class="sr-only" for="${v.id}-nome">Nome della voce</label><input id="${v.id}-nome" type="text" data-voce="nome" data-limite="voceNome" value="${esc(v.nome)}" autocomplete="off"><p class="campo__sotto"><span class="campo__errore" hidden></span><span class="contatore"></span></p></div>
        <div class="campo" data-scroll-margine><label class="sr-only" for="${v.id}-prezzo">Prezzo di ${esc(v.nome)}</label><div class="input-euro"><input id="${v.id}-prezzo" type="text" inputmode="decimal" data-voce="prezzo" value="${OT.prezzoInCampo(v.prezzo)}" autocomplete="off"><span aria-hidden="true">€</span></div><p class="campo__sotto"><span class="campo__errore" hidden></span></p></div>
        <div class="voce-riga__sotto">
          <div class="campo campo--nota"><label class="sr-only" for="${v.id}-nota">Dettaglio di ${esc(v.nome)}</label><input id="${v.id}-nota" type="text" data-voce="nota" data-limite="voceNota" value="${esc(v.nota || '')}" autocomplete="off" placeholder="Dettaglio"><p class="campo__sotto"><span class="contatore"></span></p></div>
          <label class="switch-riga" title="Mostra sullo schermo"><input type="checkbox" role="switch" data-voce="visibile" ${v.nascosta ? '' : 'checked'} aria-label="Mostra sullo schermo: ${esc(v.nome)}"><span class="switch" aria-hidden="true"></span></label>
        </div>
      </li>`).join('');
    $$('input', ul).forEach(preparaCampo);
  }

  function costruisciScene() {
    $('#listaScene').innerHTML = ORDINE.map(id => {
      const s = bozza.scene[id];
      return `
      <li class="scena-riga${s.attiva ? '' : ' is-spenta'}" data-scena="${id}">
        <div class="scena-riga__testa">
          <label class="switch-riga"><input type="checkbox" role="switch" data-scena-attiva="${id}" ${s.attiva ? 'checked' : ''}><span class="switch" aria-hidden="true"></span><span>${esc(nomeScena(id))}</span></label>
          <button type="button" class="link-btn" data-mostra="${id}" aria-label="Mostra ${esc(nomeScena(id))} nell'anteprima"><svg class="i" aria-hidden="true"><use href="#i-occhio"/></svg>Mostra</button>
        </div>
        <div class="durata">
          <label for="dur-${id}">Durata</label>
          <input id="dur-${id}" type="range" min="8" max="20" step="1" value="${s.durata}" data-durata="${id}" aria-valuetext="${s.durata} secondi">
          <output for="dur-${id}">${s.durata} s</output>
        </div>
      </li>`;
    }).join('');
  }

  const opzioniScene = sel => ORDINE.map(id => `<option value="${id}" ${id === sel ? 'selected' : ''}>${esc(nomeScena(id))}</option>`).join('');
  const chipsFascia = f => ORDINE.filter(id => id !== f.principale).map(id => `
    <label class="chip"><input type="checkbox" data-fascia-altra="${id}" ${(f.altre || []).includes(id) ? 'checked' : ''}><span>${esc(nomeScena(id))}</span></label>`).join('');
  function costruisciFasce() {
    $('#listaFasce').innerHTML = bozza.fasce.map(f => `
      <li class="fascia-card${f.attiva ? '' : ' is-spenta'}" data-fascia="${esc(f.id)}">
        <label class="switch-riga"><input type="checkbox" role="switch" data-fascia-attiva ${f.attiva ? 'checked' : ''}><span class="switch" aria-hidden="true"></span><span>${esc(f.nome)}</span></label>
        <div class="fascia-card__campi">
          <div class="campo-riga">
            <div class="campo" data-scroll-margine><label for="${f.id}-dalle">Dalle</label><input id="${f.id}-dalle" type="time" data-fascia-ora="dalle" value="${esc(f.dalle)}"><p class="campo__sotto"><span class="campo__errore" hidden></span></p></div>
            <div class="campo" data-scroll-margine><label for="${f.id}-alle">Alle</label><input id="${f.id}-alle" type="time" data-fascia-ora="alle" value="${esc(f.alle)}"><p class="campo__sotto"><span class="campo__errore" hidden></span></p></div>
          </div>
          <div class="campo"><label for="${f.id}-princ">Scena principale</label><select id="${f.id}-princ" data-fascia-princ>${opzioniScene(f.principale)}</select></div>
          <fieldset class="campo"><legend>Alternata a</legend><div class="chips" data-chips>${chipsFascia(f)}</div></fieldset>
        </div>
      </li>`).join('');
  }

  function costruisciAccenti() {
    $('#listaAccenti').innerHTML = C.accenti.map(a => `
      <label class="accento"><input type="radio" name="accento" value="${a.id}" ${a.id === bozza.aspetto.accento ? 'checked' : ''}><span class="accento__colore" style="--c-scuro:${a.scuro};--c-chiaro:${a.chiaro}" aria-hidden="true"></span><span>${esc(a.nome)}</span></label>`).join('');
    coloreTemi();
  }
  function coloreTemi() {
    const a = OT.accento(bozza);
    $('.tema-card--scuro .tema-card__vista').style.setProperty('--acc', a.scuro);
    $('.tema-card--chiaro .tema-card__vista').style.setProperty('--acc', a.chiaro);
  }

  function costruisciTutto() {
    riempiCampiFissi();
    costruisciGalleria();
    costruisciEventi();
    costruisciVoci('caffetteria');
    costruisciVoci('aperitivi');
    costruisciScene();
    costruisciFasce();
    costruisciAccenti();
    riassunti();
    statoModifiche();
  }

  /* ---------- Riassunti sotto il titolo di ogni sezione ---------- */
  function riassunti() {
    const r = (k, t) => { const el = $(`[data-riassunto="${k}"]`); if (el) el.textContent = t; };
    const p = bozza.promo, now = new Date();
    r('promo', !bozza.scene.promo.attiva ? 'Scena spenta' : `${p.titolo || 'Senza titolo'}${p.prezzo !== '' && !isNaN(Number(p.prezzo)) ? ' · ' + OT.euroTv(p.prezzo) : ''}`);
    const nEv = OT.eventiProssimi(bozza, now, 99).length;
    r('eventi', nEv ? `${nEv} ${nEv === 1 ? 'evento in programma' : 'eventi in programma'}${nEv > 4 ? ' · ne mostra 4' : ''}` : 'Nessun evento in programma');
    r('messaggio', bozza.messaggio.trim() || 'Nessun messaggio');
    ['caffetteria', 'aperitivi'].forEach(k => r(k, `${OT.vociVisibili(bozza[k]).length} voci visibili su ${bozza[k].length}`));
    const att = ORDINE.filter(id => bozza.scene[id].attiva).length;
    r('scene', `${att} ${att === 1 ? 'scena attiva' : 'scene attive'} su ${ORDINE.length}`);
    const fa = bozza.fasce.filter(f => f.attiva).length, ora = OT.fasciaAttiva(bozza, now);
    r('fasce', `${fa} ${fa === 1 ? 'fascia attiva' : 'fasce attive'}${ora ? ' · adesso: ' + ora.nome : ''}`);
    r('aspetto', `Tema ${bozza.aspetto.tema} · ${OT.accento(bozza).nome}`);
  }

  /* ---------- Modifiche non salvate ---------- */
  const sporco = () => JSON.stringify(bozza) !== JSON.stringify(salvati);
  function statoModifiche() {
    const s = sporco();
    const el = $('#statoModifiche');
    const testo = s ? 'Modifiche non salvate' : 'Tutto salvato';
    if (el.textContent !== testo) el.textContent = testo;
    el.classList.toggle('is-sporco', s);
    $('#btnAnnulla').disabled = !s;
  }
  addEventListener('beforeunload', e => { if (sporco()) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- Anteprima dal vivo (la TV vera, dentro un riquadro) ---------- */
  const frame = $('#tvAnteprima');
  let scenaAnteprima = null, pronta = false, tAnteprima;
  function invia() {
    if (!pronta || !frame.contentWindow) return;
    try { frame.contentWindow.postMessage({ tipo: 'anteprima', dati: bozza, scena: scenaAnteprima }, location.origin); } catch (e) { /* riquadro non pronto */ }
  }
  function programmaAnteprima() { clearTimeout(tAnteprima); tAnteprima = setTimeout(invia, 120); }
  function etichettaScena(id) {
    const el = $('#anteprimaScena');
    el.textContent = scenaAnteprima ? nomeScena(scenaAnteprima) : (id ? `Rotazione · ${nomeScena(id)}` : 'Rotazione delle scene');
  }
  function fissaScena(id) { scenaAnteprima = id || null; etichettaScena(); invia(); }
  frame.addEventListener('load', () => { pronta = true; invia(); });
  try { if (frame.contentDocument && frame.contentDocument.readyState === 'complete' && frame.contentWindow.OT) { pronta = true; } } catch (e) { /* non ancora caricato */ }
  addEventListener('message', e => {
    if (e.origin !== location.origin || e.source !== frame.contentWindow || !e.data) return;
    if (e.data.tipo === 'tv-pronta') { pronta = true; invia(); }
    if (e.data.tipo === 'scena') etichettaScena(e.data.id);
  });
  $('#btnGrande').addEventListener('click', e => {
    const box = $('#anteprima');
    const on = !box.classList.contains('is-grande');
    box.classList.toggle('is-grande', on);
    e.currentTarget.setAttribute('aria-pressed', String(on));
    e.currentTarget.textContent = on ? 'Rimpicciolisci' : 'Ingrandisci';
  });

  // aprendo una sezione, l'anteprima mostra la scena che si sta modificando
  $$('details.sez').forEach(d => d.addEventListener('toggle', () => {
    if (d.open) fissaScena(d.dataset.scena || null);
    else if (!$$('details.sez').some(x => x.open)) fissaScena(null);
  }));

  function cambiato() { riassunti(); statoModifiche(); programmaAnteprima(); }

  /* ---------- Scrittura nei campi ---------- */
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.campo) {
      scrivi(bozza, el.dataset.campo, el.value);
      if (String(el.value).trim()) errore(el, '');
    } else if (el.dataset.prezzo) {
      const v = OT.prezzoDaTesto(el.value);
      if (el.value.trim() === '' && 'vuotoOk' in el.dataset) { scrivi(bozza, el.dataset.prezzo, ''); errore(el, ''); }
      else if (!isNaN(v)) { scrivi(bozza, el.dataset.prezzo, v); errore(el, ''); }
    } else if (el.dataset.ev) {
      const card = el.closest('.ev-card');
      const ev = bozza.eventi.find(x => x.id === card.dataset.id);
      ev[el.dataset.ev] = el.value;
      if (String(el.value).trim()) errore(el, '');
      aggiornaStatiEventi();
    } else if (el.dataset.voce && el.dataset.voce !== 'visibile') {
      const riga = el.closest('.voce-riga'), lista = el.closest('[data-lista]').dataset.lista;
      const v = bozza[lista].find(x => x.id === riga.dataset.id);
      if (el.dataset.voce === 'prezzo') {
        const p = OT.prezzoDaTesto(el.value);
        if (!isNaN(p)) { v.prezzo = p; errore(el, ''); }
      } else {
        v[el.dataset.voce] = el.value;
        if (el.dataset.voce === 'nome') {
          if (el.value.trim()) errore(el, '');
          const nome = el.value.trim() || 'questa voce';
          $(`label[for="${riga.dataset.id}-prezzo"]`).textContent = `Prezzo di ${nome}`;
          $(`label[for="${riga.dataset.id}-nota"]`).textContent = `Dettaglio di ${nome}`;
          riga.querySelector('[data-voce="visibile"]').setAttribute('aria-label', `Mostra sullo schermo: ${nome}`);
        }
      }
    } else if (el.dataset.durata) {
      const id = el.dataset.durata, n = Number(el.value);
      bozza.scene[id].durata = n;
      el.setAttribute('aria-valuetext', `${n} secondi`);
      el.nextElementSibling.textContent = `${n} s`;
    } else if (el.dataset.fasciaOra) {
      const f = bozza.fasce.find(x => x.id === el.closest('.fascia-card').dataset.fascia);
      f[el.dataset.fasciaOra] = el.value;
      controllaFasce();
    } else return;
    contatore(el);
    cambiato();
  });

  // fuori dal campo: si segnala subito un prezzo scritto male
  form.addEventListener('focusout', e => {
    const el = e.target;
    if ((el.dataset.prezzo || el.dataset.voce === 'prezzo') && el.value.trim() !== '' && isNaN(OT.prezzoDaTesto(el.value))) errore(el, 'Scrivi un prezzo come 4,50');
  });

  form.addEventListener('change', e => {
    const el = e.target;
    if (el.name === 'promoFoto') bozza.promo.foto = el.value;
    else if (el.name === 'tema') bozza.aspetto.tema = el.value;
    else if (el.name === 'accento') { bozza.aspetto.accento = el.value; coloreTemi(); }
    else if (el.dataset.voce === 'visibile') {
      const riga = el.closest('.voce-riga'), lista = el.closest('[data-lista]').dataset.lista;
      const v = bozza[lista].find(x => x.id === riga.dataset.id);
      if (el.checked) delete v.nascosta; else v.nascosta = true;
      riga.classList.toggle('is-nascosta', !el.checked);
    } else if (el.dataset.scenaAttiva) {
      const id = el.dataset.scenaAttiva;
      if (!el.checked && ORDINE.filter(x => bozza.scene[x].attiva).length <= 1) {
        el.checked = true;
        avviso('Almeno una scena deve restare accesa');
        return;
      }
      bozza.scene[id].attiva = el.checked;
      el.closest('.scena-riga').classList.toggle('is-spenta', !el.checked);
    } else if ('fasciaAttiva' in el.dataset) {
      const card = el.closest('.fascia-card');
      bozza.fasce.find(x => x.id === card.dataset.fascia).attiva = el.checked;
      card.classList.toggle('is-spenta', !el.checked);
      controllaFasce();
    } else if ('fasciaPrinc' in el.dataset) {
      const card = el.closest('.fascia-card');
      const f = bozza.fasce.find(x => x.id === card.dataset.fascia);
      f.principale = el.value;
      f.altre = (f.altre || []).filter(x => x !== el.value);
      $('[data-chips]', card).innerHTML = chipsFascia(f);
    } else if (el.dataset.fasciaAltra) {
      const f = bozza.fasce.find(x => x.id === el.closest('.fascia-card').dataset.fascia);
      const id = el.dataset.fasciaAltra;
      f.altre = ORDINE.filter(x => x !== f.principale && (x === id ? el.checked : (f.altre || []).includes(x)));
    } else return;
    cambiato();
  });

  /* ---------- Pulsanti dentro le sezioni ---------- */
  form.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mostra) { fissaScena(b.dataset.mostra); avviso(`Anteprima: ${nomeScena(b.dataset.mostra)}`); return; }
    const card = b.closest('.ev-card');
    if (card && b.dataset.azione) {
      const i = bozza.eventi.findIndex(x => x.id === card.dataset.id);
      if (b.dataset.azione === 'su' && i > 0) {
        [bozza.eventi[i - 1], bozza.eventi[i]] = [bozza.eventi[i], bozza.eventi[i - 1]];
        costruisciEventi(`.ev-card:nth-child(${i}) [data-azione="${i - 1 === 0 ? 'giu' : 'su'}"]`);
      } else if (b.dataset.azione === 'giu' && i < bozza.eventi.length - 1) {
        [bozza.eventi[i + 1], bozza.eventi[i]] = [bozza.eventi[i], bozza.eventi[i + 1]];
        costruisciEventi(`.ev-card:nth-child(${i + 2}) [data-azione="${i + 1 === bozza.eventi.length - 1 ? 'su' : 'giu'}"]`);
      } else if (b.dataset.azione === 'elimina') {
        const tolto = bozza.eventi.splice(i, 1)[0];
        costruisciEventi();
        const dopo = $$('#listaEventi .ev-card [data-azione="elimina"]')[Math.min(i, bozza.eventi.length - 1)];
        (dopo || $('#btnAggiungiEvento')).focus();
        avviso('Evento eliminato', { azione: 'Annulla', durata: 6000, suAzione: () => {
          bozza.eventi.splice(i, 0, tolto); costruisciEventi(`.ev-card:nth-child(${i + 1}) [data-ev="titolo"]`); cambiato();
        } });
      }
      cambiato();
    }
  });

  $('#btnAggiungiEvento').addEventListener('click', () => {
    if (bozza.eventi.length >= (L.maxEventi || 8)) return;
    const ultimo = bozza.eventi[bozza.eventi.length - 1];
    const base = ultimo && ultimo.data && ultimo.data >= oggiIso() ? OT.daIso(ultimo.data) : new Date();
    const data = ultimo && ultimo.data >= oggiIso() ? new Date(base.getFullYear(), base.getMonth(), base.getDate() + 1) : base;
    bozza.eventi.push({ id: 'e' + Date.now().toString(36), data: OT.isoData(data), ora: '21:00', titolo: '', descrizione: '' });
    costruisciEventi(`.ev-card:last-child [data-ev="titolo"]`);
    cambiato();
  });
  $('#btnOrdinaEventi').addEventListener('click', () => {
    bozza.eventi.sort((a, b) => (a.data + a.ora).localeCompare(b.data + b.ora));
    costruisciEventi();
    cambiato();
    avviso('Eventi in ordine di data');
  });
  $('#btnSeparatore').addEventListener('click', () => {
    const t = $('#messaggio'), max = limite('messaggio');
    const ins = ' · ';
    if (t.value.length + ins.length > max) { avviso('Il messaggio è già al limite di caratteri'); return; }
    const a = t.selectionStart ?? t.value.length, b = t.selectionEnd ?? t.value.length;
    t.value = t.value.slice(0, a).replace(/\s+$/, '') + ins + t.value.slice(b).replace(/^\s+/, '');
    t.dispatchEvent(new Event('input', { bubbles: true }));
  });

  /* ---------- Controlli prima di salvare ---------- */
  function controllaFasce() {
    let ok = true;
    $$('#listaFasce [data-fascia-ora]').forEach(el => errore(el, ''));
    $$('#listaFasce .fascia-card').forEach(card => {
      const f = bozza.fasce.find(x => x.id === card.dataset.fascia);
      const msg = !f.dalle || !f.alle ? 'Scegli l\'orario' : OT.minuti(f.alle) <= OT.minuti(f.dalle) ? 'Deve finire dopo l\'inizio' : '';
      if (msg) { ok = false; errore($(`[data-fascia-ora="${f.dalle ? 'alle' : 'dalle'}"]`, card), msg); }
    });
    const attive = bozza.fasce.filter(f => f.attiva && f.dalle && f.alle);
    for (let i = 0; i < attive.length; i++) for (let j = i + 1; j < attive.length; j++) {
      const a = attive[i], b = attive[j];
      if (OT.minuti(a.dalle) < OT.minuti(b.alle) && OT.minuti(b.dalle) < OT.minuti(a.alle)) {
        ok = false;
        const card = $(`#listaFasce [data-fascia="${b.id}"]`);
        errore($('[data-fascia-ora="dalle"]', card), `Si sovrappone a ${a.nome}`);
      }
    }
    return ok;
  }
  function valida() {
    const err = [];
    const segna = (el, msg) => { errore(el, msg); err.push(el); };
    $$('[data-campo], [data-prezzo], [data-ev], [data-voce], [data-fascia-ora]', form).forEach(el => { if (el.type !== 'checkbox') errore(el, ''); });
    if (bozza.scene.promo.attiva && !String(bozza.promo.titolo).trim()) segna($('#promoTitolo'), 'Scrivi il titolo (o spegni la scena in «Scene»)');
    const pp = $('#promoPrezzo');
    if (pp.value.trim() !== '' && isNaN(OT.prezzoDaTesto(pp.value))) segna(pp, 'Scrivi un prezzo come 18 o 4,50');
    $$('#listaEventi .ev-card').forEach(card => {
      const e = bozza.eventi.find(x => x.id === card.dataset.id);
      if (!e.data) segna($('[data-ev="data"]', card), 'Scegli la data');
      if (!e.ora) segna($('[data-ev="ora"]', card), 'Scegli l\'ora');
      if (!String(e.titolo).trim()) segna($('[data-ev="titolo"]', card), 'Scrivi il titolo o elimina l\'evento');
    });
    ['caffetteria', 'aperitivi'].forEach(k => $$(`[data-lista="${k}"] .voce-riga`).forEach(riga => {
      const nome = $('[data-voce="nome"]', riga), prezzo = $('[data-voce="prezzo"]', riga);
      if (!nome.value.trim()) segna(nome, 'Scrivi il nome');
      if (isNaN(OT.prezzoDaTesto(prezzo.value))) segna(prezzo, 'Prezzo non valido');
    }));
    if (!controllaFasce()) $$('#listaFasce [aria-invalid="true"]').forEach(el => err.push(el));
    return err;
  }

  /* ---------- Salva, Annulla, Ripristina ---------- */
  $('#btnSalva').addEventListener('click', () => {
    const err = valida();
    if (err.length) {
      const primo = err[0], sez = primo.closest('details');
      if (sez && !sez.open) sez.open = true;
      requestAnimationFrame(() => primo.focus());
      avviso(err.length === 1 ? 'Controlla il campo segnato in rosso' : `Controlla i ${err.length} campi segnati in rosso`);
      return;
    }
    if (!sporco()) { avviso('Già tutto salvato: lo schermo è aggiornato', { ok: true }); return; }
    if (!OT.salva(bozza)) { avviso('Non riesco a salvare in questo browser (memoria piena o navigazione privata)'); return; }
    salvati = OT.clona(bozza);
    statoModifiche();
    avviso('Salvato, lo schermo si aggiorna', { ok: true });
  });

  $('#btnAnnulla').addEventListener('click', () => {
    bozza = OT.clona(salvati);
    costruisciTutto();
    programmaAnteprima();
    avviso('Modifiche annullate');
  });

  const dlg = $('#dlgRipristina');
  $('#btnRipristina').addEventListener('click', () => {
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else if (confirm('Ripristinare la demo? Le modifiche salvate verranno cancellate.')) ripristina();
  });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-chiudi]')) dlg.close(); });
  dlg.addEventListener('close', () => $('#btnRipristina').focus());
  $('#btnConfermaRipristino').addEventListener('click', () => { dlg.close(); ripristina(); });
  function ripristina() {
    OT.ripristina();
    salvati = OT.carica();
    bozza = OT.clona(salvati);
    costruisciTutto();
    programmaAnteprima();
    avviso('Demo ripristinata: lo schermo si aggiorna', { ok: true });
  }

  // se lo schermo o un'altra scheda del pannello salva, qui si riparte dai dati nuovi (solo se non ci sono modifiche in corso)
  addEventListener('storage', e => {
    if (e.key !== 'ottone:versione' && e.key !== null) return;
    const nuovi = OT.carica();
    if (!sporco()) { salvati = nuovi; bozza = OT.clona(nuovi); costruisciTutto(); programmaAnteprima(); }
    else salvati = nuovi;
    statoModifiche();
  });

  /* ---------- Avvio ---------- */
  costruisciTutto();
  etichettaScena();
})();
