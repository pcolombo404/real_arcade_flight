// ===================== MISSIONE IN MONTAGNA: SCENE DI PROVA (2026-12-26) =====================
// Proposte per la missione che parte dopo l'atterraggio. Stesso motore del gioco (three.js r128), stesso stile illustrato
// (facce piatte, cielo pesca e azzurro, ritocco finale dei colori), stesso aereo e stessa misura: aereo 10 m di apertura,
// valle col fondo largo 80-140 m, un ostacolo ogni ~450 m. Qui le cose stanno ferme: servono per fotografarle.
// Si vola verso z negativo, come nel gioco.

// ---------- STILE ILLUSTRATO (come illustra_gioco.py) ----------
{const P=THREE.MeshPhongMaterial,St=THREE.MeshStandardMaterial;
 THREE.MeshLambertMaterial=class extends P{constructor(p){super(Object.assign({shininess:0,specular:0x000000,flatShading:true},p||{}))}};
 THREE.MeshStandardMaterial=class extends St{constructor(p){super(Object.assign({flatShading:true},p||{}))}}}
const $=id=>document.getElementById(id);
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const col=c=>new THREE.Color(c).convertSRGBToLinear();
const M=c=>new THREE.MeshLambertMaterial({color:col(c)});
const h2=(i,j)=>{let n=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return (h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-v)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*v};
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1+7,y*2.1+3)*.3+vn(x*4.3+1,y*4.3+9)*.2;
const cresta=(x,y)=>{let s=0,a=.55,f=1;for(let i=0;i<4;i++){s+=a*(1-Math.abs(2*vn(x*f+i*7,y*f+i*3)-1));f*=2.05;a*=.5}return s}; // creste aguzze
let seme=17;const rnd=()=>(seme=(seme*16807)%2147483647)/2147483647;

// ---------- RENDERER, CIELO, LUCE ----------
const W=1280,H=720;
const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setPixelRatio(1);ren.setSize(W,H);
ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(ren.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,W/H,1,9000);
const HAZE=col(0xf3d6bc);sc.fog=new THREE.Fog(HAZE,500,3400);
const hemi=new THREE.HemisphereLight(col(0xc4dcff),col(0xd9a47c),.85);sc.add(hemi);
const SOLE=V3(-.55,.85,.5).normalize(),sun=new THREE.DirectionalLight(col(0xffdcae),2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=1.2;
{const c=sun.shadow.camera;c.left=c.bottom=-520;c.right=c.top=520;c.near=50;c.far=2600;c.updateProjectionMatrix()}sc.add(sun);sc.add(sun.target);
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0},ci:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform float t,ci;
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
const RT=new THREE.WebGLMultisampleRenderTarget(W,H,{encoding:THREE.sRGBEncoding});RT.samples=4;
const qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qSc=new THREE.Scene();
qSc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:RT.texture},k:{value:1}},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float k;void main(){vec3 x=texture2D(t,u).rgb,x0=x;float l=dot(x,vec3(.299,.587,.114));
  x=mix(vec3(l),x,1.2);x=mix(x*vec3(.9,.84,1.04)+vec3(.05,.03,.08),x,smoothstep(.05,.55,l));gl_FragColor=vec4(mix(x0,clamp(x*1.02,0.,1.),k),1.);}`})));
function rendi(){ren.setRenderTarget(RT);ren.render(sc,cam);ren.setRenderTarget(null);ren.render(qSc,qCam)}

// ---------- LA VALLE ----------
// Il centro della valle serpeggia piano; la larghezza del fondo e la quota del fondo cambiano lungo il percorso
// (punti di controllo), così ogni ostacolo ha la sua gola: larga al paese, stretta ai ponti tibetani, alta al ghiacciaio.
const lerpTab=(T,z)=>{if(z>=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(z>=T[i][0]){const a=T[i-1],b=T[i],t=ss(0,1,(z-a[0])/(b[0]-a[0]));return a[1]+(b[1]-a[1])*t}return T[T.length-1][1]};
const LARG=[[200,190],[-500,170],[-800,80],[-1350,80],[-1550,46],[-1950,46],[-2150,70],[-2700,70],[-2900,95],[-3450,95],[-3600,85],[-4100,85],[-4500,110],[-5300,360],[-6200,360]];
const FONDO=[[200,0],[-4300,0],[-5300,430],[-6200,430]];
const PARETE=[[200,170],[-700,170],[-900,230],[-1450,250],[-1550,300],[-1950,300],[-2150,230],[-4300,230],[-5300,140],[-6200,140]];
const BUF={z:-4420};
const cv=z=>55*Math.sin(z/760)+35*Math.sin(z/1900+1);
const larg=z=>lerpTab(LARG,z),fondo=z=>lerpTab(FONDO,z),parete=z=>lerpTab(PARETE,z);
function quota(x,z){
 const d=Math.abs(x-cv(z)),w=larg(z),f=fondo(z),pr=parete(z),n=fbm(x/110,z/110),n2=fbm(x/28+5,z/28+1);
 const muro=ss(w,w+120+70*n,d),spe=Math.sqrt(muro)*(1-.3*muro);   // le pareti della valle; spe: dove sporgono speroni e cenge
 const sperone=spe*(60*(cresta(x/70,z/45)-.55)+34*(cresta(z/20+3,d/80)-.5)+10*(vn(x/9,z/9)-.5));   // speroni e canaloni che scendono dritti
 const cenge=muro+.28*muro*(1-muro)*Math.sin(muro*Math.PI*6+3*n);                  // cenge: la parete sale a gradini
 const fiume=-5*(1-ss(7,14,d))*(z>-2400||z<-2440?1:0);
 const basso=fiume+2.5*ss(14,w,d)*n2;
 const monti=ss(w+60,w+900,d)*(520+380*cresta(x/520,z/520))+ss(w+300,w+1400,d)*300; // dietro: le cime con le creste
 const vb=x<cv(z)?ss(170,60,Math.abs(z-BUF.z)):0;                 // il passo laterale della bufera, a sinistra
 const dune=f>200?14*(fbm(x/60,z/45)-.5)+5*(vn(x/18,z/18)-.5):0;
 return f+dune+basso*(1-muro)+(cenge*(pr*(.8+.35*n)+8*n2)+sperone+monti)*(1-.82*vb);
}
// colore: prato in basso, bosco sui pendii, roccia dove è ripido, neve in alto e sui piani alti
const C_PR1=col(0x6fae45),C_PR2=col(0x8cc152),C_RO1=col(0x8d8796),C_RO2=col(0xd3cbc8),C_NE=col(0xf6f7ff),C_NEb=col(0xdfe8fb),C_GH=col(0xb8e2f0);
function coloreTerreno(c,x,y,z,ny){
 const f=fondo(z),h=y-f,n=fbm(x/40,z/40),neve=ss(330,400,y-0*f+70*n)*ss(.45,.62,ny)+(f>200?ss(.35,.5,ny):0);
 const banco=Math.floor((y/38)+.8*vn(x/90,z/90));
 c.copy(C_RO1).lerp(C_RO2,clamp(((banco%5)+5)%5/4,0,1)*.8+.2*n);
 if(ny>.8&&h<60)c.copy(C_PR1).lerp(C_PR2,n);
 else if(ny>.72&&h<240)c.lerp(C_PR1,ss(.72,.86,ny)*.85);
 if(neve>0)c.lerp(n>.5?C_NE:C_NEb,clamp(neve,0,1));
}
const terreno=(()=>{
 const NU=280,Z0=260,Z1=-6300,DZ=6,NZ=Math.round((Z0-Z1)/DZ),U=1900,k=3.1,us=[];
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
{const pts=[],P=[];for(let z=240;z>-4300;z-=8){if(z<-2400&&z>-2440)continue;P.push(z)}
 const g=new THREE.BufferGeometry(),a=[];for(let i=0;i<P.length-1;i++){const z1=P[i],z2=P[i+1];if(z1-z2>9)continue;const c1=cv(z1),c2=cv(z2),w=11;
  a.push(c1-w,-2.2,z1,c1+w,-2.2,z1,c2-w,-2.2,z2,c1+w,-2.2,z1,c2+w,-2.2,z2,c2-w,-2.2,z2)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();
 sc.add(new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:col(0x4cc6cf),shininess:40,specular:0x555555,transparent:true,opacity:.93})))}

// ---------- ALBERI: abeti verdi e larici d'oro (autunno) ----------
function alberi(){const abete=(()=>{const a=new THREE.ConeGeometry(4.2,9,7),b=new THREE.ConeGeometry(3.2,7,7),t=new THREE.CylinderGeometry(.5,.7,3,5);a.translate(0,7,0);b.translate(0,11.5,0);t.translate(0,1.5,0);return [a,b,t]})();
 const tipi=[[0x3f7d3f,0x55994a],[0xe39a4a,0xf0b85a],[0x4b8a3f,0x6aa84f]];
 const mats=tipi.map(t=>[M(t[0]),M(t[1])]),tronco=M(0x6b4a2e);
 const liste=tipi.map(()=>[]);
 for(let n=0;n<16000&&liste.reduce((s,l)=>s+l.length,0)<5200;n++){
  const z=260-rnd()*4700,u=(rnd()*2-1)*360,x=cv(z)+u,y=quota(x,z),f=fondo(z),h=y-f;
  const e=2,ny=(quota(x,z+e)-quota(x,z-e))**2+(quota(x+e,z)-quota(x-e,z))**2,ripido=Math.sqrt(ny)/(2*e);
  if(h<3||h>270||ripido>.9||Math.abs(u)<22)continue;
  if(fbm(x/70,z/70)<.42)continue;
  if(PAESE.some(p=>Math.hypot(x-p[0],z-p[1])<20))continue;
  const k=h2(x*3|0,z*3|0)<.28?1:(h2(x|0,z|0)<.5?0:2),s=.8+rnd()*.7;liste[k].push([x,y-1,z,s,rnd()*6])}
 const o=new THREE.Object3D();
 liste.forEach((L,k)=>{const im=[new THREE.InstancedMesh(abete[0],mats[k][0],L.length),new THREE.InstancedMesh(abete[1],mats[k][1],L.length),new THREE.InstancedMesh(abete[2],tronco,L.length)];
  L.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.scale.set(p[3],p[3]*(.9+.3*h2(i,k)),p[3]);o.rotation.y=p[4];o.updateMatrix();for(const m of im)m.setMatrixAt(i,o.matrix)});
  for(const m of im){m.castShadow=true;m.receiveShadow=true;sc.add(m)}})}

// ---------- AIUTI PER COSTRUIRE ----------
const box=(w,h,d,m,x,y,z,p=sc)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const tetto=(w,h,d,m,x,y,z,ry=0,p=sc)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;p.add(o);return o};
const tubo=(a,b,r,m,n=6,p=sc)=>{const L=a.distanceTo(b),g=new THREE.CylinderGeometry(r,r,L,n);g.translate(0,L/2,0);g.rotateX(Math.PI/2);const o=new THREE.Mesh(g,m);o.position.copy(a);o.lookAt(b);o.castShadow=true;p.add(o);return o};
const PIETRA=M(0xead8bd),LEGNOc=M(0x8a5a3a),LEGNOs=M(0x6b4a2e),ARDESIA=M(0x5e5866),ROSSOc=M(0xd9483b),BIANCO=M(0xf4efe6),CEMENTO=M(0xd8cfc4),CEMENTOs=M(0xb9ada3),FERROc=M(0x4a4e58),GIALLO=M(0xf2c14e),VETRO=new THREE.MeshPhongMaterial({color:col(0x9fd6ee),shininess:80,specular:0x888888});
const sulTerreno=(x,z)=>quota(x,z);

// ---------- 1. IL PAESE DI MONTAGNA (si riparte dal prato dopo l'atterraggio) ----------
// Prima dell'albero: il paese serve anche a non piantare alberi sopra le case.
var PAESE=[];
function chalet(x,z,ry,s=1){const y=sulTerreno(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);sc.add(g);
 box(12,5,10,PIETRA,0,2.5,0,g);box(12.4,4.5,10.4,LEGNOc,0,7.25,0,g);tetto(15,5,12.5,ARDESIA,0,9.5,0,0,g).rotation.y=Math.PI/2;
 box(14,.6,1.2,LEGNOs,0,6,5.6,g);for(const u of [-3,3])box(2,2,.3,M(0xf7e2a8),u,7.2,5.25,g);box(1.6,2.6,.3,LEGNOs,0,1.3,5.05,g);
 box(1.2,3,1.2,PIETRA,3.5,13,-1,g);return g}
{const zc=-250;PAESE=[];
 for(let i=0;i<34;i++){const lato=i%2?1:-1,z=zc+200-i*16-rnd()*10,u=lato*(48+rnd()*90),x=cv(z)+u;PAESE.push([x,z]);chalet(x,z,(lato>0?-Math.PI/2:Math.PI/2)+(rnd()-.5)*.5,.9+rnd()*.35)}
 // chiesa col campanile, sulla sinistra
 const x=cv(zc-60)-70,z=zc-60,y=sulTerreno(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=Math.PI/2;sc.add(g);PAESE.push([x,z],[x,z+20],[x,z-20]);
 box(14,12,30,PIETRA,0,6,0,g);tetto(17,7,32,ARDESIA,0,12,0,0,g).rotation.y=0;box(7,36,7,PIETRA,-11,18,-12,g);box(7.6,1,7.6,LEGNOs,-11,30,-12,g);
 for(const [a,b] of [[0,3.6],[3.6,0],[0,-3.6],[-3.6,0]])box(a?1:2.4,4,a?2.4:1,M(0x3b3440),-11+a,32,-12+b,g);
 const cu=new THREE.Mesh(new THREE.ConeGeometry(5.6,12,4),ARDESIA);cu.rotation.y=Math.PI/4;cu.position.set(-11,42,-12);cu.castShadow=true;g.add(cu);
 const cr=box(.4,3,.4,M(0xf2c14e),-11,49.5,-12,g);box(1.8,.4,.4,M(0xf2c14e),-11,49.8,-12,g);
 // il prato dell'atterraggio con la manica a vento
 const mx=cv(140)+38,mz=140,my=sulTerreno(mx,mz);tubo(V3(mx,my,mz),V3(mx,my+9,mz),.2,BIANCO);
 const mn=new THREE.Mesh(new THREE.CylinderGeometry(.9,.5,4.5,8,1,true),M(0xff7a3d));mn.rotation.z=Math.PI/2;mn.position.set(mx+2.4,my+8.6,mz);sc.add(mn)}

// ---------- 2. LA FUNIVIA: cavi in salita che tagliano la valle, cabine che vanno e vengono, un pilone in mezzo ----------
const FUN={z:-1050};
{const z=FUN.z,c=cv(z),A=V3(c-260,0,z+60),B=V3(c+330,0,z-60);A.y=sulTerreno(A.x,A.z)+14;B.y=sulTerreno(B.x,B.z)+16;
 // stazioni
 for(const [P,r] of [[A,1],[B,-1]]){const g=new THREE.Group();g.position.copy(P);g.position.y-=14;g.lookAt(V3(c,P.y-14,z));sc.add(g);box(22,16,26,CEMENTO,0,8,0,g);box(24,2,28,ROSSOc,0,17,0,g);box(14,6,1,VETRO,0,10,13.1,g)}
 // un pilone a traliccio sul fondo, un po' a destra del centro: si passa a sinistra o a destra, sotto i cavi
 const px=c+28,pz=z+(A.z+(B.z-A.z)*((px-A.x)/(B.x-A.x))-z),py=sulTerreno(px,pz),PH=118;
 const cima=t=>V3(px,py+PH,pz);
 for(const [dx,dz] of [[-6,-6],[6,-6],[-6,6],[6,6]])tubo(V3(px+dx*1.6,py,pz+dz*1.6),V3(px+dx*.45,py+PH,pz+dz*.45),.7,M(0x7b8598),5);
 for(let k=0;k<7;k++){const y1=py+k*PH/7,y2=py+(k+1)*PH/7,s1=1.6-(1.15*k/7),s2=1.6-(1.15*(k+1)/7);
  for(const [a,b] of [[[-6,-6],[6,6]],[[6,-6],[-6,6]],[[-6,-6],[6,-6]],[[-6,6],[6,6]]])tubo(V3(px+a[0]*s1,y1,pz+a[1]*s1),V3(px+b[0]*s2,y2,pz+b[1]*s2),.3,M(0x7b8598),4)}
 box(22,2,4,M(0x7b8598),px,py+PH,pz).lookAt(V3(B.x,py+PH,B.z));
 // due cavi per lato (andata e ritorno), che passano sopra il pilone: catenaria in due campate
 const PILO=V3(px,py+PH+1,pz),NERO=M(0x2d2b33),cavo=(o)=>{const pts=[];for(const [P,Q] of [[A,PILO],[PILO,B]])for(let i=0;i<=30;i++){const t=i/30,p=P.clone().lerp(Q,t);p.y-=Math.sin(Math.PI*t)*P.distanceTo(Q)*.045;p.addScaledVector(o,1);pts.push(p)}
  for(let i=0;i<pts.length-1;i++)tubo(pts[i],pts[i+1],.35,NERO,4);return pts};
 const ort=V3(B.z-A.z,0,-(B.x-A.x)).normalize();
 const linee=[cavo(ort.clone().multiplyScalar(6)),cavo(ort.clone().multiplyScalar(-6))];
 // cabine rosse appese ai cavi: una in salita, una in discesa, una che sta per incrociare la valle
 const cabina=(p)=>{const g=new THREE.Group();g.position.copy(p);sc.add(g);tubo(V3(0,0,0).add(p),p.clone().add(V3(0,-7,0)),.25,NERO);
  const k=new THREE.Group();k.position.set(0,-11,0);g.add(k);box(7,6,5,ROSSOc,0,0,0,k);box(7.2,2.4,5.2,VETRO,0,1,0,k);box(7.4,.6,5.4,BIANCO,0,3.2,0,k);box(7.4,.6,5.4,BIANCO,0,-3.1,0,k);
  k.lookAt(k.getWorldPosition(V3()).add(V3(B.x-A.x,0,B.z-A.z)));return g};
 cabina(linee[0][27]);cabina(linee[1][36]);
 FUN.px=px;FUN.py=py;FUN.PH=PH}

// ---------- 3. I PONTI TIBETANI: la gola si stringe, due passerelle di corda che dondolano a quote diverse ----------
const PT={z1:-1650,z2:-1830};
{const ponte=(z,y,sw)=>{const c=cv(z),w=larg(z)+38,L=V3(c-w,y,z),R=V3(c+w,y,z);
  const N=40,pts=[];for(let i=0;i<=N;i++){const t=i/N,p=L.clone().lerp(R,t);p.y-=Math.sin(Math.PI*t)*18;p.z+=Math.sin(Math.PI*t)*sw;pts.push(p)}
  const CORDA=M(0xc9a26b),ASSE=M(0x9a6b42);
  for(let i=0;i<N;i++){const a=pts[i],b=pts[i+1],m=a.clone().lerp(b,.5),o=box(a.distanceTo(b)*.85,.5,3.4,ASSE,m.x,m.y,m.z);o.lookAt(b.x,m.y,b.z);o.rotateY(Math.PI/2);o.rotation.z=Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z))*(b.x>a.x?1:-1)*0}
  for(const dz of [-1.9,1.9])for(let i=0;i<N;i++){const a=pts[i].clone().add(V3(0,3.2,dz)),b=pts[i+1].clone().add(V3(0,3.2,dz));tubo(a,b,.22,CORDA,4);if(i%2==0)tubo(pts[i].clone().add(V3(0,0,dz)),a,.12,CORDA,3)}
  for(const P of [L,R]){tubo(P.clone().add(V3(0,-2,-2.5)),P.clone().add(V3(0,9,-2.5)),.6,LEGNOs,5);tubo(P.clone().add(V3(0,-2,2.5)),P.clone().add(V3(0,9,2.5)),.6,LEGNOs,5)}
  // bandierine di preghiera colorate lungo le corde, come i ponti tibetani veri
  const BC=[0x3d7fd0,0xf4efe6,0xd9483b,0x6fae45,0xf2c14e].map(M);for(let i=2;i<N-1;i+=1){const p=pts[i].clone().add(V3(0,3.6,1.9));const f=box(1.4,1.6,.1,BC[i%5],p.x,p.y-1,p.z)}};
 ponte(PT.z1,165,4);ponte(PT.z2,95,-6)}

// ---------- 4. LA DIGA: muro ad arco che chiude la valle, tre scarichi a metà altezza, due sparano acqua ----------
const DG={z:-2420};
{const z=DG.z,c=cv(z),R=260,HD=175,a0=-.62,a1=.62,NA=48,SP=[[-.2,0],[0,1],[.2,0]];   // [angolo, asciutto?]
 const g=new THREE.Group();sc.add(g);
 for(let i=0;i<NA;i++){const a=a0+(a1-a0)*(i+.5)/NA,da=(a1-a0)/NA,x=c+R*Math.sin(a),zz=z-R+R*Math.cos(a);
  const sp=SP.find(s=>Math.abs(a-s[0])<.042),sp2=SP.find(s=>Math.abs(a-s[0])<.07);
  const fon=Math.min(sulTerreno(x,zz),0)-10,top=HD;
  const pezzo=(y1,y2,m)=>{const o=box(R*da*1.02,y2-y1,22-10*((y1+y2)/2/HD),m,x,(y1+y2)/2,zz);o.rotation.y=-a;return o};
  if(sp){pezzo(fon,78,CEMENTO);pezzo(104,top,CEMENTO)}else pezzo(fon,top,sp2?CEMENTOs:CEMENTO);
  // coronamento con la strada e il parapetto
  const o=box(R*da*1.02,3,16,CEMENTOs,x,top+1.5,zz-2);o.rotation.y=-a;const q=box(R*da*1.02,1.6,.8,BIANCO,x,top+3.8,zz+5.6);q.rotation.y=-a}
 // casette delle paratoie sul coronamento
 for(const a of [-.32,.32]){const x=c+R*Math.sin(a),zz=z-R+R*Math.cos(a);box(10,8,10,BIANCO,x,HD+7,zz-2).rotation.y=-a;tetto(12,4,12,ROSSOc,x,HD+11,zz-2,-a)}
 // getti d'acqua dagli scarichi pieni: un arco bianco e turchese che cade fino alla pozza schiumosa
 const ACQ=new THREE.MeshPhongMaterial({color:col(0xbff0f4),emissive:col(0x2a6f7a),shininess:60,specular:0x888888,transparent:true,opacity:.82}),SCH=M(0xffffff);
 for(const [a,dry] of SP){const x=c+R*Math.sin(a),zz=z-R+R*Math.cos(a)+11;
  if(dry){box(24,2,24,CEMENTOs,x,78,zz-12).rotation.y=-a;continue}
  const pts=[];for(let i=0;i<=24;i++){const t=i/24;pts.push(V3(x,92-  t*t*95,zz+t*60))}
  const cu=new THREE.CatmullRomCurve3(pts),gt=new THREE.TubeGeometry(cu,40,7,10,false);const m=new THREE.Mesh(gt,ACQ);sc.add(m);
  for(let k=0;k<26;k++){const s=new THREE.Mesh(new THREE.IcosahedronGeometry(4+rnd()*7,0),SCH);s.position.set(x+(rnd()-.5)*34,rnd()*10,zz+60+(rnd()-.5)*30);sc.add(s)}
  for(let k=0;k<10;k++){const t=rnd(),p=cu.getPoint(t),s=new THREE.Mesh(new THREE.IcosahedronGeometry(2+rnd()*3,0),SCH);s.position.copy(p).add(V3((rnd()-.5)*8,(rnd()-.5)*6,(rnd()-.5)*6));sc.add(s)}}
 // la pozza sotto la diga
 const pz=new THREE.Mesh(new THREE.CircleGeometry(120,24),new THREE.MeshPhongMaterial({color:col(0x4cc6cf),shininess:40,specular:0x555555}));pz.rotation.x=-Math.PI/2;pz.position.set(c,-2,z+70);sc.add(pz);
 // il lago dietro, alto: si vede solo da sopra
 const lg=new THREE.Mesh(new THREE.PlaneGeometry(700,1200),new THREE.MeshPhongMaterial({color:col(0x3fb3c6),shininess:60,specular:0x666666}));lg.rotation.x=-Math.PI/2;lg.position.set(c,HD-6,z-R-400);sc.add(lg);
 DG.R=R;DG.HD=HD}

// ---------- 5. LA GALLERIA PARAVALANGHE: la valanga scende da sinistra, ci si ripara volando dentro la galleria ----------
const GA={z0:-3020,z1:-3330};
{const lato=1,NERO=M(0x3b3440);
 for(let z=GA.z0;z>=GA.z1;z-=16){const c=cv(z),x0=c+lato*8,yb=0;
  // pilastri sul lato della valle, muro sul lato della montagna, tetto inclinato
  box(3,20,3,CEMENTO,x0,10,z);box(3,22,17,CEMENTOs,x0+lato*26,11,z-8);
  const t=box(32,2.5,17,CEMENTO,x0+lato*13,21.5,z-8);t.rotation.z=-lato*.12;
  box(28,.4,17,M(0x5c5a63),x0+lato*13,.3,z-8)}
 // la bocca della galleria con la scritta di pericolo a strisce
 const c=cv(GA.z0);for(let k=0;k<6;k++)box(5.2,2,1,k%2?GIALLO:NERO,c+8+lato*(2+k*5),23.5,GA.z0+1.2);
 // la valanga: una lingua di neve che scende dal pendio di sinistra e copre il fondo, con il nuvolone davanti
 const NEVE=M(0xf6f7ff),NEVEb=M(0xe3ebfb);
 for(let k=0;k<260;k++){const t=rnd(),z=-3110-rnd()*260,c2=cv(z),x=c2-250+t*235+(rnd()-.5)*40,y=Math.max(quota(x,z),0)+(1-t)*10+rnd()*22*(.4+t);
  const s=new THREE.Mesh(new THREE.IcosahedronGeometry(6+rnd()*14*(.5+t),0),rnd()<.5?NEVE:NEVEb);s.position.set(x,y,z);s.castShadow=true;sc.add(s)}
 for(let k=0;k<70;k++){const z=-3120-rnd()*240,c2=cv(z),x=c2-30+rnd()*36,s=new THREE.Mesh(new THREE.IcosahedronGeometry(8+rnd()*14,1),NEVE);s.position.set(x,4+rnd()*40,z);s.material=rnd()<.5?NEVE:NEVEb;sc.add(s)}}

// ---------- 6. IL VIADOTTO DEL TRENINO: archi di pietra, il trenino rosso che passa sopra ----------
const VI={z:-3820};
{const z=VI.z,c=cv(z),NA=7,LA=34,HV=92,x0=c-NA*LA/2,PIE=M(0xd8b48c),PIEs=M(0xb98f6a);
 for(let i=0;i<=NA;i++){const x=x0+i*LA,b=Math.min(sulTerreno(x,z),0)-6;box(8,HV-b,12,PIE,x,(HV+b)/2,z)}
 for(let i=0;i<NA;i++){const xc=x0+(i+.5)*LA,hi=i==3?62:(i==2||i==4?48:36);   // l'arco in mezzo è più alto: è la via giusta
  const s=new THREE.Shape(),r=(LA-8)/2;s.moveTo(-LA/2,HV);s.lineTo(LA/2,HV);s.lineTo(LA/2,hi);s.absarc(0,hi,r,0,Math.PI,false);s.lineTo(-LA/2,HV);
  const g=new THREE.ExtrudeGeometry(s,{depth:12,bevelEnabled:false,curveSegments:10});g.translate(xc,0,z-6);const m=new THREE.Mesh(g,PIEs);m.castShadow=m.receiveShadow=true;sc.add(m);
}
 box(NA*LA+14,4,14,PIE,c,HV+2,z);for(const dz of [-6.6,6.6])box(NA*LA+14,2,.8,PIEs,c,HV+5,z+dz);
 // binari e trenino a cremagliera rosso con due carrozze
 for(const dz of [-1.6,1.6])box(NA*LA+14,.4,.4,FERROc,c,HV+4.3,z+dz);
 const tr=new THREE.Group();tr.position.set(c-30,HV+4.5,z);sc.add(tr);
 for(let k=0;k<3;k++){const xx=k*15.5;box(14.5,6.5,4.6,ROSSOc,xx,4,0,tr);box(14,2.2,4.8,VETRO,xx,5,0,tr);box(14.8,.8,5,BIANCO,xx,7.6,0,tr);box(14,.9,4.2,FERROc,xx,.4,0,tr)}
 const fumo=M(0xf4efe6);for(let k=0;k<8;k++){const s=new THREE.Mesh(new THREE.IcosahedronGeometry(2+k*.6,0),fumo);s.position.set(c-31-k*4,HV+13+k*1.8,z+(rnd()-.5)*3);sc.add(s)}}

// ---------- 7. IL GHIACCIAIO IN CIMA: crepacci, seracchi e il rifugio con la pista segnata dalle bandierine ----------
const RI={z:-5900};
{const z=RI.z,c=cv(z),y=fondo(z);
 const BLU=M(0x3f7fc4),BLUs=M(0x2c5f9e),GHI=new THREE.MeshPhongMaterial({color:col(0xc9eef7),emissive:col(0x1d5a73),emissiveIntensity:.35,shininess:70,specular:0xffffff,flatShading:true});
 // crepacci: tagli blu nella neve, di traverso alla rotta
 for(let k=0;k<9;k++){const zz=z+700-k*36-rnd()*20,cx=cv(zz)+(rnd()-.5)*120,L=60+rnd()*120,g=new THREE.Mesh(new THREE.BoxGeometry(L,8,3+rnd()*4),k%2?BLU:BLUs);g.position.set(cx,quota(cx,zz)-3.2,zz);g.rotation.y=(rnd()-.5)*.6;sc.add(g)}
 // seracchi: torri di ghiaccio azzurro sparse prima della pista, si passa in mezzo
 for(let k=0;k<26;k++){const zz=z+660-rnd()*230,cx=cv(zz)+(rnd()*2-1)*(k<8?150:260);if(Math.abs(cx-cv(zz))<26)continue;const h=24+rnd()*46,g=new THREE.Mesh(new THREE.CylinderGeometry(4+rnd()*6,9+rnd()*8,h,5+(k%3)),GHI);
  g.position.set(cx,quota(cx,zz)+h/2-2,zz);g.rotation.set((rnd()-.5)*.25,rnd()*6,(rnd()-.5)*.25);g.castShadow=true;sc.add(g)}
 // la pista: due file di bandierine rosse sulla neve
 for(let k=0;k<14;k++){const zz=z+200-k*22;for(const s of [-1,1]){const xx=cv(zz)+s*18,yy=quota(xx,zz);tubo(V3(xx,yy,zz),V3(xx,yy+5,zz),.15,FERROc,4);box(.1,1.4,2.2,ROSSOc,xx,yy+4.3,zz+1.1)}}
 // il rifugio: pietra, tetto rosso, bandiera; un po' a sinistra della fine della pista
 const rx=cv(z-120)-40,rz=z-120,ry=quota(rx,rz),g=new THREE.Group();g.position.set(rx,ry,rz);g.rotation.y=.3;sc.add(g);
 box(26,9,14,PIETRA,0,4.5,0,g);box(26.4,6,14.4,LEGNOc,0,12,0,g);tetto(30,7,17,ROSSOc,0,15,0,Math.PI/2,g);for(const u of [-8,-3,3,8])box(2,2.2,.3,M(0xf7e2a8),u,12,7.3,g);
 const pa=V3(rx+22,ry,rz+6);tubo(pa,pa.clone().add(V3(0,22,0)),.3,BIANCO);
 const fl=new THREE.Group();fl.position.copy(pa).add(V3(0,19,0));sc.add(fl);box(2.6,4,.15,M(0x2e9e5b),1.3,0,0,fl);box(2.6,4,.15,BIANCO,3.9,0,0,fl);box(2.6,4,.15,M(0xd9483b),6.5,0,0,fl);
 RI.rx=rx;RI.ry=ry;RI.rz=rz}

// ---------- 8. LA GROTTA DI GHIACCIO (sotto il ghiacciaio, a parte) ----------
const GR={x:6000,y:600,z:0,L:700};
const grotta=new THREE.Group();grotta.visible=false;sc.add(grotta);
{const NA=26,NZ=120,Rr=(a,z)=>30+9*fbm(Math.cos(a)*2+z/60,Math.sin(a)*2+z/90)+6*Math.sin(z/70),pos=[],cl=[],idx=[],C=new THREE.Color();
 for(let j=0;j<=NZ;j++){const z=-j*GR.L/NZ,cx=18*Math.sin(z/160);for(let i=0;i<=NA;i++){const a=i/NA*Math.PI*2,r=Rr(a,z)*(Math.sin(a)<-.3?.8:1);pos.push(cx+Math.cos(a)*r*1.25,Math.sin(a)*r,z);
  const t=fbm(i*.7,j*.3);C.set(t>.6?0xe8fbff:t>.45?0x8fdcf0:0x3fa9d0).convertSRGBToLinear();if(Math.sin(a)<-.5)C.lerp(col(0xf4fbff),.6);cl.push(C.r,C.g,C.b)}}
 for(let j=0;j<NZ;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+1,c=a+NA+1,d=c+1;idx.push(a,b,c,b,d,c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:col(0x15506a),emissiveIntensity:1,shininess:90,specular:col(0xbfefff),flatShading:true}));grotta.add(m);
 // ghiaccioli dal soffitto e colonne di ghiaccio da schivare
 const GHI=new THREE.MeshPhongMaterial({color:col(0xdff7ff),emissive:col(0x3b8fb0),emissiveIntensity:.6,shininess:100,specular:0xffffff,flatShading:true,transparent:true,opacity:.9});
 for(let k=0;k<160;k++){const z=-40-rnd()*(GR.L-80),cx=18*Math.sin(z/160),x=cx+(rnd()-.5)*55,h=6+rnd()*18,c=new THREE.Mesh(new THREE.ConeGeometry(1.2+rnd()*2.2,h,5),GHI);c.rotation.x=Math.PI;c.position.set(x,27-h/2+rnd()*4,z);grotta.add(c)}
 for(const [z,u] of [[-150,-14],[-215,16],[-300,-4],[-330,22],[-420,-20],[-470,10]]){const cx=18*Math.sin(z/160),c=new THREE.Mesh(new THREE.CylinderGeometry(3.5,6.5,60,6),GHI);c.position.set(cx+u,0,z);grotta.add(c)}
 // ghiaccioli che cadono (a mezz'aria)
 for(const [z,u,y] of [[-120,6,14],[-128,-8,6]]){const cx=18*Math.sin(z/160),c=new THREE.Mesh(new THREE.ConeGeometry(2.5,16,5),GHI);c.rotation.set(Math.PI+.2,0,.15);c.position.set(cx+u,y,z);grotta.add(c)}
 // l'uscita: luce bianca in fondo
 const us=new THREE.Mesh(new THREE.CircleGeometry(40,20),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));us.position.set(18*Math.sin(-GR.L/160),0,-GR.L+2);grotta.add(us);
 for(let k=0;k<5;k++){const L=new THREE.PointLight(col(0x9fe6ff),1.6,220,1.4);L.position.set(18*Math.sin(-k*140/160),5,-60-k*140);grotta.add(L)}
 grotta.position.set(GR.x,GR.y,GR.z)}

// ---------- L'AEREO (lo Steam del gioco) ----------

// ===================== AGGIUNTE DI PAOLO (2026-12-26): trampolino, frana degli stambecchi, aquila, bufera, atterraggio col vento =====================
const NEVEm=M(0xf6f7ff),SASSO=M(0x9a929e),SASSOs=M(0x7d7584);

// ---------- 9. IL TRAMPOLINO DEL SALTO CON GLI SCI: la rampa scende dalla parete di sinistra, si passa sotto ----------
const TR={z:-640};
{const z=TR.z,c=cv(z),w=larg(z),A=V3(c-w-150,0,z),Bt=V3(c+6,0,z);A.y=quota(A.x,A.z)+6;Bt.y=58;   // in cima alla parete -> dente di stacco sopra il fondo
 const N=22,pts=[];for(let i=0;i<=N;i++){const t=i/N,p=A.clone().lerp(Bt,t);p.y=A.y+(Bt.y-A.y)*(1-Math.pow(1-t,1.6))-(t>.86?0:0);pts.push(p)}
 // la rampa: tavolato bianco con le sponde rosse, su cavalletti di legno
 for(let i=0;i<N;i++){const a=pts[i],b=pts[i+1],m=a.clone().lerp(b,.5),L=a.distanceTo(b),g=new THREE.Group();g.position.copy(m);g.lookAt(b);sc.add(g);
  box(9,1.4,L*1.02,NEVEm,0,0,0,g);for(const u of [-4.8,4.8])box(.6,2.2,L*1.02,ROSSOc,u,1.2,0,g);
  const fy=quota(m.x,m.z);if(m.y-fy>4)for(const u of [-3.6,3.6]){tubo(V3(m.x,fy,m.z+u),V3(m.x,m.y-.7,m.z+u),.7,LEGNOs,5)}}
 // torre dei giudici e bandiere sul pendio d'arrivo a destra
 const tx=c+w*.6,tz=z+30,ty=quota(tx,tz);box(6,22,6,BIANCO,tx,ty+11,tz);box(8,4,8,VETRO,tx,ty+24,tz);box(9,1,9,ROSSOc,tx,ty+26.5,tz);
 // il saltatore in volo sopra il dente, sci a V
 const sj=new THREE.Group();sj.position.set(c+40,82,z+2);sj.rotation.z=-.5;sc.add(sj);
 box(1.2,4.2,1,M(0x3d7fd0),0,0,0,sj).rotation.z=1.25;const te=new THREE.Mesh(new THREE.SphereGeometry(.8,8,6),M(0xd9483b));te.position.set(2.2,.9,0);sj.add(te);
 for(const r of [-.25,.25]){const k=box(9,.2,.5,GIALLO,0,-1,0,sj);k.rotation.y=r;k.rotation.z=.15}
 TR.By=Bt.y}

// ---------- 10. LA FRANA DEGLI STAMBECCHI: sulla cengia di destra gli stambecchi fanno rotolare i sassi ----------
const FR={z:-4120};
function stambecco(x,y,z,ry,s=2.6){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);sc.add(g);
 const PEL=M(0x8a6a4a),PELs=M(0x5e4632),CORNO=M(0xc9b48a);
 box(2.2,1.1,.9,PEL,0,1.6,0,g);for(const [a,b] of [[-.8,-.3],[-.8,.3],[.8,-.3],[.8,.3]])box(.22,1.1,.22,PELs,a,.55,b,g);
 const tt=box(.7,.7,.6,PEL,1.35,2.35,0,g);tt.rotation.z=.4;box(.5,.35,.4,PELs,1.75,2.3,0,g);
 for(const u of [-.17,.17]){const k=new THREE.Mesh(new THREE.TorusGeometry(.75,.11,5,10,Math.PI*.9),CORNO);k.position.set(.9,2.75,u);k.rotation.set(0,0,-.2);g.add(k)}
 return g}
{const z=FR.z,c=cv(z),w=larg(z);
 // la cengia: qualche stambecco in fila
 for(let k=0;k<4;k++){const x=c+w+54+k*7,zz=z+40-k*9,y=quota(x,zz);stambecco(x,y,zz,Math.PI+.4*(k%2?1:-1))}
 // i sassi che rotolano giù di traverso verso il fondo, con le nuvolette di polvere
 for(let k=0;k<11;k++){const t=k/10,x=c+w+40-t*(w+70),zz=z+10-t*70-rnd()*20,y=Math.max(quota(x,zz)+3,0)+ (1-t)*20*rnd()+(t>.3&&t<.8?18*rnd():0);
  const r=4+rnd()*6,m=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),rnd()<.5?SASSO:SASSOs);m.position.set(x,y+r,zz);m.rotation.set(rnd()*6,rnd()*6,0);m.castShadow=true;sc.add(m);
  for(let j=0;j<3;j++){const p=new THREE.Mesh(new THREE.IcosahedronGeometry(2+rnd()*4,0),M(0xe8d9c8));p.position.set(x+8+rnd()*8,y+rnd()*4,zz+(rnd()-.5)*6);sc.add(p)}}}

// ---------- 11. L'AQUILA (al posto del drago): si butta in picchiata di traverso alla valle ----------
const AQ={z:-3570};
function aquila(){const g=new THREE.Group(),MAR=M(0x6b4a2e),MARc=M(0x9a6b42),BIA=M(0xf4efe6),GIA=M(0xf2b134);
 const corpo=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),MAR);corpo.scale.set(2.2,2,6.5);g.add(corpo);
 const testa=new THREE.Mesh(new THREE.SphereGeometry(1.7,10,8),BIA);testa.position.set(0,.8,-6.2);g.add(testa);
 const be=new THREE.Mesh(new THREE.ConeGeometry(.6,2.2,6),GIA);be.rotation.x=-Math.PI/2-.4;be.position.set(0,.3,-8.1);g.add(be);
 const coda=new THREE.Shape();coda.moveTo(-1.2,0);coda.lineTo(1.2,0);coda.lineTo(3,7);coda.lineTo(-3,7);coda.lineTo(-1.2,0);const cg=new THREE.ExtrudeGeometry(coda,{depth:.3,bevelEnabled:false});cg.rotateX(Math.PI/2);const cm=new THREE.Mesh(cg,BIA);cm.position.set(0,.2,5);g.add(cm);
 // ali: profilo con le "dita" delle penne in punta
 const ala=s=>{const f=new THREE.Shape();f.moveTo(0,-2.5);f.lineTo(6,-3.5);f.lineTo(11,-3);f.lineTo(15,-2);
  for(let k=0;k<5;k++){const y=-2+k*1.25;f.lineTo(19-k*.3,y-.2);f.lineTo(15.6-k*.5,y+.6)}f.lineTo(10,3.6);f.lineTo(4,3.4);f.lineTo(0,2.6);f.lineTo(0,-2.5);
  const ge=new THREE.ExtrudeGeometry(f,{depth:.4,bevelEnabled:false});ge.rotateX(Math.PI/2);if(s<0)ge.scale(-1,1,1);const m=new THREE.Mesh(ge,MAR);m.position.set(s*1.4,.8,0);m.rotation.z=s*.18;
  const cop=new THREE.Mesh(new THREE.BoxGeometry(8,.5,3.2),MARc);cop.position.set(s*5.5,.95,-1.2);g.add(cop);return m};
 g.add(ala(1),ala(-1));for(const u of [-1,1]){const z=new THREE.Mesh(new THREE.ConeGeometry(.5,2,5),GIA);z.position.set(u*1.2,-1.6,3.5);g.add(z)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
{const z=AQ.z,c=cv(z),a=aquila();a.position.set(c+30,fondo(z)+62,z);a.rotation.set(0,0,0);a.rotateY(-Math.PI/2+.35);a.rotateX(-.55);a.rotateZ(-.35);a.scale.setScalar(1.5);sc.add(a);AQ.a=a;
 // il nido sulla parete di destra
 const nx=c+larg(z)+50,nz=z-30,ny=quota(nx,nz);for(let k=0;k<24;k++){const b=tubo(V3(nx+(rnd()-.5)*10,ny+1+rnd()*2,nz+(rnd()-.5)*10),V3(nx+(rnd()-.5)*10,ny+1+rnd()*2,nz+(rnd()-.5)*10),.35,LEGNOs,4)}}

// ---------- 12. LA BUFERA: il varco col vento degli altri quadri, in versione montagna ----------
// Dal passo laterale a sinistra entra il vento con la neve: strisce di neve che corrono di traverso, maniche a vento tese,
// la cresta di destra che "fuma". Spinge come il vento dei varchi (parte piano, massimo al passo, poi cala).
const MANICA=(x,y,z,dir,p=sc)=>{tubo(V3(x,y,z),V3(x,y+11,z),.25,BIANCO,5);
 for(let k=0;k<5;k++){const m=new THREE.Mesh(new THREE.CylinderGeometry(1.1-k*.12,1-(k+1)*.12,1.7,8,1,true),M(k%2?0xffffff:0xff6a2f));m.material.side=THREE.DoubleSide;m.rotation.z=dir*Math.PI/2;m.position.set(x+dir*(1+k*1.7),y+10.4,z);p.add(m)}};
const strisce=(cx,cy,cz,X,Y,Z,n,lun=12)=>{const g=new THREE.BoxGeometry(1,1,1),m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75,fog:true}),im=new THREE.InstancedMesh(g,m,n),o=new THREE.Object3D();
 for(let i=0;i<n;i++){o.position.set(cx+(rnd()-.5)*X,cy+(rnd()-.5)*Y,cz+(rnd()-.5)*Z);o.rotation.set(0,(rnd()-.5)*.2,-.12+(rnd()-.5)*.15);o.scale.set(lun*(.5+rnd()),.35,.35);o.updateMatrix();im.setMatrixAt(i,o.matrix)}sc.add(im);return im};
{const z=BUF.z,c=cv(z),f=fondo(z),w=larg(z);
 strisce(c,f+70,z+40,380,150,420,1300,9);
 // fiocchi grossi
 const fi=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.6,0),new THREE.MeshBasicMaterial({color:0xffffff}),1500),o=new THREE.Object3D();
 for(let i=0;i<1500;i++){o.position.set(c+(rnd()-.5)*300,f+10+rnd()*150,z+80-rnd()*300);o.updateMatrix();fi.setMatrixAt(i,o.matrix)}sc.add(fi);
 // maniche a vento ai bordi del passo e paline con le bandierine che sbattono
 for(const [u,dz] of [[-w-10,40],[-w-25,-60],[w+5,10]]){const x=c+u,zz=z+dz;MANICA(x,quota(x,zz),zz,1)}
 // la neve che fuma dalla cresta di destra
 for(let k=0;k<60;k++){const zz=z+150-rnd()*400,x=cv(zz)+w+160+rnd()*120,y=quota(x,zz)+rnd()*20,p=new THREE.Mesh(new THREE.IcosahedronGeometry(6+rnd()*10,0),new THREE.MeshLambertMaterial({color:col(0xffffff),transparent:true,opacity:.55}));p.position.set(x+rnd()*60,y+10,zz);p.scale.x=2.5;sc.add(p)}}

// ---------- 13. ATTERRAGGIO IN QUOTA COL VENTO DI TRAVERSO ----------
// Sulla pista del rifugio: vento forte da sinistra, maniche tese, neve che corre di traverso sulla pista.
{const z=RI.z+40,c=cv(z),y=quota(c,z);
 strisce(c,y+18,z+60,260,40,260,1400,9);
 for(const [u,dz] of [[-26,120],[26,40],[-26,-40]]){const x=c+u,zz=z+dz;MANICA(x,quota(x,zz),zz,1)}
 // neve sollevata sulla pista
 for(let k=0;k<80;k++){const zz=z+160-rnd()*300,x=c-60+rnd()*140,p=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5+rnd()*3,0),new THREE.MeshLambertMaterial({color:col(0xffffff),transparent:true,opacity:.6}));p.position.set(x,quota(x,zz)+rnd()*3,zz);p.scale.x=3;sc.add(p)}}
