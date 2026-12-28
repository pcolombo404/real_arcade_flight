// ===================== MISSIONE IN MONTAGNA (LE ALPI): LA VALLE E GLI OSTACOLI =====================
// Parte dopo l'atterraggio. Stesso motore e stesso stile illustrato del gioco, stessa misura (aereo 10 m di apertura,
// 60 m/s). Si vola verso z negativo. Qui: la valle, gli ostacoli, gli urti (pieno) e le parti che si muovono (anima).
// Le idee e le foto delle prove sono nell'artefatto "Missione in montagna: proposte".
const $=id=>document.getElementById(id);
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const col=c=>new THREE.Color(c).convertSRGBToLinear();
const M=c=>new THREE.MeshLambertMaterial({color:col(c)});
const h2=(i,j)=>{let n=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return (h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-v)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*v};
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1+7,y*2.1+3)*.3+vn(x*4.3+1,y*4.3+9)*.2;
const cresta=(x,y)=>{let s=0,a=.55,f=1;for(let i=0;i<4;i++){s+=a*(1-Math.abs(2*vn(x*f+i*7,y*f+i*3)-1));f*=2.05;a*=.5}return s};
let seme=17;const rnd=()=>(seme=(seme*16807)%2147483647)/2147483647;
const TEL=matchMedia('(pointer:coarse)').matches;

// ---------- RENDERER, CIELO, LUCE ----------
const ren=GREN;   // il renderer è quello del gioco (nella prova a parte lo crea avvio_prova.js)
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,1,9000);
const HAZE=col(0xf3d6bc);sc.fog=new THREE.Fog(col(0xe8eef6),900,5200);
const hemi=new THREE.HemisphereLight(col(0xc4dcff),col(0xd9a47c),.85);sc.add(hemi);
const SOLE=V3(-.55,.85,.5).normalize(),sun=new THREE.DirectionalLight(col(0xffdcae),2.3);sun.castShadow=true;sun.shadow.mapSize.set(TEL?1024:2048,TEL?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=1.2;
{const c=sun.shadow.camera;c.left=c.bottom=-420;c.right=c.top=420;c.near=50;c.far=2600;c.updateProjectionMatrix()}sc.add(sun);sc.add(sun.target);
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform float t;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){vec3 n=normalize(d);float s=max(dot(n,normalize(vec3(-.55,.85,.5))),0.);
 vec3 c=mix(vec3(1.,.62,.40),vec3(.10,.34,.82),pow(clamp(n.y,0.,1.),.5))+vec3(1.,.75,.45)*pow(s,10.)*.35+vec3(1.,.9,.7)*smoothstep(.9975,.9985,s)*2.5;
 if(n.y>.01){vec2 q=n.xz/(n.y+.16)*1.1+vec2(t*.006,t*.002);float f=fb(q),k=smoothstep(.55,.58,f)*smoothstep(.01,.2,n.y);
  float l=smoothstep(-.015,.04,f-fb(q+vec2(.55,-.5)*.08));
  c=mix(c,mix(vec3(.62,.52,.74),vec3(1.,.94,.88),l),k*.95);}
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`}),sky=new THREE.Mesh(new THREE.SphereGeometry(8000,24,16),skyM);sc.add(sky);
// ritocco finale della tavola illustrata (lo stesso del gioco)
const RTa=ren.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget?new THREE.WebGLMultisampleRenderTarget(4,4,{encoding:THREE.sRGBEncoding}):new THREE.WebGLRenderTarget(4,4,{encoding:THREE.sRGBEncoding});if(RTa.samples!==undefined)RTa.samples=4;
const qCamA=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qScA=new THREE.Scene();
qScA.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:RTa.texture}},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D t;void main(){vec3 x=texture2D(t,u).rgb;float l=dot(x,vec3(.299,.587,.114));
  x=mix(vec3(l),x,1.2);x=mix(x*vec3(.9,.84,1.04)+vec3(.05,.03,.08),x,smoothstep(.05,.55,l));gl_FragColor=vec4(clamp(x*1.02,0.,1.),1.);}`})));
const dbsA=new THREE.Vector2();
const misuraA=()=>{cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?75:60;cam.updateProjectionMatrix();ren.getDrawingBufferSize(dbsA);RTa.setSize(dbsA.x,dbsA.y)};addEventListener('resize',misuraA);misuraA();
function rendiA(){ren.getDrawingBufferSize(dbsA);if(RTa.width!==dbsA.x||RTa.height!==dbsA.y)RTa.setSize(dbsA.x,dbsA.y);ren.setRenderTarget(RTa);ren.render(sc,cam);ren.setRenderTarget(null);ren.render(qScA,qCamA)}

// ---------- LA VALLE ----------
// Il centro serpeggia; larghezza del fondo, quota del fondo e altezza delle pareti cambiano lungo il percorso (punti di controllo),
// così ogni ostacolo ha la sua gola: larga al paese, strettissima ai ponti, un lago dietro la diga, la grotta sotto il ghiacciaio, il pianoro in cima.
const lerpLin=(T,z)=>{if(z>=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(z>=T[i][0]){const a=T[i-1],b=T[i],t=(z-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t}return T[T.length-1][1]};
const lerpTab=(T,z)=>{if(z>=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(z>=T[i][0]){const a=T[i-1],b=T[i],t=ss(0,1,(z-a[0])/(b[0]-a[0]));return a[1]+(b[1]-a[1])*t}return T[T.length-1][1]};
const LARG=[[3760,70],[3350,60],[3200,42],[2500,42],[2400,55],[1350,55],[1300,42],[650,42],[600,50],[-500,58],[-800,48],[-1350,48],[-1550,46],[-1950,46],[-2150,85],[-2440,85],[-2520,70],[-2700,70],[-2900,62],[-3450,62],[-3600,50],[-4300,50],[-4560,52],[-4660,36],[-5150,36],[-5320,330],[-6300,330]];
// sopra questa quota (dal fondo) tira il vento delle creste: gli ostacoli arrivano fin lì, così non si passa sopra a tutto
const CIELO=[[3760,108],[-1450,108],[-1560,150],[-2500,150],[-2800,108],[-6300,108]];
// salite e discese: la quota del fondo lungo il percorso
const FONDO=[[3760,0],[3250,0],[2850,30],[2450,30],[2150,120],[1850,30],[1300,30],[650,20],[450,20],[150,55],[-100,0],[-300,50],[-500,0],[-800,40],[-1250,40],[-1600,85],[-1880,85],[-2250,0],[-2423,0],[-2443,28],[-2790,28],[-2850,66],[-2960,0],[-3350,0],[-3570,70],[-3790,0],[-3900,0],[-4250,45],[-4450,20],[-4660,25],[-5150,76],[-5250,81],[-6300,87]];   // dossi e discese: tra un punto e l'altro il fondo è arrotondato
const PARETE=[[3760,170],[-700,170],[-900,230],[-1450,250],[-1550,300],[-1950,300],[-2150,230],[-4300,230],[-4560,230],[-5200,240],[-5340,150],[-6300,150]];
// le curve: quanto serpeggia la valle (0 = dritta: alla partenza, alla diga, sulla pista)
const CURVE=[[3760,0],[3650,0],[3200,.45],[650,.45],[50,1],[-3900,1],[-4640,.15],[-5150,.15],[-5500,0],[-6300,0]];   // nel primo tratto (bivi, dosso grande) si curva meno; i passaggi sono lunghi apposta: un cambio brusco fa una curva troppo stretta
// i bivi: tra z0 e z1 la valle si divide in due rami attorno a uno scoglio (S = quanto si allontanano dal centro)
const BIVI=[{z0:3200,z1:2500,S:70},{z0:1300,z1:650,S:70}];
const INIZIO=3700;
const LAGO={z0:-2440,z1:-2830,y:62};
const cv=z=>lerpTab(CURVE,z)*(115*Math.sin((z+456)/250)+45*Math.sin(z/700+1));
const sb=z=>{for(const B of BIVI)if(z<B.z0&&z>B.z1){const q=Math.sin(Math.PI*(B.z0-z)/(B.z0-B.z1));return B.S*q*q}return 0};   // mezzo scarto tra i due rami
const dist=(x,z)=>Math.abs(Math.abs(x-cv(z))-sb(z));   // distanza dal centro del ramo più vicino
const larg=z=>lerpTab(LARG,z),cielo=z=>lerpLin(CIELO,z),fondo=z=>z>-4450?lerpTab(FONDO,z):lerpLin(FONDO,z),piano=z=>z>-2423||(z<-2960&&z>-4560),parete=z=>lerpTab(PARETE,z);
const prua=z=>Math.atan2(-(cv(z-30)-cv(z)),30);          // la prua lungo la valle
// i passi laterali da cui entra la bufera: la parete di quel lato si abbassa (l: -1 sinistra, 1 destra)
const BUFERE=[{z:1600,l:-1,f:.5},{z:505,l:1,f:.5},{z:-650,l:1,f:.5},{z:-915,l:-1,f:.5},{z:-1390,l:1},{z:-4420,l:-1}];   // f = forza (1 se manca): vento leggero alle guglie, alle seggiovie e al trampolino
// la grotta sotto il ghiacciaio: tra z0 e z1 la valle ha il tetto di ghiaccio
const GR={z0:-4660,z1:-5160};
const PISTA={z0:-5640,z1:-6020,y:0};                    // la pista del rifugio (si sale verso z1)
// il tetto di ghiaccio della grotta: sopra il fondo, ad arco (più basso ai lati), con un po' di onde
const tettoG=(x,z)=>{const d=x-cv(z);return fondo(z)+38-.006*d*d+14*Math.cos(Math.min(1,Math.abs(d)/60)*Math.PI/2)+6*fbm(x/25,z/25)-4};
function quota(x,z){
 const d=dist(x,z),w=larg(z),f=fondo(z),pr=parete(z),n=fbm(x/110,z/110),su=z<-4600,n2=fbm(x/28+5,z/28+1);
 const muro=ss(w,w+(su?120:72)+(su?70:40)*n,d),spe=Math.sqrt(muro)*(1-.3*muro);
 const sperone=spe*(60*(cresta(x/70,z/45)-.55)+34*(cresta(z/20+3,d/80)-.5)+10*(vn(x/9,z/9)-.5));   // speroni e canaloni
 const cenge=muro+.28*muro*(1-muro)*Math.sin(muro*Math.PI*6+3*n);                                // la parete sale a gradini
 const fiume=-5*(1-ss(7,14,d))*(piano(z)?1:0);
 const basso=fiume+2.5*ss(14,w,d)*n2;
 const monti=ss(w+60,w+900,d)*(520+380*cresta(x/520,z/520))+ss(w+300,w+1400,d)*300;
 let vb=0;for(const B of BUFERE)if((x-cv(z))*B.l>0)vb=Math.max(vb,ss(170,60,Math.abs(z-B.z)));
 const dune=su&&(z>GR.z1+20||z<GR.z1-0)?14*(fbm(x/60,z/45)-.5)+5*(vn(x/18,z/18)-.5):0;
 const isola=sb(z)>w?115*ss(0,22,sb(z)-w-Math.abs(x-cv(z))):0;   // lo scoglio in mezzo al bivio
 let y=f+isola+dune+basso*(1-muro)+(cenge*(pr*(.8+.35*n)+8*n2)+sperone+monti)*(1-.82*vb);
 // la pista: piatta, in leggera salita
 if(z<PISTA.z0+120&&z>PISTA.z1-80){const k=ss(60,30,d)*ss(PISTA.z0+120,PISTA.z0,z)*ss(PISTA.z1-80,PISTA.z1,z);y+=(pistaY(z)-y)*k}
 return y}
const pistaY=z=>fondo(z)+.03*(PISTA.z0-z);

// ---------- URTI ----------
// Tutto quello che si può colpire sta in liste divise a fette di 40 m lungo z. Tre tipi:
//  box: una scatola girata come si vuole (matrice inversa + mezze misure); cap: un cavo, una colonna (segmento + raggio); fn: una funzione.
// Le cose che si muovono aggiornano il loro elemento a ogni fotogramma (mobile=true: stanno in una lista a parte).
const FETTA=40,BIN={},MOBILI=[];
const fetta=z=>Math.floor(z/FETTA);
function metti(u,z0,z1){if(u.mobile){MOBILI.push(u);return u}for(let k=fetta(Math.min(z0,z1))-1;k<=fetta(Math.max(z0,z1))+1;k++)(BIN[k]=BIN[k]||[]).push(u);return u}
const _m=new THREE.Matrix4(),_v=V3(),_w=V3();
function urtaBox(mesh,mobile=false){mesh.updateWorldMatrix(true,false);const g=mesh.geometry;if(!g.boundingBox)g.computeBoundingBox();
 const u={t:'box',bb:g.boundingBox,inv:new THREE.Matrix4().copy(mesh.matrixWorld).invert(),mesh,mobile,nome:mesh.userData.nome};
 if(!mobile){const b=new THREE.Box3().copy(g.boundingBox).applyMatrix4(mesh.matrixWorld);metti(u,b.min.z,b.max.z)}else metti(u);return u}
function urtaCap(a,b,r,nome,mobile=false){return metti({t:'cap',a:a.clone(),b:b.clone(),r,nome,mobile},a.z-r,b.z+r)}
function dentroBox(u,p,m){if(u.mobile){u.mesh.updateWorldMatrix(true,false);u.inv.copy(u.mesh.matrixWorld).invert()}_v.copy(p).applyMatrix4(u.inv);const b=u.bb;return _v.x>b.min.x-m&&_v.x<b.max.x+m&&_v.y>b.min.y-m&&_v.y<b.max.y+m&&_v.z>b.min.z-m&&_v.z<b.max.z+m}
function distSeg(p,a,b){_w.subVectors(b,a);const t=clamp(_v.subVectors(p,a).dot(_w)/Math.max(1e-6,_w.lengthSq()),0,1);return _v.copy(a).addScaledVector(_w,t).distanceTo(p)}
// distanza tra due segmenti (per i cavi sottili: si controlla l'ala intera, non solo le punte)
const _d1=V3(),_d2=V3(),_r=V3();
function segSeg(p1,q1,p2,q2){_d1.subVectors(q1,p1);_d2.subVectors(q2,p2);_r.subVectors(p1,p2);const a=_d1.dot(_d1),e=_d2.dot(_d2),f=_d2.dot(_r);let s,t;
 const c=_d1.dot(_r),b=_d1.dot(_d2),den=a*e-b*b;s=den>1e-9?clamp((b*f-c*e)/den,0,1):0;t=(b*s+f)/e;if(t<0){t=0;s=clamp(-c/a,0,1)}else if(t>1){t=1;s=clamp((b-c)/a,0,1)}
 return _v.copy(p1).addScaledVector(_d1,s).distanceTo(_w.copy(p2).addScaledVector(_d2,t))}
let FNS=[];   // funzioni di urto (viadotto, tetto della grotta, lago)
// che cosa c'è nel punto p: null se è aria, altrimenti il nome di quello che si colpisce
function cosa(p,m=0){
 if(p.y<quota(p.x,p.z)+m)return p.z<PISTA.z0+150&&p.z>PISTA.z1-200?'neve':'roccia';
 for(const f of FNS){const r=f(p,m);if(r)return r}
 const L=BIN[fetta(p.z)];if(L)for(const u of L)if(u.t==='box'?dentroBox(u,p,m):distSeg(p,u.a,u.b)<u.r+m)return u.nome||'ostacolo';
 for(const u of MOBILI)if(u.attivo!==false&&(u.t==='box'?dentroBox(u,p,m):u.t==='sfe'?p.distanceTo(u.c)<u.r+m:distSeg(p,u.a,u.b)<u.r+m))return u.nome||'ostacolo';
 return null}
// i cavi e le corde si controllano contro l'ala e la fusoliera intere (segmenti)
function cosaSeg(a,b){const k0=fetta(Math.min(a.z,b.z)),k1=fetta(Math.max(a.z,b.z));for(let k=k0;k<=k1;k++){const L=BIN[k];if(L)for(const u of L)if(u.t==='cap'&&u.sottile&&segSeg(a,b,u.a,u.b)<u.r)return u.nome}
 for(const u of MOBILI)if(u.t==='cap'&&u.sottile&&u.attivo!==false&&segSeg(a,b,u.a,u.b)<u.r)return u.nome;return null}

// colore del terreno: prato in basso, roccia dove è ripido, neve in alto e sui piani alti, ghiaccio nella grotta
const C_PR1=col(0xf3f6fc),C_PR2=col(0xdde6f4),C_RO1=col(0x6f7178),C_RO2=col(0xbdb6aa),C_RU=col(0xa98f72),C_NE=col(0xf6f7ff),C_NEb=col(0xdfe8fb),C_GH1=col(0x5fb8de),C_GH2=col(0xbfeffa);
function coloreTerreno(c,x,y,z,ny){
 const f=fondo(z),h=y-f,n=fbm(x/40,z/40),neve=ss(.52,.7,ny+.12*(n-.5));
 const banco=Math.floor((y/38)+.8*vn(x/90,z/90));
 c.copy(C_RO1).lerp(C_RO2,clamp(((banco%5)+5)%5/4,0,1)*.8+.2*n);if(((banco%7)+7)%7===3)c.lerp(C_RU,.45);
 if(ny>.8&&h<60)c.copy(C_PR1).lerp(C_PR2,n);
 else if(ny>.72&&h<240)c.lerp(C_PR1,ss(.72,.86,ny)*.85);
 if(neve>0)c.lerp(n>.5?C_NE:C_NEb,clamp(neve,0,1));
 if(z<GR.z0+10&&z>GR.z1-10&&y<tettoG(x,z)+5)c.copy(C_GH1).lerp(C_GH2,ss(.4,.7,fbm(x/12,z/12)));
 if(z<PISTA.z0+100&&z>PISTA.z1-60&&Math.abs(x-cv(z))<14)c.copy(C_NE).lerp(C_NEb,.5);
}
const terreno=(()=>{
 const NU=TEL?170:220,Z0=INIZIO+90,Z1=-6300,DZ=TEL?9:7,NZ=Math.round((Z0-Z1)/DZ),U=1900,k=3.1,us=[];
 for(let i=0;i<=NU;i++){const t=i/NU*2-1;us.push(U*Math.sinh(k*t)/Math.sinh(k))}
 const pos=new Float32Array((NU+1)*(NZ+1)*3),cl=new Float32Array(pos.length),idx=[];
 for(let j=0;j<=NZ;j++){const z=Z0-j*DZ,c=cv(z);for(let i=0;i<=NU;i++){const x=c+us[i],o=(j*(NU+1)+i)*3;pos[o]=x;pos[o+1]=quota(x,z);pos[o+2]=z}}
 for(let j=0;j<NZ;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,b=a+1,c=a+NU+1,d=c+1;idx.push(a,b,c,b,d,c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const N=g.attributes.normal,C=new THREE.Color();
 for(let v=0;v<pos.length/3;v++){coloreTerreno(C,pos[v*3],pos[v*3+1],pos[v*3+2],N.getY(v));cl[v*3]=C.r;cl[v*3+1]=C.g;cl[v*3+2]=C.b}
 g.setAttribute('color',new THREE.BufferAttribute(cl,3));
 const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=m.castShadow=true;sc.add(m);return m})();
// il torrente turchese sul fondo
{const a=[];for(let z=INIZIO+70;z>-4560;z-=8){const z2=z-8;if(!piano(z)||!piano(z2))continue;const w=11,y1=fondo(z)-2.2,y2=fondo(z2)-2.2;
  for(const l of sb(z)>1||sb(z2)>1?[-1,1]:[0]){const c1=cv(z)+l*sb(z),c2=cv(z2)+l*sb(z2);a.push(c1-w,y1,z,c1+w,y1,z,c2-w,y2,z2,c1+w,y1,z,c2+w,y2,z2,c2-w,y2,z2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();
 sc.add(new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:col(0xa9dcec),shininess:90,specular:0xffffff,transparent:true,opacity:.96})))}

// ---------- AIUTI PER COSTRUIRE ----------
// box e tubo, con nome: diventano anche ostacoli (urta=false per i pezzi solo da guardare)
const box=(w,h,d,m,x,y,z,p=sc,nome)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);if(nome)o.userData.nome=nome;return o};
const tetto=(w,h,d,m,x,y,z,ry=0,p=sc)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;p.add(o);return o};
const tubo=(a,b,r,m,n=6,p=sc)=>{const L=a.distanceTo(b),g=new THREE.CylinderGeometry(r,r,L,n);g.translate(0,L/2,0);g.rotateX(Math.PI/2);const o=new THREE.Mesh(g,m);o.position.copy(a);o.lookAt(b);o.castShadow=true;p.add(o);return o};
const urtaTutto=(g,nome)=>{g.updateWorldMatrix(true,true);g.traverse(o=>{if(o.isMesh){o.userData.nome=o.userData.nome||nome;urtaBox(o)}})};
const PIETRA=M(0xead8bd),LEGNOc=M(0x8a5a3a),LEGNOs=M(0x6b4a2e),ARDESIA=M(0x5e5866),ROSSOc=M(0xd9483b),BIANCO=M(0xf4efe6),CEMENTO=M(0xd8cfc4),CEMENTOs=M(0xb9ada3),FERROc=M(0x4a4e58),GIALLO=M(0xf2c14e),VETRO=new THREE.MeshPhongMaterial({color:col(0x9fd6ee),shininess:80,specular:0x888888});
const NEVEm=M(0xf6f7ff),NEVEb=M(0xe3ebfb),SASSO=M(0x9a929e),SASSOs=M(0x7d7584),NERO=M(0x2d2b33);
const NEVEt=M(0xf6f7ff);
const ANIMA=[];   // funzioni chiamate a ogni fotogramma: (t, pos dell'aereo, dt)

// ---------- 1. IL PAESE (si parte dal prato) ----------
const PAESE=[];
function chalet(x,z,ry,s=1){const y=quota(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);sc.add(g);
 box(12,5,10,PIETRA,0,2.5,0,g);box(12.4,4.5,10.4,LEGNOc,0,7.25,0,g);tetto(15,5,12.5,NEVEt,0,9.5,0,0,g).rotation.y=Math.PI/2;
 box(14,.6,1.2,LEGNOs,0,6,5.6,g);for(const u of [-3,3])box(2,2,.3,M(0xf7e2a8),u,7.2,5.25,g);box(1.6,2.6,.3,LEGNOs,0,1.3,5.05,g);
 box(1.2,3,1.2,PIETRA,3.5,13,-1,g);urtaTutto(g,'una casa');return g}
{const zc=INIZIO-250;
 for(let i=0;i<26;i++){const lato=i%2?1:-1,z=zc+200-i*16-rnd()*10,u=lato*(30+rnd()*34),x=cv(z)+u;PAESE.push([x,z]);chalet(x,z,(lato>0?-Math.PI/2:Math.PI/2)+(rnd()-.5)*.5,.9+rnd()*.35)}
 const x=cv(zc-60)-44,z=zc-60,y=quota(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=Math.PI/2;sc.add(g);PAESE.push([x,z],[x,z+20],[x,z-20]);
 box(14,12,30,PIETRA,0,6,0,g);tetto(17,7,32,ARDESIA,0,12,0,0,g);box(7,36,7,PIETRA,-11,18,-12,g);box(7.6,1,7.6,LEGNOs,-11,30,-12,g);
 for(const [a,b] of [[0,3.6],[3.6,0],[0,-3.6],[-3.6,0]])box(a?1:2.4,4,a?2.4:1,M(0x3b3440),-11+a,32,-12+b,g);
 const cu=new THREE.Mesh(new THREE.ConeGeometry(5.6,12,4),ARDESIA);cu.rotation.y=Math.PI/4;cu.position.set(-11,42,-12);cu.castShadow=true;g.add(cu);
 box(.4,3,.4,GIALLO,-11,49.5,-12,g);box(1.8,.4,.4,GIALLO,-11,49.8,-12,g);urtaTutto(g,'il campanile');
 // la manica a vento sul prato
 const mx=cv(INIZIO)+38,mz=INIZIO,my=quota(mx,mz);tubo(V3(mx,my,mz),V3(mx,my+9,mz),.2,BIANCO);
 const mn=new THREE.Mesh(new THREE.CylinderGeometry(.9,.5,4.5,8,1,true),M(0xff7a3d));mn.rotation.z=Math.PI/2;mn.position.set(mx+2.4,my+8.6,mz);sc.add(mn)}

// ---------- ALBERI: abeti verdi e larici d'oro (solo da guardare) ----------
{const abete=(()=>{const a=new THREE.ConeGeometry(4.2,9,7),b=new THREE.ConeGeometry(3.2,7,7),t=new THREE.CylinderGeometry(.5,.7,3,5);a.translate(0,7,0);b.translate(0,11.5,0);t.translate(0,1.5,0);return [a,b,t]})();
 const tipi=[[0x2f6b46,0xf4f7fc],[0x376f52,0xe4ecf8],[0x2a5f40,0xf4f7fc]];   // inverno: abeti scuri con la punta innevata
 const mats=tipi.map(t=>[M(t[0]),M(t[1])]),tronco=M(0x6b4a2e),liste=tipi.map(()=>[]),MAX=TEL?3000:5600;
 for(let n=0;n<26000&&liste.reduce((s,l)=>s+l.length,0)<MAX;n++){
  const z=INIZIO+60-rnd()*(INIZIO+4600),u=(rnd()*2-1)*260,x=cv(z)+u,y=quota(x,z),f=fondo(z),h=y-f;
  const e=2,g2=(quota(x,z+e)-quota(x,z-e))**2+(quota(x+e,z)-quota(x-e,z))**2,ripido=Math.sqrt(g2)/(2*e);
  if(h<.2||h>270||ripido>1.3||dist(x,z)<20||!piano(z))continue;
  if(z<-3005&&z>-3345&&u>2&&u<62)continue;   // niente alberi dentro la galleria
  if(fbm(x/70,z/70)<.36)continue;
  if(PAESE.some(p=>Math.hypot(x-p[0],z-p[1])<20))continue;
  const k=h2(x*3|0,z*3|0)<.28?1:(h2(x|0,z|0)<.5?0:2),s=.8+rnd()*.7;liste[k].push([x,y-1,z,s,rnd()*6])}
 const o=new THREE.Object3D();
 liste.forEach((L,k)=>{const im=[new THREE.InstancedMesh(abete[0],mats[k][0],L.length),new THREE.InstancedMesh(abete[1],mats[k][1],L.length),new THREE.InstancedMesh(abete[2],tronco,L.length)];
  L.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.scale.set(p[3],p[3]*(.9+.3*h2(i,k)),p[3]);o.rotation.y=p[4];o.updateMatrix();for(const m of im)m.setMatrixAt(i,o.matrix)});
  for(const m of im){m.castShadow=true;m.receiveShadow=true;sc.add(m)}})}

// ---------- 2. IL TRAMPOLINO: la rampa attraversa tutta la valle, dalla parete di sinistra al dente vicino alla parete di destra ----------
// Sotto ci sono i cavalletti (si passa tra uno e l'altro), dal dente gli sciatori saltano uno dopo l'altro verso il pendio di destra.
const TR={z:-640,gambe:[]};
{const z=TR.z,c=cv(z),w=larg(z),A=V3(c-w-150,0,z),Bt=V3(c+w*.78,0,z);A.y=quota(A.x,A.z)+6;Bt.y=fondo(z)+66;
 const N=34,pts=[];for(let i=0;i<=N;i++){const t=i/N,p=A.clone().lerp(Bt,t);p.y=A.y+(Bt.y-A.y)*(1-Math.pow(1-t,1.5));pts.push(p)}
 for(let i=0;i<N;i++){const a=pts[i],b=pts[i+1],m=a.clone().lerp(b,.5),L=a.distanceTo(b),g=new THREE.Group();g.position.copy(m);g.lookAt(b);sc.add(g);
  box(9,1.4,L*1.02,NEVEm,0,0,0,g,'il trampolino');box(9.4,1.6,L*1.02,LEGNOs,0,-1.4,0,g);for(const u of [-4.8,4.8])box(.6,2.2,L*1.02,ROSSOc,u,1.2,0,g,'il trampolino');urtaTutto(g,'il trampolino');
  // i cavalletti: due gambe con la croce, uno ogni due pezzi di rampa
  const fy=quota(m.x,m.z);if(m.y-fy>4&&i%2==1){TR.gambe.push(m.x);
   for(const u of [-3.6,3.6]){const a2=V3(m.x,fy-1,m.z+u),b2=V3(m.x,m.y-1.5,m.z+u);tubo(a2,b2,.8,LEGNOs,5);urtaCap(a2,b2,1.3,'un cavalletto del trampolino')}
   const h=m.y-1.5-fy;for(let k=0;k*12<h-6;k++){const y0=fy+k*12,y1=Math.min(fy+(k+1)*12,m.y-1.5);tubo(V3(m.x,y0,m.z-3.6),V3(m.x,y1,m.z+3.6),.35,LEGNOc,4);tubo(V3(m.x,y0,m.z+3.6),V3(m.x,y1,m.z-3.6),.35,LEGNOc,4)}
   urtaCap(V3(m.x,fy,m.z),V3(m.x,m.y,m.z),1.2,'un cavalletto del trampolino')}}
 // il dente: lo scalino in fondo alla rampa da cui saltano
 urtaBox(box(10,3,6,ROSSOc,Bt.x-1,Bt.y-1,z,sc,'il dente del trampolino'));
 const tx=c+w+30,tz=z+34,ty=quota(tx,tz),tg=new THREE.Group();sc.add(tg);box(6,22,6,BIANCO,tx,ty+11,tz,tg);box(8,4,8,VETRO,tx,ty+24,tz,tg);box(9,1,9,ROSSOc,tx,ty+26.5,tz,tg);urtaTutto(tg,'la torre dei giudici');
 // gli sciatori: tre, a turno, saltano dal dente e volano di traverso fino al pendio di destra
 const SJ=[];for(let k=0;k<3;k++){const sj=new THREE.Group();sc.add(sj);box(1.2,4.2,1,M([0x3d7fd0,0xf2c14e,0x48a868][k]),0,0,0,sj).rotation.z=1.25;const te=new THREE.Mesh(new THREE.SphereGeometry(.8,8,6),M(0xd9483b));te.position.set(2.2,.9,0);sj.add(te);
  for(const r of [-.25,.25]){const q=box(9,.2,.5,GIALLO,0,-1,0,sj);q.rotation.y=r;q.rotation.z=.15}sj.scale.setScalar(1.6);SJ.push({sj,f:k/3,u:metti({t:'sfe',c:V3(),r:5,nome:'uno sciatore',mobile:true})})}
 const PER=2.7;
 ANIMA.push((t,P)=>{const vicino=P.z<z+700&&P.z>z-100;for(const S of SJ){const T=vicino?((t/PER+S.f)%1):0;S.sj.visible=vicino;S.u.attivo=vicino;
  const x=Bt.x+T*130,y=Bt.y+2+T*130*.35-.5*9.81*(T*PER)**2*.9;S.sj.position.set(x,Math.max(y,quota(x,z)+1),z);S.sj.rotation.z=-.3-.4*T;S.u.c.copy(S.sj.position)}});
 {const G=TR.gambe.slice().sort((a,b)=>a-b);let bd=1e9;TR.varco=c;for(let i=0;i<G.length-1;i++){const m=(G[i]+G[i+1])/2;if(Math.abs(m-c)<bd){bd=Math.abs(m-c);TR.varco=m}}}
 TR.B=Bt}

// ---------- 3. LE SEGGIOVIE: due linee di traverso a quote diverse, tanti piloni, poche seggiole grosse che girano sempre ----------
// Ogni linea ha due funi (una va, una torna), un pilone ogni 40 m, le stazioni sui pendii.
// Le seggiole sono tante: si urtano con una funzione (posizione lungo la linea), non una per una.
const FUN={z:560,z1:-1170,t:0,ferme:false,linee:[]};
{const LIN=[[540,.08,30,15,40],[515,.08,66,15,40],[490,.08,100,15,40],[-880,.08,34,15,40],[-905,.08,70,15,40],[-930,.08,100,15,40],[-1100,-.08,26,15,24],[-1125,-.08,62,15,24],[-1150,-.08,98,15,24]];  // [z, angolo, quota della fune sul fondo, sfasamento dei piloni]
 const COL=[0xd9483b,0xf2c14e,0x3d7fd0,0xd9483b,0xf2c14e,0x48a868,0x8b5fc7,0x3d7fd0,0xd9483b,0xf2c14e],VS=6,HALF=150,PEN=10,LF=6,GRIG=M(0x4d5870);
 const sed=new THREE.BoxGeometry(9,.8,2.8),sch=new THREE.BoxGeometry(9,3,.5),ast=new THREE.BoxGeometry(.4,PEN-.4,.4);sch.translate(0,1.8,-1.2);ast.translate(0,PEN/2+.2,0);
 let NC=0;const L=[];
 for(const [zc,a,hc,xp,D] of LIN){const c=cv(zc),u=V3(Math.cos(a),0,Math.sin(a)),n=V3(-Math.sin(a),0,Math.cos(a)),O=V3(c,0,zc).addScaledVector(u,-HALF),H=2*HALF,Y0=fondo(zc)+hc;
  const at=h=>V3(O.x+u.x*h,0,O.z+u.z*h);
  // appoggi: le due stazioni, il pilone sul fondo, piloni sui pendii; la fune non passa mai a meno di 16 m dal pendio
  const ap=[0];for(let h=30+xp;h<H-20;h+=30)ap.push(h);ap.push(H);
  const ya=ap.map((h,i)=>{const p=at(h),q=quota(p.x,p.z);return i===0||i===ap.length-1?q+12:Math.max(Y0,q+20)});
  const yc=h=>{let i=1;while(i<ap.length-1&&ap[i]<h)i++;const t=clamp((h-ap[i-1])/(ap[i]-ap[i-1]),0,1),s=ap[i]-ap[i-1];return ya[i-1]+(ya[i]-ya[i-1])*t-Math.sin(Math.PI*t)*s*.035};
  const li={zc,a,u,n,O,H,yc,D,i:L.length,c0:NC};L.push(li);const MC=M(COL[li.i]);
  for(let i=0;i<ap.length;i++){const p=at(ap[i]),q=quota(p.x,p.z);
   if(i===0||i===ap.length-1){const g=new THREE.Group();g.position.set(p.x,q,p.z);g.rotation.y=-a;sc.add(g);box(16,10,14,CEMENTO,0,5,0,g);box(18,1.6,16,MC,0,10.8,0,g);box(18.6,.8,16.6,NEVEt,0,12,0,g);box(2,12,9,CEMENTOs,0,12,0,g);urtaTutto(g,'la stazione della seggiovia');continue}
   const top=ya[i]+1;tubo(V3(p.x,q-1,p.z),V3(p.x,top,p.z),1.2,GRIG,6);const tr=box(2*LF+4,1.8,1.8,MC,p.x,top,p.z);tr.rotation.y=-a+Math.PI/2;
   {const sn=box(2*LF+4,.5,2.1,NEVEt,p.x,top+1.1,p.z);sn.rotation.y=-a+Math.PI/2;box(3.2,2.6,3.2,MC,p.x,top-4.5,p.z).rotation.y=-a;box(4,3,4,CEMENTOs,p.x,q+1,p.z).rotation.y=-a}   // neve sulla testata, collare colorato, plinto
   
   urtaCap(V3(p.x,q,p.z),V3(p.x,top,p.z),1.6,'un pilone della seggiovia');urtaCap(V3(p.x,top,p.z).addScaledVector(n,-LF-2),V3(p.x,top,p.z).addScaledVector(n,LF+2),1,'un pilone della seggiovia')}
  // le due funi
  for(const s of [-LF,LF]){const pts=[];for(let h=0;h<=H;h+=6){const p=at(h).addScaledVector(n,s);p.y=yc(h);pts.push(p)}
   const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),pts.length,.3,4,false);sc.add(new THREE.Mesh(g,NERO));
   for(let i=0;i<pts.length-1;i++)urtaCap(pts[i],pts[i+1],.9,'una fune della seggiovia').sottile=true}
  NC+=2*Math.floor(H/D)}
 FUN.linee=L;FUN.VS=VS;
 const mat=c=>new THREE.MeshLambertMaterial({color:0xffffff}),IS=new THREE.InstancedMesh(sed,mat(),NC),IB=new THREE.InstancedMesh(sch,mat(),NC),IA=new THREE.InstancedMesh(ast,NERO,NC);
 for(const im of [IS,IB,IA]){im.castShadow=true;im.frustumCulled=false;sc.add(im)}
 {const C=new THREE.Color();for(const li of L)for(let k=0;k<2*Math.floor(li.H/li.D);k++){C.copy(col(COL[li.i]));IS.setColorAt(li.c0+k,C);IB.setColorAt(li.c0+k,C)}}
 // dove sono le seggiole al tempo t: lungo la linea a passo D, una fune va (s=1) e una torna (s=-1)
 const fase=(t,s,D)=>((s*VS*t)%D+D)%D;
 const o=new THREE.Object3D();
 ANIMA.push((t,P)=>{FUN.t=t;const vis=P.z<FUN.z+900&&P.z>FUN.z1-300;FUN.qui=L.some(l=>P.z<l.zc+380&&P.z>l.zc-40);IS.visible=IB.visible=IA.visible=vis;if(!vis)return;
  for(const li of L){let j=li.c0;for(const s of [-1,1]){const D=li.D,f=fase(t,s,D);for(let k=0;k<Math.floor(li.H/D);k++){const h=f+k*D;
   o.position.set(li.O.x+li.u.x*h+li.n.x*s*LF,li.yc(h)-PEN,li.O.z+li.u.z*h+li.n.z*s*LF);o.rotation.set(0,-(li.a+Math.PI/2)+(s<0?Math.PI:0),.04*Math.sin(t*2+k));o.updateMatrix();
   IS.setMatrixAt(j,o.matrix);IB.setMatrixAt(j,o.matrix);IA.setMatrixAt(j,o.matrix);j++}}}
  for(const im of [IS,IB,IA])im.instanceMatrix.needsUpdate=true});
 // urto con le seggiole: si guarda solo la più vicina sulla fune più vicina
 FNS.push((p,m)=>{if(FUN.ferme||p.z>FUN.z+60||p.z<FUN.z1-60)return null;
  for(const li of L){if(Math.abs(p.z-li.zc)>30)continue;const dx=p.x-li.O.x,dz=p.z-li.O.z,h=dx*li.u.x+dz*li.u.z,o2=dx*li.n.x+dz*li.n.z;if(h<0||h>li.H||Math.abs(o2)>LF+5+m)continue;
   const y0=li.yc(h)-PEN;if(p.y<y0-1-m||p.y>y0+PEN+m)continue;
   for(const s of [-1,1]){const oj=o2-LF*s;if(Math.abs(oj)>4.6+m)continue;const D=li.D,f=fase(FUN.t,s,D),hc=f+Math.round((h-f)/D)*D,dh=Math.abs(h-hc);
    if(dh<1.7+m&&p.y<y0+3.4+m)return 'una seggiola della seggiovia';if(dh<.4+m&&Math.abs(oj)<.4+m)return 'una seggiola della seggiovia'}}
  return null})}

// ---------- 4. LA BUFERA: il varco col vento degli altri quadri, in montagna ----------
// Dal passo laterale entra il vento con la neve. Neve che corre di traverso, maniche a vento tese.
const MANICA=(x,y,z,dir,p=sc)=>{tubo(V3(x,y,z),V3(x,y+11,z),.25,BIANCO,5,p);const g=new THREE.Group();g.position.set(x,y+10.4,z);p.add(g);
 for(let k=0;k<5;k++){const m=new THREE.Mesh(new THREE.CylinderGeometry(1.1-k*.12,1-(k+1)*.12,1.7,8,1,true),M(k%2?0xffffff:0xff6a2f));m.material.side=THREE.DoubleSide;m.rotation.z=dir*Math.PI/2;m.position.set(dir*(1+k*1.7),0,0);g.add(m)}return g};
const MANICHE=[];
const strisce=(cx,cy,cz,X,Y,Z,n,lun=9)=>{const g=new THREE.BoxGeometry(1,1,1),m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}),im=new THREE.InstancedMesh(g,m,n),o=new THREE.Object3D();
 for(let i=0;i<n;i++){o.position.set((rnd()-.5)*X,(rnd()-.5)*Y,(rnd()-.5)*Z);o.rotation.set(0,(rnd()-.5)*.2,-.12+(rnd()-.5)*.15);o.scale.set(lun*(.5+rnd()),.35,.35);o.updateMatrix();im.setMatrixAt(i,o.matrix)}
 im.position.set(cx,cy,cz);im.frustumCulled=false;sc.add(im);return im};
for(const Bf of BUFERE){const z=Bf.z,c=cv(z),f=fondo(z),w=larg(z),l=Bf.l;
 const s=strisce(c,f+70,z+40,380,150,420,Math.round((TEL?600:1100)*(Bf.f||1)),9);ANIMA.push((t,P)=>{s.visible=Math.abs(P.z-z)<900;s.position.x=c-l*(((t*55)%120)-60)});
 for(const [u,dz] of [[w+10,40],[w+25,-60],[-w-5,10]]){const x=c+l*u,zz=z+dz;MANICHE.push(MANICA(x,quota(x,zz),zz,-l))}}

// ---------- 5. I PONTI TIBETANI: la gola si stringe, due passerelle di corda che dondolano ----------
const PT={z1:-1620,z2:-1860};
{const ponte=(z,y,ph)=>{const c=cv(z),w=larg(z)+38,g=new THREE.Group();g.position.set(0,fondo(z)+y,z);sc.add(g);
  const N=40,pts=[];for(let i=0;i<=N;i++){const t=i/N;pts.push(V3(c-w+2*w*t,-Math.sin(Math.PI*t)*18,0))}
  const CORDA=M(0xc9a26b),ASSE=M(0x9a6b42),BC=[0x3d7fd0,0xf4efe6,0xd9483b,0x6fae45,0xf2c14e].map(M);
  for(let i=0;i<N;i++){const a=pts[i],b=pts[i+1],m=a.clone().lerp(b,.5),o=box(a.distanceTo(b)*.85,.5,3.4,ASSE,m.x,m.y,m.z,g);o.rotation.z=Math.atan2(b.y-a.y,b.x-a.x)}
  for(const dz of [-1.9,1.9])for(let i=0;i<N;i++){const a=pts[i].clone().add(V3(0,3.2,dz)),b=pts[i+1].clone().add(V3(0,3.2,dz));tubo(a,b,.22,CORDA,4,g);if(i%2==0)tubo(pts[i].clone().add(V3(0,0,dz)),a,.12,CORDA,3,g)}
  for(let i=2;i<N-1;i++){const p=pts[i].clone().add(V3(0,3.6,1.9));box(1.4,1.6,.1,BC[i%5],p.x,p.y-1,p.z,g)}
  for(const P of [pts[0],pts[N]])for(const dz of [-2.5,2.5])tubo(P.clone().add(V3(0,-2,dz)),P.clone().add(V3(0,9,dz)),.6,LEGNOs,5,g);
  // urti: il ponte è una catena di segmenti larghi quanto le assi più le corde (si aggiornano mentre dondola)
  const seg=[];for(let i=0;i<N;i++){const u=metti({t:'cap',a:V3(),b:V3(),r:2.6,nome:'un ponte tibetano',mobile:true,sottile:true});seg.push(u)}
  const ax=V3(1,0,0);
  ANIMA.push((t,P)=>{const qui=Math.abs(P.z-z)<260;for(let i=0;i<N;i++)seg[i].attivo=qui;if(P.z>z+1200||P.z<z-100)return;g.rotation.x=.16*Math.sin(t*1.3+ph);g.updateMatrixWorld(true);for(let i=0;i<N;i++){seg[i].a.copy(pts[i]).add(V3(0,1.4,0)).applyMatrix4(g.matrixWorld);seg[i].b.copy(pts[i+1]).add(V3(0,1.4,0)).applyMatrix4(g.matrixWorld)}})};
 ponte(PT.z1,64,0);ponte(-1740,128,2);ponte(PT.z2,90,4);ponte(330,112,1);ponte(280,85,5);ponte(230,58,3)}

// ---------- I BIVI: la valle si divide attorno a uno scoglio; a sinistra guglie da passare a slalom, a destra muri di roccia (sotto, sopra, sotto) ----------
{const RB=M(0x74767e),RC=M(0xa39e95);
 const guglia=(x,z,h,r)=>{const y=quota(x,z)-4,m=new THREE.Mesh(new THREE.CylinderGeometry(r*.55,r,h,6),rnd()<.5?RB:RC);m.position.set(x,y+h/2,z);m.rotation.y=rnd()*3;m.castShadow=m.receiveShadow=true;sc.add(m);urtaCap(V3(x,y,z),V3(x,y+h,z),r*.8,'una guglia di roccia')};
 const muroR=(x,z,y0,y1)=>{const f=fondo(z),o=box(150,y1-y0,14,RC,x,f+(y0+y1)/2,z,sc,'un muro di roccia');urtaBox(o);const b=box(150,3,16,RB,x,f+(y0>1?y0:y1),z,sc)};
 for(const B of BIVI){const L=B.z0-B.z1,h=140,alto=135;
  [.35,.6].forEach((t,k)=>{const z=B.z0-L*t;guglia(cv(z)-sb(z)+(k%2?13:-13),z,h,7)});
  const zs=[.4,.62].map(t=>B.z0-L*t);
  muroR(cv(zs[0])+sb(zs[0]),zs[0],48,alto);muroR(cv(zs[1])+sb(zs[1]),zs[1],-10,55)}
 // le guglie dopo il primo dosso: quattro, a zig zag in mezzo alla valle, col vento leggero
 [1750,1650,1550,1450].forEach((z,k)=>guglia(cv(z)+(k%2?8:-8),z,140,7));
 // sassi sparsi sul fondo e ai piedi delle pareti (solo da guardare)
 const NS=TEL?350:700,im=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),RC,NS),o=new THREE.Object3D();let n=0;
 for(let k=0;k<NS*4&&n<NS;k++){const z=INIZIO-rnd()*(INIZIO+4550);if(!piano(z))continue;const w=larg(z),l=sb(z)>1?(rnd()<.5?-1:1):0,x=cv(z)+l*sb(z)+(rnd()<.5?-1:1)*(18+rnd()*(w-6));
  o.position.set(x,quota(x,z)+.3,z);o.rotation.set(rnd()*3,rnd()*3,rnd()*3);o.scale.set(1.5+rnd()*3.5,1+rnd()*2.5,1.5+rnd()*3.5);o.updateMatrix();im.setMatrixAt(n++,o.matrix)}
 im.count=n;im.castShadow=im.receiveShadow=true;sc.add(im)}

// ---------- 6. LA DIGA: muro ad arco, tre scarichi a metà altezza, uno asciutto (a caso a ogni partita), due sparano acqua; dietro il lago ----------
const MACCHIA=M(0xb3afa9);
const DG={z:-2420,R:260,HD:175,y1:78,y2:104,SP:[-.2,0,.2],asciutto:1};
{const z=DG.z,c=cv(z),R=DG.R,HD=DG.HD,a0=-.62,a1=.62,NA=48;
 for(let i=0;i<NA;i++){const a=a0+(a1-a0)*(i+.5)/NA,da=(a1-a0)/NA,x=c+R*Math.sin(a),zz=z-R+R*Math.cos(a);
  const sp=DG.SP.some(s=>Math.abs(a-s)<.042),fon=Math.min(quota(x,zz),0)-10;
  const pezzo=(y1,y2,m)=>{const o=box(R*da*1.04,y2-y1,16,m,x,(y1+y2)/2,zz,sc,'la diga');o.rotation.y=-a;urtaBox(o);return o};
  const fin=(w,h,d,m,y,dz=0)=>{const o=box(w,h,d,m,x,y,zz+dz);o.rotation.y=-a;return o};   // finiture, solo da guardare
  if(sp){pezzo(fon,DG.y1,CEMENTO);pezzo(DG.y2,HD,CEMENTO);fin(R*da*1.1,3,18,CEMENTOs,DG.y2+1.5);fin(R*da*1.1,3,18,CEMENTOs,DG.y1-1.5);fin(R*da*1.0,DG.y1-fon-6,16.6,MACCHIA,(fon+DG.y1)/2-3)}else pezzo(fon,HD,CEMENTO);
  for(let y=24;y<HD-6;y+=26){if(sp&&y>DG.y1-5&&y<DG.y2+5)continue;fin(R*da*1.06,1,17,CEMENTOs,y)}
  if(i%6===3&&!sp)fin(3.2,HD-fon,19.6,CEMENTOs,(HD+fon)/2);
  fin(R*da*1.04,.7,9,NEVEt,HD+3.3,-3);
  const o=box(R*da*1.04,3,16,CEMENTOs,x,HD+1.5,zz-2,sc,'la diga');o.rotation.y=-a;urtaBox(o);const q=box(R*da*1.02,1.6,.8,BIANCO,x,HD+3.8,zz+5.6);q.rotation.y=-a}
 for(const a of [-.32,.32]){const x=c+R*Math.sin(a),zz=z-R+R*Math.cos(a),g=new THREE.Group();sc.add(g);box(10,8,10,BIANCO,x,HD+7,zz-2,g).rotation.y=-a;tetto(12,4,12,ROSSOc,x,HD+11,zz-2,-a,g);urtaTutto(g,'la diga')}
 // getti d'acqua dagli scarichi pieni (si ricostruiscono a ogni partita: cambia quello asciutto)
 const ACQ=new THREE.MeshPhongMaterial({color:col(0xbff0f4),emissive:col(0x2a6f7a),shininess:60,specular:0x888888,transparent:true,opacity:.82}),SCH=M(0xffffff);
 DG.getti=DG.SP.map(a=>{const g=new THREE.Group();sc.add(g);const x=c+R*Math.sin(a),zz=z-R+R*Math.cos(a)+8;
  const pts=[];for(let i=0;i<=24;i++){const t=i/24;pts.push(V3(x,92-t*t*95,zz+t*60))}
  const cu=new THREE.CatmullRomCurve3(pts);g.add(new THREE.Mesh(new THREE.TubeGeometry(cu,40,7,10,false),ACQ));
  for(let k=0;k<26;k++){const s=new THREE.Mesh(new THREE.IcosahedronGeometry(4+rnd()*7,0),SCH);s.position.set(x+(rnd()-.5)*34,rnd()*10,zz+60+(rnd()-.5)*30);g.add(s)}
  for(let k=0;k<10;k++){const p=cu.getPoint(rnd()),s=new THREE.Mesh(new THREE.IcosahedronGeometry(2+rnd()*3,0),SCH);s.position.copy(p).add(V3((rnd()-.5)*8,(rnd()-.5)*6,(rnd()-.5)*6));g.add(s)}
  // nello scarico l'acqua scorre verso di te: dentro il getto o nello scarico pieno ti spinge giù
  const fondoSc=box(24,1,24,CEMENTOs,x,DG.y1+.5,zz-12);fondoSc.rotation.y=-a;
  return {g,a,pts}});
 const pz=new THREE.Mesh(new THREE.CircleGeometry(120,24),new THREE.MeshPhongMaterial({color:col(0x4cc6cf),shininess:40,specular:0x555555}));pz.rotation.x=-Math.PI/2;pz.position.set(c,-2,z+70);sc.add(pz);
 const lg=new THREE.Mesh(new THREE.PlaneGeometry(800,LAGO.z0-LAGO.z1+80),new THREE.MeshPhongMaterial({color:col(0x3fb3c6),shininess:60,specular:0x666666,transparent:true,opacity:.95}));lg.rotation.x=-Math.PI/2;lg.position.set(cv((LAGO.z0+LAGO.z1)/2),LAGO.y,(LAGO.z0+LAGO.z1)/2-20);sc.add(lg);
 FNS.push((p,m)=>p.z<LAGO.z0+5&&p.z>LAGO.z1-40&&p.y<LAGO.y+m&&p.y>quota(p.x,p.z)-1?'il lago':null)}
function scegliScarico(k){DG.asciutto=k;DG.getti.forEach((G,i)=>G.g.visible=i!==k)}
// quanto ti spinge giù l'acqua degli scarichi (0..1)
function acquaDiga(p){const c=cv(DG.z);if(p.z>DG.z+80||p.z<DG.z-30)return 0;for(let i=0;i<3;i++){if(i===DG.asciutto)continue;const G=DG.getti[i],a=G.a,x=c+DG.R*Math.sin(a),zz=DG.z-DG.R+DG.R*Math.cos(a);
  if(Math.abs(p.x-x)<11&&p.y>DG.y1&&p.y<DG.y2&&p.z<zz+10&&p.z>zz-12)return 1;for(let k=0;k<G.pts.length;k+=2)if(G.pts[k].distanceTo(p)<9)return 1}return 0}

// ---------- 7. LA VALANGA E LA GALLERIA PARAVALANGHE ----------
// Quando arrivi la valanga scende dal pendio di sinistra e riempie TUTTA la valle, fin quasi in cima alle pareti:
// ci si salva solo volando dentro la galleria della strada (alta 34 m). Quello che si vede è quello che si urta.
const GA={z0:-3020,z1:-3330,zv0:-3080,zv1:-3300,t0:-1,k:0,H:48,W:44,fette:[]};
GA.cima=z=>fondo(z)+parete(z)*.85;   // sotto questa quota, fuori dalla galleria, c'è la neve
{const lato=1,H=GA.H,W=GA.W,LAMPA=new THREE.MeshBasicMaterial({color:0xffd98a});
 for(let z=GA.z0;z>=GA.z1;z-=16){const zm=z-8,x0=cv(zm)+lato*8,g=new THREE.Group();g.position.set(x0,0,zm);g.rotation.y=prua(zm);sc.add(g);   // ogni pezzo segue la curva della valle
  box(3,H,3,CEMENTO,0,H/2,8,g,'un pilastro della galleria');box(3,H+3,18.5,CEMENTOs,lato*(W+2),(H+3)/2,0,g,'la galleria');
  const t=box(W+8,2.5,18.5,CEMENTO,lato*(W/2+1),H+2,0,g,'il tetto della galleria');t.rotation.z=-lato*.06;
  box(W+4,.4,18.5,M(0x8a8590),lato*(W/2+1),.3,0,g);urtaTutto(g,'la galleria');
  // finiture, solo da guardare: capitello e base del pilastro, trave, neve sul tetto, mezzeria, lampada
  box(5,3,5,CEMENTOs,0,H-1.5,8,g);box(4.4,2.5,4.4,CEMENTOs,0,1.25,8,g);box(3.4,2.6,18.5,CEMENTOs,0,H+.3,0,g);
  box(W+11,1.8,18.5,NEVEt,lato*(W/2+1),H+4.3,0,g).rotation.z=-lato*.06;box(.5,.25,7,GIALLO,lato*(W/2+1),.62,0,g);box(.4,3,5,LAMPA,lato*(W+.3),H*.55,0,g)}
 const c=cv(GA.z0);for(let k=0;k<9;k++)box(5.2,2,1,k%2?GIALLO:NERO,c+8+lato*(2+k*5),H+4.5,GA.z0+1.2);
 GA.x=z=>cv(z)+8;   // dentro la galleria: da x(z)+1.5 a x(z)+24.5, sotto i 33,5 m
 // la neve: a fette di 16 m, da parete a parete fino a GA.cima; sopra la galleria solo dal tetto in su
 const NF=Math.ceil((GA.zv0-GA.zv1)/16);const OMBRA=M(0xd3def2);
 for(let i=0;i<NF;i++){const za=GA.zv0-i*16,zm=za-8,c2=cv(zm),top=GA.cima(zm),x0=GA.x(zm);
  let xl=c2,xr=c2;while(xl>c2-700&&quota(xl,zm)<top)xl-=6;while(xr<c2+700&&quota(xr,zm)<top)xr+=6;xl-=20;xr+=20;
  const g=new THREE.Group();sc.add(g);const sopra=top+4+rnd()*8;
  const pezzo=(a,b,y0,m)=>{const o=box(b-a,sopra-y0,16.5,m,(a+b)/2,(sopra+y0)/2,zm,g);o.castShadow=false};
  pezzo(xl,x0-1.6,-6,OMBRA);pezzo(x0-1.6,x0+W+3.6,H+4,OMBRA);pezzo(x0+W+3.6,xr,-6,OMBRA);
  // gobbe sulla neve
  for(let k=0;k<9;k++){const r=8+rnd()*14,m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,0),rnd()<.5?NEVEm:NEVEb);m.position.set(xl+40+rnd()*(xr-xl-80),sopra-r*.45,zm+(rnd()-.5)*12);g.add(m)}
  // blocchi di neve e sassi anche sul fianco che si vede da dentro la galleria, tra i pilastri
  for(let k=0;k<4;k++){const sa=rnd()<.25,r=sa?3+rnd()*3:5+rnd()*5,m=new THREE.Mesh(sa?new THREE.DodecahedronGeometry(r,0):new THREE.IcosahedronGeometry(r,0),sa?SASSO:rnd()<.5?NEVEm:NEVEb);m.position.set(x0-3.5-r*.7,rnd()*(H+4),zm+(rnd()-.5)*14);g.add(m)}
  g.visible=false;GA.fette.push({g,xl,xr,r:rnd(),cima:top})}
 // il fronte della valanga, sul lato verso chi arriva: palle di neve che rotolano giù dal pendio insieme alla massa
 const F0=GA.fette[0],NV=TEL?420:760,neve=[],ico=new THREE.IcosahedronGeometry(1,0),dod=new THREE.DodecahedronGeometry(1,0);
 const IM=[new THREE.InstancedMesh(ico,NEVEm,NV),new THREE.InstancedMesh(ico,NEVEb,NV),new THREE.InstancedMesh(dod,SASSO,NV),new THREE.InstancedMesh(dod,SASSOs,NV)];
 for(const im of IM){im.castShadow=true;im.frustumCulled=false;im.count=0;im.visible=false;sc.add(im)}
 // la nuvola di neve polverosa che corre davanti alla massa (solo da guardare)
 const IMP=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.36,depthWrite:false}),Math.ceil(NV/5)+1);IMP.frustumCulled=false;IMP.count=0;IMP.visible=false;IMP.renderOrder=2;sc.add(IMP);
 for(let k=0;k<NV;k++){const z=GA.zv0+9-rnd()*16,top=GA.cima(z),gx=GA.x(z);let x,y;
  do{x=F0.xl+30+rnd()*(F0.xr-F0.xl-60);y=rnd()*(top+6)}while(x>gx-10&&x<gx+GA.W+12&&y<GA.H+10);
  const q=rnd(),tipo=q<.42?0:q<.8?1:q<.9?2:3,ra=tipo>1?4+rnd()*7:6+rnd()*11;
  neve.push({tipo,ra,a:V3(x-340,y+160,z),b:V3(x,y,z),r:rnd(),rx:rnd()*3,rz:rnd()*3,pol:k%5===0})}
 const on=new THREE.Object3D();let kPrima=-1;
 ANIMA.push((t,P)=>{if(GA.t0<0&&P.z<GA.z0+420&&P.z>GA.z1)GA.t0=t;const k=GA.t0<0?0:clamp((t-GA.t0)/4,0,1);GA.k=k;if(k===kPrima)return;kPrima=k;
  for(const F of GA.fette){const q=clamp(k*1.3-F.r*.3,0,1),e=1-(1-q)*(1-q);F.g.visible=q>0;F.g.position.set(-340*(1-e),160*(1-e),0)}
  const n=[0,0,0,0];let np=0;for(const N of neve){const q=clamp(k*1.3-N.r*.3,0,1);if(q<=0)continue;const e=1-(1-q)*(1-q);on.position.lerpVectors(N.a,N.b,e);on.rotation.set(N.rx+(1-e)*6,0,N.rz+(1-e)*4);on.scale.setScalar(N.ra);on.updateMatrix();IM[N.tipo].setMatrixAt(n[N.tipo]++,on.matrix);if(N.pol){on.position.z+=16;on.position.y+=5;on.scale.setScalar(N.ra*2);on.updateMatrix();IMP.setMatrixAt(np++,on.matrix)}}
  IMP.count=np;IMP.visible=np>0;IMP.instanceMatrix.needsUpdate=true;
  IM.forEach((im,i)=>{im.count=n[i];im.visible=n[i]>0;im.instanceMatrix.needsUpdate=true})});
 // travolto: nel tratto della valanga, quando la neve è giù, se sei sotto la cima della neve e non dentro la galleria
 FNS.push((p,m)=>{if(p.z>GA.zv0||p.z<GA.zv1||GA.t0<0||GA.k<.77)return null;const x=GA.x(p.z);if(p.x>x+1.5&&p.x<x+GA.W+.5&&p.y<GA.H-.5)return null;
  const F=GA.fette[clamp(Math.floor((GA.zv0-p.z)/16),0,GA.fette.length-1)];return p.y<F.cima+m&&p.x>F.xl&&p.x<F.xr?'la valanga':null})}
function rimettiValanga(){GA.t0=-1;GA.k=0}

// ---------- 8. L'AQUILA (al posto del drago) ----------
const AQ={z:-3570};
function aquila(){const g=new THREE.Group(),MAR=M(0x6b4a2e),MARc=M(0x9a6b42),BIA=M(0xf4efe6),GIA=M(0xf2b134);
 const corpo=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),MAR);corpo.scale.set(2.2,2,6.5);g.add(corpo);
 const testa=new THREE.Mesh(new THREE.SphereGeometry(1.7,10,8),BIA);testa.position.set(0,.8,-6.2);g.add(testa);
 const be=new THREE.Mesh(new THREE.ConeGeometry(.6,2.2,6),GIA);be.rotation.x=-Math.PI/2-.4;be.position.set(0,.3,-8.1);g.add(be);
 const coda=new THREE.Shape();coda.moveTo(-1.2,0);coda.lineTo(1.2,0);coda.lineTo(3,7);coda.lineTo(-3,7);coda.lineTo(-1.2,0);const cg=new THREE.ExtrudeGeometry(coda,{depth:.3,bevelEnabled:false});cg.rotateX(Math.PI/2);const cm=new THREE.Mesh(cg,BIA);cm.position.set(0,.2,5);g.add(cm);
 const ali=[];for(const s of [1,-1]){const f=new THREE.Shape();f.moveTo(0,-2.5);f.lineTo(6,-3.5);f.lineTo(11,-3);f.lineTo(15,-2);
  for(let k=0;k<5;k++){const y=-2+k*1.25;f.lineTo(19-k*.3,y-.2);f.lineTo(15.6-k*.5,y+.6)}f.lineTo(10,3.6);f.lineTo(4,3.4);f.lineTo(0,2.6);f.lineTo(0,-2.5);
  const ge=new THREE.ExtrudeGeometry(f,{depth:.4,bevelEnabled:false});ge.rotateX(Math.PI/2);if(s<0)ge.scale(-1,1,1);const h=new THREE.Group();h.position.set(s*1.4,.8,0);g.add(h);h.add(new THREE.Mesh(ge,MAR));
  const cop=new THREE.Mesh(new THREE.BoxGeometry(8,.5,3.2),MARc);cop.position.set(s*4.1,.15,-1.2);h.add(cop);ali.push({h,s})}
 for(const u of [-1,1]){const z=new THREE.Mesh(new THREE.ConeGeometry(.5,2,5),GIA);z.position.set(u*1.2,-1.6,3.5);g.add(z)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.userData.ali=ali;return g}
{const z=AQ.z,c=cv(z),f=fondo(z),w=larg(z);
 const nx=c+w+50,nz=z-30,ny=quota(nx,nz);for(let k=0;k<24;k++)tubo(V3(nx+(rnd()-.5)*10,ny+1+rnd()*2,nz+(rnd()-.5)*10),V3(nx+(rnd()-.5)*10,ny+1+rnd()*2,nz+(rnd()-.5)*10),.35,LEGNOs,4);
 // due aquile: partono dal nido e tagliano la valle in picchiata, una dopo l'altra (ogni 4 s), poi risalgono dall'altra parte
 const aq=[0,.5].map(f0=>{const a=aquila();a.scale.setScalar(1.5);sc.add(a);return {a,f0,u:metti({t:'sfe',c:V3(),r:9,nome:"l'aquila",mobile:true}),w:metti({t:'cap',a:V3(),b:V3(),r:2.5,nome:"un'ala dell'aquila",mobile:true,sottile:true})}});
 const P0=V3(nx,ny+30,nz),P1=V3(c-w-30,f+28,z+30),P2=V3(c-w-120,f+160,z+80);
 const curva=new THREE.QuadraticBezierCurve3(P0,V3(c+10,f+10,z+10),P2),_t=V3();
 ANIMA.push((t,P)=>{const vicino=P.z<z+650&&P.z>z-150;for(const A of aq){A.a.visible=vicino;A.u.attivo=A.w.attivo=vicino;if(!vicino)continue;const T=((t/4)+A.f0)%1;
   const p=curva.getPoint(T);A.a.position.copy(p);curva.getTangent(T,_t);A.a.lookAt(_t.multiplyScalar(-1).add(p));A.a.rotateZ(.4*Math.sin(T*Math.PI*2));
   for(const L of A.a.userData.ali)L.h.rotation.z=L.s*(T<.45?-.35:.35*Math.sin(t*9));
   A.u.c.copy(p);A.a.updateMatrixWorld(true);A.w.a.set(-28,0,0).applyMatrix4(A.a.matrixWorld);A.w.b.set(28,0,0).applyMatrix4(A.a.matrixWorld)}})}

// ---------- 9. IL VIADOTTO DEL TRENINO ----------
const VI={z:-3820,NA:7,LA:34,HV:104};
{const z=VI.z,c=cv(z),NA=VI.NA,LA=VI.LA,HV=VI.HV,x0=c-NA*LA/2,PIE=M(0xcdbfae),PIEs=M(0xa39486),PIEc=M(0xeae1d3);VI.x0=x0;VI.alti=[];
 for(let i=0;i<=NA;i++){const x=x0+i*LA,b=Math.min(quota(x,z),0)-6,g0=quota(x,z);box(8,HV-b,12,PIE,x,(HV+b)/2,z);
  if(g0<HV-30){box(9.4,9,14.6,PIEs,x,g0+2.5,z);box(10,1.1,15.2,NEVEt,x,g0+7.5,z)}   // basamento, con la neve sopra
  for(let y=g0+24;y<HV-10;y+=17)box(8.5,1.1,12.6,PIEs,x,y,z)}                        // corsi di pietra
 for(let i=0;i<NA;i++){const xc=x0+(i+.5)*LA,hi=i==3?62:(i==2||i==4?48:36);VI.alti.push(hi);
  const s=new THREE.Shape(),r=(LA-8)/2;s.moveTo(-LA/2,HV);s.lineTo(LA/2,HV);s.lineTo(LA/2,hi);s.absarc(0,hi,r,0,Math.PI,false);s.lineTo(-LA/2,HV);
  const g=new THREE.ExtrudeGeometry(s,{depth:12,bevelEnabled:false,curveSegments:10});g.translate(xc,0,z-6);const m=new THREE.Mesh(g,PIE);m.castShadow=m.receiveShadow=true;sc.add(m);
  for(const dz of [-6.2,6.2]){const t=new THREE.Mesh(new THREE.TorusGeometry(r+1.1,1.3,4,16,Math.PI),PIEc);t.position.set(xc,hi,z+dz);t.castShadow=true;sc.add(t)}   // la ghiera dell'arco
  for(const s2 of [-1,1])box(1.4,2.2,13,PIEc,xc+s2*(r+.2),hi-1.1,z)}                                                                                     // l'imposta
 box(NA*LA+14,4,14,PIE,c,HV+2,z);box(NA*LA+16,1.2,15.6,PIEc,c,HV-.3,z);for(const dz of [-6.6,6.6]){box(NA*LA+14,2,.8,PIEs,c,HV+5,z+dz);box(NA*LA+14,.5,1.3,NEVEt,c,HV+6.2,z+dz)}
 for(const dz of [-1.6,1.6])box(NA*LA+14,.4,.4,FERROc,c,HV+4.3,z+dz);
 // urti: pile, archi e impalcato (una funzione, così i buchi degli archi sono esatti)
 FNS.push((p,m)=>{if(Math.abs(p.z-z)>7+m)return null;const u=p.x-x0;if(u<-4||u>NA*LA+4)return p.y<HV+4?'il viadotto':null;if(p.y>HV+4+m)return null;if(p.y>HV-m)return 'il viadotto';
  const i=Math.floor(u/LA),dx=u-(i+.5)*LA;if(Math.abs(dx)>LA/2-4-m)return 'una pila del viadotto';const r=(LA-8)/2,hi=VI.alti[clamp(i,0,NA-1)];return p.y>hi+Math.sqrt(Math.max(0,r*r-dx*dx))-m?'un arco del viadotto':null});
 // il trenino rosso: va avanti e indietro sul viadotto
 const tr=new THREE.Group();sc.add(tr);const pezzi=[];for(let k=0;k<3;k++){const xx=k*15.5;pezzi.push(box(14.5,6.5,4.6,ROSSOc,xx,4,0,tr,'il trenino'));box(14,2.2,4.8,VETRO,xx,5,0,tr);box(14.8,.8,5,BIANCO,xx,7.6,0,tr);box(14,.9,4.2,FERROc,xx,.4,0,tr)}
 const ut=pezzi.map(o=>urtaBox(o,true));const fumo=[];for(let k=0;k<8;k++){const s=new THREE.Mesh(new THREE.IcosahedronGeometry(2+k*.6,0),BIANCO);tr.add(s);s.position.set(-2-k*4,13+k*1.8,0);fumo.push(s)}
 ANIMA.push(t=>{const s=.5-.5*Math.cos(2*Math.PI*t/14);tr.position.set(c-NA*LA/2+8+s*(NA*LA-56),HV+4.5,z);for(let k=0;k<8;k++)fumo[k].position.x=(Math.sin(2*Math.PI*t/14)>0?-1:1)*(2+k*4)+(Math.sin(2*Math.PI*t/14)>0?0:31)})}

// ---------- 10. LA FRANA DEGLI STAMBECCHI ----------
// In alto sulla parete di destra c'è una cengia che sporge, con un mucchio di sassi e gli stambecchi sopra:
// quando arrivi gli stambecchi spingono giù i sassi, che cadono dal bordo della cengia, rimbalzano sulla parete e attraversano la valle.
const FR={z:-4120};
function stambecco(x,y,z,ry,s=2.6){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);sc.add(g);
 const PEL=M(0x8a6a4a),PELs=M(0x5e4632),CORNO=M(0xc9b48a);
 box(2.2,1.1,.9,PEL,0,1.6,0,g);for(const [a,b] of [[-.8,-.3],[-.8,.3],[.8,-.3],[.8,.3]])box(.22,1.1,.22,PELs,a,.55,b,g);
 const tt=box(.7,.7,.6,PEL,1.35,2.35,0,g);tt.rotation.z=.4;box(.5,.35,.4,PELs,1.75,2.3,0,g);
 for(const u of [-.17,.17]){const k=new THREE.Mesh(new THREE.TorusGeometry(.75,.11,5,10,Math.PI*.9),CORNO);k.position.set(.9,2.75,u);k.rotation.set(0,0,-.2);g.add(k)}return g}
{const z=FR.z,c=cv(z),w=larg(z),lx=c+w+95,ly=quota(lx,z)+3,BO=lx-34;FR.cengia=V3(lx,ly,z);
 // la cengia: una lastra di roccia che sporge sul vuoto
 const cg=new THREE.Group();sc.add(cg);box(52,10,96,SASSOs,lx-8,ly-5,z,cg);box(46,5,88,SASSO,lx-10,ly+2,z,cg);box(40,14,70,SASSOs,lx-4,ly-16,z,cg);urtaTutto(cg,'la cengia');
 // il mucchio di sassi sulla cengia (resta sempre lì)
 for(let k=0;k<16;k++){const r=3+rnd()*4,m=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),k%2?SASSO:SASSOs);m.position.set(lx-20+rnd()*22,ly+4.5+r*.7,z-38+rnd()*76);m.rotation.set(rnd()*3,rnd()*3,0);m.castShadow=true;sc.add(m)}
 const st=[];for(let k=0;k<5;k++){const zz=z+34-k*17,x=BO+10+(k%2)*5;st.push(stambecco(x,ly+4.5,zz,Math.PI+.35*(k%2?1:-1)))}
 // i sassi che cadono: partono fermi sul bordo, tremano un attimo, poi vanno giù
 const NS=TEL?16:22,sassi=[];for(let k=0;k<NS;k++){const r=4+rnd()*4,m=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),k%2?SASSO:SASSOs);m.castShadow=true;m.visible=false;sc.add(m);
  sassi.push({m,r,p:V3(),p0:V3(),v:V3(),e:99,u:metti({t:'sfe',c:V3(),r:r+1,nome:'un sasso della frana',mobile:true,attivo:false})})}
 const polvere=[];for(let k=0;k<36;k++){const p=new THREE.Mesh(new THREE.IcosahedronGeometry(3,0),new THREE.MeshLambertMaterial({color:col(0xe8d9c8),transparent:true,opacity:0}));sc.add(p);polvere.push({p,e:9})}
 const sbuffo=p=>{const d=polvere[np++%polvere.length];d.e=0;d.p.position.copy(p)};
 let prossimo=0,np=0,ks=0;const VITA=10,TREMA=.5;
 ANIMA.push((t,P,dt)=>{const vicino=P.z<z+950&&P.z>z-80;
  if(vicino&&t>prossimo){prossimo=t+.5;const s=sassi.find(s=>s.e>VITA);if(s){const zz=z+36-rnd()*72;s.p.set(BO+s.r+2,ly+4.5+s.r,zz);s.p0.copy(s.p);s.v.set(-12-rnd()*10,3,(rnd()-.5)*3);s.e=0;ks=(ks+1)%st.length}}
  for(const s of sassi){s.e+=dt;const on=s.e<VITA;s.m.visible=on;s.u.attivo=on&&s.e>TREMA;if(!on)continue;
   if(s.e<TREMA){s.m.position.copy(s.p0).add(_v.set(Math.sin(t*60)*.4,0,Math.cos(t*47)*.3));if(s.e+dt>=TREMA)sbuffo(s.p0);continue}
   s.v.y-=9.81*dt*1.4;s.p.addScaledVector(s.v,dt);const q=quota(s.p.x,s.p.z)+s.r*.8;
   if(s.p.y<q){s.p.y=q;const gr=(quota(s.p.x+2,s.p.z)-quota(s.p.x-2,s.p.z))/4;s.v.x-=9.81*gr/(1+gr*gr)*dt*6;
    if(s.v.y<0){s.v.y=-s.v.y*.45;if(s.v.y>3)sbuffo(s.p)}}
   s.m.position.copy(s.p);s.m.rotation.x+=dt*3;s.m.rotation.z+=dt*2;s.u.c.copy(s.p)}
  for(const d of polvere){d.e+=dt;d.p.material.opacity=d.e<1.2?.6*(1-d.e/1.2):0;d.p.scale.setScalar(1+d.e*2.5)}
  for(let k=0;k<st.length;k++){st[k].rotation.z=vicino?.08*Math.sin(t*6+k):0;st[k].position.x=BO+10+(k%2)*5-(vicino&&k===ks?1.5*Math.max(0,Math.sin(t*8)):0)}})}

// ---------- 11. LA GROTTA DI GHIACCIO: il ghiacciaio copre la valle, si vola dentro ----------
{const z0=GR.z0,z1=GR.z1,NX=40,NZ=70,W=200,pos=[],cl=[],idx=[],C=new THREE.Color(),top=[],idx2=[],pos2=[];
 const yb=(x,z)=>tettoG(x,z),yt=z=>fondo(z)+222;
 for(let j=0;j<=NZ;j++){const z=z0-(z0-z1)*j/NZ,c=cv(z);for(let i=0;i<=NX;i++){const x=c-W+2*W*i/NX;pos.push(x,yb(x,z),z);const t=fbm(i*.7,j*.3);C.set(t>.6?0xe8fbff:t>.45?0x8fdcf0:0x3fa9d0).convertSRGBToLinear();cl.push(C.r,C.g,C.b);
  pos2.push(x,yt(z)+10*(fbm(x/40,z/40)-.5),z)}}
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;idx.push(a,c,b,b,c,d);idx2.push(a,b,c,b,d,c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(idx);g.computeVertexNormals();
 const GHM=new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:col(0x15506a),emissiveIntensity:1,shininess:90,specular:col(0xbfefff),flatShading:true});
 const m=new THREE.Mesh(g,GHM);m.receiveShadow=true;sc.add(m);
 const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(pos2,3));g2.setIndex(idx2);g2.computeVertexNormals();const m2=new THREE.Mesh(g2,new THREE.MeshLambertMaterial({color:col(0xf6f7ff)}));m2.castShadow=m2.receiveShadow=true;sc.add(m2);
 // la fronte del ghiacciaio all'entrata e all'uscita: un muro di ghiaccio tra il tetto e la cima
 for(const z of [z0,z1]){const c=cv(z),a=[];for(let i=0;i<NX;i++){const x1=c-W+2*W*i/NX,x2=c-W+2*W*(i+1)/NX;a.push(x1,yb(x1,z),z,x2,yb(x2,z),z,x1,yt(z),z,x2,yb(x2,z),z,x2,yt(z),z,x1,yt(z),z)}
  const gf=new THREE.BufferGeometry();gf.setAttribute('position',new THREE.Float32BufferAttribute(a,3));gf.computeVertexNormals();sc.add(new THREE.Mesh(gf,new THREE.MeshPhongMaterial({color:col(0xbfeaf6),emissive:col(0x1d5a73),emissiveIntensity:.4,side:THREE.DoubleSide,flatShading:true})))}
 FNS.push((p,m)=>p.z<z0+m&&p.z>z1-m&&Math.abs(p.x-cv(p.z))<W&&p.y>yb(p.x,p.z)-m?'il ghiaccio della grotta':null);
 // ghiaccioli dal soffitto e colonne da schivare
 const GHI=new THREE.MeshPhongMaterial({color:col(0xdff7ff),emissive:col(0x3b8fb0),emissiveIntensity:.6,shininess:100,specular:0xffffff,flatShading:true,transparent:true,opacity:.9});
 for(let k=0;k<(TEL?70:130);k++){const z=z0-20-rnd()*(z0-z1-40),x=cv(z)+(rnd()-.5)*70,yb0=yb(x,z),h=5+rnd()*12,c=new THREE.Mesh(new THREE.ConeGeometry(1.2+rnd()*2,h,5),GHI);c.rotation.x=Math.PI;c.position.set(x,yb0-h/2+1,z);sc.add(c);
  urtaCap(V3(x,yb0,z),V3(x,yb0-h*.8,z),1.8,'un ghiacciolo')}
 GR.col=[];for(const [f,u] of [[.2,-14],[.42,12],[.64,-12],[.86,10]]){const z=z0-(z0-z1)*f,x=cv(z)+u,y0=quota(x,z)-2,y1=yb(x,z)+2,c=new THREE.Mesh(new THREE.CylinderGeometry(3.5,6,y1-y0,6),GHI);c.position.set(x,(y0+y1)/2,z);sc.add(c);urtaCap(V3(x,y0,z),V3(x,y1,z),5.5,'una colonna di ghiaccio');GR.col.push([x,z])}
 // ghiaccioli che cadono quando arrivi
 GR.cadono=[];for(const f of [.2,.33,.55,.75]){const z=z0-(z0-z1)*f,x=cv(z)+(rnd()-.5)*20,y=yb(x,z),c=new THREE.Mesh(new THREE.ConeGeometry(3,18,5),GHI);c.rotation.x=Math.PI;sc.add(c);
  GR.cadono.push({c,x,y,z,t0:-1,u:metti({t:'cap',a:V3(),b:V3(),r:3,nome:'un ghiacciolo che cade',mobile:true})})}
 ANIMA.push((t,P)=>{for(const G of GR.cadono){if(G.t0<0&&P.z<G.z+170&&P.z>G.z)G.t0=t;const T=G.t0<0?0:t-G.t0,y=G.y-8-.5*9.81*T*T,yf=quota(G.x,G.z)+8;G.c.position.set(G.x,Math.max(y,yf),G.z);G.u.a.set(G.x,Math.max(y,yf)+8,G.z);G.u.b.set(G.x,Math.max(y,yf)-8,G.z)}});
 // luci azzurre dentro
 for(let k=0;k<4;k++){const z=z0-60-k*120,L=new THREE.PointLight(col(0x9fe6ff),1.4,240,1.4);L.position.set(cv(z),fondo(z)+20,z);sc.add(L)}}
function rimettiGrotta(){for(const G of GR.cadono)G.t0=-1}

// ---------- 12. IL GHIACCIAIO: seracchi da passare a slalom, crepacci; la pista e il rifugio ----------
const RI={z:-5900};
const GHIv=new THREE.MeshPhongMaterial({vertexColors:true,emissive:col(0x1d5a73),emissiveIntensity:.22,shininess:70,specular:0xffffff,flatShading:true});
const seracco=(r1,r2,h,k)=>{const G=new THREE.Group(),c0=col(0x4fb0dc),c1=col(0xe6f8fc),C=new THREE.Color(),q=(a,b,n)=>h2(Math.round(a*7)+k*131+n*17,Math.round(b*7)+n);
 const scheggia=(ra,rb,hh,lati,x,z,inc)=>{const ge=new THREE.CylinderGeometry(ra,rb,hh,lati,3),P=ge.attributes.position,cl=new Float32Array(P.count*3);
  for(let v=0;v<P.count;v++){const X=P.getX(v),Y=P.getY(v),Z=P.getZ(v),t=(Y+hh/2)/hh;
   if(t>.05&&t<.95){const f=1+.3*(q(X+Y,Z,1)-.5);P.setX(v,X*f);P.setZ(v,Z*f)}else if(t>=.95&&X*X+Z*Z>.01)P.setY(v,Y+hh*.16*(q(X,Z,2)-.5));
   C.copy(c0).lerp(c1,t*t);cl[v*3]=C.r;cl[v*3+1]=C.g;cl[v*3+2]=C.b}
  ge.setAttribute('color',new THREE.BufferAttribute(cl,3));ge.computeVertexNormals();const m=new THREE.Mesh(ge,GHIv);m.position.set(x,(hh-h)/2,z);m.rotation.z=inc;m.castShadow=true;G.add(m)};
 scheggia(r1*.8,r2,h,5+(k%3),0,0,0);scheggia(r1*.4,r2*.5,h*.6,5,r2*.45*(h2(k,1)*2-1),r2*.45*(h2(k,2)*2-1),(h2(k,3)-.5)*.3);
 const b=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),NEVEt);b.scale.set(r2*1.6,3.4,r2*1.6);b.position.y=-h/2+2.4;b.receiveShadow=true;G.add(b);
 const n=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),NEVEt);n.scale.set(r1*.8,r1*.3,r1*.8);n.position.y=h/2+r1*.05;G.add(n);return G};
{const z=RI.z,BLU=M(0x1f5490),BLUs=M(0x173f72),ORLO=M(0xc3e6f4),GHI=new THREE.MeshPhongMaterial({color:col(0xc9eef7),emissive:col(0x1d5a73),emissiveIntensity:.35,shininess:70,specular:0xffffff,flatShading:true});
 for(let k=0;k<10;k++){const zz=-5230-k*36-rnd()*20,cx=cv(zz)+(rnd()-.5)*140,L=60+rnd()*120,w=3+rnd()*4,g=new THREE.Group();{const o=new THREE.Mesh(new THREE.BoxGeometry(L,8,w+3.4),ORLO);o.position.y=-.3;g.add(o);g.add(new THREE.Mesh(new THREE.BoxGeometry(L*.97,8,w),k%2?BLU:BLUs))}g.position.set(cx,quota(cx,zz)-3.2,zz);g.rotation.y=(rnd()-.5)*.6;sc.add(g)}
 for(let k=0;k<30;k++){const zz=-5250-rnd()*300,cx=cv(zz)+(rnd()*2-1)*(k<10?110:240);if(Math.abs(cx-cv(zz))<20)continue;const h=24+rnd()*46,r1=4+rnd()*6,r2=9+rnd()*8,g=seracco(r1,r2,h,k);
  const y=quota(cx,zz)+h/2-2;g.position.set(cx,y,zz);g.rotation.set(0,rnd()*6,0);g.castShadow=true;sc.add(g);urtaCap(V3(cx,y-h/2,zz),V3(cx,y+h/2,zz),(r1+r2)/2+1,'un seracco')}
 // la pista battuta: una striscia scura sulla neve con la mezzeria, due portali arancioni all'inizio, paletti alti ai lati
 {const SCURO=M(0x5b7096),ARA=M(0xff7a2f),N=24,dz=(PISTA.z0-PISTA.z1)/N,pend=Math.atan(.03);
  for(let k=0;k<N;k++){const zz=PISTA.z0-(k+.5)*dz,x=cv(zz),o=box(22,.5,dz+.4,SCURO,x,pistaY(zz)-.05,zz);o.rotation.x=pend;o.castShadow=false;
   if(k%2===0){const q=box(1.2,.56,dz*.6,BIANCO,x,pistaY(zz),zz);q.rotation.x=pend;q.castShadow=false}
   for(const s2 of [-1,1]){const q=box(1,.56,dz+.4,ARA,x+s2*10.4,pistaY(zz),zz);q.rotation.x=pend;q.castShadow=false}
   if(k%3===0)for(const s2 of [-1,1]){const xx=x+s2*24,yy=quota(xx,zz);tubo(V3(xx,yy,zz),V3(xx,yy+12,zz),.5,ARA,5);box(3.5,3.5,.4,k%2?ARA:BIANCO,xx,yy+12,zz)}}
  for(const zz of [PISTA.z0+90,PISTA.z0+10]){const x=cv(zz);for(const s2 of [-1,1]){const xx=x+s2*26,yy=quota(xx,zz);tubo(V3(xx,yy-1,zz),V3(xx,yy+30,zz),.7,ARA,6)}
   const q0=quota(x,zz)+29;tubo(V3(x-26,q0,zz),V3(x+26,q0,zz),.22,FERROc,4);for(let j=0;j<13;j++){const o=box(2.9,2.9,.3,j%2?ARA:BIANCO,x-24+j*4,q0-2.1,zz);o.rotation.z=Math.PI/4;o.castShadow=false}}}   // striscione di bandierine
 // la pista: bandierine rosse ai lati (si sale verso il rifugio)
 for(let k=0;k<18;k++){const zz=PISTA.z0-k*(PISTA.z0-PISTA.z1)/17;for(const s of [-1,1]){const xx=cv(zz)+s*20,yy=quota(xx,zz);tubo(V3(xx,yy,zz),V3(xx,yy+5,zz),.15,FERROc,4);const b=box(.1,1.4,2.2,ROSSOc,xx,yy+4.3,zz+1.1);MANICHE.push(b)}}
 for(const [u,dz] of [[-30,0],[30,-150],[-30,-300]]){const zz=PISTA.z0+dz,x=cv(zz)+u;MANICHE.push(MANICA(x,quota(x,zz),zz,1))}
 const rz=PISTA.z1-70,rx=cv(rz)-58,ry=quota(rx,rz),g=new THREE.Group();g.position.set(rx,ry,rz);g.rotation.y=.3;g.scale.setScalar(2);sc.add(g);
 box(26,9,14,PIETRA,0,4.5,0,g);box(26.4,6,14.4,LEGNOc,0,12,0,g);tetto(30,7,17,ROSSOc,0,15,0,Math.PI/2,g);for(const u of [-8,-3,3,8])box(2,2.2,.3,M(0xf7e2a8),u,12,7.3,g);urtaTutto(g,'il rifugio');
 const pa=V3(rx+22,ry,rz+6);tubo(pa,pa.clone().add(V3(0,22,0)),.3,BIANCO);
 const fl=new THREE.Group();fl.position.copy(pa).add(V3(0,19,0));sc.add(fl);box(2.6,4,.15,M(0x2e9e5b),1.3,0,0,fl);box(2.6,4,.15,BIANCO,3.9,0,0,fl);box(2.6,4,.15,M(0xd9483b),6.5,0,0,fl);MANICHE.push(fl);
 // il vento di traverso sulla pista: neve che corre
 const s=strisce(cv(PISTA.z0),pistaY(PISTA.z0)+18,PISTA.z0-60,260,40,420,TEL?500:900,9);ANIMA.push((t,P)=>{s.visible=P.z<PISTA.z0+900;s.position.x=cv(PISTA.z0)+(((t*60)%120)-60)})}
ANIMA.push(t=>{for(const m of MANICHE){m.rotation.y=.12*Math.sin(t*3+m.id);m.rotation.x=.06*Math.sin(t*5.3+m.id)}});

// ---------- IL PERCORSO: punti sicuri da cui ripartire dopo uno schianto, e la linea che si passa (per le prove) ----------
// [z, scostamento dal centro, quota sopra il fondo]
const RIPARTI=[[INIZIO,0,30],[3280,0,40],[2460,0,45],[1880,0,45],[1340,0,40],[620,0,40],[420,0,45],[60,0,45],[-520,0,40],[-790,0,50],[-1250,-10,50],[-1480,0,70],[-2100,0,55],[-2470,0,70],[-2950,28,30],[-3380,0,50],[-3760,0,50],[-4000,0,50],[-4300,0,60],[-4600,0,35],[-4900,0,22],[-5200,0,30],[-5450,0,45]];
const LINEA=[[INIZIO,0,30],[3300,0,40],[3200,0,40],[2955,-sb(2955)+9,45],[2780,-sb(2780)-9,45],[2500,0,45],[2450,0,50],[2150,0,40],[1850,0,50],[1750,10,45],[1650,-10,45],[1550,10,45],[1450,-10,45],[1300,0,40],[1072,-sb(1072)+9,45],[910,-sb(910)-9,45],[650,0,40],[540,0,42],[490,0,42],[420,0,44],[330,0,45],[280,0,45],[230,0,60],[150,0,45],[-100,0,45],[-300,0,35],[-500,0,35],[-560,'t',28],[-640,'t',30],[-760,0,40],[-880,0,46],[-930,0,46],[-1000,0,44],[-1100,0,40],[-1150,0,40],[-1300,0,60],[-1500,0,72],[-1620,0,80],[-1740,0,84],[-1860,0,50],[-2100,0,55],[-2300,0,91],[-2428,'d',87],[-2500,0,68],[-2800,0,66],[-2930,28,16],[-3000,30,14],[-3340,30,14],[-3450,0,40],[-3570,0,45],[-3820,'v',55],[-3950,0,50],[-4400,0,60],[-4640,0,20],[-4760,10,20],[-4870,-10,20],[-4980,10,20],[-5090,-10,20],[-5150,0,24],[-5300,0,40],[-5550,0,25],[-5640,0,8],[-5700,0,4]];
