"""Aggiunge le note allo schianto: il gioco si ferma e chiede cosa cambiare. Vale per il gioco dell'aereo e per lo snowboard.
Uso: python3 -I innesta_note.py PAGINA.html [USCITA.html]   (rilanciabile: toglie un blocco vecchio). Va dopo la cloche.
Il blocco è in blocco-note.html, qui accanto."""
import pathlib, re, sys
src = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else src
g = src.read_text()
g = re.sub(r'\n<!-- ===== NOTE ALLO SCHIANTO: inizio.*?NOTE ALLO SCHIANTO: fine blocco ===== -->\n', '', g, flags=re.S)
assert g.count('window.aereo={') == 1 and 'id="chiudi"' in g, 'la pagina non ha window.aereo o le Impostazioni'
i = g.rindex('</body>')
out.write_text(g[:i] + (pathlib.Path(__file__).resolve().parent / 'blocco-note.html').read_text() + g[i:])
print('ok, note:', out)
