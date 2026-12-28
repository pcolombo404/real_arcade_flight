"""Ritocchi di sola grafica al gioco (2026-12-26): l'atterraggio finale in pianura.
Uso: python3 -I grafica_gioco.py <game.js>   (sostituzioni uniche: su un file già ritoccato si ferma)
Aggiunge solo cose da guardare (niente urti): pioppi lungo la pista, hangar colorati, bandierine, mongolfiere attorno al campo."""
import sys
f=sys.argv[1];s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]);s=s.replace(a,b)
# hangar: muri chiari e tetti a botte colorati; torre con la cabina a vetri e il tetto rosso
r("const te=new THREE.Mesh(new THREE.CylinderGeometry(23,23,34,12,1,false,0,Math.PI),MATE.a);",
  "const te=new THREE.Mesh(new THREE.CylinderGeometry(23,23,34,12,1,false,0,Math.PI),FESTA[i]);")
r("bx(8,26,8,70,-sg*120,MATE.p);bx(13,5,13,70,-sg*120,MATE.a).position.y=31;for(let i=0;i<3;i++){bx(46,14,34,95,-sg*(-40-i*48)-sg*40,MATE.p);",
  "bx(8,26,8,70,-sg*120,MURO);bx(13,5,13,70,-sg*120,VETROT).position.y=31;bx(15,1.4,15,70,-sg*120,FESTA[0]).position.y=34.2;for(let i=0;i<3;i++){bx(46,14,34,95,-sg*(-40-i*48)-sg*40,MURO);bx(30,10,.6,95-23.2,-sg*(-40-i*48)-sg*40,PORTA).rotation.y=Math.PI/2;")
r("  G.position.set(0,0,zc);sc.add(G)}}",
  "  // ---- solo da guardare: pioppi ai lati, bandierine all'inizio della pista, mongolfiere attorno al campo ----\n"
  "  {const pio=new THREE.ConeGeometry(3.2,17,6),tro=new THREE.CylinderGeometry(.5,.6,3,5),NP=46,IP=[new THREE.InstancedMesh(pio,PIO1,NP),new THREE.InstancedMesh(pio,PIO2,NP)],IT=new THREE.InstancedMesh(tro,TRONCO,NP*2);let n=[0,0],nt=0;\n"
  "   for(let d=-440;d<=440;d+=40)for(const x of [-50,50]){if(x>0&&d>-200&&d<70)continue;const k=(d/40+11+(x>0?1:0))&1,h=.8+.4*h2(d,x);D.position.set(x,2+1.5,d);D.rotation.set(0,0,0);D.scale.set(1,1,1);D.updateMatrix();IT.setMatrixAt(nt++,D.matrix);\n"
  "    D.position.set(x,2+3+8.5*h,d);D.scale.set(1,h,1);D.updateMatrix();IP[k].setMatrixAt(n[k]++,D.matrix)}\n"
  "   IP[0].count=n[0];IP[1].count=n[1];IT.count=nt;for(const im of [...IP,IT]){im.castShadow=true;G.add(im)}\n"
  "   for(const d of [470,560]){for(const x of [-24,24]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,16,5),PALO);p.position.set(x,10,-sg*d);G.add(p)}\n"
  "    for(let j=0;j<12;j++){const b=new THREE.Mesh(new THREE.BoxGeometry(2.6,2.6,.25),FESTA[j%4]);b.position.set(-22+j*4,15.4-1.6*Math.sin(Math.PI*j/11),-sg*d);b.rotation.z=Math.PI/4;G.add(b)}}\n"
  "   const palla=new THREE.SphereGeometry(1,12,8).toNonIndexed(),NF=palla.attributes.position.count/3;\n"
  "   MONG.forEach(([x,y,d,ra,ca,cb],q)=>{const ge=palla.clone(),P=ge.attributes.position,cl=new Float32Array(P.count*3),A=col(ca),B=col(cb);\n"
  "    for(let t=0;t<NF;t++){const mx=(P.getX(t*3)+P.getX(t*3+1)+P.getX(t*3+2))/3,mz=(P.getZ(t*3)+P.getZ(t*3+1)+P.getZ(t*3+2))/3,c=Math.floor((Math.atan2(mz,mx)/Math.PI+1)*6+.001)%2?A:B;for(let v=0;v<3;v++){cl[(t*3+v)*3]=c.r;cl[(t*3+v)*3+1]=c.g;cl[(t*3+v)*3+2]=c.b}}\n"
  "    ge.setAttribute('color',new THREE.BufferAttribute(cl,3));const g=new THREE.Group(),m=new THREE.Mesh(ge,MONGM);m.scale.set(ra,ra*1.15,ra);g.add(m);\n"
  "    const go=new THREE.Mesh(new THREE.CylinderGeometry(ra*.42,ra*.2,ra*.55,10,1,true),FESTA[q%4]);go.position.y=-ra*1.2;g.add(go);const ce=new THREE.Mesh(new THREE.BoxGeometry(ra*.3,ra*.24,ra*.3),TRONCO);ce.position.y=-ra*1.85;g.add(ce);\n"
  "    for(const [ax,az] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const f=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,ra*.5,3),PALO);f.position.set(ax*ra*.14,-ra*1.6,az*ra*.14);g.add(f)}\n"
  "    g.position.set(x,y,-sg*d);G.add(g)})}\n"
  "  G.position.set(0,0,zc);sc.add(G)}}")
r("// ---------- PISTA ----------\n",
  "// ---------- PISTA ----------\n"
  "const FESTA=[0xd9483b,0xf2c14e,0x3d9fd0,0x58b368].map(c=>new THREE.MeshLambertMaterial({color:col(c),side:THREE.DoubleSide})),MURO=new THREE.MeshLambertMaterial({color:col(0xf2e6d2)}),PORTA=new THREE.MeshLambertMaterial({color:col(0x6b7f96)}),VETROT=new THREE.MeshLambertMaterial({color:col(0x9fd6ee)}),\n"
  " PIO1=new THREE.MeshLambertMaterial({color:col(0x4f9a48)}),PIO2=new THREE.MeshLambertMaterial({color:col(0x77b84f)}),TRONCO=new THREE.MeshLambertMaterial({color:col(0x8a5a3a)}),PALO=new THREE.MeshLambertMaterial({color:col(0xf4efe6)}),MONGM=new THREE.MeshLambertMaterial({vertexColors:true});\n"
  "// le mongolfiere: [x, quota, distanza dal centro della pista verso il traforo, raggio, colore, colore]\n"
  "const MONG=[[-170,70,820,15,0xd9483b,0xf7efe0],[210,105,640,18,0xf2c14e,0x3d9fd0],[-260,130,330,20,0x58b368,0xf7efe0],[170,60,260,13,0xd9483b,0xf2c14e],[-140,48,-60,12,0x3d9fd0,0xf7efe0],[300,150,-150,22,0xe8743b,0xf7efe0],[-330,95,-420,17,0x8b5fc7,0xf2c14e],[150,80,-620,16,0x58b368,0xf2c14e],[-90,120,-900,19,0xd9483b,0x3d9fd0]];\n")
open(f,'w').write(s);print('ok')
