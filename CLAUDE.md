# Real Arcade Flight — note per chi ci lavora

Gioco dell'aereo di paolo (scrive in italiano). Prima stava nei file del progetto Claude "TuiJo";
dal 2026-12-28 vive qui. Struttura, build e pubblicazione: vedi README.md.

## Regole di lavoro

- Si cambiano i sorgenti, poi `sh build.sh`, poi si fa il commit di sorgenti **e** `public/`.
- Le Alpi si cambiano in `sorgenti/alpi/`, il villaggio in `sorgenti/villaggio/`: in game.js sono blocchi
  messi dagli script `innesta_*.py`, che si possono rilanciare. Non scrivere a mano dentro quei blocchi.
- `illustra_gioco.py` e `innesta_cloche.py` fanno sostituzioni che devono comparire una volta sola:
  non duplicare righe come `// ---------- DISEGNO ----------`, e non rinominare `drag`, `ped`, `S`,
  `missione`, `parti`, `apriMenu`, `window.aereo={` (servono alla cloche).
- Deploy automatico da GitHub Actions quando `public/` cambia su `main`: unire su `main` = mettere online.
  Il comando resta solo `firebase deploy --only hosting:gioco`. Questa repo non deve mai contenere regole,
  funzioni o altri siti del progetto `youandme-b3b4c` (lì c'è anche l'app TuyJo).
- Grafica: solo cose gratuite, open e modificabili. Niente immagini generate con l'IA: le proposte si
  mostrano con scene fatte col motore del gioco. Le foto di paolo sono solo riferimento.
- Prove con Playwright (Chromium già installato). Per gli scatti: `inizio(z)`, 0,7-2 s di volo, poi
  `S.pausa=true`; saltando con inizio() il terreno può non essere ancora costruito (strada bianca).
- Quando paolo scrive "ho X" a volte vuol dire "voglio X".

## Com'è il gioco adesso (2026-12-28)

- Intro: Missione o Prova di pilotaggio (valle dritta senza ostacoli, 10 lezioni).
- Missione 1: decollo dal cortile della Camera del Lavoro (Milano, San Lorenzo) → montagna → città
  (Quaternius Downtown MegaKit, palazzi bassi + grattacieli, Pirellone, Velasca, Bosco Verticale, Duomo,
  viale ~55 m, velocità in città 44 m/s) → traforo (10 ostacoli, poi montagne russe) → atterraggio
  con mongolfiere e hangar.
- Missione 2, Alpi d'inverno (parte dopo l'atterraggio): gola stretta ~10 km, seggiovie, ponti tibetani,
  diga, valanga + galleria, aquila, viadotto, frana, due bufere (= vento dei varchi), grotta, seracchi,
  atterraggio al rifugio col vento di traverso (vale fino a 0,7 rad). Niente viola: a paolo inquieta.
  Regola: nessuna salita lunga oltre ~5-7°, l'aereo non la tiene.
- Vento dei varchi "incazzato" (ventoBuchi 46, raffiche, metà forza in città). Dopo uno schianto vicino a
  un varco si riparte 360 m prima. Buchi della dinamite diversi a ogni partita.
- Finale, snowboard (`sorgenti/snowboard/`, pagina a parte `public/snowboard.html`, si carica dopo l'atterraggio al rifugio):
  ~4,8 km e ~4'35": 9 salti numerati (6 sopra i crepacci, con un ponte di neve di lato per chi non salta), transfer salto→rail e
  rail→rail, tronchi che cadono, tre serie di curvoni, due vecchie seggiovie coi cavi da scivolare, due bivi (tronchi/crepacci,
  grotta di ghiaccio/transfer), poi Barcellona: la Rambla (autobus da saltare, tetti dei chioschi da scivolare) e arrivo in
  plaça Catalunya, fine del gioco. paolo ha voluto Barcellona al posto di Milano (2026-12-28).
  I palazzi e le torri li prende build.py da `sorgenti/gioco/game.js` (se lì si rinominano, la build si ferma e lo dice).
- In macchina per Barcellona (`sorgenti/barcellona/`, pagina a parte `public/barcellona.html`, chiesta da paolo il 2026-12-30): si apre dal
  bottone "Sali in macchina" alla fine dello snowboard o dalle Impostazioni dell'aereo. Strade, palazzi e alberi veri (OpenStreetMap), traffico,
  auto parcheggiate. Frecce = guida, D = freno a mano, A = salto (sopra un'auto dai 45 km/h). Giro libero, senza missione. Città piatta, senza neve.
- Impostazioni (⚙ o Esc): ricomincia o salta a un quadro; hangar con Steam, Pizza, Tabakkata
  (localStorage `aereo-scelto`); schermo intero (F). Extra: villaggio del mago (non nella missione: paolo
  non lo vuole lì).
- Cloche: telefono in orizzontale, due bottoni enormi per il timone, codice di 6 lettere + QR, WebRTC via
  PeerJS. Aperto da file usa `https://gioco.tuijo.app/cloche.html`.

- Note allo schianto (`sorgenti/note/`, aereo e snowboard): sul sito spente di base, si accendono da ⚙ o con
  `#note`, restano nel browser e paolo le copia e incolla in chat. Nell'artefatto con le note (il file di
  `public/` pubblicato così com'è) finiscono nella collezione `schianti`, da leggere con db_list.

## In sospeso

- paolo non ha ancora dato un parere sui colori del traforo né sull'ultimo giro di grafica.
- Idee non fatte: lago della diga piatto da sistemare; dopo il traforo l'aereo che diventa piccolo e vola
  dentro una casa (da non fare senza che lo chieda).
- Se il file cresce ancora (ora ~5,9 MB): all'avvio il gioco misura 120 fotogrammi e sui dispositivi
  lenti spegne ombre e risoluzione; non verificato se scatta troppo spesso.
