// ===================== RAIL, TRONCHI CHE CADONO, SEGGIOVIA =====================
// Tutto quello su cui si scivola sta in RAIL. Ogni elemento: pts = i punti del bordo di sopra (dall'alto verso valle), len = lunghezza,
// presa = quanto da lontano ti aggancia di lato, su/giu = tolleranza in altezza, eq = [quanto cade, quanto balla] l'equilibrio,
// nome = come si chiama nei punti, on = false finché non è pronto (il tronco ancora in piedi).
const RAIL=[];
const TIPI={box:{nome:'box',presa:.62,eq:[.5,.45],pm:1},tubo:{nome:'tubo',presa:.42,eq:[.8,.6],pm:1},corrimano:{nome:'corrimano',presa:.6,eq:[.7,.5],pm:1.2},muretto:{nome:'muretto',presa:.75,eq:[.5,.45],pm:1},
 chioschi:{nome:'tetto dei chioschi',presa:1.5,su:1.7,giu:.8,eq:[.4,.4],pm:1.3},
 tronco:{nome:'tronco',presa:.85,eq:[.45,.45],pm:1.2},cavo:{nome:'cavo della seggiovia',presa:2.4,su:1.6,giu:.9,eq:[.4,.42],pm:.7}};
function aggiungiRail(pts,tipo,altro){const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+pts[i].distanceTo(pts[i-1]));const len=cum[cum.length-1];
 const T=TIPI[tipo],R=Object.assign({su:.45,giu:.3,on:true},T,altro,{pts,cum,len,tipo,a:pts[0],b:pts[pts.length-1]});R.dir=R.b.clone().sub(R.a).normalize();RAIL.push(R);return R}
function tratto(R,t){const L=clamp(t,0,1)*R.len;let i=1;while(i<R.pts.length-1&&R.cum[i]<L)i++;return [i,(L-R.cum[i-1])/(R.cum[i]-R.cum[i-1])]}
const railP=(R,t)=>{const [i,f]=tratto(R,t);return R.pts[i-1].clone().lerp(R.pts[i],f)};
const railD=(R,t)=>{const [i]=tratto(R,t);return R.pts[i].clone().sub(R.pts[i-1]).normalize()};
// a che punto del rail sei, guardando solo quanto sei sceso (i rail vanno tutti verso valle); -1 = fuori
function railT(R,z){if(z>R.a.z||z<R.b.z)return -1;let i=1;while(i<R.pts.length-1&&R.pts[i].z>z)i++;const A=R.pts[i-1],B=R.pts[i];return (R.cum[i-1]+(A.z-z)/(A.z-B.z)*(R.cum[i]-R.cum[i-1]))/R.len}
const sullaNeve=(s,d,su)=>{const x=cx(s)+d;return V3(x,quota(x,-s)+su,-s)};

// fonde in un pezzo solo, per materiale, tutto quello che sta in un gruppo e non si muove: meno chiamate alla scheda video
function salda(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),per=new Map(),via=[];g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;via.push(o);const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();a.applyMatrix4(inv.clone().multiply(o.matrixWorld));if(!per.has(o.material))per.set(o.material,[]);per.get(o.material).push(a)});
 for(const o of via)o.parent.remove(o);
 for(const [m,L] of per){const G2=new THREE.BufferGeometry();for(const n of ['position','normal','uv']){let k=0;for(const a of L)k+=a.attributes[n].array.length;const f=new Float32Array(k);k=0;for(const a of L){f.set(a.attributes[n].array,k);k+=a.attributes[n].array.length}G2.setAttribute(n,new THREE.BufferAttribute(f,n==='uv'?2:3))}
  const o=new THREE.Mesh(G2,m);o.castShadow=o.receiveShadow=true;g.add(o)}return g}

// ---------- rail fatti dall'uomo: box di plastica, tubo, corrimano e muretto di città ----------
function faiRail(s0,s1,d,su0,su1,tipo,altro){const a=sullaNeve(s0,d,su0),b=sullaNeve(s1,d,su1),R=aggiungiRail([a,b],tipo,altro),g=new THREE.Group();sc.add(g);TRATTI.push({s0,s1,o:g,lontano:600});
 if(tipo==='box'||tipo==='muretto'){const L=R.len,o=new THREE.Group();o.position.copy(a);o.lookAt(b);g.add(o);
  if(tipo==='box'){// piano di plastica bianca con i fianchi a fasce gialle e scure, gambe di ferro, tappo rosso in testa
   box(.62,.06,L,LUCIDO(0xf8f6f2,70,0xffffff),0,-.03,L/2,o);box(.66,.26,L,GIALLO,0,-.19,L/2,o);
   const nero=M(0x2a2622);for(let k=0;k<Math.floor(L);k++)box(.665,.265,.5,nero,0,-.19,k+.75,o);box(.67,.27,.12,ROSSOc,0,-.19,.06,o);
   for(let k=0;k<=4;k++){const p=a.clone().lerp(b,k/4),gy=quota(p.x,p.z);if(p.y-.3>gy)for(const u of [-.24,.24])tubo(V3(p.x+u,gy-.2,p.z),V3(p.x+u,p.y-.3,p.z),.05,FERRO,6,g)}}
  else{box(.8,.12,L,M(0xe9e4da),0,-.06,L/2,o);box(.62,2.4,L,M(0xb9aea0),0,-1.3,L/2,o)}}   // muretto di pietra con la copertina chiara
 else{const cor=tipo==='corrimano';tubo(a,b,.055,cor?LUCIDO(0x2f4f46,70,0xaaaaaa):LUCIDO(0xd9483b,90,0xffffff),10,g);
  const n=cor?9:3;for(let k=0;k<n;k++){const p=a.clone().lerp(b,.06+.88*k/(n-1)),gy=quota(p.x,p.z);tubo(V3(p.x,gy-.2,p.z),p,cor?.035:.045,FERRO,6,g);if(!cor){const pl=box(.9,.06,.25,FERRO,p.x,gy+.02,p.z,g);pl.rotation.y=Math.atan2(R.dir.x,R.dir.z)+Math.PI/2}}
  for(const p of [a,b]){const c=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),FERRO);c.position.copy(p);g.add(c)}}
 salda(g);const xc=a.x+(d<0?-3:3);if(!(altro&&altro.muto))cartello(String(++faiRail.n),'rail',xc,quota(xc,a.z+5),a.z+5,0);return R}
faiRail.n=0;
faiRail(305.5,334,-4,.3,2.05,'box');      // dopo la rampetta: il box resta quasi in piano mentre la neve scende, alla fine sei a 2 m
faiRail(647.5,684,4,1.05,1.05,'tubo');    // il tubo corre parallelo alla neve a un metro
// transfer: dove finisce il tubo ce n'è un altro, dopo un vuoto di 6 metri e mezzo (chi arriva in aria si aggancia da più lontano)
const VOLO_SU={presa:1.5,su:1.9,giu:.6,muto:1};
faiRail(690.5,728,4,.75,1,'tubo',{presa:.8,su:1.2,giu:.6,muto:1});
faiRail(2085.5,2114,6,.3,1.9,'box');
faiRail(2385.5,2416,-31,.3,1.3,'box');
faiRail(3319.5,3350,-25,.3,1.6,'box');                       // nella grotta
// secondo bivio, ramo dei transfer: dal salto al rail in aria, da quello al prossimo, poi quello di fianco (salta con la cloche a destra), poi salto sul box
faiRail(3277,3311,25,2.7,2.3,'tubo',VOLO_SU);faiRail(3318,3356,25,2,1.7,'tubo',VOLO_SU);faiRail(3341,3405,28.3,2,1.1,'tubo',VOLO_SU);faiRail(3436.5,3474,25,2,1,'box',VOLO_SU);
faiRail(4352.5,4382,-4,1.05,1.05,'corrimano');
faiRail(4411.5,4438,4,.35,1.3,'muretto');

// ---------- I TRONCHI CHE CADONO: un larice secco in piedi dentro la pista; quando arrivi si spezza, cade verso valle e diventa un rail ----------
const TRONCHI=[];
function faiTronco(s0,s1,d){const a=sullaNeve(s0,d,1.05),b=sullaNeve(s1,d,.95),R=aggiungiRail([a,b],'tronco'),g=new THREE.Group(),r=.3;R.on=false;
 const corteccia=M(0x7a5a43),taglio=M(0xe0b884),neve=M(0xf3f6fc);
 g.position.copy(a);sc.add(g);const L=R.len+.4;
 // il tronco sta lungo +z del gruppo (il gruppo poi si punta), col bordo di sopra a y=0
 const t=new THREE.Mesh(new THREE.CylinderGeometry(r*.72,r,L,9).rotateX(Math.PI/2).rotateX(-r*.28/L).translate(0,-r-.04,L/2),corteccia);t.castShadow=t.receiveShadow=true;g.add(t);
 box(.3,.12,L*.94,neve,0,-.06,L*.5,g);                                                        // la striscia di neve su cui si scivola
 const tg=new THREE.Mesh(new THREE.CylinderGeometry(r*.96,r*.96,.03,9).rotateX(Math.PI/2),taglio);tg.position.set(0,-r+.02,-.01);g.add(tg);
 for(let k=0;k<15;k++){const z=L*(.22+.75*k/15),l=k%2?1:-1,lu=.5+h2(k,s0|0)*1.1;tubo(V3(l*.18,-r,z),V3(l*(.18+lu),-r-.12+.25*h2(k,7),z+lu*.7),.045,corteccia,5,g)}     // rami spezzati, solo ai lati
 // il ceppo e un masso che tiene su la punta
 const cy=quota(a.x,a.z+.9),ce=new THREE.Mesh(new THREE.CylinderGeometry(r*1.05,r*1.5,a.y-cy+.35,9),corteccia);ce.position.set(a.x,(a.y+cy)/2-.2,a.z+.55);ce.castShadow=true;sc.add(ce);
 const ma=new THREE.Mesh(new THREE.DodecahedronGeometry(.75,0),PIETRA);ma.position.set(b.x,b.y-1.05,b.z+1);ma.castShadow=true;sc.add(ma);
 // z = lungo il tronco, y = il bordo di sopra quando è a terra (da ritto guarda a monte)
 const verso=(z,su)=>{const x=su.clone().cross(z).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z))};
 const giu=verso(R.dir,V3(0,1,0)),ritto=verso(V3(.02,1,.04).normalize(),V3(0,0,1));
 salda(g);const K={R,g,giu,ritto,s0,s1,d,t:-1,rimetti(){this.t=-1;R.on=false;g.quaternion.copy(ritto)}};K.rimetti();TRONCHI.push(K);TRATTI.push({s0,s1,o:g,lontano:700});return K}
faiTronco(952.5,981,3);faiTronco(2086.5,2116,-6);faiTronco(2138.5,2168,0);
faiTronco(2270.5,2301,-25);faiTronco(2386.5,2418,-21);faiTronco(2516.5,2549,-25);   // il ramo dei tronchi del primo bivio
const CADUTA=1.7;   // secondi per venire giù
function giroTronchi(dt,s,dd){for(const K of TRONCHI){
 if(K.t<0){if(s>K.s0-85&&s<K.s1){K.t=0;if(isola(K.s0)<1||dd*K.d>0)consiglio('Cade un albero: saltaci sopra!')}else continue}
 if(K.t>=CADUTA+.5)continue;const prima=K.t;K.t+=dt;
 const u=K.t/CADUTA,a=u<1?Math.pow(u,2.6):1-.05*Math.sin(Math.PI*clamp((K.t-CADUTA)/.5,0,1));   // parte piano, accelera, un piccolo rimbalzo
 K.g.quaternion.copy(K.ritto).slerp(K.giu,a);
 if(prima<CADUTA&&K.t>=CADUTA){K.R.on=true;for(let i=0;i<9;i++)SPR.spara(railP(K.R,i/8).add(V3(0,-.8,0)),V3((i%2?1:-1)*1.5,2,0),7,1.5)}}}
const rimettiTronchi=()=>TRONCHI.forEach(K=>K.rimetti());

// ---------- LA VECCHIA SEGGIOVIA: ferma da anni, i due cavi partono bassi dalla rampa e finiscono ancorati nella neve ----------
const OSC=[];   // i seggiolini, che dondolano piano
function faiSeggiovia(s0,piloni,s1){const VERDE=LUCIDO(0x3f6b5a,30,0x777777),g=new THREE.Group(),sedie=[];sc.add(g);TRATTI.push({s0,s1,o:g,lontano:900});const cavo=LUCIDO(0x33363c,60,0x999999);
 for(const l of [-1,1]){const d=l*2.3,nodi=[sullaNeve(s0,d,1.9),...piloni.map(([s,h])=>sullaNeve(s,d,h)),sullaNeve(s1,d,.35)];
  // tra un pilone e l'altro il cavo fa un po' di pancia
  const pts=[nodi[0]];for(let i=1;i<nodi.length;i++){const A=nodi[i-1],B=nodi[i],n=8,pancia=A.distanceTo(B)*.012;for(let k=1;k<=n;k++){const t=k/n,p=A.clone().lerp(B,t);p.y-=4*pancia*t*(1-t);pts.push(p)}}
  const R=aggiungiRail(pts,'cavo');for(let i=1;i<pts.length;i++){const c=tubo(pts[i-1].clone().add(V3(0,-.05,0)),pts[i].clone().add(V3(0,-.05,0)),.05,cavo,6,g)}
  // seggiolini appesi: l'asta, lo schienale, la seduta, un po' di neve sopra
  for(let q=16;q<R.len-34;q+=21){const p=railP(R,q/R.len);if(piloni.some(([s])=>Math.abs(-p.z-s)<4))continue;const c=new THREE.Group();c.position.copy(p).add(V3(0,-.1,0));sedie.push(c);
   tubo(V3(0,0,0),V3(l*.1,-2,0),.035,cavo,5,c);box(1.5,.08,.5,ROSSOc,l*.1,-2.25,0,c);box(1.5,.6,.07,ROSSOc,l*.1,-1.95,.27,c);box(1.4,.1,.42,BIANCO,l*.1,-2.17,0,c);
   for(const u of [-.75,.75])tubo(V3(l*.1+u,-2.25,.1),V3(l*.1+u*.2,-1.3,.05),.025,cavo,4,c);salda(c);OSC.push([c,q])}
  // l'ancora: un blocco di cemento con la bandierina
  const e=pts[pts.length-1];box(1,.7,1,PIETRA,e.x,e.y-.45,e.z-.5,g);tubo(V3(e.x+l*.8,e.y-.4,e.z-.5),V3(e.x+l*.8,e.y+1.6,e.z-.5),.04,FERRO,5,g);box(.6,.4,.04,l<0?ROSSOc:GIALLO,e.x+l*.8+.3,e.y+1.4,e.z-.5,g)}
 // i piloni: un palo in mezzo e la traversa coi rulli sotto i cavi
 for(const [s,h] of [[s0,1.9],...piloni]){const x=cx(s),z=-s,yl=quota(x-2.3,z)+h,yr=quota(x+2.3,z)+h,y=Math.min(yl,yr)-.35,gy=quota(x,z);
  if(h>3)tubo(V3(x,gy-1,z),V3(x,y+.1,z),.28,VERDE,10,g);else for(const u of [-2.3,2.3])tubo(V3(x+u,quota(x+u,z)-.5,z),V3(x+u,y,z),.12,VERDE,8,g);
  box(5.4,.28,.4,VERDE,x,y,z,g);for(const u of [-2.3,2.3])for(const w of [-.35,0,.35]){const ru=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.1,10).rotateZ(Math.PI/2),FERRO);ru.position.set(x+u,y+.17,z+w);g.add(ru)}
  if(h>3){for(let k=1;k<6;k++)box(.5,.05,.05,FERRO,x,gy+k*(y-gy)/6,z+.3,g);box(1.4,.12,.6,BIANCO,x,y+.2,z,g)}}
 salda(g);for(const c of sedie)g.add(c)}
faiSeggiovia(1697,[[1748,8.5],[1805,7]],1866);
faiSeggiovia(3609,[[3662,8]],3730);
function giroSeggiovia(t){for(const [c,q] of OSC){c.rotation.z=Math.sin(t*.9+q)*.05;c.rotation.x=Math.sin(t*.7+q*2)*.04}}

// ---------- LA GROTTA DI GHIACCIO: il ramo di sinistra del secondo bivio passa sotto il ghiacciaio ----------
const COLONNE=[[3300,-19.5],[3308,-31],[3378,-29],[3392,-20],[3424,-27]];   // colonne di ghiaccio da schivare
{const S0=3272,S1=3462,g=new THREE.Group();sc.add(g);TRATTI.push({s0:S0,s1:S1,o:g,lontano:700});const N=14,P=[],C=[],I=[],a=col(0x8fd3e6),b=col(0x3a93b8),n=col(0xf1f7fc),c=new THREE.Color(),R=[];
 for(let s=S0;s<=S1;s+=5)R.push(s);
 R.forEach((s,j)=>{const bocca=j===0||j===R.length-1;for(const est of [0,1])for(let i=0;i<=N;i++){const t=Math.PI*i/N,k=1+(bocca?0:(h2(i+est*40,j)-.5)*.16),rx=(est?17:13.4)*k,ry=(est?14:9.5)*k,x=cx(s)-25-Math.cos(t)*rx,y=quota(cx(s)-25,-s)-1.2+Math.sin(t)*ry;
   P.push(x,y,-s);if(est)c.copy(n);else c.copy(a).lerp(b,h2(i*3,j*5)*.8);C.push(c.r,c.g,c.b)}});
 const m=2*(N+1);for(let j=0;j<R.length-1;j++)for(const e of [0,N+1])for(let i=0;i<N;i++){const p=j*m+e+i;I.push(p,p+1,p+m,p+1,p+m+1,p+m)}
 for(const j of [0,R.length-1])for(let i=0;i<N;i++){const p=j*m+i,q=p+N+1;I.push(p,p+1,q,p+1,q+1,q)}   // le due bocche
 const G0=new THREE.BufferGeometry();G0.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G0.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G0.setIndex(I);const G1=G0.toNonIndexed();G1.computeVertexNormals();
 const o=new THREE.Mesh(G1,new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true,shininess:70,specular:col(0x88bbcc),emissive:col(0x1d5670)}));o.receiveShadow=true;g.add(o);
 const gh=new THREE.MeshPhongMaterial({color:col(0xa9e2f0),shininess:90,specular:col(0xffffff),emissive:col(0x1f5f78),flatShading:true}),L=[],q=new THREE.Object3D();
 for(let i=0;i<130;i++){const s=S0+3+h2(i,1)*(S1-S0-6),t=.55+h2(i,2)*2;L.push([cx(s)-25-Math.cos(t)*12.6,quota(cx(s)-25,-s)-1+Math.sin(t)*9,-s,.6+h2(i,3)*1.7])}
 const im=new THREE.InstancedMesh(new THREE.ConeGeometry(.28,1.6,5).rotateX(Math.PI).translate(0,-.6,0),gh,L.length);L.forEach((p,i)=>{q.position.set(p[0],p[1],p[2]);q.scale.set(1,p[3],1);q.updateMatrix();im.setMatrixAt(i,q.matrix)});g.add(im);
 for(const [s,d] of COLONNE){const x=cx(s)+d,y=quota(x,-s);for(const [r0,r1,y0,y1] of [[1.1,.5,-.3,3.2],[.5,1.3,3.2,10]]){const k=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,y1-y0,7).translate(0,(y0+y1)/2,0),gh);k.position.set(x,y,-s);k.castShadow=true;g.add(k)}}}
