/* OTTONE · dati.js — funzioni comuni a schermo, pannello e sito:
   lettura/salvataggio dei contenuti, formati, orari, fasce ed eventi. */
(function () {
  'use strict';
  const C = window.CONFIG;
  const PREFISSO = 'ottone:';

  /* ---------- Memoria del browser (sempre dentro try/catch) ---------- */
  const memoria = {
    leggi(k) { try { const v = localStorage.getItem(PREFISSO + k); return v === null ? null : JSON.parse(v); } catch (e) { return null; } },
    scrivi(k, v) { try { localStorage.setItem(PREFISSO + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    togli(k) { try { localStorage.removeItem(PREFISSO + k); return true; } catch (e) { return false; } },
    svuotaTutto() {
      try { Object.keys(localStorage).filter(k => k.indexOf(PREFISSO) === 0).forEach(k => localStorage.removeItem(k)); return true; } catch (e) { return false; }
    }
  };

  const clona = o => JSON.parse(JSON.stringify(o));
  const pad = n => String(n).padStart(2, '0');
  const isoData = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const daIso = s => { const [y, m, g] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, g || 1); };
  const minuti = s => { if (!s) return 0; const [h, m] = String(s).split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const hhmm = m => { m = ((m % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
  const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const maiuscola = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Prezzi ---------- */
  const euro = n => (Math.round(Number(n) * 100) / 100).toFixed(2).replace('.', ',') + ' €';
  // sulla TV: "18 €" se il prezzo è tondo, altrimenti "4,50 €"
  const euroTv = n => { const v = Math.round(Number(n) * 100) / 100; return (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ',')) + ' €'; };
  // "4,50" "4.5" "4,50 €" -> 4.5 ; testo non valido -> NaN
  function prezzoDaTesto(t) {
    const s = String(t == null ? '' : t).replace(/€/g, '').replace(/\s/g, '').replace(',', '.');
    if (!/^\d{1,3}(\.\d{1,2})?$/.test(s)) return NaN;
    return Number(s);
  }
  const prezzoInCampo = n => (n === '' || n == null || isNaN(n)) ? '' : (Number.isInteger(Number(n)) ? String(Number(n)) : Number(n).toFixed(2).replace('.', ','));

  /* ---------- Contenuti: valori iniziali e salvati ---------- */
  function predefiniti(oggi) {
    const d = clona(C.contenuti);
    const base = oggi ? new Date(oggi) : new Date();
    d.eventi = d.eventi.map(e => {
      const g = new Date(base.getFullYear(), base.getMonth(), base.getDate() + (e.traGiorni || 0));
      const ev = { id: e.id, data: isoData(g), ora: e.ora, titolo: e.titolo, descrizione: e.descrizione };
      return ev;
    });
    return d;
  }

  // completa i dati salvati con eventuali parti mancanti (es. dopo un aggiornamento del sito)
  function normalizza(d, oggi) {
    const p = predefiniti(oggi);
    if (!d || typeof d !== 'object') return p;
    const out = Object.assign({}, p, d);
    out.promo = Object.assign({}, p.promo, d.promo || {});
    out.aspetto = Object.assign({}, p.aspetto, d.aspetto || {});
    out.scene = {};
    Object.keys(p.scene).forEach(k => {
      const s = Object.assign({}, p.scene[k], (d.scene || {})[k] || {});
      s.durata = Math.min(20, Math.max(8, Math.round(Number(s.durata) || p.scene[k].durata)));
      s.attiva = s.attiva !== false;
      out.scene[k] = s;
    });
    ['eventi', 'caffetteria', 'aperitivi', 'fasce'].forEach(k => { if (!Array.isArray(out[k])) out[k] = p[k]; });
    if (typeof out.messaggio !== 'string') out.messaggio = p.messaggio;
    // un messaggio salvato con il vecchio numero di esempio prende quello di config.js
    out.messaggio = out.messaggio.split('allo 085 000 0000').join('al ' + C.attivita.telefono).split('085 000 0000').join(C.attivita.telefono);
    if (!C.accenti.some(a => a.id === out.aspetto.accento)) out.aspetto.accento = p.aspetto.accento;
    if (out.aspetto.tema !== 'chiaro') out.aspetto.tema = 'scuro';
    if (!C.galleria.some(g => g.id === out.promo.foto)) out.promo.foto = p.promo.foto;
    return out;
  }

  const carica = oggi => normalizza(memoria.leggi('dati'), oggi);
  const haSalvati = () => memoria.leggi('dati') !== null;
  function salva(d) {
    const ok = memoria.scrivi('dati', d);
    if (ok) memoria.scrivi('versione', Date.now());
    return ok;
  }
  function ripristina() {
    const ok = memoria.togli('dati');
    memoria.scrivi('versione', Date.now());
    return ok;
  }
  const versione = () => memoria.leggi('versione') || 0;

  /* ---------- Aspetto ---------- */
  function accento(d) { return C.accenti.find(a => a.id === d.aspetto.accento) || C.accenti[0]; }
  function applicaAspetto(d, el) {
    el = el || document.documentElement;
    const a = accento(d);
    el.setAttribute('data-tema', d.aspetto.tema);
    el.style.setProperty('--accento', d.aspetto.tema === 'chiaro' ? a.chiaro : a.scuro);
    el.style.setProperty('--accento-luce', a.scuro); // accento su foto e su fondi scuri
  }

  /* ---------- Orari di apertura ---------- */
  function intervallo(g) {
    const o = C.orari[g];
    if (!o) return null;
    const a = minuti(o[0]);
    let c = minuti(o[1]);
    if (c <= a) c += 1440; // chiude dopo mezzanotte
    return [a, c];
  }
  const testoOra = m => (m % 1440 === 0) ? 'mezzanotte' : hhmm(m);
  function statoApertura(now) {
    const g = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    const ieri = intervallo((g + 6) % 7);
    if (ieri && ieri[1] > 1440 && m < ieri[1] - 1440) return { aperto: true, chiude: ieri[1] - 1440 };
    const oggi = intervallo(g);
    if (oggi && m >= oggi[0] && m < oggi[1]) return { aperto: true, chiude: oggi[1] };
    if (oggi && m < oggi[0]) return { aperto: false, apre: oggi[0], quando: 'oggi' };
    for (let i = 1; i <= 7; i++) {
      const x = intervallo((g + i) % 7);
      if (x) return { aperto: false, apre: x[0], quando: i === 1 ? 'domani' : GIORNI[(g + i) % 7] };
    }
    return { aperto: false };
  }
  function testoApertura(now) {
    const s = statoApertura(now);
    if (s.aperto) return s.chiude % 1440 === 0 ? 'Aperto fino a mezzanotte' : `Aperto fino alle ${testoOra(s.chiude)}`;
    if (s.apre == null) return 'Chiuso';
    return s.quando === 'oggi' ? `Apriamo alle ${hhmm(s.apre)}` : `Riapriamo ${s.quando} alle ${hhmm(s.apre)}`;
  }

  /* ---------- Fasce orarie ---------- */
  function fasciaAttiva(d, now) {
    const m = now.getHours() * 60 + now.getMinutes();
    return (d.fasce || []).find(f => f.attiva && minuti(f.dalle) <= m && m < minuti(f.alle)) || null;
  }

  /* ---------- Eventi ---------- */
  function etichettaGiorno(iso, now) {
    const g = daIso(iso);
    const oggi = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diff = Math.round((g - oggi) / 86400000);
    if (diff === 0) return 'Oggi';
    if (diff === 1) return 'Domani';
    return maiuscola(GIORNI[g.getDay()]);
  }
  function eventiProssimi(d, now, max) {
    const oggi = isoData(now);
    return (d.eventi || []).filter(e => e.data && e.titolo && e.data >= oggi).slice(0, max || 4);
  }

  /* ---------- Voci visibili ---------- */
  const vociVisibili = lista => (lista || []).filter(v => !v.nascosta && v.nome && !isNaN(Number(v.prezzo)));

  window.OT = {
    C, memoria, clona, pad, isoData, daIso, minuti, hhmm, GIORNI, MESI, maiuscola, esc,
    euro, euroTv, prezzoDaTesto, prezzoInCampo,
    predefiniti, normalizza, carica, haSalvati, salva, ripristina, versione,
    accento, applicaAspetto, statoApertura, testoApertura, fasciaAttiva, etichettaGiorno, eventiProssimi, vociVisibili
  };
})();
