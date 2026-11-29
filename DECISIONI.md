# Decisioni prese — Progetto 2 · Menù sulla TV (Ottone)

## Nome
- Candidati: **Ottone**, **Bruma**, **Notturno**. Ricerca web: nessuno dei tre esiste a Pescara o in Abruzzo.
- Scelto **Ottone** (caffè e cocktail): breve, elegante, richiama i banconi in ottone. Logo: "Ottone." in Instrument Serif corsivo con il punto color ottone.

## Come funziona la demo
- **localStorage**: i contenuti salvati dal pannello restano nel browser (chiave `ottone:`). Lo schermo li legge con l'evento `storage` (subito) e con un controllo ogni 30 secondi. Nella versione vera arriveranno da un pannello online e si aggiorneranno su tutte le TV. Lo dice anche la nota in cima al pannello.
- Pagina in più **menu.html**: è la destinazione dei QR dello schermo (menù completo sul telefono del cliente, con promo, eventi, "Seguici", chiamata e WhatsApp con messaggio già scritto). Legge gli stessi dati dello schermo.
- QR dei social: il profilo Instagram è di fantasia, quindi nella demo porta a menu.html#seguici.
- Eventi di esempio con date relative a oggi ("traGiorni" in config.js), così la demo non scade mai. Per questo nessun titolo nomina un giorno della settimana ("Brunch abruzzese", non "Brunch della domenica").
- Orari: bar aperto 7 giorni su 7, venerdì e sabato fino all'01:30 (la chiusura dopo mezzanotte è gestita).

## Schermo TV
- Fasce orarie: nella fascia la scena principale si alterna alle altre (es. colazione: caffetteria, promo, caffetteria, QR…). Fuori fascia girano tutte le scene attive. Le fasce non possono sovrapporsi (il pannello lo impedisce).
- Almeno una scena resta sempre accesa (il pannello non lascia spegnere l'ultima).
- Testi che si adattano: titoli e prezzi rimpiccioliscono fino a un minimo, poi vanno a capo e, oltre il limite di righe, si tagliano con i puntini. Le liste (caffetteria, aperitivi) prima rimpiccioliscono, poi nascondono i dettagli sotto i nomi se le voci sono troppe.
- Aperitivi: di base ne sono visibili 5 su 8 (Hugo e altri due nascosti), così la scena respira e si vede come funziona "nascondi voce". In caffetteria 2 voci su 12 sono nascoste per lo stesso motivo.
- Dettagli delle voci ("prosecco, bitter, soda") modificabili dal pannello, massimo 32 caratteri.
- Prezzo della promozione scritto "18 €" (senza centesimi se intero: più leggibile nel bollino). Le voci dei listini hanno sempre i centesimi ("6,00 €").
- Cambio di tema o colore: dissolvenza completa invece di una transizione dei colori (più pulita su TV lente).
- Su tv.html le foto non sono "lazy": servono tutte per la rotazione e così non compaiono vuote al cambio scena.
- Nell'anteprima del pannello il Ken Burns è spento (risparmia batteria sul telefono e non distrae).
- Foto Pexels 4552170 scartata dopo il controllo: aveva un logo visibile.

## Senza internet (service worker)
- sw.js gestisce SOLO tv.html (scope `tv.html`): le altre pagine si caricano sempre fresche.
- Foto e caratteri: prima dalla cache. Pagina, script e dati: dalla cache e intanto si aggiornano in sottofondo.
- Per pubblicare una modifica importante dello schermo cambiare `VERSIONE` in sw.js: le TV scaricano i file nuovi e cancellano i vecchi.
- Lo schermo si ricarica da solo ogni notte alle 4:00.

## Conflitti tra il brief e le regole generali (vince il brief)
- Nessun "Sito realizzato da…" nel footer (il brief lo vieta).
- Niente GSAP da CDN: il brief chiede zero richieste esterne, quindi animazioni in CSS e poche righe di JavaScript.
- Foto in tre misure (640/1280/1920) come chiede il brief.
- Il pannello non invia dati a nessun server: in cima al modulo c'è la nota sul salvataggio nel browser (al posto della frase per i moduli di contatto) e nel footer il link alla privacy.

## Altro
- Font: Instrument Serif + Instrument Sans, scaricati in fonts/ (licenza OFL).
- Le immagini delle scene in index.html (assets/img/schermate) sono screenshot dello schermo vero, fatti con i contenuti di esempio.
- Nell'intestazione del pannello, sotto i 480px, il badge dice "Demo" (per stare in una riga); nel footer resta "Progetto dimostrativo".

## Numero di telefono e WhatsApp (aggiornamento)
- Telefono e WhatsApp usano il numero vero 324 080 6426 (config.js: `telefono`, `telefonoLink`, `whatsapp`), anche nel messaggio scorrevole ("…al banco o al 324 080 6426").
- Le schermate delle scene (assets/img/schermate) e l'anteprima social sono state rifatte: prima nel messaggio scorrevole si vedeva il numero finto.
- Se nel browser c'era un messaggio salvato dal pannello con il vecchio numero, al caricamento prende da solo quello di config.js (dati.js → normalizza).
