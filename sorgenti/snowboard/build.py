"""Monta la pagina dello snowboard. Uso: python3 -I build.py <cartella con i sorgenti e three.js> <game.js> <uscita.html>
Dal gioco dell'aereo (game.js) prende i pezzi del kit della città, le funzioni che fanno i palazzi e le torri di Barcellona."""
import json,sys,pathlib
d=pathlib.Path(sys.argv[1]);G=pathlib.Path(sys.argv[2]).read_text();o=sys.argv[3]
r=lambda f:(d/f).read_text()
def fra(a,b):
    assert G.count(a)==1,(G.count(a),a);i=G.index(a);return G[i:G.index(b,i)]
riga=lambda a:fra(a,'\n')
kit=json.loads(riga('const KIT=')[len('const KIT='):].rstrip(';'));tex=json.loads(riga('const KITT=')[len('const KITT='):].rstrip(';'))
kit['pezzi']={n:p for n,p in kit['pezzi'].items() if not n.startswith('Building_')}   # i palazzi già montati pesano 2,3 MB: qui bastano i pezzi
tex={n:t for n,t in tex.items() if not n.endswith('N')}                              # nello stile illustrato i rilievi non si usano
citta='\n'.join(['// pezzi e trame del Downtown City MegaKit di Quaternius (CC0, quaternius.com), presi dal gioco dell\'aereo da build.py',
 'const KIT='+json.dumps(kit,separators=(',',':'))+';','const KITT='+json.dumps(tex,separators=(',',':'))+';',
 fra('// ---------- PALAZZI COL DOWNTOWN CITY MEGAKIT','// i pezzi di un palazzo generico, in coordinate del mondo'),
 'const kitCasa=P=>P.mods;   // qui le facciate si preparano in citta.js',
 fra('// le copie dei pezzi per tutti i palazzi vicini','const matTettoK='),
 riga('const CELLA=70,'),riga('const pila='),riga('const ogiva='),riga('const sB='),riga('const sC='),riga('const sP='),riga('const sO='),riga('const sT='),
 'const FAMOSI=[',fra(" {n:'Torre Mapfre e Hotel Arts"," {n:'Hotel Vela"),riga(" {n:'Torre Glòries"),'];'])
t=r('testa.html').replace('@@FONT@@',r('font.css')).replace('@@CSS@@',r('gioco.css'))
aereo='const AEREO=(()=>{\n'+r('aereo_steam.js')+'\nreturn ae})();\n'
js='\n'.join([r('pista.js'),r('ostacoli.js'),citta,r('citta.js'),aereo+r('rider.js'),r('gioco.js')])
out=t+'<script>\n'+r('three.js')+'\n</script>\n<script>\n'+js+'\n</script>\n</body></html>\n'
open(o,'w').write(out);print(len(out)//1024,'KB')
