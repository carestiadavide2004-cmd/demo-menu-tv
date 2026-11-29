/* ==========================================================================
   OTTONE · config.js
   Tutti i dati del locale e i CONTENUTI INIZIALI dello schermo stanno qui.
   Per un cliente vero si cambia solo questo file.

   Come funziona nella demo:
   - lo schermo (tv.html) mostra i "contenuti" qui sotto;
   - dal pannello (pannello.html) il titolare li modifica: le modifiche salvate
     restano nel browser (localStorage) e hanno la precedenza su questo file;
   - "Ripristina demo" nel pannello torna ai valori di questo file.
   Nella versione vera i contenuti arrivano da un pannello online e si
   aggiornano su tutte le TV del locale.
   ========================================================================== */
window.CONFIG = {

  /* ---------- Attività (DATI DI FANTASIA) ---------- */
  attivita: {
    nome: 'Ottone',
    sottotitolo: 'Caffè e cocktail · Pescara',
    indirizzo: 'Via Esempio 12, 65121 Pescara',
    telefono: '085 000 0000',
    telefonoLink: '+390850000000',
    whatsapp: '393000000000',
    instagram: '@ottone.pescara',          // profilo di fantasia
    urlSito: 'https://carestiadavide2004-cmd.github.io/demo-menu-tv/'
  },

  /* ---------- Dati legali (segnaposto da sostituire) ---------- */
  legale: {
    ragioneSociale: 'Nome attività S.r.l.',
    piva: '00000000000',
    sede: 'Sede legale di esempio, Pescara',
    emailPrivacy: 'privacy@esempio.it',
    aggiornamentoPrivacy: '29 novembre 2026'
  },

  demo: true, // true = mostra le etichette "Progetto dimostrativo"

  /* ---------- Orari di apertura ----------
     Per ogni giorno (0 = domenica … 6 = sabato): [apertura, chiusura].
     Se la chiusura è "prima" dell'apertura vuol dire dopo mezzanotte (es. '01:30').
     Per un giorno di chiusura scrivere null. */
  orari: {
    0: ['07:30', '24:00'],
    1: ['06:30', '24:00'],
    2: ['06:30', '24:00'],
    3: ['06:30', '24:00'],
    4: ['06:30', '24:00'],
    5: ['06:30', '01:30'],
    6: ['07:00', '01:30']
  },

  /* ---------- Indirizzi dei QR sullo schermo ---------- */
  qr: {
    menu: 'https://carestiadavide2004-cmd.github.io/demo-menu-tv/menu.html',
    // Nella demo il profilo Instagram non esiste: il QR porta alla sezione "Seguici" del menù.
    // Per un cliente vero: 'https://www.instagram.com/nomeprofilo/'
    social: 'https://carestiadavide2004-cmd.github.io/demo-menu-tv/menu.html#seguici'
  },

  /* ---------- Limiti di caratteri (evitano testi troppo lunghi sulla TV) ---------- */
  limiti: {
    promoTitolo: 40, promoSottotitolo: 80, promoNota: 18,
    messaggio: 140,
    eventoTitolo: 34, eventoDescrizione: 60,
    voceNome: 30, voceNota: 32,
    maxEventi: 8
  },

  /* ---------- Foto incluse nel sito, tra cui scegliere la promozione ---------- */
  galleria: [
    { id: 'tagliere', nome: 'Tagliere e calici', pos: '50% 60%' },
    { id: 'cocktail-bancone', nome: 'Cocktail al bancone', pos: '50% 55%' },
    { id: 'cornetto-cappuccino', nome: 'Cappuccino e cornetto', pos: '40% 40%' },
    { id: 'espresso', nome: 'Espresso', pos: '60% 50%' },
    { id: 'club-sandwich', nome: 'Club sandwich', pos: '55% 50%' },
    { id: 'cannoli', nome: 'Cannoli', pos: '50% 50%' }
  ],

  /* ---------- Colori d'accento proposti (tono per tema scuro / per tema chiaro) ---------- */
  accenti: [
    { id: 'ottone', nome: 'Ottone', scuro: '#D6B26E', chiaro: '#7B5B1F' },
    { id: 'salvia', nome: 'Salvia', scuro: '#A8C49C', chiaro: '#3D6146' },
    { id: 'vermut', nome: 'Vermut', scuro: '#EE907C', chiaro: '#9E3324' },
    { id: 'petrolio', nome: 'Petrolio', scuro: '#7CC3CC', chiaro: '#1D5E67' },
    { id: 'cipria', nome: 'Cipria', scuro: '#E9B4BB', chiaro: '#8D3E4E' }
  ],

  /* ---------- Nomi delle scene (l'ordine è quello della rotazione normale) ---------- */
  nomiScene: {
    caffetteria: 'Menù caffetteria',
    aperitivi: 'Aperitivi e cocktail',
    promo: 'Promozione del giorno',
    eventi: 'Eventi della settimana',
    qr: 'QR del menù completo',
    social: 'Seguici sui social'
  },

  /* ==========================================================================
     CONTENUTI INIZIALI DELLO SCHERMO (modificabili dal pannello)
     ========================================================================== */
  contenuti: {

    promo: {
      titolo: 'Tagliere Ottone per due',
      sottotitolo: "Salumi e formaggi d'Abruzzo, pane caldo e due calici di Pecorino",
      prezzo: 18,
      nota: 'per due persone',
      foto: 'tagliere'
    },

    /* Eventi: "traGiorni" = fra quanti giorni da oggi (così la demo resta sempre attuale).
       Quando il titolare salva dal pannello, diventano date vere. */
    eventi: [
      { id: 'e1', traGiorni: 0, ora: '21:30', titolo: 'Jazz al bancone', descrizione: 'Trio dal vivo, ingresso libero' },
      { id: 'e2', traGiorni: 2, ora: '19:00', titolo: 'Degustazione di Pecorino', descrizione: 'Tre calici e assaggi, 15 €' },
      { id: 'e3', traGiorni: 4, ora: '18:30', titolo: 'Aperitivo con dj set', descrizione: 'Vinili soul e funk fino alle 22' },
      { id: 'e4', traGiorni: 6, ora: '11:00', titolo: 'Brunch della domenica', descrizione: 'Su prenotazione, anche vegetariano' }
    ],

    messaggio: 'Stasera musica dal vivo dalle 21:30 · Chiedi il tagliere del giorno · Prenota il tuo tavolo al banco o allo 085 000 0000',

    caffetteria: [
      { id: 'c1', nome: 'Espresso', nota: '', prezzo: 1.2 },
      { id: 'c2', nome: 'Macchiato', nota: 'caldo o freddo', prezzo: 1.3 },
      { id: 'c3', nome: 'Cappuccino', nota: "anche con latte d'avena", prezzo: 1.6 },
      { id: 'c4', nome: 'Marocchino', nota: 'cacao, caffè e schiuma', prezzo: 1.8 },
      { id: 'c5', nome: 'Orzo o ginseng', nota: 'in tazza piccola o grande', prezzo: 1.5 },
      { id: 'c6', nome: 'Cioccolata calda', nota: 'con panna +0,50 €', prezzo: 3 },
      { id: 'c7', nome: 'Spremuta d\'arancia', nota: 'arance di Sicilia', prezzo: 3.5 },
      { id: 'c8', nome: 'Cornetto', nota: 'vuoto, crema, albicocca', prezzo: 1.4 },
      { id: 'c9', nome: 'Cornetto al pistacchio', nota: 'farcito al momento', prezzo: 1.9 },
      { id: 'c10', nome: 'Bocconotto abruzzese', nota: 'cioccolato e mandorle', prezzo: 2 },
      { id: 'c11', nome: 'Tè e infusi', nota: 'otto miscele in foglia', prezzo: 2.5, nascosta: true },
      { id: 'c12', nome: 'Centrifuga del giorno', nota: 'frutta e verdura di stagione', prezzo: 4.5, nascosta: true }
    ],

    aperitivi: [
      { id: 'a1', nome: 'Spritz', nota: 'prosecco, bitter all\'arancia, soda', prezzo: 6 },
      { id: 'a2', nome: 'Hugo', nota: 'sambuco, menta e bollicine', prezzo: 6.5, nascosta: true },
      { id: 'a3', nome: 'Negroni', nota: 'gin, vermut rosso, bitter', prezzo: 8 },
      { id: 'a4', nome: 'Gin tonic', nota: 'gin d\'Abruzzo e tonica', prezzo: 8 },
      { id: 'a5', nome: 'Calice di Pecorino', nota: 'bianco fresco delle colline', prezzo: 5 },
      { id: 'a6', nome: 'Analcolico della casa', nota: 'pompelmo rosa e rosmarino', prezzo: 5 },
      { id: 'a7', nome: 'Americano', nota: 'vermut, bitter e soda', prezzo: 7, nascosta: true },
      { id: 'a8', nome: 'Calice di Montepulciano', nota: 'rosso morbido', prezzo: 5.5, nascosta: true }
    ],

    /* Scene: attiva sì/no e durata in secondi (da 8 a 20) */
    scene: {
      caffetteria: { attiva: true, durata: 15 },
      aperitivi: { attiva: true, durata: 15 },
      promo: { attiva: true, durata: 12 },
      eventi: { attiva: true, durata: 12 },
      qr: { attiva: true, durata: 10 },
      social: { attiva: true, durata: 10 }
    },

    /* Fasce orarie: nella fascia la scena "principale" torna una volta sì e una no,
       alternata alle "altre". Fuori fascia girano tutte le scene attive. */
    fasce: [
      { id: 'colazione', nome: 'Colazione', attiva: true, dalle: '06:00', alle: '11:00', principale: 'caffetteria', altre: ['promo', 'qr', 'social'] },
      { id: 'pranzo', nome: 'Pranzo', attiva: true, dalle: '11:00', alle: '15:00', principale: 'promo', altre: ['caffetteria', 'eventi', 'qr'] },
      { id: 'aperitivo', nome: 'Aperitivo', attiva: true, dalle: '17:00', alle: '21:00', principale: 'aperitivi', altre: ['promo', 'eventi', 'social'] }
    ],

    aspetto: { tema: 'scuro', accento: 'ottone' }
  }
};
