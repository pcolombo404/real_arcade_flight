"""Innesta la cloche dal telefono nel gioco dell'aereo.

Uso: python3 innesta_cloche.py GIOCO.html [USCITA.html]
 - aggiunge al gioco l'aggancio window.aereo.tele / teleVia (una riga, nella chiusura dove vivono drag e ped)
 - toglie un eventuale blocco cloche già presente e mette quello nuovo prima di </body>
 - scrive accanto all'uscita cloche.html, la pagina per il telefono (col font Fredoka preso dal gioco)
Si può rilanciare sullo stesso file quante volte si vuole: il risultato non cambia.
Senza USCITA sovrascrive GIOCO.html.
"""
import re, sys, pathlib
QUI = pathlib.Path(__file__).resolve().parent
lib = lambda n: (QUI / 'lib' / n).read_text()
PEER = '/* PeerJS 1.5.5, licenza MIT, https://peerjs.com - incorporato */\n' + lib('peerjs.min.js')
QR = '/* qrcode-generator 2.0.4 di Kazuhiko Arase, licenza MIT - incorporato */\n' + lib('qrcode.js')

src = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else src
g = src.read_text()

# teleVia: un timone premuto sul telefono chiude le Impostazioni (gioco in pausa), oppure fa partire come un tasto
AGGANCIO = "tele:(x,y,a,d)=>{drag=x==null?null:{x,y};ped.a=!!a;ped.d=!!d},teleVia:()=>{if(!$('menu').hidden){apriMenu(false);return}if(S.intro)missione();else parti()},"
g = re.sub(r"tele:\(x,y,a,d\)=>\{.*?\},teleVia:\(\)=>\{.*?parti\(\)\},", '', g, count=1)  # toglie un aggancio vecchio
if AGGANCIO not in g:
    assert 'function apriMenu' in g, 'nel gioco manca apriMenu'
    assert g.count('window.aereo={') == 1, 'non trovo window.aereo={ nel gioco'
    for nome in ('let drag', 'const ped=', 'function missione', 'function parti'):
        assert nome in g, 'nel gioco manca ' + nome
    g = g.replace('window.aereo={', 'window.aereo={' + AGGANCIO, 1)

g = re.sub(r'\n<!-- ===== CLOCHE DAL TELEFONO: inizio blocco.*?CLOCHE DAL TELEFONO: fine blocco ===== -->\n', '', g, flags=re.S)
blocco = (QUI / 'src' / 'blocco-gioco.html').read_text().replace('/*PEERJS*/', PEER).replace('/*QRCODE*/', QR)
i = g.rfind('</body>'); assert i > 0
g = g[:i] + blocco + g[i:]
# nella descrizione per la ricerca, se c'è, si dice che si può pilotare col telefono
if 'col telefono' not in g:
    g = g.replace('A e D per il timone.', 'A e D per il timone, oppure il telefono come cloche.', 1)
out.write_text(g)

tel = (QUI / 'src' / 'cloche-telefono.html').read_text().replace('/*PEERJS*/', PEER)
m = re.search(r"/\* Carattere Fredoka.*?@font-face\{[^}]*\}", g, re.S)
if m:
    tel = tel.replace('<style>\n', '<style>' + m.group(0) + '\n', 1)
(out.parent / 'cloche.html').write_text(tel)
print('ok:', out, 'e', out.parent / 'cloche.html')
