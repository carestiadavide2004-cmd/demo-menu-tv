# Decisioni prese — Progetto 2 · Menù sulla TV (Ottone)

## Nome
- Candidati: **Ottone**, **Bruma**, **Notturno**. Ricerca web: nessuno dei tre esiste a Pescara o in Abruzzo.
- Scelto **Ottone** (caffè e cocktail): breve, elegante, richiama i banconi in ottone. Logo: "Ottone." in Instrument Serif corsivo con il punto color ottone.

## Scelte già fatte
- Demo: i contenuti salvati dal pannello restano nel browser (localStorage, chiavi `ottone:`). Nella versione vera arriveranno da un pannello online e si aggiorneranno su tutte le TV.
- Eventi di esempio con date relative a oggi ("traGiorni" in config.js), così la demo non scade mai.
- QR dei social: il profilo Instagram è di fantasia, quindi nella demo porta alla sezione "Seguici" del menù (menu.html#seguici).
- Fasce orarie: nella fascia la scena principale si alterna alle altre (es. colazione: caffetteria, promo, caffetteria, QR…). Fuori fascia girano tutte le scene attive.
- Su tv.html le foto non sono "lazy": servono tutte per la rotazione e così non compaiono vuote al cambio scena.
- Font: Instrument Serif + Instrument Sans, scaricati in fonts/.
