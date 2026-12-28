"""Secondo giro di sola grafica alle Alpi (2026-12-26): seggiovie e galleria paravalanghe.
Uso: python3 -I grafica_alpi2.py <alpi_scena.js>   (dopo grafica_alpi.py; sostituzioni uniche)
Seggiovie: piloni più scuri e robusti, testata e collare del colore della linea (un colore per piano), neve sopra, plinto alla base.
Galleria: capitelli e basi ai pilastri, trave, neve sul tetto, mezzeria gialla, lampade calde sulla parete di fondo."""
import sys
f=sys.argv[1];s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]);s=s.replace(a,b)
r("PEN=10,LF=6,GRIG=M(0x7b8598);","PEN=10,LF=6,GRIG=M(0x4d5870);")
r("const li={zc,a,u,n,O,H,yc,D,i:L.length,c0:NC};L.push(li);","const li={zc,a,u,n,O,H,yc,D,i:L.length,c0:NC};L.push(li);const MC=M(COL[li.i]);")
r("box(18,1.6,16,M(COL[li.i]),0,10.8,0,g);","box(18,1.6,16,MC,0,10.8,0,g);box(18.6,.8,16.6,NEVEt,0,12,0,g);")
r("const top=ya[i]+1;tubo(V3(p.x,q-1,p.z),V3(p.x,top,p.z),.9,GRIG,6);const tr=box(2*LF+4,1.4,1.4,GRIG,p.x,top,p.z);tr.rotation.y=-a+Math.PI/2;",
  "const top=ya[i]+1;tubo(V3(p.x,q-1,p.z),V3(p.x,top,p.z),1.2,GRIG,6);const tr=box(2*LF+4,1.8,1.8,MC,p.x,top,p.z);tr.rotation.y=-a+Math.PI/2;\n"
  "   {const sn=box(2*LF+4,.5,2.1,NEVEt,p.x,top+1.1,p.z);sn.rotation.y=-a+Math.PI/2;box(3.2,2.6,3.2,MC,p.x,top-4.5,p.z).rotation.y=-a;box(4,3,4,CEMENTOs,p.x,q+1,p.z).rotation.y=-a}   // neve sulla testata, collare colorato, plinto\n   ")
r("{const lato=1,H=GA.H,W=GA.W;","{const lato=1,H=GA.H,W=GA.W,LAMPA=new THREE.MeshBasicMaterial({color:0xffd98a});")
r("box(W+4,.4,18.5,M(0x8a8590),lato*(W/2+1),.3,0,g);urtaTutto(g,'la galleria')}",
  "box(W+4,.4,18.5,M(0x8a8590),lato*(W/2+1),.3,0,g);urtaTutto(g,'la galleria');\n"
  "  // finiture, solo da guardare: capitello e base del pilastro, trave, neve sul tetto, mezzeria, lampada\n"
  "  box(5,3,5,CEMENTOs,0,H-1.5,8,g);box(4.4,2.5,4.4,CEMENTOs,0,1.25,8,g);box(3.4,2.6,18.5,CEMENTOs,0,H+.3,0,g);\n"
  "  box(W+11,1.8,18.5,NEVEt,lato*(W/2+1),H+4.3,0,g).rotation.z=-lato*.06;box(.5,.25,7,GIALLO,lato*(W/2+1),.62,0,g);box(.4,3,5,LAMPA,lato*(W+.3),H*.55,0,g)}")
open(f,'w').write(s);print('ok')
