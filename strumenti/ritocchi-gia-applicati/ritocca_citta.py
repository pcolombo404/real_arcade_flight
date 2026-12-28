# Ritocchi alla città del gioco dell'aereo (2026-12-26): stile illustrato, auto, ostacoli, terreno.
# Uso: python3 -I patch.py game.js uscita.js
import sys
s=open(sys.argv[1]).read()
def rep(a,b):
    global s
    n=s.count(a)
    assert n==1,(n,a[:80])
    s=s.replace(a,b)

# 1. trame del kit "dipinte": ridotte a pochi pixel, così restano i colori e spariscono i dettagli fotografici
rep("const KTEX={};{const N=Object.keys(KITT).length;for(const k in KITT){const im=new Image(),t=new THREE.Texture(im);im.onload=()=>{t.needsUpdate=true;",
    "const kPiatta=(im,m)=>{let w=im.width,h=im.height,src=im;while(w>m&&h>m){w>>=1;h>>=1;const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);src=c}return src}; // città illustrata: la trama diventa una macchia di colore\n"
    "const KTEX={};{const N=Object.keys(KITT).length;for(const k in KITT){const im=new Image(),t=new THREE.Texture(im);im.onload=()=>{if(!k.endsWith('N'))t.image=kPiatta(im,/^(lit|dark)/.test(k)?16:8);t.needsUpdate=true;")
# niente rilievo, niente lucido, vetri più chiari (come il cielo disegnato) e meno riflessi
rep("new THREE.MeshStandardMaterial({map:T[t],normalMap:T[t+'N']||null,color:new THREE.Color(c[0],c[1],c[2]),roughness:r,metalness:0,flatShading:false});",
    "new THREE.MeshStandardMaterial({map:T[t],color:new THREE.Color(c[0],c[1],c[2]).multiplyScalar(1.12),roughness:1,metalness:0,flatShading:false});")
rep("MI_Glass:new THREE.MeshStandardMaterial({color:new THREE.Color(.08,.1,.12),transparent:true,opacity:.42,roughness:.08,metalness:.6,depthWrite:false})",
    "MI_Glass:new THREE.MeshStandardMaterial({color:new THREE.Color(.30,.45,.62),transparent:true,opacity:.38,roughness:.3,metalness:0,depthWrite:false})")
rep("m.envMap=env;m.envMapIntensity=.9}}", "m.envMap=env;m.envMapIntensity=.3}}")

# 2. terreno oltre i palazzi: niente distesa d'asfalto scuro. Lontano dal viale: lastricato chiaro e giardini
rep("    else if(y<4&&citta(z)>.75){us=110;const m=.15+.04*v;t=[lin(m),lin(m),lin(m+.02)]}",
    "    else if(y<4&&citta(z)>.75){us=110;const dv=Math.min(Math.abs(x-c)-bv1,f2?Math.abs(x-c2)-bv2:1e9),g=ss(6,22,dv);const m=.15+.04*v,par=ss(.5,.58,fbm(x/160,z/160)),q=.6+.06*v; // città: asfalto vicino al viale; più in là lastricato chiaro e giardini\n"
    "     t=g<=0?[lin(m),lin(m),lin(m+.02)]:par>.5?[lin(.36+.08*v),lin(.52+.06*v),lin(.22)]:[lin(m+(q-m)*g),lin(m+(q-.04-m)*g),lin(m+(q-.1-m)*g)]}")

rep("  let xp=NaN,y=0,nx=0,ny=1,nz=0,t=null,us=26;","  let xp=NaN,y=0,nx=0,ny=1,nz=0,t=null,us=26;const bv1=Math.max(Kc.b1L,Kc.b1R),bv2=Kc.b2; // larghezze del viale, prima che alt() riusi Kc per altre z")
# 3. sopraelevate: impalcato color crema con la fascia di terracotta e il sotto in ombra, non più lastre grigie
rep("t=B.piscina?(sopra?ACQ:VET):B.strada?(L&&sopra?ASF:CLS):B.med?",
    "t=B.piscina?(sopra?ACQ:py<.02?SOTTV:py<.5?FASCV:CREMV):B.strada?(L?(sopra?ASF:py<.02?SOTTV:py<.5?FASCV:CREMV):CREMV):B.med?")
rep("const ACQ=[lin(.2),lin(.62),lin(.8)],",
    "const CREMV=[lin(.88),lin(.80),lin(.68)],FASCV=[lin(.80),lin(.43),lin(.31)],SOTTV=[lin(.40),lin(.36),lin(.40)],ACQ=[lin(.2),lin(.62),lin(.8)],")

# 4. palazzi che sbarrano il viale: facciate vere del kit (finestre, cornici) al posto delle lastre di vetro tinte
rep("function faiMuro(me,B){me.material=B.strada?matFacc:B.med?matMur2:matR2;",
    "function faiMuro(me,B){me.material=B.strada?kitTrama(['mattone','crema','loft','vetro'][B.n%4],B.n):B.med?matMur2:matR2;")
rep(",us=B.strada?24:B.med?16:26;P.setXYZ(m,x,y,z);U.setXY(m,(x+z)/us,y/us);",
    ",us=B.strada?24:B.med?16:26;P.setXYZ(m,x,y,z);if(B.strada)U.setXY(m,x/(4*KS),(y-2.2)/(6*KS));else U.setXY(m,(x+z)/us,y/us);")

# 5. auto vere (scocca, abitacolo coi vetri, ruote) nei colori del gioco, non scatoline pastello
rep("const NAU=230,auto=new THREE.InstancedMesh(new THREE.BoxGeometry(4.6,1.5,2),new THREE.MeshLambertMaterial(),NAU);",
    "const gAuto=(()=>{const P=[],Cc=[],pz=[[4.5,.8,1.95,0,-.25,1],[4.3,.18,1.9,0,.24,1],[2.5,.62,1.72,-.25,.64,.22],[2.4,.06,1.6,-.25,.98,1],[.9,.62,.5,1.35,-.42,.12],[.9,.62,.5,-1.35,-.42,.12]];\n"
    " for(const [w,h,d,x,y,c] of pz)for(const zz of (w<1?[-.78,.78]:[0])){const g=new THREE.BoxGeometry(w,h,w<1?.42:d).toNonIndexed();g.translate(x,y,zz);const a=g.attributes.position;for(let i=0;i<a.count;i++){P.push(a.getX(i),a.getY(i),a.getZ(i));Cc.push(c,c,c*1.15)}}\n"
    " const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.computeVertexNormals();return g})(); // scocca, cofano, abitacolo coi vetri scuri, tetto, ruote\n"
    "const AUTOC=[0xd9563f,0xf2b84b,0x3f7fc4,0xf4ead8,0x2f3c56,0xe8833a,0x4cb1a6,0xc23b3b,0xffffff,0x6a4e8a].map(h=>col(h)),autoC=(a,b)=>AUTOC[Math.floor(h2(a,b)*AUTOC.length)%AUTOC.length];\n"
    "const NAU=230,auto=new THREE.InstancedMesh(gAuto,new THREE.MeshLambertMaterial({vertexColors:true}),NAU);")
rep("auto.setColorAt(n++,tinta.setHSL(h2(i,L.y1|0)*1,.55,.4+.25*h2(i+3,e)))}}", "auto.setColorAt(n++,autoC(i+e*7,L.y1|0))}}")
rep("auto.setColorAt(n++,tinta.setHSL(h2(i,3),.55,.35+.3*h2(i,9)))}", "auto.setColorAt(n++,autoC(i,3))}")

# 6. passerelle: un ponte di vetro con le finestre a misura vera e l'intelaiatura, non una lastra stirata
rep("const passG=[0,1,2].map(()=>{const o=ombra(new THREE.Mesh(new THREE.BoxGeometry(1,1,1),MATF.vetro));o.visible=false;return o});",
    "const passG=[0,1,2].map(()=>{const o=new THREE.Group(),v=new THREE.Mesh(new THREE.BufferGeometry(),MATF.vetro),t=new THREE.Mesh(new THREE.BufferGeometry(),MATF.cemento);v.castShadow=t.castShadow=v.receiveShadow=t.receiveShadow=true;o.add(v,t);o.visible=false;sc.add(o);return o});\n"
    "function passGeo(o,T){if(o.userData.T===T)return;o.userData.T=T;const w=(T.bl+T.br+60)/2,[v,t]=o.children;v.geometry.dispose();t.geometry.dispose();\n"
    " v.geometry=fondi([sB(-w,w,-2.2,2.2,-3.6,3.6)]);const tr=[sB(-w,w,-2.9,-2.2,-4.2,4.2),sB(-w,w,2.2,2.9,-4.2,4.2)];for(let x=-w+6;x<w;x+=12)tr.push(sB(x-.35,x+.35,-2.2,2.2,-3.9,3.9));t.geometry=fondi(tr)} // pavimento, tetto e montanti ogni 12 metri")
rep("const o=passG[k++];o.visible=true;o.position.set(T.c,T.y+2.5,T.z);o.scale.set(T.bl+T.br+60,5,8)}",
    "const o=passG[k++];o.visible=true;passGeo(o,T);o.position.set(T.c,T.y+2.5,T.z)}")
# gente sui marciapiedi: vestiti nei colori del gioco
rep("gente.setColorAt(m++,tinta.setHSL(h2(i,11),.45,.3+.4*h2(i,13)))","gente.setColorAt(m++,autoC(i,11))")
# 7. la torre che cade in città è un grattacielo con la facciata del kit, non un pilastro di roccia
rep("function disegnaBlocchi(){disegnaDinamite();let n=0,ult=null;",
    "const torreK=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());torreK.castShadow=torreK.receiveShadow=true;torreK.frustumCulled=false;torreK.visible=false;sc.add(torreK);\n"
    "function disegnaBlocchi(){disegnaDinamite();torreK.visible=false;let n=0,ult=null;")
rep("if(p&&n<NBL){const a=cadePil(p,tau);D.position.set(p.xp+p.s*Math.sin(a)*p.L/2,Math.cos(a)*p.L/2,B.z);",
    "if(p&&B.strada){const a=cadePil(p,tau);if(torreK.userData.B!==B){torreK.userData.B=B;torreK.geometry.dispose();torreK.geometry=fondiK([sB(-p.r,p.r,-p.L/2-4,p.L/2+4,-p.r,p.r)]);torreK.material=kitTrama(['vetro','crema','mattone'][B.n%3],B.n)}\n"
    "    torreK.visible=true;torreK.position.set(p.xp+p.s*Math.sin(a)*p.L/2,Math.cos(a)*p.L/2,B.z);torreK.rotation.set(0,0,-p.s*a)}\n"
    "   else if(p&&n<NBL){const a=cadePil(p,tau);D.position.set(p.xp+p.s*Math.sin(a)*p.L/2,Math.cos(a)*p.L/2,B.z);")
open(sys.argv[2],'w').write(s)
print('ok')
