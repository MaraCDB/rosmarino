# Ristorante Rosmarino

Coltiva l'orto, fai la spesa e cucina per i tuoi clienti insieme a Nonna Regina! Un gioco di cucina per bambini che sanno leggere.

Indirizzo: https://lab.maramelchiori.it/rosmarino/

## Che cosa c'è

- Cinque luoghi: la **sala** con i clienti e le loro ordinazioni, l'**orto**, le **botteghe** (alimentari, forno, casalinghi, e la libreria con quattro libri che insegnano ognuno una ricetta), la **dispensa** e la **collezione**.
- Quindici ricette vere, da preparare passo dopo passo: si versa, si taglia, si mescola girando, si impiatta. Tre gradi: Aiutante, Cuoco e Chef.
- Cinque clienti affezionati, ricordi, stelle, trofei e un ricettario da riempire.
- Un cuoco o una cuoca con nome e aspetto a scelta.
- Se le monete non bastano, Nonna Regina ne presta qualcuna: non si resta mai bloccati.

## Come si vede

- **Telefono e tablet:** a tutto schermo, in piedi o di lato. Si può aggiungere alla schermata Home.
- **Computer:** in un finto telefono o in una console con croce, A e B, a scelta con i pulsanti in alto a destra. Si gioca anche con la tastiera.
- **Dentro un'altra pagina:** con `#incorporato` nell'indirizzo il gioco è senza cornice e non salva la copia per l'uso senza rete.
- **Senza rete:** dopo la prima apertura il gioco funziona anche senza connessione.

Nessun account, nessuna pubblicità, nessun dato inviato. I salvataggi stanno nel browser, sotto la chiave `rosmarino-v1`; la cornice scelta sta sotto `rosmarino.frame`.

## Struttura

| Percorso | Contenuto |
|---|---|
| `site/index.html`, `site/style.css` | pagina e stili |
| `site/data.js` | ricette, piante, botteghe, clienti, trofei |
| `site/rules.js` | regole del gioco, senza pagina né orologio |
| `site/save.js` | lettura, riparazione e scrittura dei salvataggi |
| `site/game.js` | avvio, azioni e cambio di schermata |
| `site/screens/` | una schermata per file; in `words.js` le frasi comuni |
| `site/art/` | disegni: luoghi, persone, cibi, cucina, album |
| `site/device.js`, `site/frame.js` | cornici, tasti, forma dello schermo |
| `site/sw.js` | uso senza rete |
| `site/manifest.webmanifest`, `site/icons/` | installazione sul telefono e icone |
| `assets/` | logo, logo quadrato per la scheda del Lab, sorgente delle icone |
| `boards/` | tavole con tutti i disegni |
| `reference/` | prima versione del gioco, usata per i confronti |
| `test/` | prove automatiche |
| `publish.json` | scheda per lo scaffale del Lab |

È un sito statico, senza build. Il gioco non ha dipendenze: quelle in `package.json` servono solo a ESLint.

## Provarlo in locale

```
npm start
```

Il gioco si apre su http://localhost:5180. Servono i file da un server: aprendo `index.html` con un doppio clic i moduli non si caricano.

Il browser tiene la copia per l'uso senza rete anche in locale: dopo una modifica continua a mostrare la versione vecchia, finché non cambia `CACHE` in `site/sw.js`. Per vedere subito le modifiche, negli strumenti del browser attivare "Bypass for network" (Application, Service workers).

Prove e controllo del codice:

```
npm install
npm test
npm run lint
```

## Salvataggi

Le partite già salvate devono aprirsi sempre, quindi:

- i campi e i codici si aggiungono, non si rinominano e non si tolgono mai (per esempio `pomodori` e `spaghetti` in `site/data.js`, `coins` e `made` in `site/save.js`);
- la chiave `rosmarino-v1` non cambia;
- un campo nuovo ha sempre un valore iniziale in `createState`, così le partite vecchie si aprono lo stesso.

## Pubblicare

Ogni push su `main` va online da solo in circa 2 minuti. A ogni pubblicazione che cambia qualcosa in `site/`:

1. **obbligatorio:** aumentare il numero in `CACHE` in `site/sw.js` (`rosmarino-1`, poi `rosmarino-2`, e così via), lasciando il prefisso `rosmarino-`. Senza questo passo chi ha già giocato resta alla versione vecchia;
2. se si aggiunge, si toglie o si rinomina un file, aggiornare anche l'elenco `FILES` nello stesso file (`npm test` avvisa se manca qualcosa).

Con il numero nuovo, chi ha già giocato riceve la versione nuova da solo: la prima apertura con la rete la scarica tutta intera, quella dopo la mostra. Se lo scaricamento si interrompe, il gioco continua con la versione vecchia e riprova a un'altra apertura. Non serve cancellare niente e le partite restano.

Per togliere l'etichetta "in sviluppo" dallo scaffale: `"inDevelopment": false` in `publish.json`.

## Caratteri

Bagel Fat One e Lexend, licenza SIL Open Font License 1.1 (testi in `site/font/`).
