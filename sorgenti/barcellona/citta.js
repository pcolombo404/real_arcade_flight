// ===================== BARCELLONA VERA: la mappa diventa città =====================
// MAPPA (mappa.json) viene da OpenStreetMap / Overture Maps: strade, palazzi con le altezze, alberi, verde, mare. Vedi mappa/ e LEGGIMI.txt.
// Misure in metri; x verso est, z verso sud, origine in plaça Catalunya. La città è divisa in riquadri di 250 m che si costruiscono quando ti avvicini.
const RQ=MAPPA.t,NX=MAPPA.nx,NZ=MAPPA.nz,OX=MAPPA.x0*RQ,OZ=MAPPA.z0*RQ,ALTO=.14,MARE=-1.6;
const RIQ=[],NODI=[],ARCHI=[];
{const s=atob(MAPPA.b),B=new Uint8Array(s.length);for(let i=0;i<s.length;i++)B[i]=s.charCodeAt(i);MAPPA.b=null;let p=0;const Q=MAPPA.q;
 const u=()=>{let r=0,k=0,b;do{b=B[p++];r|=(b&127)<<k;k+=7}while(b&128);return r>>>0},z=()=>{const n=u();return (n>>>1)^-(n&1)};
 const poli=(ox,oz)=>{const o=[];for(let n=u();n--;){const an=[];for(let r=u();r--;){const m=u(),a=new Float32Array(m*2);let x=0,y=0;for(let i=0;i<m;i++){x+=z();y+=z();a[i*2]=ox+x*Q;a[i*2+1]=oz+y*Q}an.push(a)}o.push(an)}return o};
 for(let iz=0;iz<NZ;iz++)for(let ix=0;ix<NX;ix++){const ox=OX+ix*RQ,oz=OZ+iz*RQ,R={ix,iz,ox,oz,cx:ox+RQ/2,cz:oz+RQ/2,archi:[],stato:0};R.marc=poli(ox,oz);R.verde=poli(ox,oz);R.sabbia=poli(ox,oz);R.acqua=poli(ox,oz);R.strade=u()?poli(ox,oz):null;
  R.pal=[];for(let n=u();n--;){const h=u(),P={h:(h>>1)/2,nascosto:h&1,an:[],fl:[]};for(let r=u();r--;){const m=u(),a=new Float32Array(m*2),f=new Uint8Array(m);let x=0,y=0;for(let i=0;i<m;i++){const v=u();f[i]=v&3;x+=(v>>>3)^-((v>>>2)&1);y+=z();a[i*2]=ox+x*Q;a[i*2+1]=oz+y*Q}P.an.push(a);P.fl.push(f)}R.pal.push(P)}
  {const m=u(),a=new Float32Array(m*2);let x=0,y=0;for(let i=0;i<m;i++){x+=z();y+=z();a[i*2]=ox+x*Q;a[i*2+1]=oz+y*Q}R.alberi=a}RIQ.push(R)}
 {let x=0,y=0;for(let n=u();n--;){x+=z();y+=z();NODI.push({x:x*Q,z:y*Q,a:[]})}}
 for(let n=u();n--;){const a=u(),b=u(),w=u()/5,c=u(),v=u()-1,nm=MAPPA.nomi[u()],m=u(),P=[[NODI[a].x,NODI[a].z]];let x=Math.round(P[0][0]/Q),y=Math.round(P[0][1]/Q);for(let i=0;i<m;i++){x+=z();y+=z();P.push([x*Q,y*Q])}P.push([NODI[b].x,NODI[b].z]);
  const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const A={i:ARCHI.length,a,b,w,c,v,n:nm,P,S,L:S[S.length-1]};if(A.L<.4)A.c=-1;ARCHI.push(A);NODI[a].a.push(A);NODI[b].a.push(A)}}
const riq=(x,z)=>{const i=Math.floor((x-OX)/RQ),j=Math.floor((z-OZ)/RQ);return i<0||j<0||i>=NX||j>=NZ?null:RIQ[j*NX+i]};
// punto e direzione lungo una strada
function lungo(A,s,o={}){s=clamp(s,0,A.L);let i=1;while(i<A.S.length-1&&A.S[i]<s)i++;const l=A.S[i]-A.S[i-1]||1,t=(s-A.S[i-1])/l,p=A.P[i-1],q=A.P[i];o.x=p[0]+(q[0]-p[0])*t;o.z=p[1]+(q[1]-p[1])*t;o.dx=(q[0]-p[0])/l;o.dz=(q[1]-p[1])/l;return o}
for(const A of ARCHI){const o=lungo(A,A.L/2),R=riq(o.x,o.z);if(R)R.archi.push(A)}
// le strade per zona, per sapere in che via sei
const CG=50,GRIGLIA=new Map(),kG=(x,z)=>Math.floor(x/CG)*4096+Math.floor(z/CG);
for(const A of ARCHI)if(A.c>=0){const v=new Set();for(let s=0;;s=Math.min(A.L,s+20)){const o=lungo(A,s);for(const a of [-9,9])for(const b of [-9,9])v.add(kG(o.x+a,o.z+b));if(s>=A.L)break}for(const k of v){if(!GRIGLIA.has(k))GRIGLIA.set(k,[]);GRIGLIA.get(k).push(A)}}
function suArco(A,x,z){let b=1e9,o=null;for(let i=1;i<A.P.length;i++){const p=A.P[i-1],q=A.P[i],dx=q[0]-p[0],dz=q[1]-p[1],l2=dx*dx+dz*dz||1,t=clamp(((x-p[0])*dx+(z-p[1])*dz)/l2,0,1),d=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t);if(d<b){b=d;o={d,s:A.S[i-1]+t*Math.sqrt(l2),A}}}return o}
function viaVicina(x,z,cmin=1,nome=false){let m=null;for(const R of [0,1,2,4]){for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++)for(const A of GRIGLIA.get(kG(x+i*CG,z+j*CG))||[]){if(A.c<cmin||nome&&!A.n)continue;const o=suArco(A,x,z);if(!m||o.d<m.d)m=o}if(m)return m}return m}

// ---------- trame disegnate qui: facciate, botteghe, marciapiede, asfalto (tutte in una sola pila di immagini) ----------
const LATO=TEL?256:512,TR={LISCIO:0,PANOT:1,ASFALTO:2,PRATO:3,SABBIA:4,TETTO:5,CIECO:6,EIX:7,EIX2:8,VECCHIO:9,FASCE:10,VETRO:11,RETRO:12,BOTT:13,BOTT2:14,PORTE:15};
const PILA=(()=>{const N=16,D=new Uint8Array(LATO*LATO*4*N),k=LATO/512,mk=()=>{const c=document.createElement('canvas');c.width=c.height=LATO;const g=c.getContext('2d',{willReadFrequently:true});g.scale(k,k);return g},g=mk(),m=mk();let q=5;const r=()=>(q=(q*16807)%2147483647)/2147483647;
 // tinta=true: il colore si moltiplica per quello del palazzo; false: resta com'è (vetri, ferro, legno)
 const B=(x,y,w,h,c,tinta)=>{g.fillStyle=c;g.fillRect(x,y,w,h);m.fillStyle=tinta?'#fff':'#000';m.fillRect(x,y,w,h)};
 const fine=n=>{const a=g.getImageData(0,0,LATO,LATO).data,b=m.getImageData(0,0,LATO,LATO).data,o=n*LATO*LATO*4;for(let i=0;i<a.length;i+=4){D[o+i]=a[i];D[o+i+1]=a[i+1];D[o+i+2]=a[i+2];D[o+i+3]=b[i]}};
 const vetro=(x,y,w,h,telaio='#f3ede0')=>{B(x,y,w,h,telaio);const a=5,n=2,pw=(w-a*(n+1))/n;for(let i=0;i<n;i++){const X=x+a+i*(pw+a);B(X,y+a,pw,h-2*a,'#3c5866');B(X,y+a,pw,(h-2*a)*.34,'#6f93a3');B(X+pw*.55,y+a,pw*.2,h-2*a,'#57798a')}B(x,y+h*.34,w,a,telaio)};
 const persiana=(x,y,w,h,c,s)=>{B(x,y,w,h,c);for(let j=y+6;j<y+h-4;j+=9)B(x+3,j,w-6,3,s)};
 const ringhiera=(x,y,w,h)=>{B(x-6,y+h,w+12,9,'#e9e1d0',true);B(x-6,y+h+9,w+12,6,'#8f8574',true);for(let i=x;i<=x+w;i+=9)B(i,y,2.4,h,'#25282a');B(x-3,y,w+6,4,'#25282a')};
 B(0,0,512,512,'#fff',true);fine(TR.LISCIO);
 // il panot: mattonelle grigie coi giunti
 B(0,0,512,512,'#c9c1b3',true);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=184+Math.floor(r()*14);B(i*64+1.5,j*64+1.5,61,61,`rgb(${v},${v-7},${v-19})`,true)}fine(TR.PANOT);
 B(0,0,512,512,'#77756f',true);for(let i=0;i<900;i++){const v=108+Math.floor(r()*20);B(r()*512,r()*512,2+r()*5,2+r()*4,`rgb(${v},${v-1},${v-6})`,true)}fine(TR.ASFALTO);
 B(0,0,512,512,'#87a650',true);for(let i=0;i<420;i++)B(r()*512,r()*512,8+r()*26,5+r()*14,['#7c9d49','#93b05a','#80a04c'][i%3],true);fine(TR.PRATO);
 B(0,0,512,512,'#ecd6a4',true);for(let i=0;i<260;i++)B(r()*512,r()*512,8+r()*30,3+r()*6,['#e6cd98','#f1deb2'][i%2],true);fine(TR.SABBIA);
 B(0,0,512,512,'#c98d68',true);for(let i=0;i<16;i++)for(let j=0;j<16;j++)B(i*32+1,j*32+1,30,30,['#cc916c','#c58863','#d09874'][Math.floor(r()*3)],true);fine(TR.TETTO);
 B(0,0,512,512,'#f2ece0',true);for(let i=0;i<14;i++)B(r()*480,r()*430,30+r()*110,20+r()*70,['#ebe3d4','#f6f1e7','#e6ddcc'][i%3],true);fine(TR.CIECO);
 // Eixample: porte-finestre alte con la cornice di pietra e le persiane; una trama = 2 campate x 2 piani
 const muro=()=>{B(0,0,512,512,'#f6f1e6',true)};
 muro();for(let j=0;j<2;j++){B(0,j*256+248,512,8,'#ddd3bf',true);for(let i=0;i<2;i++){const x=i*256+72,y=j*256+44;B(x-16,y-20,144,232,'#fffaf0',true);B(x-22,y-30,156,14,'#e2d8c4',true);B(x-22,y-16,156,5,'#b5a88f',true);vetro(x+18,y,76,204);const c=j?'#4d7259':'#4d7259';persiana(x-6,y,22,204,c,'#3a5945');persiana(x+96,y,22,204,c,'#3a5945')}}fine(TR.EIX);
 // Eixample modernista: graffiti sull'intonaco e archi
 muro();for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.strokeStyle='rgba(190,160,110,.42)';g.lineWidth=4;g.beginPath();g.arc(i*64+32,j*64+32,18,0,7);g.stroke();g.beginPath();g.arc(i*64,j*64,14,0,7);g.stroke()}
 for(let j=0;j<2;j++){B(0,j*256+244,512,12,'#d9ccb0',true);for(let i=0;i<2;i++){const x=i*256+76,y=j*256+52;for(const [G,c] of [[g,'#fff8ea'],[m,'#fff']]){G.fillStyle=c;G.beginPath();G.arc(x+52,y+16,70,Math.PI,0);G.fill()}B(x-18,y+16,140,196,'#fff8ea',true);for(const [G,c] of [[g,'#6d4a30'],[m,'#000']]){G.fillStyle=c;G.beginPath();G.arc(x+52,y+16,50,Math.PI,0);G.fill()}vetro(x+2,y+12,100,192,'#8a6242')}}fine(TR.EIX2);
 // città vecchia: finestre più piccole, persiane di legno, panni stesi
 B(0,0,512,512,'#f1e8d6',true);for(let i=0;i<9;i++)B(r()*440,r()*440,40+r()*90,14+r()*40,'#e8dcc5',true);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const x=i*256+86,y=j*256+62;B(x-8,y-8,98,186,'#dfd2b8',true);if((i+j)%2){vetro(x,y,82,170,'#7b5a3c')}else{persiana(x,y,41,170,'#7d5b3d','#5f432b');persiana(x+41,y,41,170,'#86633f','#5f432b')}
  if(!j&&i)for(let c=0;c<4;c++)B(x-26+c*36,y+128,26,34+c%2*12,['#e9e4da','#c9543f','#5b86a5','#f0c35a'][c])}fine(TR.VECCHIO);
 // case del dopoguerra: fasce di balcone e tende da sole
 B(0,0,512,512,'#ece4d6',true);for(let j=0;j<2;j++){const y=j*256;B(0,y+40,512,150,'#4a5f69');for(let i=0;i<4;i++){vetro(i*128+10,y+44,104,146,'#d9d4c8')}for(let i=0;i<4;i++)if((i*3+j*5)%4<2){const c=['#3f7a58','#d98b3f'][(i+j)%2];B(i*128+4,y+40,120,58+i*7,c);for(let s=0;s<120;s+=24)B(i*128+4+s,y+40,10,58+i*7,'rgba(255,255,255,.25)')}B(0,y+186,512,60,'#f8f2e6',true);B(0,y+186,512,5,'#8b8377',true);B(0,y+246,512,10,'#c9bfae',true)}fine(TR.FASCE);
 // uffici: vetro a righe
 B(0,0,512,512,'#55748a');for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=['#5d8198','#6a90a6','#4d6d83','#7aa0b3'][Math.floor(r()*4)];B(i*128+5,j*128+10,118,92,v)}for(let j=0;j<4;j++){B(0,j*128+102,512,26,'#e4e2da',true)}for(let i=0;i<4;i++)B(i*128-3,0,7,512,'#cfd3d2',true);fine(TR.VETRO);
 // il lato cortile: gallerie di vetro e tubi
 B(0,0,512,512,'#e9dfcc',true);for(let j=0;j<2;j++){const y=j*256;for(let i=0;i<2;i++){B(i*256+26,y+60,150,130,'#d5cbb8',true);for(let c=0;c<4;c++)B(i*256+32+c*36,y+66,31,118,c%2?'#597583':'#6b8996')}B(196,y+140,42,30,'#dcdcd6');B(0,y+250,512,6,'#c8bca5',true)}B(236,0,9,512,'#a89c86',true);fine(TR.RETRO);
 // piano terra con le botteghe (alto 4,4 m): archi, vetrine, saracinesche
 const insegne=['#c9432f','#2f6e52','#2d5f94','#e0a12e'];
 B(0,0,512,512,'#e6dcc8',true);for(let i=0;i<2;i++){const x=i*256;B(x+22,96,212,416,'#cfc3aa',true);B(x+32,150,192,330,'#33434b');B(x+40,158,86,314,'#5f7e8b');B(x+132,158,84,314,'#6b8c98');B(x+40,390,176,82,'#d9b27c');for(let c=0;c<5;c++)B(x+48+c*34,404+c%2*16,22,60,['#c9543f','#e8c25a','#4f8a66','#ece6da','#5b86a5'][c]);B(x+28,104,200,42,insegne[i]);B(x+60,118,136,13,'#fff3dc')}B(0,0,512,16,'#fff8ea',true);B(0,16,512,6,'#a99d88',true);fine(TR.BOTT);
 B(0,0,512,512,'#ded3be',true);for(let i=0;i<2;i++){const x=i*256;if(i){B(x+30,120,196,392,'#8c9296');for(let y=126;y<508;y+=14)B(x+30,y,196,4,'#737a7e');B(x+90,250,80,60,'#e0a12e')}else{B(x+22,110,212,402,'#3a4a50');B(x+30,118,196,250,'#7b9ba6');B(x+30,376,196,136,'#6a4a33');B(x+100,130,60,382,'#54351f');B(x+22,72,212,40,insegne[3]);B(x+50,85,150,12,'#4b2b1a')}}B(0,0,512,16,'#fff8ea',true);B(0,16,512,6,'#a99d88',true);fine(TR.BOTT2);
 B(0,0,512,512,'#dccfb6',true);for(let y=30;y<512;y+=60)B(0,y,512,4,'#c5b799',true);for(let i=0;i<2;i++){const x=i*256+58;for(const [G,c] of [[g,'#fff6e2'],[m,'#fff']]){G.fillStyle=c;G.beginPath();G.arc(x+70,196,84,Math.PI,0);G.fill()}B(x-14,196,168,316,'#fff6e2',true);for(const [G,c] of [[g,'#5b3d27'],[m,'#000']]){G.fillStyle=c;G.beginPath();G.arc(x+70,196,66,Math.PI,0);G.fill()}B(x+4,196,132,316,'#6c4930');B(x+67,196,6,316,'#432b1a');for(const a of [16,82])for(const b of [230,370])B(x+a,b,42,110,'#7d5839')}B(0,0,512,16,'#fff8ea',true);fine(TR.PORTE);
 const t=new THREE.DataTexture2DArray(D,LATO,LATO,N);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=TEL?4:8;t.needsUpdate=true;return t})();
const conPila=mt=>{mt.vertexColors=true;mt.onBeforeCompile=s=>{s.uniforms.pila={value:PILA};
 s.vertexShader='attribute vec3 aU;varying vec3 vU;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvU=aU;');
 s.fragmentShader='precision highp sampler2DArray;uniform sampler2DArray pila;varying vec3 vU;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 tx=texture(pila,vec3(vU.x,-vU.y,floor(vU.z+.5)));diffuseColor.rgb*=pow(tx.rgb,vec3(2.2))*mix(vec3(1.),vColor,tx.a);').replace('#include <color_fragment>','')};return mt};
const MCASE=conPila(new THREE.MeshLambertMaterial({side:THREE.DoubleSide,shadowSide:THREE.DoubleSide})),MSUOLO=conPila(new THREE.MeshLambertMaterial({side:THREE.DoubleSide})),MSEGNI=conPila(new THREE.MeshLambertMaterial({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));

// ---------- geometria: un raccoglitore di facce ----------
class Facce{constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.i=[];this.k=0}
 v(x,y,z,nx,ny,nz,c,u,v,l){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(c[0],c[1],c[2]);this.u.push(u,v,l);return this.k++}
 // quadrilatero verticale da a a b (visto da fuori, a a sinistra)... n = verso fuori
 muro(ax,az,bx,bz,y0,y1,nx,nz,c,u0,u1,v0,v1,l){const a=this.v(ax,y0,az,nx,0,nz,c,u0,v0,l),b=this.v(bx,y0,bz,nx,0,nz,c,u1,v0,l),d=this.v(bx,y1,bz,nx,0,nz,c,u1,v1,l),e=this.v(ax,y1,az,nx,0,nz,c,u0,v1,l);this.i.push(a,b,d,a,d,e)}
 piano(an,y,c,l,k){const V=an.map(a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new THREE.Vector2(a[i],a[i+1]));return o}),T=THREE.ShapeUtils.triangulateShape(V[0].slice(),V.slice(1).map(h=>h.slice())),b=this.k,W=V.flat();for(const q of W)this.v(q.x,y,q.y,0,1,0,c,q.x*k,q.y*k,l);
  for(const [a,e,f] of T){const A=W[a],E=W[e],F=W[f];if((E.x-A.x)*(F.y-A.y)-(E.y-A.y)*(F.x-A.x)>0)this.i.push(b+a,b+f,b+e);else this.i.push(b+a,b+e,b+f)}}
 quad(P,y,c,l){const o=P.map(([x,z])=>this.v(x,y,z,0,1,0,c,x*.25,z*.25,l));const [A,E,,F]=P;if((E[0]-A[0])*(F[1]-A[1])-(E[1]-A[1])*(F[0]-A[0])>0)this.i.push(o[0],o[2],o[1],o[0],o[3],o[2]);else this.i.push(o[0],o[1],o[2],o[0],o[2],o[3])}
 mesh(mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(this.n,x=>x*127),3,true));g.setAttribute('color',new THREE.BufferAttribute(Uint8Array.from(this.c,x=>clamp(x,0,1)*255),3,true));g.setAttribute('aU',new THREE.BufferAttribute(new Float32Array(this.u),3));g.setIndex(this.i);const o=new THREE.Mesh(g,mat);o.matrixAutoUpdate=false;o.receiveShadow=true;return o}}
const tinta=c=>{const k=col(c);return [k.r,k.g,k.b]},BI=[1,1,1];
const TINTE={eix:[0xf3dfb6,0xeed3a2,0xf6ead0,0xe9c39c,0xf0cdb0,0xe3d8bd,0xd9ccab,0xf2d9c4,0xe6b98f,0xd7d9c0,0xefe4d2].map(tinta),vecchio:[0xe8c48e,0xe0b07a,0xefd9ae,0xd99f73,0xeccfa8,0xd8c39c,0xe5b596,0xf0e2c4].map(tinta),mod:[0xf2ede2,0xe6ddcc,0xd9cbb4,0xc98a68,0xe9e4da,0xd8b48c].map(tinta),vetro:[0xf0efe9,0xd6dad9,0xc9cfd0].map(tinta),tetto:[0xffffff,0xf3e3d6,0xe6d3c4,0xd8d2ca].map(tinta)};
const inVecchia=(x,z)=>{const a=(x+z)*.707,b=(x-z)*.707;return a>40&&a<1500&&b>-900&&b<640};
const PIANO=3.3,CAMP=3.2,TERRA=4.4;
// ---------- balconi, tende, alberi: pezzi ripetuti ----------
const unisci=L=>{const P=[],C=[],N=[];for(const [g0,c0] of L){const g=g0.index?g0.toNonIndexed():g0,a=g.attributes.position,c=col(c0);if(!g.attributes.normal)g.computeVertexNormals();for(let i=0;i<a.count;i++){P.push(a.getX(i),a.getY(i),a.getZ(i));C.push(c.r,c.g,c.b)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g};
const COLV=new THREE.MeshLambertMaterial({vertexColors:true}),COLT=new THREE.MeshLambertMaterial({vertexColors:true});   // COLT solo per le copie tinte una a una: in r128 lo stesso materiale non può fare le due cose
const BALC=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#23272a';for(let i=0;i<=128;i+=16)g.fillRect(Math.min(i,124),16,4,112);g.fillRect(0,16,128,6);g.fillRect(0,110,128,6);for(let i=8;i<128;i+=16){g.beginPath();g.arc(i,64,6,0,7);g.lineWidth=2.5;g.strokeStyle='#23272a';g.stroke()}g.fillStyle='#efe6d4';g.fillRect(0,0,128,14);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;const P=[],U=[],q=(a,b,c2,d,pietra)=>{for(const [v,uv] of [[a,[0,0]],[b,[1,0]],[c2,[1,.89]],[a,[0,0]],[c2,[1,.89]],[d,[0,.89]]]){P.push(...v);U.push(...(pietra?[.5,.96]:uv))}};
 // z = fuori dal muro; largo 1 (si scala), sporge 0,75
 const z=.75,h=.95;q([-.5,0,z],[.5,0,z],[.5,h,z],[-.5,h,z]);q([.5,0,z],[.5,0,0],[.5,h,0],[.5,h,z]);q([-.5,0,0],[-.5,0,z],[-.5,h,z],[-.5,h,0]);
 q([-.53,-.16,z+.05],[.53,-.16,z+.05],[.53,0,z+.05],[-.53,0,z+.05],1);q([-.53,-.16,0],[.53,-.16,0],[.53,-.16,z+.05],[-.53,-.16,z+.05],1);q([-.53,0,z+.05],[.53,0,z+.05],[.53,0,0],[-.53,0,0],1);q([.53,-.16,z+.05],[.53,-.16,0],[.53,0,0],[.53,0,z+.05],1);q([-.53,-.16,0],[-.53,-.16,z+.05],[-.53,0,z+.05],[-.53,0,0],1);
 const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(P,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));e.computeVertexNormals();return {g:e,m:new THREE.MeshLambertMaterial({map:t,alphaTest:.4,side:THREE.DoubleSide})}})();
const TENDA=(()=>{const g=new THREE.BoxGeometry(1,.07,1.5);g.rotateX(.36);g.translate(0,0,.72);const f=new THREE.BoxGeometry(1,.26,.05);f.translate(0,-.36,1.42);return unisci([[g,0xffffff],[f,0xf0f0f0]])})();
const ALBERI=(()=>{const pz=[],T=new THREE.CylinderGeometry(.13,.24,4.2,6);T.translate(0,2,0);pz.push([T,0xb8ab8c]);for(let k=0;k<4;k++){const b=new THREE.BoxGeometry(.24,.5,.1);b.translate(k%2?.06:-.06,.7+k*.85,.17);pz.push([b,0x8f8464])}
 const V=[0x7d9a45,0x94a84c,0x6f8f3f,0xb29a45,0x86a04a,0x9db052];for(let k=0;k<6;k++){const a=k*1.05,r=k?1.5:0,g=new THREE.IcosahedronGeometry(k?1.55:1.9,0);g.scale(1,.82,1);g.rotateY(k);g.translate(Math.cos(a)*r,5.6+(k%3)*.75+(k?0:.9),Math.sin(a)*r);pz.push([g,V[k]])}
 const pa=[],t=new THREE.CylinderGeometry(.16,.27,8,6);t.translate(0,4,0);pa.push([t,0xa58a63]);for(let k=0;k<9;k++){const a=k*.698,g=new THREE.BoxGeometry(2.7,.07,.55,2,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+1.35;p.setXYZ(i,x,p.getY(i)-x*x*.2+.35*x,p.getZ(i)*(1.15-x*.32))}g.rotateY(a);g.translate(0,8.1,0);pa.push([g,k%2?0x5f8a47:0x74994c])}{const g=new THREE.IcosahedronGeometry(.42,0);g.translate(0,7.9,0);pa.push([g,0xc08a3f])}
 return [unisci(pz),unisci(pa)]})();
const O3=new THREE.Object3D();
const copie=(g,m,L,ombra)=>{const im=new THREE.InstancedMesh(g,m,L.length);let y=0;L.forEach(([x,yy,z,ry,sx,sy,sz,c],i)=>{O3.position.set(x,yy,z);O3.rotation.set(0,ry,0);O3.scale.set(sx,sy,sz);O3.updateMatrix();im.setMatrixAt(i,O3.matrix);if(c!==undefined)im.setColorAt(i,c)});im.castShadow=ombra;im.receiveShadow=true;im.frustumCulled=false;im.matrixAutoUpdate=false;return im};

// ---------- urti: muri e tronchi, in una griglia di celle da 12 m ----------
const CU=12,MURI=new Map(),TRONCHI=new Map(),kU=(x,z)=>Math.floor(x/CU)*8192+Math.floor(z/CU);
function mettiMuro(ax,az,bx,bz,h){const s={ax,az,bx,bz,h},x0=Math.floor(Math.min(ax,bx)/CU),x1=Math.floor(Math.max(ax,bx)/CU),z0=Math.floor(Math.min(az,bz)/CU),z1=Math.floor(Math.max(az,bz)/CU);for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const k=i*8192+j;if(!MURI.has(k))MURI.set(k,[]);MURI.get(k).push(s)}}
function urtiDi(R){if(R.urti)return;R.urti=true;for(const P of R.pal)P.an.forEach((a,r)=>{const n=a.length/2;for(let i=0;i<n;i++)if(P.fl[r][i]){const j=(i+1)%n;mettiMuro(a[i*2],a[i*2+1],a[j*2],a[j*2+1],P.h)}});
 for(let i=0;i<R.alberi.length;i+=2){const x=R.alberi[i],z=R.alberi[i+1],k=kU(x,z);if(!TRONCHI.has(k))TRONCHI.set(k,[]);TRONCHI.get(k).push([x,z])}}
// ---------- che cosa c'è sotto le ruote: 0 strada, 1 marciapiede, 2 prato, 3 sabbia, 4 acqua ----------
const gT=(()=>{const c=document.createElement('canvas');c.width=c.height=RQ*2;return c.getContext('2d',{willReadFrequently:true})})();
function suoloDi(R){if(R.suolo)return R.suolo;const n=RQ*2;gT.setTransform(1,0,0,1,0,0);gT.fillStyle='#000';gT.fillRect(0,0,n,n);gT.setTransform(2,0,0,2,-R.ox*2,-R.oz*2);
 for(const [L,c] of [[R.marc,'#f00'],[R.verde,'#0f0'],[R.sabbia,'#ff0'],[R.acqua,'#00f']]){gT.fillStyle=c;for(const an of L){gT.beginPath();for(const a of an){for(let i=0;i<a.length;i+=2)i?gT.lineTo(a[i],a[i+1]):gT.moveTo(a[i],a[i+1]);gT.closePath()}gT.fill('evenodd')}}
 const d=gT.getImageData(0,0,n,n).data,s=new Uint8Array(n*n);for(let i=0;i<s.length;i++){const r=d[i*4]>127,g=d[i*4+1]>127;s[i]=d[i*4+2]>127?4:r&&g?3:g?2:r?1:0}return R.suolo=s}
function suolo(x,z){const R=riq(x,z);if(!R)return 1;const s=suoloDi(R);return s[Math.min(499,(z-R.oz)*2|0)*500+Math.min(499,(x-R.ox)*2|0)]}
const altezza=t=>t===0?0:t===4?MARE-1:t===3?.06:ALTO;

// ---------- costruzione di un riquadro ----------
function strisce(R,F){const b=tinta(0xf4f1e8),gi=tinta(0xf2c14a);
 for(const A of R.archi){if(A.c<2||A.L<16)continue;const inc=n=>NODI[n].a.filter(q=>q.c>=1).length>2,gir=n=>{let m=0;for(const q of NODI[n].a)if(q!==A)m=Math.max(m,q.w/2);return m},r0=inc(A.a)?gir(A.a)+3:0,r1=inc(A.b)?gir(A.b)+3:0;let s0=r0,s1=A.L-r1;if(s1-s0<6)continue;const o={};
  const pezzo=(s,d,l,w,c)=>{lungo(A,s,o);const nx=-o.dz,nz=o.dx,x=o.x+nx*d,z=o.z+nz*d,a=o.dx*l/2,e=o.dz*l/2,f=nx*w/2,g=nz*w/2;F.quad([[x-a-f,z-e-g],[x+a-f,z+e-g],[x+a+f,z+e+g],[x-a+f,z-e+g]],.015,c,TR.LISCIO)};
  // le strisce pedonali ai due capi
  for(const [r,s] of [[r0,s0+1.8],[r1,s1-1.8]])if(r&&A.L>34){for(let d=-A.w/2+.7;d<A.w/2-.3;d+=1.05)pezzo(s,d,3.2,.52,b);const f=r===r0&&s===s0+1.8?2.9:-2.9;if(!A.v||(A.v>0)===(f<0))pezzo(s+f,A.v?0:(f<0?1:-1)*A.w/4,.4,A.v?A.w-.8:A.w/2-.6,b)}
  if(r0&&A.L>34)s0+=6.4;if(r1&&A.L>34)s1-=6.4;
  const n=Math.max(1,Math.round(A.w/3.1));for(let i=1;i<n;i++){const d=-A.w/2+i*A.w/n,meta=!A.v&&n>1&&i===Math.floor(n/2);for(let s=s0+1.5;s<s1-1.5;s+=meta?4:7.5)pezzo(s,d,meta?3.4:2.8,.13,b)}}}
function facciata(F,R,ax,az,bx,bz,h,f,st,ct,seme,cop){const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz);if(L<.25)return;const nx=dz/L,nz=-dx/L;
 if(f===1||L<1.5||h<3.2){F.muro(bx,bz,ax,az,0,h,nx,nz,ct,0,L/6.4,0,h/6.6,TR.CIECO);return}
 const nb=Math.max(1,Math.round(L/CAMP));
 if(f===2){const p=Math.max(1,Math.round(h/PIANO));F.muro(bx,bz,ax,az,0,h,nx,nz,ct,0,nb/2,0,p/2,st===TR.VETRO?TR.VETRO:TR.RETRO);return}
 const t=h<6?h:TERRA,p=h<6?0:Math.max(1,Math.round((h-t)/PIANO)),hp=p?(h-t)/p:0,tr=st===TR.VETRO?TR.VETRO:[TR.BOTT,TR.BOTT2,TR.BOTT,TR.PORTE][Math.floor(seme*4)],u0=Math.floor(seme*9)%2*.5;
 F.muro(bx,bz,ax,az,0,t,nx,nz,ct,u0,u0+nb/2,0,1,tr);if(!p)return;F.muro(bx,bz,ax,az,t,h,nx,nz,ct,0,nb/2,0,p/2,st);
 // il cornicione che sporge
 if(st!==TR.VETRO){const s=.55,y0=h-.35,y1=h+.45,ex=dx/L*.3,ez=dz/L*.3,Ax=ax+nx*s,Az=az+nz*s,Bx=bx+nx*s,Bz=bz+nz*s,c=[ct[0]*1.06,ct[1]*1.05,ct[2]*1.02];F.muro(Bx,Bz,Ax,Az,y0,y1,nx,nz,c,0,1,0,.1,TR.LISCIO);
  const q=(y,c2)=>{const a=F.v(ax,y,az,0,1,0,c2,0,0,0),b=F.v(bx,y,bz,0,1,0,c2,0,0,0),d=F.v(Bx,y,Bz,0,1,0,c2,0,0,0),e=F.v(Ax,y,Az,0,1,0,c2,0,0,0);F.i.push(a,b,d,a,d,e)};q(y1,c);q(y0,[ct[0]*.72,ct[1]*.7,ct[2]*.68]);if(!cop)F.muro(Bx,Bz,Ax,Az,t-.12,t+.16,nx,nz,c,0,1,0,.1,TR.LISCIO)}
 if(st===TR.VETRO)return;const ry=Math.atan2(nx,nz),lar=L/nb;
 if(st===TR.EIX||st===TR.EIX2||st===TR.VECCHIO)for(let j=0;j<p;j++){const y=t+j*hp+.16;if(j===0&&nb>2&&seme<.55){const w=L-1.6;R.balc.push([(ax+bx)/2,y,(az+bz)/2,ry,w,1,1])}else for(let i=0;i<nb;i++){if(h2(Math.floor(seme*9999)+i*7,j+3)>.8)continue;const k=(i+.5)/nb;R.balc.push([ax+dx*k,y,az+dz*k,ry,Math.min(1.9,lar*.72),1,1])}}
 if(tr!==TR.PORTE)for(let i=0;i<nb;i++)if(h2(Math.floor(seme*7777)+i*3,5)<.42){const k=(i+.5)/nb;R.tende.push([ax+dx*k,3.35,az+dz*k,ry,lar*.86,1,1,CTENDE[Math.floor(h2(i,Math.floor(seme*999))*CTENDE.length)]])}}
const CTENDE=[0xd9563f,0xf2b632,0x2e8a5b,0x2f6fd0,0xf4efe6,0xe88a3a,0x9c3b2e].map(col);
function* costruisci(R){const G=new THREE.Group();G.matrixAutoUpdate=false;R.g=G;R.balc=[];R.tende=[];
 {const F=new Facce();if(R.strade)for(const an of R.strade)F.piano(an,0,BI,TR.ASFALTO,.12);else F.quad([[R.ox,R.oz],[R.ox+RQ,R.oz],[R.ox+RQ,R.oz+RQ],[R.ox,R.oz+RQ]],0,BI,TR.ASFALTO);
  const cor=tinta(0xb9b3a8),su=(x,y)=>Math.abs(x-R.ox)<.15&&Math.abs(y-R.ox)<.15||Math.abs(x-R.ox-RQ)<.15&&Math.abs(y-R.ox-RQ)<.15,suz=(x,y)=>Math.abs(x-R.oz)<.15&&Math.abs(y-R.oz)<.15||Math.abs(x-R.oz-RQ)<.15&&Math.abs(y-R.oz-RQ)<.15;
  const orlo=(L,y0,y1,c,verso)=>{for(const an of L)for(const a of an){const n=a.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,ax=a[i*2],az=a[i*2+1],bx=a[j*2],bz=a[j*2+1];if(su(ax,bx)||suz(az,bz))continue;const l=Math.hypot(bx-ax,bz-az)||1;F.muro(ax,az,bx,bz,y0,y1,(bz-az)/l*verso,-(bx-ax)/l*verso,c,0,l/4,0,.05,TR.LISCIO);}}};
  for(const an of R.marc)F.piano(an,ALTO,BI,TR.PANOT,.22);for(const an of R.verde)F.piano(an,ALTO,BI,TR.PRATO,.08);for(const an of R.sabbia)F.piano(an,.06,BI,TR.SABBIA,.08);
  orlo(R.marc,0,ALTO,cor,1);orlo(R.acqua,MARE-.5,ALTO,tinta(0xa79f90),-1);const o=F.mesh(MSUOLO);G.add(o)}
 yield;
 {const F=new Facce();let k=0;for(const P of R.pal){k++;if(k%45===0)yield;if(P.nascosto)continue;const e=P.an[0],x=e[0],z=e[1],s=h2(Math.round(x*5),Math.round(z*5)),s2=h2(Math.round(z*5),Math.round(x*3));let ar=0;for(let i=0,n=e.length/2;i<n;i++){const j=(i+1)%n;ar+=e[i*2]*e[j*2+1]-e[j*2]*e[i*2+1]}ar=Math.abs(ar)/2;
  let st,pal;if(P.h>38||ar>2600&&P.h>16&&s<.3){st=s<.35?TR.VETRO:TR.FASCE;pal=st===TR.VETRO?TINTE.vetro:TINTE.mod}else if(inVecchia(x,z)){st=TR.VECCHIO;if(s>.8)st=TR.EIX;pal=TINTE.vecchio}else{st=s<.52?TR.EIX:s<.74?TR.EIX2:s<.97?TR.FASCE:TR.VETRO;pal=st===TR.FASCE?TINTE.mod:st===TR.VETRO?TINTE.vetro:TINTE.eix}
  const ct=pal[Math.floor(s2*pal.length)];P.an.forEach((a,r)=>{const n=a.length/2;for(let i=0;i<n;i++){const f=P.fl[r][i];if(!f)continue;const j=(i+1)%n;facciata(F,R,a[i*2],a[i*2+1],a[j*2],a[j*2+1],P.h,f,st,ct,h2(Math.round(x*5)+i,9))}});
  F.piano(P.an,P.h,TINTE.tetto[Math.floor(s*4)],P.h>38?TR.LISCIO:TR.TETTO,.15)}
  if(F.k){const o=F.mesh(MCASE);o.castShadow=true;G.add(o)}}
 yield;
 {const F=new Facce();strisce(R,F);if(F.k){R.segni=F.mesh(MSEGNI);G.add(R.segni)}}
 if(R.balc.length&&!TEL){R.bal=copie(BALC.g,BALC.m,R.balc,false);G.add(R.bal)}if(R.tende.length){R.ten=copie(TENDA,COLT,R.tende,!TEL);G.add(R.ten)}R.balc=R.tende=null;yield;
 {const A=R.alberi,mare=R.acqua.length&&R.sabbia.length||R.ox>1700&&R.oz>-100,L=[[],[]];for(let i=0;i<A.length;i+=2){const h=h2(Math.round(A[i]*5),Math.round(A[i+1]*5)),k=.85+h*.45;L[mare&&h<.75?1:0].push([A[i],.1,A[i+1],h*40,k,k*(.92+h2(i,4)*.2),k])}R.alb=[];L.forEach((l,j)=>{if(l.length){const m=copie(ALBERI[j],COLV,l,true);R.alb.push(m);G.add(m)}})}
 G.traverse(o=>{o.updateMatrix();o.updateMatrixWorld(true)});sc.add(G);R.stato=2}
function butta(R){sc.remove(R.g);R.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.geometry)o.geometry.dispose()});R.g=R.segni=R.bal=R.ten=null;R.alb=[];R.stato=0;R.suolo=null}
// quanto lontano si vede: si accorcia da solo sui dispositivi lenti
const VISTA={r:TEL?750:1350,dett:TEL?200:330,alb:TEL?320:650};let inCorso=null;
function limita(){sc.fog.near=VISTA.r*.22;sc.fog.far=VISTA.r*1.28}limita();sc.fog.color=col(0xf0dcc9);
const distR=(R,x,z)=>Math.hypot(Math.max(0,Math.abs(x-R.cx)-RQ/2),Math.max(0,Math.abs(z-R.cz)-RQ/2));
function giroCitta(x,z,ms=5){const t0=performance.now(),fx=Math.sin(S.camPsi),fz=-Math.cos(S.camPsi);for(const R of RIQ){const d=distR(R,x,z);if(d<120)urtiDi(R);if(R.stato===2){if(d>VISTA.r+260){butta(R);continue}const av=d<110||(R.cx-x)*fx+(R.cz-z)*fz>-150;   // i pezzi ripetuti dietro di te non si disegnano
  if(R.segni)R.segni.visible=d<VISTA.dett*1.6;if(R.bal)R.bal.visible=av&&d<VISTA.dett;if(R.ten){R.ten.visible=av&&d<VISTA.dett;R.ten.castShadow=d<90}for(const a of R.alb){a.visible=av&&d<VISTA.alb;a.castShadow=d<130}}}
 do{if(!inCorso){let m=null,b=VISTA.r;for(const R of RIQ)if(R.stato===0){const d=distR(R,x,z);if(d<b){b=d;m=R}}if(!m)return true;m.stato=1;inCorso=costruisci(m)}if(inCorso.next().done)inCorso=null}while(performance.now()-t0<ms);return false}

// ---------- intorno: il mare, la terra oltre la mappa, Collserola col Tibidabo, Montjuïc ----------
const MAREM=new THREE.MeshPhongMaterial({color:col(0x3f93a8),shininess:90,specular:col(0x9fc7cc),flatShading:true});
{const g=new THREE.PlaneGeometry(16000,16000,1,1).rotateX(-Math.PI/2),o=new THREE.Mesh(g,MAREM);o.position.y=MARE;o.receiveShadow=true;sc.add(o);
 const F=new Facce(),c=tinta(0xcdbfa8);for(const R of RIQ)if(!R.acqua.length)F.quad([[R.ox,R.oz],[R.ox+RQ,R.oz],[R.ox+RQ,R.oz+RQ],[R.ox,R.oz+RQ]],-.35,c,TR.LISCIO);
 const x1=OX+NX*RQ,z1=OZ+NZ*RQ;for(const [a,b,d,e] of [[OX-7000,OZ-7000,x1+7000,OZ],[OX-7000,OZ,OX,z1],[OX-7000,z1,-700,z1+4000],[x1,OZ,x1+7000,-700]])F.quad([[a,b],[d,b],[d,e],[a,e]],-.35,c,TR.LISCIO);sc.add(F.mesh(MSUOLO));
 // le colline: colori già velati dalla foschia, la nebbia non le tocca
 const L=[],colle=(x,z,r,h,a,b,s)=>{const g=new THREE.ConeGeometry(r,h,11,4).toNonIndexed(),p=g.attributes.position,C=[],ca=col(a),cb=col(b);for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=h2(Math.round(X)+s,Math.round(Z)+Math.round(Y)),q=1+(k-.5)*.4;p.setXYZ(i,x+X*q,h/2+Y+(Y<h*.49&&Y>-h*.49?(k-.5)*h*.13:0)-4,z+Z*q)}for(let i=0;i<p.count;i+=3){const u=h2(i,s)<.5?ca:cb;for(let j=0;j<3;j++)C.push(u.r,u.g,u.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g};
 const M2=new THREE.MeshLambertMaterial({vertexColors:true,fog:false});const add=g=>{const o=new THREE.Mesh(g,M2);sc.add(o)};
 for(let i=0;i<15;i++){const t=(i-7)/7,h=300+h2(i,3)*150-Math.abs(t)*60;add(colle(-3900+t*4300,-4700-t*3700,1150,h,0x9fb08a,0xb3bb97,i))}add(colle(-4290,-3940,1150,512,0x8fa67d,0xa5b38c,40));
 add(colle(-1480,-3700,620,190,0xa3ae83,0xc2b893,41));add(colle(-900,-4100,560,215,0xa9b288,0xbdb692,42));add(colle(-2300,-3900,600,180,0xa3ae83,0xb9b48f,43));
 add(colle(-420,2950,900,185,0x8aa56a,0xa2b078,50));add(colle(-1100,2900,700,130,0x93ab70,0xa9b47d,51));
 // sul Tibidabo la chiesa e la torre delle antenne
 const T=[],b=(x0,x1,y0,y1,w,c)=>T.push([new THREE.BoxGeometry(x1-x0,y1-y0,w).translate((x0+x1)/2,(y0+y1)/2,0),c]);b(-32,32,0,34,44,0xe9dcc4);b(-16,16,34,66,30,0xe9dcc4);T.push([new THREE.ConeGeometry(12,44,6).translate(0,88,0),0xe2d2b4]);for(const u of [-26,26])T.push([new THREE.ConeGeometry(6,34,6).translate(u,50,0),0xe2d2b4]);b(-464,-456,-330,250,8,0xeeeae2);b(-480,-440,70,130,30,0xf6f3ec);
 const o2=new THREE.Mesh(unisci(T),M2);o2.position.set(-4290,488,-3940);o2.rotation.y=.8;sc.add(o2)}
