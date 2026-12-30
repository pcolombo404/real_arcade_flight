"""Monta la pagina della macchina a Barcellona. Uso: python3 -I build.py <sorgenti/barcellona> <sorgenti/snowboard> <sorgenti/gioco> <uscita.html>
Stile, cielo e luce vengono dallo snowboard (inizio di pista.js), le torri famose dal gioco dell'aereo (game.js): così non ci sono copie da tenere uguali."""
import sys,pathlib
d,sn,gi=map(pathlib.Path,sys.argv[1:4]);G=(gi/'game.js').read_text();P=(sn/'pista.js').read_text()
def fra(T,a,b):
    assert T.count(a)==1,(T.count(a),a);i=T.index(a);return T[i:T.index(b,i)]
riga=lambda a:fra(G,a,'\n')
stile=fra(P,'// ---------- STILE ILLUSTRATO','// ---------- LA PISTA')
# profondità a 24 bit: con quella di serie (16) in fondo ai viali strade e marciapiedi sfarfallano
assert stile.count('RT.samples=')==1;stile=stile.replace('RT.samples=','RT.depthTexture=new THREE.DepthTexture(w*pr|0,h*pr|0,THREE.UnsignedIntType);RT.samples=')
torri='\n'.join([riga(a) for a in('const pila=','const ogiva=','const sB=','const sC=','const sO=','const sT=')]+['const Tr=()=>[],FAMOSI=[',fra(G," {n:'Torre Mapfre e Hotel Arts"," {n:'Hotel Vela"),riga(" {n:'Torre Glòries"),'];'])
r=lambda f:(d/f).read_text()
t=r('testa.html').replace('@@FONT@@',(sn/'font.css').read_text()).replace('@@CSS@@',(sn/'gioco.css').read_text())
js='\n'.join([stile,'const MAPPA='+r('mappa.json').strip()+';',torri,r('citta.js'),r('luoghi.js'),r('auto.js'),r('traffico.js'),r('gioco.js')])
out=t+'<script>\n'+(gi/'three.js').read_text()+'\n</script>\n<script>\n'+js+'\n</script>\n</body></html>\n'
pathlib.Path(sys.argv[4]).write_text(out);print(len(out)//1024,'KB')
