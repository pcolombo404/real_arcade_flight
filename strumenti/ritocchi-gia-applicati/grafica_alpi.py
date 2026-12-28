"""Ritocchi di sola grafica alle Alpi (2026-12-26): viadotto, diga, seracchi, crepacci, portali della pista.
Uso: python3 -I grafica_alpi.py <alpi_scena.js>   (sostituzioni uniche: su un file già ritoccato si ferma)
Non cambia misure, urti né la sequenza dei numeri a caso (rnd), quindi il percorso resta uguale."""
import sys
f=sys.argv[1];s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]);s=s.replace(a,b)

# ---- VIADOTTO: pietra grigia, basamenti, corsi di pietra, ghiera degli archi, cornice, neve
r("x0=c-NA*LA/2,PIE=M(0xd8b48c),PIEs=M(0xb98f6a);","x0=c-NA*LA/2,PIE=M(0xcdbfae),PIEs=M(0xa39486),PIEc=M(0xeae1d3);")
r("b=Math.min(quota(x,z),0)-6;box(8,HV-b,12,PIE,x,(HV+b)/2,z)}",
  "b=Math.min(quota(x,z),0)-6,g0=quota(x,z);box(8,HV-b,12,PIE,x,(HV+b)/2,z);\n"
  "  if(g0<HV-30){box(9.4,9,14.6,PIEs,x,g0+2.5,z);box(10,1.1,15.2,NEVEt,x,g0+7.5,z)}   // basamento, con la neve sopra\n"
  "  for(let y=g0+24;y<HV-10;y+=17)box(8.5,1.1,12.6,PIEs,x,y,z)}                        // corsi di pietra")
r("g.translate(xc,0,z-6);const m=new THREE.Mesh(g,PIEs);m.castShadow=m.receiveShadow=true;sc.add(m)}",
  "g.translate(xc,0,z-6);const m=new THREE.Mesh(g,PIE);m.castShadow=m.receiveShadow=true;sc.add(m);\n"
  "  for(const dz of [-6.2,6.2]){const t=new THREE.Mesh(new THREE.TorusGeometry(r+1.1,1.3,4,16,Math.PI),PIEc);t.position.set(xc,hi,z+dz);t.castShadow=true;sc.add(t)}   // la ghiera dell'arco\n"
  "  for(const s2 of [-1,1])box(1.4,2.2,13,PIEc,xc+s2*(r+.2),hi-1.1,z)}                                                                                     // l'imposta")
r("box(NA*LA+14,4,14,PIE,c,HV+2,z);for(const dz of [-6.6,6.6])box(NA*LA+14,2,.8,PIEs,c,HV+5,z+dz);",
  "box(NA*LA+14,4,14,PIE,c,HV+2,z);box(NA*LA+16,1.2,15.6,PIEc,c,HV-.3,z);for(const dz of [-6.6,6.6]){box(NA*LA+14,2,.8,PIEs,c,HV+5,z+dz);box(NA*LA+14,.5,1.3,NEVEt,c,HV+6.2,z+dz)}")

# ---- DIGA: giunti orizzontali, contrafforti, cornici e colature agli scarichi, neve sul coronamento
r("if(sp){pezzo(fon,DG.y1,CEMENTO);pezzo(DG.y2,HD,CEMENTO)}else pezzo(fon,HD,CEMENTO);",
  "const fin=(w,h,d,m,y,dz=0)=>{const o=box(w,h,d,m,x,y,zz+dz);o.rotation.y=-a;return o};   // finiture, solo da guardare\n"
  "  if(sp){pezzo(fon,DG.y1,CEMENTO);pezzo(DG.y2,HD,CEMENTO);fin(R*da*1.1,3,18,CEMENTOs,DG.y2+1.5);fin(R*da*1.1,3,18,CEMENTOs,DG.y1-1.5);fin(R*da*1.0,DG.y1-fon-6,16.6,MACCHIA,(fon+DG.y1)/2-3)}else pezzo(fon,HD,CEMENTO);\n"
  "  for(let y=24;y<HD-6;y+=26){if(sp&&y>DG.y1-5&&y<DG.y2+5)continue;fin(R*da*1.06,1,17,CEMENTOs,y)}\n"
  "  if(i%6===3&&!sp)fin(3.2,HD-fon,19.6,CEMENTOs,(HD+fon)/2);\n"
  "  fin(R*da*1.04,.7,9,NEVEt,HD+3.3,-3);")
r("const DG={z:-2420,","const MACCHIA=M(0xb3afa9);\nconst DG={z:-2420,")

# ---- GHIACCIAIO: seracchi a schegge con la neve, crepacci scuri con l'orlo chiaro, striscioni al posto delle travi
r("{const z=RI.z,BLU=M(0x3f7fc4),BLUs=M(0x2c5f9e),",
  "const GHIv=new THREE.MeshPhongMaterial({vertexColors:true,emissive:col(0x1d5a73),emissiveIntensity:.22,shininess:70,specular:0xffffff,flatShading:true});\n"
  "const seracco=(r1,r2,h,k)=>{const G=new THREE.Group(),c0=col(0x4fb0dc),c1=col(0xe6f8fc),C=new THREE.Color(),q=(a,b,n)=>h2(Math.round(a*7)+k*131+n*17,Math.round(b*7)+n);\n"
  " const scheggia=(ra,rb,hh,lati,x,z,inc)=>{const ge=new THREE.CylinderGeometry(ra,rb,hh,lati,3),P=ge.attributes.position,cl=new Float32Array(P.count*3);\n"
  "  for(let v=0;v<P.count;v++){const X=P.getX(v),Y=P.getY(v),Z=P.getZ(v),t=(Y+hh/2)/hh;\n"
  "   if(t>.05&&t<.95){const f=1+.3*(q(X+Y,Z,1)-.5);P.setX(v,X*f);P.setZ(v,Z*f)}else if(t>=.95&&X*X+Z*Z>.01)P.setY(v,Y+hh*.16*(q(X,Z,2)-.5));\n"
  "   C.copy(c0).lerp(c1,t*t);cl[v*3]=C.r;cl[v*3+1]=C.g;cl[v*3+2]=C.b}\n"
  "  ge.setAttribute('color',new THREE.BufferAttribute(cl,3));ge.computeVertexNormals();const m=new THREE.Mesh(ge,GHIv);m.position.set(x,(hh-h)/2,z);m.rotation.z=inc;m.castShadow=true;G.add(m)};\n"
  " scheggia(r1*.8,r2,h,5+(k%3),0,0,0);scheggia(r1*.4,r2*.5,h*.6,5,r2*.45*(h2(k,1)*2-1),r2*.45*(h2(k,2)*2-1),(h2(k,3)-.5)*.3);\n"
  " const b=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),NEVEt);b.scale.set(r2*1.6,3.4,r2*1.6);b.position.y=-h/2+2.4;b.receiveShadow=true;G.add(b);\n"
  " const n=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),NEVEt);n.scale.set(r1*.8,r1*.3,r1*.8);n.position.y=h/2+r1*.05;G.add(n);return G};\n"
  "{const z=RI.z,BLU=M(0x1f5490),BLUs=M(0x173f72),ORLO=M(0xc3e6f4),")
r("L=60+rnd()*120,g=new THREE.Mesh(new THREE.BoxGeometry(L,8,3+rnd()*4),k%2?BLU:BLUs);g.position.set(cx,quota(cx,zz)-3.2,zz);",
  "L=60+rnd()*120,w=3+rnd()*4,g=new THREE.Group();{const o=new THREE.Mesh(new THREE.BoxGeometry(L,8,w+3.4),ORLO);o.position.y=-.3;g.add(o);g.add(new THREE.Mesh(new THREE.BoxGeometry(L*.97,8,w),k%2?BLU:BLUs))}g.position.set(cx,quota(cx,zz)-3.2,zz);")
r("r1=4+rnd()*6,r2=9+rnd()*8,g=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,5+(k%3)),GHI);","r1=4+rnd()*6,r2=9+rnd()*8,g=seracco(r1,r2,h,k);")
r("{const SCURO=M(0x34425e),ARA=M(0xff7a2f),","{const SCURO=M(0x5b7096),ARA=M(0xff7a2f),")
r("tubo(V3(xx,yy-1,zz),V3(xx,yy+30,zz),1,ARA,6)}box(56,3,2,ARA,x,quota(x,zz)+31,zz)}}",
  "tubo(V3(xx,yy-1,zz),V3(xx,yy+30,zz),.7,ARA,6)}\n"
  "   const q0=quota(x,zz)+29;tubo(V3(x-26,q0,zz),V3(x+26,q0,zz),.22,FERROc,4);for(let j=0;j<13;j++){const o=box(2.9,2.9,.3,j%2?ARA:BIANCO,x-24+j*4,q0-2.1,zz);o.rotation.z=Math.PI/4;o.castShadow=false}}}   // striscione di bandierine")
open(f,'w').write(s);print('ok')
