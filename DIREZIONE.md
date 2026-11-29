# Direzione artistica — Ottone · caffè e cocktail (Progetto 2: menù sulla TV)

## In una frase
Un lounge bar della riviera di sera: fondo verde notte, avorio e dettagli in ottone. La TV sembra la carta di un bar elegante, non uno schermo pubblicitario.

## Firma
- Logo "Ottone." in corsivo con il punto in ottone (il punto torna come elemento grafico: separatori del messaggio scorrevole, bollino del prezzo).
- Filetti sottili color ottone e puntini di guida tra nome e prezzo, come nelle carte stampate.
- Prezzo della promozione in un grande bollino tondo.

## Palette (contrasti misurati, WCAG AA)
| Ruolo | Tema scuro (predefinito) | Tema chiaro |
|---|---|---|
| Fondo | `#0F1412` verde notte | `#F3EEE5` avorio |
| Superficie | `#171D1A` | `#FBF8F2` |
| Testo | `#F2ECE2` — 15,8:1 | `#1A1A17` — 15,1:1 |
| Testo secondario | `#B5AEA2` — 8,5:1 | `#5C574E` — 6,2:1 |

Colori d'accento (5, scelti dal pannello). Sul tema scuro si usa il tono chiaro, sul tema chiaro il tono scuro:
| Accento | Su scuro | Su chiaro |
|---|---|---|
| Ottone (predefinito) | `#D6B26E` — 9,3:1 | `#7B5B1F` — 5,4:1 |
| Salvia | `#A8C49C` — 9,8:1 | `#3D6146` — 6,1:1 |
| Vermut | `#EE907C` — 7,9:1 | `#9E3324` — 6,2:1 |
| Petrolio | `#7CC3CC` — 9,3:1 | `#1D5E67` — 6,4:1 |
| Cipria | `#E9B4BB` — 10,4:1 | `#8D3E4E` — 6,2:1 |

Sulle foto il testo è sempre avorio su una velatura scura (almeno 7:1 nella zona del testo).

## Caratteri (nella cartella fonts/, woff2)
- **Instrument Serif** (normale e corsivo): titoli, nomi delle scene, logo. Mai sotto i 56px sulla TV.
- **Instrument Sans** (variabile): voci, prezzi (cifre tabellari), testi del pannello e del sito.

## TV (tv.html)
- Progettata a 1920×1080 e scalata in proporzione. Margini di sicurezza 5%: 96px ai lati, 54px sopra e sotto. Nessun testo fuori da quest'area.
- Dimensioni minime da 4 metri: titoli 96–150px, voci e prezzi 44–52px, testi secondari 32px, striscia in basso 36px.
- Ogni titolo ha un massimo di righe: si riduce la grandezza fino a un minimo, poi si taglia con i puntini.
- Contrasto altissimo: testo principale oltre 15:1.

## Spaziature
Scala 8 / 16 / 24 / 32 / 48 / 64 / 96. Sul sito sezioni da 72px (telefono) a 128px (computer). Raggi: 14px campi e card, 24px riquadri grandi, tondo per pulsanti e bollini.

## Movimento
- Solo transform, opacity e clip-path.
- Cambio scena: dissolvenza di 1,2 s con un leggero movimento (24px). Mai lampi o cambi più veloci di 0,6 s.
- Foto: Ken Burns lentissimo (ingrandimento dall'1,00 all'1,08 in tutta la durata della scena).
- Striscia in basso: scorrimento continuo a velocità costante (translate3d).
- Protezione dello schermo: spostamento di pochi pixel ogni 4 minuti, con transizione di 3 s (invisibile).
- prefers-reduced-motion: niente Ken Burns né movimento, solo dissolvenze; la striscia resta ferma.

## Pannello (telefono)
Chiaro e pulito, campi da 16px, aree di tocco da 48px, sezioni a fisarmonica. L'anteprima della TV resta in alto mentre si scrive.
