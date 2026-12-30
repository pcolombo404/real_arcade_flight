# Real Arcade Flight — il gioco dell'aereo

Gioco in un file HTML solo (three.js r128 incorporato, stile illustrato), con il telefono
che fa da cloche. Pubblicato su un sito Firebase Hosting tutto suo, **gioco.tuijo.app**,
dentro il progetto Firebase di TuyJo (`youandme-b3b4c`) ma separato dal sito tuijo.app.

## Com'è fatta la repo

| Cartella | Cosa c'è |
|---|---|
| `public/` | La versione pubblicabile: `index.html` (il gioco) e `cloche.html` (la pagina del telefono), `snowboard.html` (la discesa in snowboard). Si rifà con `build.sh`, non si tocca a mano. |
| `sorgenti/gioco/` | `game.js` (il gioco: decollo, montagna, città, traforo, atterraggio), `head.html`, `three.js` r128, `illustra_gioco.py` (stile illustrato), `fredoka.woff2`. |
| `sorgenti/alpi/` | Seconda missione, le Alpi d'inverno. Si cambia qui, non in game.js (vedi `LEGGIMI.txt`). `prove/` = scene di prova delle proposte. |
| `sorgenti/barcellona/` | In macchina per Barcellona: pagina a parte (`public/barcellona.html`), con la mappa vera della città (vedi `LEGGIMI.txt`). |
| `sorgenti/villaggio/` | Quadro extra "villaggio del mago" (solo da Impostazioni). Si cambia qui (vedi `LEGGIMI.txt`). |
| `sorgenti/cloche/` | Telefono come cloche (PeerJS + QR): `innesta_cloche.py` e i pezzi che innesta. |
| `sorgenti/note/` | Note allo schianto, per aereo e snowboard: il gioco si ferma e chiede cosa cambiare. Sul sito si accendono da Impostazioni o aprendo la pagina con `#note`; restano nel browser e si copiano con un pulsante. Nell'artefatto "Gioco dell'aereo con le note" vanno nel suo database (collezione `schianti`). |
| `sorgenti/kit/` | Script che estraggono i pezzi dal Downtown City MegaKit (lo zip non è nella repo) e prove di strada. |
| `strumenti/editor/` | Lavagna del percorso (`index.html`), `estrai.js` (legge il percorso dal gioco con Playwright) e l'archivio delle modifiche già applicate. |
| `strumenti/ritocchi-gia-applicati/` | Script di grafica e della città già applicati ai sorgenti: tenuti come storia, **non rilanciarli**. |
| `strumenti/pubblica/` | Script che collega GitHub a Firebase per la pubblicazione automatica (una volta sola). |
| `sorgenti/snowboard/` | L'ultimo quadro: la discesa in snowboard dal rifugio a Barcellona, plaça Catalunya. Pagina a parte (`public/snowboard.html`) che si carica dopo l'atterraggio delle Alpi o da Impostazioni (vedi `LEGGIMI.txt`). |

## Rifare il gioco

```sh
sh build.sh
```

Serve solo `python3`. Catena: `game.js` + `head.html` → villaggio → Alpi → three.js → stile illustrato → cloche → note allo schianto.
Il risultato va in `public/`. Il commit include sempre anche `public/`, così quello che è su `main` è quello che si pubblica.

## Pubblicare

Automatico: quando `public/` cambia su `main`, GitHub Actions (`.github/workflows/pubblica.yml`) pubblica il gioco
su https://gioco.tuijo.app. L'esito si vede nella scheda **Actions** della repo, da dove si può anche rilanciare.

Non ci sono chiavi: Google accetta solo il ramo `main` di questa repo. Il collegamento si prepara una volta sola
in Google Cloud Shell con `strumenti/pubblica/prepara_firebase.sh` (fatto il 2026-12-28).

A mano, se serve: `firebase deploy --only hosting:gioco`.

`firebase.json` qui dentro contiene **solo** il sito del gioco: niente regole, funzioni, Firestore o Storage,
e il target `gioco` punta solo al sito `tuijo-gioco`. Il deploy del gioco non può toccare tuijo.app,
e il deploy di TuyJo (che pubblica il sito `youandme-b3b4c`) non tocca il gioco.

## Crediti

Vedi [CREDITI.md](CREDITI.md).
