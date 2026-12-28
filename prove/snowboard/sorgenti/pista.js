// ===================== DISCESA IN SNOWBOARD (prova a parte, 2026-12-27) =====================
// Dopo l'atterraggio al rifugio si scende dall'aereo e si fa una discesa in snowboard: tre salti e due rail.
// Stesso motore e stesso stile illustrato del gioco (three.js r128, facce piatte, cielo pesca e azzurro, ritocco finale).
// Misure vere: lo snowboarder è alto 1,75 m, la pista è larga 40 m e lunga ~1 km, si scende verso z negativo.
// s = distanza lungo la pista (s = -z), d = scarto dal centro della pista.

// ---------- STILE ILLUSTRATO (come illustra_gioco.py) ----------
{const P=THREE.MeshPhongMaterial,St=THREE.MeshStandardMaterial;
 THREE.MeshLambertMaterial=class extends P{constructor(p){super(Object.assign({shininess:0,specular:0x000000,flatShading:true},p||{}))}};
 THREE.MeshStandardMaterial=class extends St{constructor(p){super(Object.assign({flatShading:true},p||{}))}}}
const $=id=>document.getElementById(id);
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const col=c=>new THREE.Color(c).convertSRGBToLinear();
const M=c=>new THREE.MeshLambertMaterial({color:col(c)});
const LUCIDO=(c,sh=40,sp=0x555555)=>new THREE.MeshPhongMaterial({color:col(c),shininess:sh,specular:col(sp),flatShading:true});
const h2=(i,j)=>{let n=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return (h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-v)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*v};
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1+7,y*2.1+3)*.3+vn(x*4.3+1,y*4.3+9)*.2;
const cresta=(x,y)=>{let s=0,a=.55,f=1;for(let i=0;i<4;i++){s+=a*(1-Math.abs(2*vn(x*f+i*7,y*f+i*3)-1));f*=2.05;a*=.5}return s};
let seme=29;const rnd=()=>(seme=(seme*16807)%2147483647)/2147483647;
const TEL=matchMedia('(pointer:coarse)').matches||Math.min(screen.width,screen.height)<700;

// ---------- RENDERER, CIELO, LUCE ----------
const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio,TEL?1.5:2));ren.setSize(innerWidth,innerHeight);
ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.92;
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(ren.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(56,innerWidth/innerHeight,.1,7000);
const HAZE=col(0xf1dccb);sc.fog=new THREE.Fog(HAZE,180,2600);
const hemi=new THREE.HemisphereLight(col(0xa9c4ff),col(0x8e88a8),.5);sc.add(hemi);
const SOLE=V3(-.8,.55,.25).normalize(),sun=new THREE.DirectionalLight(col(0xffe6cc),1.55);sun.castShadow=true;sun.shadow.mapSize.set(TEL?1024:2048,TEL?1024:2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;
{const c=sun.shadow.camera;c.left=c.bottom=-42;c.right=c.top=42;c.near=1;c.far=260;c.updateProjectionMatrix()}sc.add(sun);sc.add(sun.target);
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform float t;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){vec3 n=normalize(d);float s=max(dot(n,normalize(vec3(-.8,.55,.25))),0.);
 vec3 c=mix(vec3(1.,.66,.46),vec3(.14,.40,.86),pow(clamp(n.y,0.,1.),.5))+vec3(1.,.75,.45)*pow(s,10.)*.35+vec3(1.,.9,.7)*smoothstep(.9975,.9985,s)*2.5;
 if(n.y>.01){vec2 q=n.xz/(n.y+.16)*1.1+vec2(t*.006,t*.002);float f=fb(q),k=smoothstep(.55,.58,f)*smoothstep(.01,.2,n.y);
  float l=smoothstep(-.015,.04,f-fb(q+vec2(.55,-.5)*.08));
  c=mix(c,mix(vec3(.66,.58,.74),vec3(1.,.95,.9),l),k*.95);}
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`}),sky=new THREE.Mesh(new THREE.SphereGeometry(6000,24,16),skyM);sc.add(sky);
// ritocco finale della tavola illustrata (lo stesso del gioco)
let RT=null;const qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qSc=new THREE.Scene();
const qM=new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1}},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float k;void main(){vec3 x=texture2D(t,u).rgb,x0=x;float l=dot(x,vec3(.299,.587,.114));
  x=mix(vec3(l),x,1.2);x=mix(x*vec3(.9,.84,1.04)+vec3(.05,.03,.08),x,smoothstep(.05,.55,l));gl_FragColor=vec4(mix(x0,clamp(x*1.02,0.,1.),k),1.);}`});
qSc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),qM));
function misura(){const w=innerWidth,h=innerHeight,pr=ren.getPixelRatio();ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();
 if(RT)RT.dispose();RT=new THREE.WebGLMultisampleRenderTarget(w*pr|0,h*pr|0,{encoding:THREE.sRGBEncoding});RT.samples=TEL?2:4;qM.uniforms.t.value=RT.texture}
misura();addEventListener('resize',misura);
function rendi(){ren.setRenderTarget(RT);ren.render(sc,cam);ren.setRenderTarget(null);ren.render(qSc,qCam)}

// ---------- LA PISTA: pendenza, curve, salti ----------
const lerpTab=(T,s)=>{if(s<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(s<=T[i][0]){const a=T[i-1],b=T[i],t=ss(0,1,(s-a[0])/(b[0]-a[0]));return a[1]+(b[1]-a[1])*t}return T[T.length-1][1]};
// pendenza (dislivello per metro) a tratti: piano alla partenza, piano prima di ogni salto, ripido dove si atterra
const PEND=[[-60,.03],[22,.03],[50,.22],[140,.22],[150,.10],[183,.10],[190,.40],[228,.40],[236,.20],[292,.20],[300,.12],[355,.12],[365,.24],[425,.24],[432,.10],[467,.10],[474,.45],[528,.45],[536,.22],[632,.22],[640,.14],[692,.14],[700,.24],[765,.24],[772,.10],[807,.10],[814,.48],[886,.48],[894,.15],[985,.15],[998,.03],[1200,.03]];
const CENTRO=[[-60,0],[60,0],[105,-10],[230,-10],[285,10],[355,10],[420,-8],[536,-8],[620,14],[700,14],[770,0],[890,0],[960,-12],[1200,-12]];
const SMIN=-60,SMAX=1140,PASSO=.5,NS=Math.round((SMAX-SMIN)/PASSO)+1,QS=new Float32Array(NS);
{let y=0;const i0=Math.round(-SMIN/PASSO);QS[i0]=0;for(let i=i0+1;i<NS;i++){const s=SMIN+(i-.5)*PASSO;y-=lerpTab(PEND,s)*PASSO;QS[i]=y}
 y=0;for(let i=i0-1;i>=0;i--){const s=SMIN+(i+.5)*PASSO;y+=lerpTab(PEND,s)*PASSO;QS[i]=y}}
const baseY=s=>{const f=clamp((s-SMIN)/PASSO,0,NS-1.001),i=Math.floor(f),t=f-i;return QS[i]*(1-t)+QS[i+1]*t};
const cx=s=>lerpTab(CENTRO,s);
const LARGA=s=>20;
// i salti: lip = dove si stacca, L = lunghezza della rampa, H = altezza del labbro sulla neve, W = mezza larghezza in cima
const SALTI=[{n:1,lip:180,L:10,H:1.4,W:4.5,d:0},{n:2,lip:464,L:12,H:2.3,W:5,d:0},{n:3,lip:804,L:14,H:3.1,W:6,d:0},
 {n:0,lip:304,L:3.5,H:.32,W:1.6,d:-4,mini:1},{n:0,lip:645,L:6,H:.8,W:1.8,d:4,mini:1}];  // le due ultime sono le rampette d'ingresso ai rail
function bumpSalto(K,s,d){const a=s-(K.lip-K.L);if(a<0||a>K.L+1.3)return 0;
 const e=Math.abs(d-K.d),f=1-ss(K.W,K.W+(K.mini?.9:2.6),e);if(f<=0)return 0;
 const h=a<=K.L?K.H*(a/K.L)**2:K.H*(1-(a-K.L)/1.3);return h*f}
// la quota della neve: pista battuta e conca ai lati, poi i fianchi della valle
function quota(x,z){const s=-z,d=x-cx(s),w=LARGA(s),e=Math.abs(d);let y=baseY(s);
 if(e>w){const q=Math.min(e-w,12);y+=q*.18+q*q*.03}
 if(e>w+12)y+=150*ss(w+12,w+220,e)*(.55+.7*cresta(x/110,z/110))+(e-w-12)*.12;
 y+=fbm(x/9,z/9)*.25*ss(w-6,w+6,e);
 for(const K of SALTI)y+=bumpSalto(K,s,d);
 return y}
const pend=(x,z,e=.25)=>[(quota(x+e,z)-quota(x-e,z))/(2*e),(quota(x,z+e)-quota(x,z-e))/(2*e)];
const normale=(x,z)=>{const [a,b]=pend(x,z);return V3(-a,1,-b).normalize()};
const tangente=s=>Math.atan2(cx(s+2)-cx(s-2),4);   // angolo della pista (0 = verso -z, positivo = verso +x)

// ---------- LA NEVE: una maglia fitta sulla pista, più rada sui fianchi ----------
const box=(w,h,d,m,x,y,z,p=sc)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const tubo=(a,b,r,m,n=8,p=sc)=>{const L=a.distanceTo(b),g=new THREE.CylinderGeometry(r,r,L,n);g.translate(0,L/2,0);g.rotateX(Math.PI/2);const o=new THREE.Mesh(g,m);o.position.copy(a);o.lookAt(b);o.castShadow=true;p.add(o);return o};
const tetto=(w,h,d,m,x,y,z,ry=0,p=sc)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;p.add(o);return o};
{const D=[];for(let d=-24;d<=24;d+=1)D.push(d);for(let d=26;d<=60;d+=3){D.push(d);D.unshift(-d)}for(let d=70;d<=240;d+=14){D.push(d);D.unshift(-d)}
 const S=[];for(let s=SMIN;s<=SMAX;s+=(s>-20&&s<1020)?.8:3)S.push(s);
 const nx=D.length,nz=S.length,P=new Float32Array(nx*nz*3),C=new Float32Array(nx*nz*3);
 const neve=col(0xf3f6fc),battuta=col(0xdde5f3),fianco=col(0xe4eaf6),roccia=col(0x9c97a3),rocciaS=col(0x7d7887),rampa=col(0xdde6f5),rampaS=col(0xc9d6ee),c=new THREE.Color();
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const s=S[j],d=D[i],x=cx(s)+d,z=-s,y=quota(x,z),k=(j*nx+i)*3;P[k]=x;P[k+1]=y;P[k+2]=z;
  const e=Math.abs(d);if(e<20)c.copy(battuta).lerp(neve,((Math.floor(d/1.5)%2)+2)%2*.55);else c.copy(fianco).lerp(neve,fbm(x/14,z/14));
  const g2=(quota(x+1,z)-quota(x-1,z))**2+(quota(x,z+1)-quota(x,z-1))**2,rip=Math.sqrt(g2)/2;   // dove è troppo ripido la neve non tiene: roccia
  if(e>40&&rip>.95)c.copy(fbm(x/20,z/20)>.5?roccia:rocciaS);
  {let b=0;for(const K of SALTI)b+=bumpSalto(K,s,d);if(b>.03)c.copy(rampa).lerp(rampaS,clamp(b/3,0,1)*.6)}
  C[k]=c.r;C[k+1]=c.g;C[k+2]=c.b}
 const I=[];for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c2=a+nx,d=c2+1;I.push(a,b,c2,b,d,c2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;sc.add(m)}

// ---------- MONTAGNE LONTANE: cime innevate tutt'intorno ----------
{const g=new THREE.BufferGeometry(),P=[],C=[],R=1700,N=90,RINGS=7,rk=col(0x8f8aa0),nv=col(0xf4f6fb),c=new THREE.Color();
 const h=(a,r)=>{const k=r/R;return (k-1)*0+Math.max(0,(cresta(Math.cos(a)*3.1,Math.sin(a)*3.1+r/600)*900-120))*ss(.55,1,k)+ (k>1?0:0)};
 const pt=(a,r)=>{const y=h(a,r)-300;return [Math.cos(a)*r,y,-500+Math.sin(a)*r]};
 const rs=[];for(let k=0;k<RINGS;k++)rs.push(R*(.75+k*.12));
 for(let k=0;k<RINGS-1;k++)for(let i=0;i<N;i++){const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2;const q=[pt(a0,rs[k]),pt(a1,rs[k]),pt(a0,rs[k+1]),pt(a1,rs[k+1])];
  for(const t of [[0,2,1],[1,2,3]]){const yy=(q[t[0]][1]+q[t[1]][1]+q[t[2]][1])/3,ny=(()=>{const A=V3(...q[t[0]]),B=V3(...q[t[1]]),Cc=V3(...q[t[2]]);return B.sub(A).cross(Cc.sub(A)).normalize().y})();
   c.copy(Math.abs(ny)>.72||yy>220?nv:rk);for(const v of t){P.push(...q[v]);C.push(c.r,c.g,c.b)}}}
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));sc.add(m)}

// ---------- ALBERI: abeti con la neve sui rami ----------
{const abete=(()=>{const a=new THREE.ConeGeometry(2.6,5.2,7),b=new THREE.ConeGeometry(2,4.2,7),c=new THREE.ConeGeometry(1.3,3.2,7),t=new THREE.CylinderGeometry(.28,.38,2,5);
  a.translate(0,3.8,0);b.translate(0,6.4,0);c.translate(0,8.7,0);t.translate(0,1,0);return [a,b,c,t]})();
 const tipi=[[0x2f6b46,0xf4f7fc],[0x376f52,0xe8eef9],[0x285c3e,0xf4f7fc]],mats=tipi.map(t=>[M(t[0]),M(t[0]),M(t[1])]),tronco=M(0x6b4a2e),liste=tipi.map(()=>[]),MAX=TEL?1500:3200;
 for(let n=0;n<30000&&liste.reduce((s,l)=>s+l.length,0)<MAX;n++){const s=-50+rnd()*1150,u=(rnd()*2-1)*120,e=Math.abs(u);
  if(e<24.5)continue;if(e<34&&rnd()<.5)continue;if(fbm(s/40,u/40)<.4)continue;if(s<30&&u<0&&u>-70)continue;   // niente alberi sul piazzale del rifugio
  const x=cx(s)+u,z=-s,y=quota(x,z);{const [a,b]=pend(x,z,1);if(Math.hypot(a,b)>.85)continue}const k=h2(x*3|0,z*3|0)<.3?1:(h2(x|0,z|0)<.5?0:2),sc2=.75+rnd()*.75;liste[k].push([x,y-.3,z,sc2,rnd()*6])}
 const o=new THREE.Object3D();
 liste.forEach((L,k)=>{const im=[new THREE.InstancedMesh(abete[0],mats[k][0],L.length),new THREE.InstancedMesh(abete[1],mats[k][1],L.length),new THREE.InstancedMesh(abete[2],mats[k][2],L.length),new THREE.InstancedMesh(abete[3],tronco,L.length)];
  L.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.scale.set(p[3],p[3]*(.9+.3*h2(i,k)),p[3]);o.rotation.y=p[4];o.updateMatrix();for(const m of im)m.setMatrixAt(i,o.matrix)});
  for(const m of im){m.castShadow=true;m.receiveShadow=true;sc.add(m)}})}
// cappucci di neve sugli abeti: un cono bianco sulla punta di ogni piano già fatto dal colore; qualche masso che spunta
{const g=new THREE.DodecahedronGeometry(1,0),m=M(0x938ea0),L=[];for(let n=0;n<700&&L.length<160;n++){const s=rnd()*1050,u=(rnd()<.5?-1:1)*(22+rnd()*40),x=cx(s)+u,z=-s;L.push([x,quota(x,z),z,.6+rnd()*1.6])}
 const im=new THREE.InstancedMesh(g,m,L.length),o=new THREE.Object3D();L.forEach((p,i)=>{o.position.set(p[0],p[1]-.2,p[2]);o.scale.set(p[3]*1.3,p[3]*.7,p[3]);o.rotation.set(i,i*2,0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;sc.add(im)}

// ---------- LE RETI ARANCIONI AI BORDI ----------
const RETE=col(0xff7a2e);
{const pali=[],nastro=[],passo=6;
 for(const lato of [-1,1]){const pts=[];for(let s=-20;s<=1010;s+=passo){const d=lato*(LARGA(s)+1.2),x=cx(s)+d,z=-s;pts.push(V3(x,quota(x,z),z))}
  pts.forEach(p=>pali.push(p));
  // nastro: due fasce (alta e bassa) che corrono da un palo all'altro, con un filo di trasparenza
  for(const [y0,y1] of [[.25,.62],[.78,1.15]]){const P=[],I=[];pts.forEach((p,i)=>{P.push(p.x,p.y+y0,p.z,p.x,p.y+y1,p.z);if(i)I.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
   const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:RETE,side:THREE.DoubleSide,transparent:true,opacity:.88}));sc.add(m);nastro.push(m)}}
 const g=new THREE.CylinderGeometry(.04,.05,1.4,5);g.translate(0,.7,0);const im=new THREE.InstancedMesh(g,M(0x3a3d42),pali.length),o=new THREE.Object3D();
 pali.forEach((p,i)=>{o.position.copy(p);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=true;sc.add(im)}

// ---------- I SALTI: labbro dipinto di blu, paletti con le bandierine, cartello col numero ----------
const BLU=col(0x2f6fd0),BIANCO=M(0xf7f4ee),ROSSOc=M(0xd9563f),GIALLO=M(0xf2b632),LEGNO=M(0x7a5536),LEGNOc=M(0xa8784c),PIETRA=M(0x8d8a94),FERRO=LUCIDO(0x3a3d42,60,0x888888);
function cartello(testo,sotto,x,y,z,ry){const cv2=document.createElement('canvas');cv2.width=256;cv2.height=160;const c=cv2.getContext('2d');
 c.fillStyle='#fff6ec';c.fillRect(0,0,256,160);c.strokeStyle='#d9563f';c.lineWidth=12;c.strokeRect(6,6,244,148);c.fillStyle='#3b2a2a';c.textAlign='center';
 c.font='600 70px Fredoka,sans-serif';c.fillText(testo,128,92);c.font='600 30px Fredoka,sans-serif';c.fillText(sotto,128,136);
 const t=new THREE.CanvasTexture(cv2);t.encoding=THREE.sRGBEncoding;const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;sc.add(g);
 const p=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));p.position.set(0,2.1,.06);g.add(p);
 box(1.7,1.1,.08,LEGNO,0,2.1,0,g);for(const u of [-.6,.6])box(.1,2.2,.1,LEGNO,u,1.1,-.06,g);return g}
// la rampa ha la sua maglia, a facce larghe: si vede la forma anche controsole (gli urti usano bumpSalto, la stessa forma)
for(const K of SALTI){const nA=K.mini?4:7,lato=K.mini?.9:2.6,P=[],C=[],I=[],top=col(0xe8eefa),riga=col(0xd7e0f2),fia=col(0xbccbe8),fro=col(0xa7b6d8);
 const ss_=[];for(let i=0;i<=nA;i++)ss_.push(K.lip-K.L+i/nA*K.L);ss_.push(K.lip+.02,K.lip+1.3);
 const dd=[-K.W-lato,-K.W-lato*.5,-K.W];for(let i=1;i<6;i++)dd.push(-K.W+i/6*2*K.W);dd.push(K.W,K.W+lato*.5,K.W+lato);
 const nx=dd.length;ss_.forEach((s,j)=>dd.forEach((d,i)=>{const x=cx(s)+K.d+d,z=-s;P.push(x,quota(x,z)+.035,z);
  const c=j>=nA+1?fro:(Math.abs(d)>K.W+.01?fia:(i%2?top:riga));C.push(c.r,c.g,c.b)}));
 for(let j=0;j<ss_.length-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c2=a+nx,d=c2+1;I.push(a,b,c2,b,d,c2)}
 // facce separate (ogni triangolo il suo colore): si ricostruisce non indicizzata
 const g0=new THREE.BufferGeometry();g0.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g0.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g0.setIndex(I);
 const g=g0.toNonIndexed();g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;m.castShadow=true;sc.add(m)}
for(const K of SALTI){const s=K.lip,x0=cx(s)+K.d,z=-s,y=quota(x0,z);
 if(!K.mini){// striscia blu sul labbro (aiuta a vedere dove finisce la rampa)
  const P=[],I=[],n=16;for(let i=0;i<=n;i++){const d=K.d-K.W+i/n*2*K.W,x=cx(s)+d;for(const ds of [-.28,.02]){const zz=-(s+ds);P.push(x,quota(x,zz)+.03,zz)}if(i)I.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();sc.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:BLU,side:THREE.DoubleSide})));
  // e due righe blu lungo i bordi della rampa, dalla base al labbro
  for(const l of [-1,1]){const P2=[],I2=[],n2=12;for(let i=0;i<=n2;i++){const ss2=K.lip-K.L+i/n2*K.L;for(const dd of [l*(K.W-.22),l*(K.W+.02)]){const x=cx(ss2)+K.d+dd,zz=-ss2;P2.push(x,quota(x,zz)+.045,zz)}if(i)I2.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)}
   const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));g2.setIndex(I2);sc.add(new THREE.Mesh(g2,new THREE.MeshBasicMaterial({color:BLU,side:THREE.DoubleSide})))}
  for(const l of [-1,1]){const xx=x0+l*(K.W+2.8),yy=quota(xx,z);tubo(V3(xx,yy,z),V3(xx,yy+2.6,z),.05,FERRO);const b=box(.04,.55,.8,l<0?ROSSOc:GIALLO,xx,yy+2.3,z+.4);b.castShadow=false}
  cartello(String(K.n),'salto',x0-K.W-5.5,quota(x0-K.W-5.5,z+K.L+6),z+K.L+6,0)}}

// ---------- I RAIL: un box largo (rail 1) e un tubo (rail 2) ----------
const RAIL=[];
function faiRail(s0,s1,d,su0,su1,tipo){const a=V3(cx(s0)+d,0,-s0),b=V3(cx(s1)+d,0,-s1);a.y=quota(a.x,a.z)+su0;b.y=quota(b.x,b.z)+su1;
 const R={a,b,tipo,dir:b.clone().sub(a).normalize(),len:a.distanceTo(b),w:tipo==='box'?.32:.12};RAIL.push(R);
 const g=new THREE.Group();sc.add(g);
 if(tipo==='box'){// piano di plastica bianca con i fianchi gialli, gambe di ferro
  const L=R.len,o=new THREE.Group();o.position.copy(a);o.lookAt(b);g.add(o);
  box(.62,.06,L,LUCIDO(0xf8f6f2,70,0xffffff),0,-.03,L/2,o);box(.66,.26,L,GIALLO,0,-.19,L/2,o);
  for(let k=0;k<6;k++){const zz=-k/5*L;}
  for(let k=0;k<=4;k++){const p=a.clone().lerp(b,k/4),gy=quota(p.x,p.z);if(p.y-.3>gy){for(const u of [-.24,.24]){const q=p.clone().add(V3(u*Math.cos(Math.atan2(R.dir.x,R.dir.z)),0,-u*Math.sin(Math.atan2(R.dir.x,R.dir.z))));tubo(V3(q.x,gy-.2,q.z),V3(q.x,p.y-.3,q.z),.05,FERRO,6,g)}}}
  // fianchi a fasce gialle e scure, tappo rosso in testa
  for(let k=0;k<Math.floor(L);k++)box(.665,.265,.5,M(0x2a2622),0,-.19,k+.75,o);box(.67,.27,.12,ROSSOc,0,-.19,.06,o)}
 else{// tubo rosso lucido su due cavalletti
  tubo(a,b,.055,LUCIDO(0xd9483b,90,0xffffff),10,g);
  for(const t of [.12,.5,.88]){const p=a.clone().lerp(b,t),gy=quota(p.x,p.z);tubo(V3(p.x,gy-.2,p.z),p,.045,FERRO,6,g);
   const pl=box(.9,.06,.25,FERRO,p.x,gy+.02,p.z,g);pl.rotation.y=Math.atan2(R.dir.x,R.dir.z)+Math.PI/2}
  for(const p of [a,b]){const c=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),FERRO);c.position.copy(p);g.add(c)}}
 const n=RAIL.length;cartello(String(n),'rail',a.x+(d<0?-3:3),quota(a.x+(d<0?-3:3),a.z+5),a.z+5,0);return R}
faiRail(305.5,334,-4,.3,2.05,'box');      // dopo la rampetta: il box resta quasi in piano mentre la neve scende, alla fine sei a 2 m
faiRail(647.5,684,4,1.05,1.05,'tubo');   // dopo la rampetta: il tubo corre parallelo alla neve a un metro

// ---------- IL RIFUGIO, L'AEREO PARCHEGGIATO, LA PARTENZA E L'ARRIVO ----------
{const rs=-16,rx=cx(rs)-34,rz=-rs,ry=Math.min(quota(rx-9,rz-5),quota(rx+9,rz-5),quota(rx-9,rz+5),quota(rx+9,rz+5)),g=new THREE.Group();g.position.set(rx,ry-.5,rz);g.rotation.y=.35;sc.add(g);
 box(18,9,10,PIETRA,0,-2.25,0,g);box(18.3,3.6,10.3,LEGNOc,0,6.3,0,g);tetto(21,4.6,12.4,ROSSOc,0,8.1,0,Math.PI/2,g);
 box(21.2,.35,1.2,BIANCO,0,12.4,0,g).rotation.x=0;   // neve sul colmo
 for(const u of [-6,-2,2,6]){box(1.3,1.5,.2,M(0xf7e2a8),u,6.3,5.2,g);box(1.5,.15,.35,LEGNO,u,5.45,5.25,g)}
 for(const u of [-6.5,-2.5,2.5,6.5])box(1.1,1.3,.2,M(0xf7e2a8),u,2.4,5.1,g);box(1.6,2.6,.25,LEGNO,0,1.3,5.15,g);
 box(.9,3,.9,PIETRA,5,10.5,-2,g);   // comignolo
 box(10,.25,5,LEGNO,0,.1,7.6,g);for(const u of [-4.5,4.5])box(.18,1,.18,LEGNO,u,.6,9.9,g);   // terrazza
 const pa=V3(rx+14,quota(rx+14,rz-6),rz-6);tubo(pa,pa.clone().add(V3(0,9,0)),.1,BIANCO);
 const fl=new THREE.Group();fl.position.copy(pa).add(V3(0,8,0));sc.add(fl);box(.9,1.5,.06,M(0x2e9e5b),.45,0,0,fl);box(.9,1.5,.06,BIANCO,1.35,0,0,fl);box(.9,1.5,.06,M(0xd9483b),2.25,0,0,fl)}
// cancelletto di partenza: due pali, striscione "Partenza" e bandierine
function striscione(testo,s,larga,alto,coloreA,coloreB){const z=-s,x=cx(s),g=new THREE.Group();sc.add(g);
 for(const l of [-1,1]){const xx=x+l*larga,yy=quota(xx,z);tubo(V3(xx,yy-.5,z),V3(xx,yy+alto+1.2,z),.18,coloreA,10,g)}
 const cv2=document.createElement('canvas');cv2.width=1024;cv2.height=128;const c=cv2.getContext('2d');c.fillStyle='#d9563f';c.fillRect(0,0,1024,128);
 c.fillStyle='#fff6ec';c.textAlign='center';c.font='600 92px Fredoka,sans-serif';c.fillText(testo,512,98);
 const t=new THREE.CanvasTexture(cv2);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
 const yy=quota(x,z)+alto;const p=new THREE.Mesh(new THREE.PlaneGeometry(larga*2-.6,(larga*2-.6)/8),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,toneMapped:false}));p.position.set(x,yy,z);g.add(p);
 for(let j=0;j<16;j++){const o=box(.6,.6,.04,j%2?coloreB:BIANCO,x-larga+.8+j*(2*larga-1.6)/15,yy-larga/8-.6,z);o.rotation.z=Math.PI/4;o.castShadow=false}return g}
striscione('Partenza',24,9,5.6,ROSSOc,GIALLO);striscione('Arrivo',1005,12,5,ROSSOc,M(0x2f6fd0));
// all'arrivo: transenne, un gattone delle piste parcheggiato e un piccolo gruppo di spettatori fermi (sagome semplici)
{const s=1015,z=-s,x=cx(s)+16,y=quota(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=-.4;sc.add(g);
 box(3.4,1.8,5.2,M(0xd9483b),0,1.4,0,g);box(3,1.4,2.4,M(0x3a3d42),0,2.9,.6,g);box(2.8,1,1.9,M(0xbfd8ee),0,3,.5,g);
 for(const u of [-1.9,1.9])box(.9,1.1,6.2,M(0x2a2622),u,.55,0,g);box(4.6,1.4,.4,M(0xb9b4bf),0,.9,-3.4,g)}
const PARCHEGGIO={s:-3,d:-14};
