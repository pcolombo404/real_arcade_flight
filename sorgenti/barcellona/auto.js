// ---------- LE MACCHINE ----------
// Il muso guarda verso -z. Ogni modello = [carrozzeria (si tinge), tutto il resto coi suoi colori]. Misure vere in metri.
const RU=.33;const BIANCOC=col(0xffffff);
function modello(o){const L=o.L,W=o.W,car=[],res=[],C=(g,c)=>res.push([g,c]);const r=o.ruota||RU,za=o.za,zp=o.zp;
 const larga=(g,f)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*f(p.getY(i),p.getZ(i)));g.computeVertexNormals();return g};
 // il profilo di lato, coi passaruota: si estrude nella larghezza e si stringe verso l'alto e sul muso
 const prof=(pt,archi)=>{const s=new THREE.Shape();pt.forEach(([z,y],i)=>i?s.lineTo(-z,y):s.moveTo(-z,y));if(archi){const R=r+.075,b=pt[0][1];for(const z of [zp,za]){const q=Math.sqrt(R*R-(r-b)*(r-b)),a=Math.atan2(b-r,q);s.lineTo(-z-q,b);s.absarc(-z,r,R,Math.PI-a,a,true)}}return s};
 const estr=(s,w)=>{const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:7});g.translate(0,0,-w/2);g.rotateY(Math.PI/2);return g};   // (x del profilo = -z)
 const vita=(y,z)=>(1-.05*ss(.55,.95,y)-.05*ss(.35,.2,y))*(1-.13*Math.pow(Math.max(0,Math.abs(z)/(L/2)-.72)/.28,2));
 car.push([larga(estr(prof(o.corpo,true),W),vita),0xffffff]);
 const y0=o.vetri[0][1],y1=Math.max(...o.vetri.map(p=>p[1])),st=(y,z)=>(1-.17*ss(y0,y1,y))*vita(y0,z);C(larga(estr(prof(o.vetri),W-.1),st),0x2f4450);
 car.push([larga(estr(prof(o.tetto),W-.06),st),0xffffff]);for(const m of o.montanti)for(const s of [-1,1]){const g=estr(prof(m),.12);g.translate(s*(W/2-.095),0,0);car.push([larga(g,st),0xffffff])}
 // sotto, ruote, luci, paraurti, targa
 C(sB(-W/2+.12,W/2-.12,.2,.5,-L/2+.3,L/2-.3),0x24262a);
 if(!o.senzaRuote)for(const x of [-W/2+.13,W/2-.13])for(const z of [za,zp])res.push(...ruota(r).map(([g,c])=>[g.clone().translate(x,r,z),c]));
 const f=-L/2,b=L/2;for(const s of [-1,1]){const x=s*(W/2-.34);C(o.tondi?new THREE.CylinderGeometry(.155,.155,.1,12).rotateX(Math.PI/2).translate(x,o.yf,f+.09):sB(x-.2,x+.2,o.yf-.09,o.yf+.09,f+.05,f+.2),0xfff6d6);C(sB(s*(W/2-.3)-.17,s*(W/2-.3)+.17,o.yp-.08,o.yp+.08,b-.12,b+.015),0xc22a22);
  C(sB(s*(W/2+.02)-.07,s*(W/2+.02)+.07,y0+.02,y0+.17,o.zs-.1,o.zs+.06),0x24262a);C(sB(s*(W/2-.03)-.02,s*(W/2-.03)+.02,y0-.2,y0-.16,-.02,.16),0x24262a)}
 C(sB(-W/2+.09,W/2-.09,.24,.42,f-.03,f+.16),o.par||0x2b2e33);C(sB(-W/2+.09,W/2-.09,.26,.44,b-.16,b+.035),o.par||0x2b2e33);C(sB(-.42,.42,.47,.6,f+.0,f+.1),0x24262a);C(sB(-.25,.25,.5,.61,b-.05,b+.02),0xf4f2ea);
 for(const [g,c] of o.extra||[])C(g,c);for(const g of o.carExtra||[])car.push([g,0xffffff]);return [unisci(car),unisci(res)]}
function ruota(r,w=.2){const P=[[new THREE.CylinderGeometry(r,r,w,14).rotateZ(Math.PI/2),0x1d1e20],[new THREE.CylinderGeometry(r*.62,r*.62,w+.02,10).rotateZ(Math.PI/2),0xc9ccd0],[new THREE.CylinderGeometry(r*.2,r*.2,w+.05,6).rotateZ(Math.PI/2),0x3a3d42]];for(let k=0;k<5;k++)P.push([new THREE.BoxGeometry(w+.03,r*.16,r*.5).translate(0,0,r*.38).rotateX(k*1.2566),0x55595f]);return P}
const UTIL={L:3.7,W:1.66,za:-1.18,zp:1.2,yf:.68,yp:.74,zs:-.62,corpo:[[-1.82,.24],[-1.85,.55],[-1.74,.74],[-.95,.88],[1.5,.92],[1.8,.86],[1.84,.5],[1.8,.24]],vetri:[[-1,.86],[-.38,1.36],[1.25,1.36],[1.66,.9]],tetto:[[-.44,1.35],[-.3,1.45],[1.12,1.45],[1.34,1.34]],montanti:[[[-1.02,.86],[-.42,1.38],[-.32,1.38],[-.9,.86]],[[.3,.86],[.3,1.4],[.42,1.4],[.42,.86]],[[1.2,.88],[1.05,1.4],[1.3,1.4],[1.72,.88]]]};
const BERL={L:4.5,W:1.78,za:-1.4,zp:1.36,yf:.66,yp:.78,zs:-.78,corpo:[[-2.2,.24],[-2.25,.52],[-2.1,.72],[-1.05,.88],[1.5,.94],[2.15,.92],[2.24,.6],[2.2,.24]],vetri:[[-1.12,.87],[-.4,1.34],[.95,1.34],[1.72,.93]],tetto:[[-.46,1.33],[-.3,1.43],[.85,1.43],[1.06,1.32]],montanti:[[[-1.14,.87],[-.44,1.36],[-.34,1.36],[-1.02,.87]],[[.28,.87],[.28,1.38],[.4,1.38],[.4,.87]],[[1.36,.9],[.92,1.38],[1.05,1.38],[1.78,.9]]]};
const FURG={L:4.9,W:1.92,za:-1.6,zp:1.45,yf:.78,yp:.95,zs:-1.35,corpo:[[-2.4,.26],[-2.44,.7],[-2.3,.98],[-1.75,1.14],[2.42,1.14],[2.44,.26]],vetri:[[-1.8,1.12],[-1.28,1.92],[-.55,1.92],[-.55,1.12]],tetto:[[-1.32,1.9],[-1.15,2.06],[2.4,2.06],[2.42,1.12],[-.62,1.12],[-.62,1.9]],montanti:[[[-1.82,1.12],[-1.3,1.94],[-1.2,1.94],[-1.7,1.12]]]};
const MODELLI={util:{m:UTIL,h:1.45,massa:.9},berl:{m:BERL,h:1.43,massa:1.15},furg:{m:FURG,h:2.06,massa:1.7},
 taxi:{m:Object.assign({},BERL,{extra:[[sB(-.24,.24,1.43,1.6,.1,.3),0x3fbf6a],...[-1,1].flatMap(s=>[[sB(s*.878-.012,s*.878+.012,.34,.86,-.86,1.02),0xf2b61f]]),[sB(-.6,.6,.905,.925,1.62,2.1),0xf2b61f]]}),h:1.43,massa:1.15}};
for(const k in MODELLI){const q=MODELLI[k];q.g=modello(q.m);q.hl=q.m.L/2;q.hw=q.m.W/2}
// l'autobus rosso di Barcellona
{const P=[],R=[],L=11.5,W=2.5;P.push([sB(-W/2,W/2,.35,1.3,-L/2,L/2),0xffffff],[sB(-W/2,W/2,2.55,3,-L/2,L/2),0xffffff]);R.push([sB(-W/2+.04,W/2-.04,1.3,2.55,-L/2+.05,L/2-.05),0x2f4450],[sB(-W/2+.2,W/2-.2,3,3.12,-L/2+.6,L/2-2),0xf0eee6],[sB(-.9,.9,2.6,2.9,-L/2-.03,-L/2+.02),0x1f1d1b],[sB(-.7,.7,2.68,2.82,-L/2-.05,-L/2),0xffb03a]);
 for(let i=0;i<9;i++)for(const s of [-1,1])R.push([sB(s*W/2-.02,s*W/2+.02,1.3,2.55,-L/2+.6+i*1.3,-L/2+.7+i*1.3),0xc4302a]);for(const x of [-W/2+.16,W/2-.16])for(const z of [-3.6,3.1])R.push(...ruota(.48,.3).map(([g,c])=>[g.translate(x,.48,z),c]));for(const s of [-1,1]){R.push([sB(s*.95-.2,s*.95+.2,.7,.9,-L/2-.03,-L/2+.02),0xfff6d6]);R.push([sB(s*.95-.16,s*.95+.16,.8,1.1,L/2-.02,L/2+.03),0x8a1d18])}
 MODELLI.bus={g:[unisci(P),unisci(R)],h:3.1,massa:6,hl:L/2,hw:W/2}}
const VERNICE={util:[0xf4f1ea,0xd9563f,0x3f86a8,0xf2c14a,0x8fae8b,0x3d4248,0xc9ccd0],berl:[0xf4f1ea,0xc9ccd0,0x3d4248,0x2f5f86,0x8c3027,0x6d7d6a,0xe6dcc6],furg:[0xf4f1ea,0xf4f1ea,0xe8c25a,0x5b86a5],taxi:[0x26282b],bus:[0xd23b30]};for(const k in VERNICE)VERNICE[k]=VERNICE[k].map(col);
const MLUC=new THREE.MeshPhongMaterial({vertexColors:true,shininess:70,specular:col(0x777777),flatShading:true});
// tante copie per modello: carrozzeria tinta + resto
class Parco{constructor(n){this.n=n;this.m={};for(const k in MODELLI){const a=MODELLI[k].g.map((g,i)=>{const im=new THREE.InstancedMesh(g,i?COLV:MLUC,n);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;sc.add(im);return im});a[0].setColorAt(0,BIANCOC);for(const im of a)im.count=0;this.m[k]=a}}
 scrivi(lista){const c={};for(const k in this.m)c[k]=0;for(const v of lista){const i=c[v.k];if(i>=this.n)continue;c[v.k]++;O3.position.set(v.x,v.y,v.z);O3.rotation.set(v.bx||0,-v.psi,v.bz||0,'YXZ');O3.scale.set(1,v.sch||1,1);O3.updateMatrix();const a=this.m[v.k];a[0].setMatrixAt(i,O3.matrix);a[1].setMatrixAt(i,O3.matrix);a[0].setColorAt(i,v.col)}
  O3.rotation.order='XYZ';for(const k in this.m)for(const im of this.m[k]){im.count=c[k];im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}}}

// ---------- LA TUA: una piccola sportiva rossa ----------
const MIA=(()=>{const m={L:3.95,W:1.78,za:-1.24,zp:1.24,yf:.66,yp:.76,zs:-.5,tondi:true,ruota:.34,senzaRuote:true,par:0xe8e0d0,
  corpo:[[-1.92,.2],[-1.97,.46],[-1.86,.68],[-1.6,.76],[-.82,.86],[1.35,.9],[1.86,.86],[1.96,.62],[1.92,.22]],vetri:[[-.9,.85],[-.2,1.27],[.95,1.28],[1.62,.89]],tetto:[[-.26,1.26],[-.1,1.36],[.85,1.36],[1.12,1.25]],montanti:[[[-.94,.85],[-.25,1.3],[-.14,1.3],[-.8,.85]],[[.5,.86],[.42,1.32],[.56,1.32],[.68,.86]],[[1.1,.88],[.8,1.32],[1.05,1.32],[1.7,.87]]],
  extra:[[sB(-.66,.66,1.3,1.35,1.12,1.5),0xf6efe2],...[-1,1].map(s=>[sB(s*.55-.03,s*.55+.03,.9,1.31,1.28,1.38),0x24262a]),...[-1,1].map(s=>[new THREE.CylinderGeometry(.055,.055,.22,8).rotateX(Math.PI/2).translate(s*.42,.27,1.98),0xaab0b6]),
   ...[-1,1].map(s=>[new THREE.CylinderGeometry(.09,.09,.06,10).rotateX(Math.PI/2).translate(s*.24,.58,-1.955),0xffe9a8]),...[-1,1].map(s=>[new THREE.CylinderGeometry(.27,.27,.02,18).rotateZ(Math.PI/2).translate(s*.885,.6,.22),0xf6efe2])]};
 // le strisce chiare: seguono il cofano, il tetto e la coda
 const fascia=(pt)=>{for(let i=1;i<pt.length;i++){const [z0,y0]=pt[i-1],[z1,y1]=pt[i],l=Math.hypot(z1-z0,y1-y0);for(const s of [-1,1]){const g=new THREE.BoxGeometry(.2,.016,l+.01);g.rotateX(-Math.atan2(y1-y0,z1-z0));g.translate(s*.2,(y0+y1)/2+.008,(z0+z1)/2);m.extra.push([g,0xf6efe2])}}};fascia([[-1.86,.685],[-1.6,.765],[-.9,.856]]);fascia([[-.26,1.27],[-.1,1.365],[.85,1.365],[1.1,1.262]]);
 const [car,res]=modello(m),R=new THREE.Group(),S=new THREE.Group();R.add(S);const vern=new THREE.MeshPhongMaterial({color:col(0xd8341f),shininess:110,specular:col(0xaa9988),flatShading:true}),a=new THREE.Mesh(car,vern),b=new THREE.Mesh(res,COLV);a.castShadow=b.castShadow=true;a.receiveShadow=b.receiveShadow=true;S.add(a,b);
 const stop=new THREE.Mesh(unisci([-1,1].map(s=>[sB(s*.59-.18,s*.59+.18,.67,.85,1.955,1.975),0xffffff])),new THREE.MeshBasicMaterial({color:0xff4a30,toneMapped:false}));stop.visible=false;S.add(stop);
 const rg=unisci(ruota(.34,.23)),RU4=[];for(const z of [m.za,m.zp])for(const x of [-.78,.78]){const st=new THREE.Group(),w=new THREE.Mesh(rg,COLV);w.castShadow=true;st.position.set(x,.34,z);st.add(w);R.add(st);RU4.push({st,w,x,z})}sc.add(R);
 return {R,S,RU4,stop,hl:1.97,hw:.89,massa:1.1,h:1.36,vern}})();
