// ---------- PALAZZI COL DOWNTOWN CITY MEGAKIT (Quaternius, CC0) ----------
// I pezzi del kit (finestre, pareti, colonne, cornicioni, porte) sono in KIT. Ogni pezzo diventa una geometria con i colori del materiale,
// e un InstancedMesh per pezzo disegna tutte le sue copie sulle facciate dei palazzi vicini. I palazzi lontani sono scatole con la
// facciata "fotografata" dagli stessi pezzi all'avvio.
const KS=2; // scala dei pezzi: una finestra è larga 4 metri e un piano è alto 6
// i materiali del kit con le sue trame (ridotte a 512 o 256 pixel); alcune varianti sono la stessa trama tinta
const KFOTO=[];let kitCariche=0;
// materiali "veri": trama, rilievo (normal map), un po' di lucido; il vetro è trasparente e dietro si vedono le stanze, accese o spente
const KTEX={};{const N=Object.keys(KITT).length;for(const k in KITT){const im=new Image(),t=new THREE.Texture(im);im.onload=()=>{t.needsUpdate=true;if(++kitCariche===N)KFOTO.forEach(f=>f())};im.src=KITT[k];t.wrapS=t.wrapT=THREE.RepeatWrapping;if(!k.endsWith('N'))t.encoding=THREE.sRGBEncoding;t.anisotropy=8;KTEX[k]=t}}
const KMATV=['lit1','lit2','dark'].map(st=>{const T=KTEX,L=(t,c=[1,1,1],r=.85)=>new THREE.MeshStandardMaterial({map:T[t],normalMap:T[t+'N']||null,color:new THREE.Color(c[0],c[1],c[2]),roughness:r,metalness:0,flatShading:false});
 const D={MI_RedBrick:L('brick'),MI_RedBrick_Pale:L('brick',[1.5,1.3,1.12]),MI_Trim:L('trim'),MI_Trim_Dark:L('trim',[.2,.2,.22],.6),MI_Trim_Green:L('trim',[.28,.5,.38]),MI_Trim_MetalConcrete:L('metal',[1,1,1],.7),
  MI_FakeInterior:new THREE.MeshBasicMaterial({map:T[st],color:new THREE.Color(st==='dark'?.55:1,st==='dark'?.55:.95,st==='dark'?.6:.85)}),MI_Glass:new THREE.MeshStandardMaterial({color:new THREE.Color(.08,.1,.12),transparent:true,opacity:.42,roughness:.08,metalness:.6,depthWrite:false}),
  MI_Ornaments:L('orn'),MI_Roof_Slate:L('slate'),MI_Concrete:L('conc'),MI_Asphalt:L('conc',[.35,.35,.37]),
  MI_FakeInterior_1:new THREE.MeshBasicMaterial({map:T.lit1}),MI_FakeInterior_3:new THREE.MeshBasicMaterial({map:T.lit1,color:new THREE.Color(.8,.8,.75)}),MI_FakeInterior_2:new THREE.MeshBasicMaterial({map:T.lit2}),MI_FakeInterior_4:new THREE.MeshBasicMaterial({map:T.dark,color:new THREE.Color(.6,.6,.65)})};return KIT.m.map(n=>D[n]||L('conc'))});
const KMAT=KMATV[0];
const KG={};
function kitGeo(nm){if(KG[nm])return KG[nm];const d=KIT.pezzi[nm],dec=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
 const P=new Int16Array(dec(d.p)),U=new Int16Array(dec(d.u)),I=new Uint16Array(dec(d.i)),pos=new Float32Array(P.length),uv=new Float32Array(U.length);for(let i=0;i<P.length;i++)pos[i]=P[i]/KIT.q;for(let i=0;i<U.length;i++)uv[i]=U[i]/KIT.qu;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(I,1));for(const [m,i0,n] of d.g)g.addGroup(i0,n,m);
 g.computeVertexNormals();g.computeBoundingSphere();return KG[nm]=g}
// le famiglie di facciata: piano terra, pezzi per i piani (con la larghezza in moduli da 2), parete piena, colonne d'angolo, cornicione
const FAM={
 mattone:{terra:['Metal_FirstFloor_Window','Metal_FirstFloor_Window','DoorFrame_Wooden','Metal_FirstFloor_Window'],piani:[['Brick_Window_Trim_Single',1],['Brick_RedWhite_DoubleWindow',2],['Brick_Window_Trim',1],['Brick_Inset_Window',2]],pieno:'Brick_Plain_3',ang:['Brick_CornerColumn_Bottom','Brick_CornerColumn_Center','Brick_CornerColumn_Cap'],cor:'Cornice_Brick_Center',tetto:'Roof_SlateCornice_Window_1',nucleo:0x7a4436},
 crema:{terra:['Trim_FirstFloor_Window_001','Trim_FirstFloor_Window_001','DoorFrame_Wooden'],piani:[['Trim_Window',1]],pieno:'Trim_Plain_3',ang:['Trim_Column_Bottom','Trim_Column_Center','Trim_Column_Top'],cor:'Cornice_Trim_Center',tetto:'Roof_Slate_Window_1',nucleo:0xcfc4a4},
 loft:{terra:['Metal_FirstFloor_Window','Metal_FirstFloor_Wall','DoorFrame_Wooden','Metal_FirstFloor_Window'],piani:[['Metal_FullWindow',1]],sep:'Brick_Column_RedBricks',ang:['Brick_CornerColumn_Bottom','Brick_CornerColumn_Center','Brick_CornerColumn_Cap'],cor:'Cornice_Metal_Center',nucleo:0x4a2c26},
 vetro:{terra:['Metal_FirstFloor_Window','DoorFrame_Metal_Single','Metal_FirstFloor_Window'],piani:[['Metal_Window',2],['Metal_FullWindow',1],['Metal_Window_Half',1]],pieno:'Metal_Plain_3',ang:['Metal_Column_Bottom','Metal_Column_Center','Metal_Column_Top'],cor:'Cornice_Metal_Center',nucleo:0x6f6c68}};
const FAMN=Object.keys(FAM);
// tutti i pezzi di un palazzo: per ogni pezzo, l'elenco delle matrici (16 numeri ciascuna)
const kM=new THREE.Matrix4(),kB=new THREE.Matrix4(),kV=new THREE.Vector3(),kX=new THREE.Vector3(),kY=new THREE.Vector3(0,1,0),kZ=new THREE.Vector3();
function kitPezzo(out,nm,x,y,z,nx,nz,lx,ly,lz,ruota){ // nx,nz: verso fuori; lx,ly,lz: scale; ruota: per gli angoli, usa la base (n, su, -u)
 kZ.set(nx,0,nz);kX.crossVectors(kY,kZ);if(ruota){kV.copy(kX).negate();kX.copy(kZ);kZ.copy(kV)}kB.makeBasis(kX,kY,kZ);kM.makeScale(lx,ly,lz);kB.multiply(kM);kB.setPosition(x,y,z);(out[nm]||(out[nm]=[])).push(...kB.elements)}
const kVar=(nm,i,j,r)=>KIT.pezzi[nm].g.some(g=>KIT.m[g[0]]==='MI_FakeInterior')?nm+'|'+[0,0,1,2,0,2,1,0,2][(i*7+j*13+r*5)%9]:nm; // finestre: stanze accese o spente a caso
// una facciata: da (ax,az) a (bx,bz) guardando dal di fuori, tra le quote y0 e y1; terra: c'è il piano terra
function kitFacciata(out,F,pz,ax,az,bx,bz,y0,y1,terra,r,cima){const dx=bx-ax,dz=bz-az,W=Math.hypot(dx,dz);if(W<2*KS*.6||y1-y0<3*KS*.6)return;const ux=dx/W,uz=dz/W,nx=-uz,nz=ux; // normale verso fuori: chi guarda la facciata ha a a sinistra e b a destra
 const lm=pz[1],n=Math.max(1,Math.round(W/(2*KS*lm))),cw=W/n,sx=cw/(2*lm),m=Math.max(1,Math.round((y1-y0)/(3*KS))),rh=(y1-y0)/m,sy=rh/3;
 for(let j=0;j<m;j++){const y=y0+j*rh,gt=terra&&j===0;for(let i=0;i<n;i++){const t=(i+.5)*cw,x=ax+ux*t,z=az+uz*t;
   if(gt)kitPezzo(out,F.terra[(i+r)%F.terra.length],x,y,z,nx,nz,cw/2,sy,KS);                                                  // piano terra: vetrine e porte
   else if(F.pieno&&j%8===7&&lm===1)kitPezzo(out,F.pieno,x,y,z,nx,nz,sx,sy,KS);                        // qua e là un pezzo di muro pieno
   else kitPezzo(out,kVar(pz[0],i,j,r),x,y,z,nx,nz,sx,sy,KS);
   if(F.sep&&i>0)kitPezzo(out,F.sep,ax+ux*i*cw,y,az+uz*i*cw,nx,nz,KS,sy,KS)}} // tra una finestra e l'altra, i pilastri di mattoni
 for(let i=0;i<n;i++){const t=(i+.5)*cw;if(cima&&F.tetto)kitPezzo(out,F.tetto,ax+ux*t,y1,az+uz*t,nx,nz,cw/2,KS,KS);else kitPezzo(out,F.cor,ax+ux*t,y1,az+uz*t,nx,nz,cw/2,KS,KS)}} // in cima il cornicione, o sull'ultimo blocco il tetto d'ardesia a mansarda
function kitAngolo(out,F,x,z,nx,nz,y0,y1,terra){const m=Math.max(1,Math.round((y1-y0)/(3*KS))),rh=(y1-y0)/m;
 for(let j=0;j<m;j++){const nm=j===0&&terra?F.ang[0]:j===m-1?F.ang[2]:F.ang[1];kitPezzo(out,nm,x,y0+j*rh,z,nx,nz,KS,rh/3,KS)}} // (x,z) è l'estremo destro della facciata con normale (nx,nz)
// un palazzo fatto di scatole in coordinate del mondo [x0,x1,y0,y1,z0,z1]: facciate sui quattro lati (o solo su quelli in elenco) e colonne agli angoli
function kitPalazzo(out,F,boxes,r,lati,cima=true){const pz=F.piani[r%F.piani.length];for(const [x0,x1,y0,y1,z0,z1] of boxes){const t=y0<3;
  const fac=[[-1,0,x0,z0,x0,z1],[1,0,x1,z1,x1,z0],[0,-1,x1,z0,x0,z0],[0,1,x0,z1,x1,z1]];
  fac.forEach(([nx,nz,ax,az,bx,bz],q)=>{if(lati&&!lati[q])return;kitFacciata(out,F,pz,ax,az,bx,bz,y0,y1,t,r+q,cima);kitAngolo(out,F,bx,bz,nx,nz,y0,y1,t)})}}
// i pezzi di un palazzo generico, in coordinate del mondo: facciata sul viale e due fianchi; sul tetto qualche condizionatore
function kitCasa(P){if(P.mods)return P.mods;const out={},F=FAM[P.f],l=P.l,lati=[l>0,l<0,true,true];
 const box=t=>{const xa=P.x0+l*t[0],xb=P.x0+l*t[1];return [Math.min(xa,xb),Math.max(xa,xb),t[2]+1.5,t[3]+1.5,P.z+t[4],P.z+t[5]]};
 P.t.forEach((t,i)=>kitPalazzo(out,F,[box(t)],P.pz,lati,i===P.t.length-1));
 const T=P.t[P.t.length-1],b=box(T);for(let i=0;i<4;i++){const x=b[0]+(b[1]-b[0])*(.2+.6*h2(P.k+i,3)),z=b[4]+(b[5]-b[4])*(.2+.6*h2(P.k+i,4));kitPezzo(out,'Prop_ACUnit',x,b[3],z,0,1,KS*1.6,KS*1.6,KS*1.6)}
 const M={};for(const nm in out)M[nm]=new Float32Array(out[nm]);return P.mods=M}
// le copie dei pezzi per tutti i palazzi vicini: un InstancedMesh per pezzo, rifatto solo quando cambia l'elenco dei palazzi vicini
const KIM={},kitMat=KMAT,kSpl=nm=>{const p=nm.split('|');return [p[0],KMATV[+(p[1]||0)]]};let kitFirma='';
function kitAggiorna(lista){const firma=lista.map(P=>P.id).join(',');if(firma===kitFirma)return;kitFirma=firma;const tot={};
 for(const P of lista){const m=kitCasa(P);for(const nm in m)tot[nm]=(tot[nm]||0)+m[nm].length/16}
 for(const nm in KIM)if(!tot[nm])KIM[nm].count=0;
 for(const nm in tot){let im=KIM[nm];if(!im||im.instanceMatrix.count<tot[nm]){if(im){sc.remove(im);im.dispose()}{const [g0,mt]=kSpl(nm);im=new THREE.InstancedMesh(kitGeo(g0),mt,Math.ceil(tot[nm]*1.4)+8)};im.frustumCulled=false;im.receiveShadow=true;sc.add(im);KIM[nm]=im}
  const A=im.instanceMatrix.array;let o=0;for(const P of lista){const m=P.mods[nm];if(m){A.set(m,o);o+=m.length}}im.count=o/16;im.instanceMatrix.needsUpdate=true}}
// la facciata "fotografata": due moduli per due piani, ripresi di fronte con una luce morbida, diventano la trama dei palazzi lontani
const KTX={};
function kitTrama(f,pz){const key=f+pz;if(KTX[key])return KTX[key];const F=FAM[f],P=F.piani[pz%F.piani.length],out={},s=new THREE.Scene(),W=4*KS,H=6*KS;
 kitFacciata(out,F,P,-W/2,0,W/2,0,0,H,false,0,false);for(const nm in out){const a=out[nm],c=a.length/16,[g0,mt]=kSpl(nm),im=new THREE.InstancedMesh(kitGeo(g0),mt,c);for(let i=0;i<c;i++){kM.fromArray(a,i*16);im.setMatrixAt(i,kM)}s.add(im)}
 s.add(new THREE.AmbientLight(0xffffff,.8));const dl=new THREE.DirectionalLight(0xffffff,.45);dl.position.set(.3,1,1);s.add(dl);
 const oc=new THREE.OrthographicCamera(-W/2,W/2,H,0,1,50);oc.position.set(0,0,20);oc.lookAt(0,0,0);
 const rt=new THREE.WebGLRenderTarget(256,256,{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping});rt.texture.encoding=THREE.sRGBEncoding;rt.texture.generateMipmaps=true;rt.texture.minFilter=THREE.LinearMipmapLinearFilter;
 const foto=()=>{const vb=ren.getRenderTarget(),cc0=ren.getClearColor(new THREE.Color()),ca0=ren.getClearAlpha();ren.setRenderTarget(rt);ren.setClearColor(col(F.nucleo),1);ren.clear();ren.render(s,oc);ren.setRenderTarget(vb);ren.setClearColor(cc0,ca0)};
 foto();KFOTO.push(foto);return KTX[key]=new THREE.MeshLambertMaterial({map:rt.texture})} // se le trame non sono ancora pronte, la foto si rifà quando arrivano
// scatole con la trama del kit: 12 metri di trama in largo, 18 in alto
function fondiK(geos){const P=[],U=[];for(const g0 of geos){const g=g0.index?g0.toNonIndexed():g0;const a=g.attributes;g.computeVertexNormals();
  for(let i=0;i<a.position.count;i++){const x=a.position.getX(i),y=a.position.getY(i),z=a.position.getZ(i),nx=a.normal.getX(i),nz=a.normal.getZ(i);P.push(x,y,z);U.push((Math.abs(nx)>Math.abs(nz)?z:x)/(4*KS),y/(6*KS))}}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));o.computeVertexNormals();return o}
const matTettoK=new THREE.MeshLambertMaterial({color:col(0x7a7b80)});
