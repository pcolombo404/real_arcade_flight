# Real Arcade Flight — il gioco dell'aereo

Gioco in un file HTML solo (three.js r128 incorporato, stile illustrato), con il telefono
che fa da cloche. Pubblicato su un sito Firebase Hosting tutto suo, **gioco.tuijo.app**,
dentro il progetto Firebase di TuyJo (`youandme-b3b4c`) ma separato dal sito tuijo.app.

## Com'è fatta la repo

| Cartella | Cosa c'è |
|---|---|
| `public/` | La versione pubblicabile: `index.html` (il gioco) e `cloche.html` (la pagina del telefono). Si rifà con `build.sh`, non si tocca a mano. |
| `sorgenti/gioco/` | `game.js` (il gioco: decollo, montagna, città, traforo, atterraggio), `head.html`, `three.js` r128, `illustra_gioco.py` (stile illustrato), `fredoka.woff2`. |
| `sorgenti/alpi/` | Seconda missione, le Alpi d'inverno. Si cambia qui, non in game.js (vedi `LEGGIMI.txt`). `prove/` = scene di prova delle proposte. |
| `sorgenti/villaggio/` | Quadro extra "villaggio del mago" (solo da Impostazioni). Si cambia qui (vedi `LEGGIMI.txt`). |
| `sorgenti/cloche/` | Telefono come cloche (PeerJS + QR): `innesta_cloche.py` e i pezzi che innesta. |
| `sorgenti/kit/` | Script che estraggono i pezzi dal Downtown City MegaKit (lo zip non è nella repo) e prove di strada. |
| `strumenti/editor/` | Lavagna del percorso (`index.html`), `estrai.js` (legge il percorso dal gioco con Playwright), `innesta_note.py` (versione con le note allo schianto) e l'archivio delle modifiche già applicate. |
| `strumenti/ritocchi-gia-applicati/` | Script di grafica e della città già applicati ai sorgenti: tenuti come storia, **non rilanciarli**. |
| `prove/snowboard/` | Discesa in snowboard, prova a parte non ancora nel gioco (vedi `LEGGIMI.txt`). |

## Rifare il gioco

```sh
sh build.sh
```

Serve solo `python3`. Catena: `game.js` + `head.html` → villaggio → Alpi → three.js → stile illustrato → cloche.
Il risultato va in `public/`. Il commit include sempre anche `public/`, così quello che è su `main` è quello che si pubblica.

## Pubblicare

Una volta sola, la prima volta (dalla console Firebase e dal terminale):

1. [Console Firebase](https://console.firebase.google.com/project/youandme-b3b4c/hosting/sites) → Hosting → **Aggiungi un altro sito** → ID del sito `tuijo-gioco`.
   Se l'ID è già preso da qualcun altro, scegline un altro e scrivilo in `.firebaserc` al posto di `tuijo-gioco`.
2. Nel sito nuovo → **Aggiungi dominio personalizzato** → `gioco.tuijo.app`. Firebase mostra i record DNS
   (di solito un TXT per la verifica e un A o CNAME): vanno aggiunti dove è gestito il DNS di tuijo.app.
   Il certificato HTTPS arriva da solo, di solito in qualche ora.
3. Dal terminale, nella cartella della repo: `firebase login` (se serve), poi `firebase use default`.

Ogni volta:

```sh
sh build.sh
firebase deploy --only hosting:gioco
```

`firebase.json` qui dentro contiene **solo** il sito del gioco: niente regole, funzioni, Firestore o Storage,
e il target `gioco` punta solo al sito `tuijo-gioco`. Il deploy del gioco non può toccare tuijo.app,
e il deploy di TuyJo (che pubblica il sito `youandme-b3b4c`) non tocca il gioco.

## Crediti

Vedi [CREDITI.md](CREDITI.md).
