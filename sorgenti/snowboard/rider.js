// ---------- LO SNOWBOARDER: personaggio nostro, a facce piatte come il resto del gioco ----------
// Giacca corallo con fasce gialle (i colori dell'aereo), pantaloni larghi verde petrolio, casco crema con la riga rossa,
// maschera dorata, scaldacollo giallo, guanti a manopola. Piede sinistro avanti (regular), guarda verso il lato delle punte (+x).
// Il corpo è fatto di pezzi che si ricalcolano a ogni fotogramma: piedi fermi sugli attacchi, ginocchia e gomiti piegati da soli.
const RIDER=(()=>{
 const root=new THREE.Group();sc.add(root);            // nel punto dove la tavola tocca la neve, orientato come la tavola
 const corpo=new THREE.Group();root.add(corpo);          // tutto quello che sta sopra la tavola
 const C={giacca:LUCIDO(0xe8573f,8,0x332222),giacca2:LUCIDO(0xc94431,8,0x332222),giallo:LUCIDO(0xf2b632,10,0x333322),pant:LUCIDO(0x2f6470,6,0x222222),pant2:LUCIDO(0x275561,6,0x222222),
  scarpa:M(0x3a2a24),suola:M(0x1f1a18),pelle:M(0xf0c29c),casco:LUCIDO(0xf6efe2,60,0x777777),lente:LUCIDO(0xf0a43a,120,0xffffff),cornice:M(0x2a2622),
  tavola:LUCIDO(0x2b56b0,50,0x666666),tavola2:LUCIDO(0xf6efe2,50,0x666666),soletta:M(0x1d2430),attacco:LUCIDO(0x2a2622,30,0x555555)};
 const mesh=(g,m,p=corpo)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
 // --- la tavola: sagoma con le punte rialzate, estrusa sulla larghezza ---
 const tav=new THREE.Group();root.add(tav);
 {const L=.78,Wd=.15,sh=new THREE.Shape();   // sagoma vista dall'alto (x = larghezza, y = lunghezza), vita stretta, punte tonde
  const pts=[];for(let i=0;i<=24;i++){const t=i/24,y=-L+t*2*L,k=Math.abs(y)/L,w=Wd*(1-.07*Math.sin(Math.PI*(1-k)))*(k>.86?Math.sqrt(Math.max(0,1-((k-.86)/.14)**2)):1);pts.push([w,y])}
  sh.moveTo(pts[0][0],pts[0][1]);for(const p of pts)sh.lineTo(p[0],p[1]);for(let i=pts.length-1;i>=0;i--)sh.lineTo(-pts[i][0],pts[i][1]);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:.022,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:1,curveSegments:4});
  geo.rotateX(-Math.PI/2);   // ora la lunghezza è lungo -z/+z, lo spessore sale in y
  const P=geo.attributes.position;for(let i=0;i<P.count;i++){const z=P.getZ(i),k=Math.abs(z)/L;if(k>.72)P.setY(i,P.getY(i)+.11*((k-.72)/.28)**2)}   // punte rialzate
  geo.computeVertexNormals();
  // colori a disegno: fondo blu, una freccia crema verso la punta, bordo scuro
  const K=new Float32Array(P.count*3),bl=col(0x2b56b0),cr=col(0xf6efe2),sc2=col(0x1d2430),gi=col(0xf2b632);
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let c=bl;if(y<.004)c=sc2;else{const v=Math.abs(x)*1.6-(-z*.55)+.05;if(Math.abs(((v%0.34)+0.34)%0.34-.17)<.045&&Math.abs(z)<.6)c=cr;if(Math.abs(z)>.66&&Math.abs(z)<.7)c=gi}K.set([c.r,c.g,c.b],i*3)}
  geo.setAttribute('color',new THREE.BufferAttribute(K,3));
  const t=mesh(geo,new THREE.MeshPhongMaterial({vertexColors:true,shininess:50,specular:col(0x555555),flatShading:true}),tav);t.position.y=.012}
 // attacchi: base, spoiler dietro il tallone, due cinghie
 for(const zf of [-.25,.25]){const a=new THREE.Group();a.position.set(0,.04,zf);a.rotation.y=zf<0?.25:-.12;tav.add(a);
  mesh(new THREE.BoxGeometry(.24,.025,.13),C.attacco,a);const sp=mesh(new THREE.BoxGeometry(.03,.17,.12),C.attacco,a);sp.position.set(-.12,.08,0);sp.rotation.z=.25;
  for(const u of [.0,.08]){const c=mesh(new THREE.BoxGeometry(.035,.05,.15),C.giallo,a);c.position.set(u,.09-u*.3,0)}}
 // --- pezzi del corpo (si orientano tra due punti) ---
 const UP=V3(0,1,0),tq=new THREE.Quaternion(),tv=V3();
 const tra=(o,a,b)=>{tv.subVectors(b,a);const L=tv.length();o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(1,L,1);tq.setFromUnitVectors(UP,tv.normalize());o.quaternion.copy(tq)};
 const cil=(r1,r2,m,n=8)=>mesh(new THREE.CylinderGeometry(r2,r1,1,n),m);   // r1 in basso (verso a), r2 in alto (verso b)
 const sfera=(r,m,n=8)=>mesh(new THREE.SphereGeometry(r,n,Math.max(4,n-2)),m);
 const coscia=[cil(.088,.098,C.pant),cil(.088,.098,C.pant)],stinco=[cil(.08,.086,C.pant),cil(.08,.086,C.pant)],gin=[sfera(.092,C.pant2),sfera(.092,C.pant2)];
 const scarpa=[0,1].map(()=>{const g=new THREE.Group();tav.add(g);const s=mesh(new THREE.BoxGeometry(.3,.13,.13),C.scarpa,g);s.position.set(.03,.065,0);const so=mesh(new THREE.BoxGeometry(.31,.03,.135),C.suola,g);so.position.set(.03,.012,0);
  const cu=mesh(new THREE.CylinderGeometry(.075,.07,.12,8),C.scarpa,g);cu.position.set(-.02,.17,0);return g});
 const bacino=sfera(.15,C.pant,9);bacino.scale.set(1.05,.8,1.3);
 const busto=cil(.17,.19,C.giacca,9),petto=sfera(.2,C.giacca,9);petto.scale.set(.95,.8,1.18);
 const orlo=cil(.185,.185,C.giallo,9);   // fascia gialla in fondo alla giacca
 const zip=mesh(new THREE.BoxGeometry(.02,1,.035),C.giacca2);
 const tasca=[mesh(new THREE.BoxGeometry(.02,.09,.12),C.giacca2),mesh(new THREE.BoxGeometry(.02,.09,.12),C.giacca2)];
 const cappuccio=sfera(.13,C.giacca2,8);cappuccio.scale.set(1,.55,1.25);
 const collo=cil(.075,.08,C.giallo,8);
 const braccio=[cil(.07,.075,C.giacca),cil(.07,.075,C.giacca)],avamb=[cil(.062,.068,C.giacca),cil(.062,.068,C.giacca)],gom=[sfera(.072,C.giacca2),sfera(.072,C.giacca2)];
 const polso=[cil(.065,.065,C.giallo),cil(.065,.065,C.giallo)],mano=[sfera(.07,C.giallo,7),sfera(.07,C.giallo,7)];mano.forEach(m=>m.scale.set(1,1.15,.85));
 const spalla=[sfera(.085,C.giacca),sfera(.085,C.giacca)];
 // testa: guarda verso la punta della tavola (-z)
 const testa=new THREE.Group();corpo.add(testa);
 {const v=mesh(new THREE.SphereGeometry(.115,10,8),C.pelle,testa);v.scale.set(1,1.08,1);v.position.y=.11;
  const ca=mesh(new THREE.SphereGeometry(.142,12,7,0,Math.PI*2,0,Math.PI*.58),C.casco,testa);ca.position.y=.13;ca.scale.set(1,1.02,1.08);
  const ri=mesh(new THREE.SphereGeometry(.1435,12,7,0,Math.PI*2,0,Math.PI*.58),M(0xd9483b),testa);ri.position.y=.131;ri.scale.set(.25,1.03,1.085);   // riga rossa al centro
  const ma=mesh(new THREE.CylinderGeometry(.15,.146,.085,14,1,true,-Math.PI*.42,Math.PI*.84),C.cornice,testa);ma.position.set(0,.125,0);ma.rotation.y=Math.PI;ma.scale.set(1.05,1,1.08);
  const le=mesh(new THREE.CylinderGeometry(.154,.15,.058,14,1,true,-Math.PI*.36,Math.PI*.72),C.lente,testa);le.position.set(0,.125,0);le.rotation.y=Math.PI;le.scale.set(1.05,1,1.08);
  const ci=mesh(new THREE.CylinderGeometry(.146,.146,.03,14,1,true),C.cornice,testa);ci.position.y=.125;ci.scale.set(1,1,1.06);   // cinghia della maschera
  const ss2=mesh(new THREE.CylinderGeometry(.1,.11,.1,10),C.giallo,testa);ss2.position.y=.015}   // scaldacollo tirato su fino al mento
 // --- la posa ---
 const PI=Math.PI,v=(x,y,z)=>V3(x,y,z);
 const FOOT=[v(0,.16,-.25),v(0,.16,.25)];   // caviglie (0 = davanti, piede sinistro)
 scarpa[0].position.set(0,.035,-.25);scarpa[0].rotation.y=.25;scarpa[1].position.set(0,.035,.25);scarpa[1].rotation.y=-.12;
 function ik(a,b,L1,L2,pole){// due ossa: da a a b, il gomito/ginocchio va dalla parte di pole
  const d=b.clone().sub(a),n=Math.min(d.length(),L1+L2-.001),dir=d.normalize();const x=(L1*L1-L2*L2+n*n)/(2*n),h=Math.sqrt(Math.max(0,L1*L1-x*x));
  const p=pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();return {m:a.clone().add(dir.clone().multiplyScalar(x)).add(p.multiplyScalar(h)),b:a.clone().add(dir.multiplyScalar(n))}}
 const P={acc:0,inclina:0,presa:0,aria:0,frena:0,equil:0,t:0,braccia:0,caduto:0,sw:0,traverso:0};   // sw: 0 = piede sinistro avanti, 1 = piede destro avanti (si scia verso +z); traverso = quanto la tavola è girata col petto a valle
 function posa(dt){const p=P,c=p.acc,t=p.t,sw=p.sw,verso=1-2*sw,mix=(a,b)=>a+(b-a)*sw;
  // bacino: si abbassa quando ti accucci o prendi la tavola, si sposta verso le punte o i talloni quando curvi
  const hy=.93-.3*c-.2*p.presa-.06*p.frena,hx=.05+p.inclina*.1-.1*p.frena+.04*p.presa;
  const H=v(hx,hy,.01);
  const anca=[H.clone().add(v(0,-.02,-.1)),H.clone().add(v(0,-.02,.1))];
  for(let i=0;i<2;i++){const r=ik(anca[i],FOOT[i],.44,.43,v(1,0,i?mix(.25,.35):-mix(.35,.25)));tra(coscia[i],anca[i],r.m);tra(stinco[i],r.m,r.b);gin[i].position.copy(r.m)}
  bacino.position.copy(H);
  // busto: piegato in avanti (verso le punte) quando ti accucci, all'indietro quando freni
  const pieg=.18+.42*c+.5*p.presa-.25*p.frena+p.inclina*.15,giro=(.42-.2*p.presa)*(1-.5*p.traverso)*verso;   // giro = spalle aperte verso dove si va
  const dir=v(Math.sin(pieg),Math.cos(pieg),0).applyAxisAngle(UP,0);const T0=H.clone().add(v(0,.05,0)),T1=T0.clone().add(dir.clone().multiplyScalar(.46));
  tra(busto,T0,T1);petto.position.copy(T1).add(dir.clone().multiplyScalar(-.06));petto.quaternion.setFromAxisAngle(UP,giro);busto.rotateY(giro);
  tra(orlo,T0.clone().add(dir.clone().multiplyScalar(-.02)),T0.clone().add(dir.clone().multiplyScalar(.05)));
  const fr=v(Math.cos(pieg),-Math.sin(pieg),0).applyAxisAngle(dir,giro);   // verso dove guarda il petto
  tra(zip,T0.clone().add(fr.clone().multiplyScalar(.185)).add(dir.clone().multiplyScalar(.05)),T1.clone().add(fr.clone().multiplyScalar(.19)));zip.scale.x=1;
  const lat=v(0,0,1).applyAxisAngle(dir,giro);
  tasca.forEach((o,i)=>{o.position.copy(T0).add(dir.clone().multiplyScalar(.14)).add(fr.clone().multiplyScalar(.172)).add(lat.clone().multiplyScalar(i?.1:-.1));o.quaternion.copy(busto.quaternion)});
  const N=T1.clone().add(dir.clone().multiplyScalar(.1));tra(collo,T1,N);
  cappuccio.position.copy(T1).add(fr.clone().multiplyScalar(-.13)).add(dir.clone().multiplyScalar(.04));cappuccio.quaternion.copy(busto.quaternion);
  // testa: guarda sempre dove si va, girando dalla parte del petto (punta, coda o di traverso); in aria guarda un po' giù verso l'atterraggio
  testa.position.copy(N);testa.rotation.order='ZYX';testa.rotation.set(-.04-.18*p.aria,-mix(.12+p.traverso,PI-.12-p.traverso),-pieg*.35);
  // spalle e braccia
  const S=[T1.clone().add(lat.clone().multiplyScalar(-.21)).add(dir.clone().multiplyScalar(-.04)),T1.clone().add(lat.clone().multiplyScalar(.21)).add(dir.clone().multiplyScalar(-.04))];
  const ap=p.braccia,os=Math.sin(t*1.7)*.04;
  // il braccio dalla parte dove si va sta più avanti e più alto; con l'altro piede avanti si scambiano
  const av=[.12+.08*ap,-.38+.42*ap+os,.24+.12*ap],di=[.08,-.4+.35*ap-os,.26+.1*ap],m3=(a,b,z)=>v(mix(a[0],b[0]),mix(a[1],b[1]),z*mix(a[2],b[2]));
  const target=[S[0].clone().add(m3(av,di,-1)),S[1].clone().add(m3(di,av,1))];
  // in equilibrio sul rail le braccia si allargano e ondeggiano
  if(p.equil){const e=p.equil;target[0].add(v(0,.25+.15*e,-.1));target[1].add(v(0,.25-.15*e,.1))}
  // presa: la mano dietro va sul bordo delle punte, tra i piedi
  if(p.presa>0)for(const i of [0,1]){const z=i?1:-1,tavola=v(.17,.09,.06*z),alto=S[i].clone().add(v(.15,.25,.35*z));target[i].lerp(i?tavola.lerp(alto,sw):alto.lerp(tavola,sw),p.presa)}
  if(p.frena>0){target[0].add(v(-.05,.1,-.1).multiplyScalar(p.frena*(1-sw)));target[1].add(v(-.05,.1,.1).multiplyScalar(p.frena*sw))}
  for(let i=0;i<2;i++){const r=ik(S[i],target[i],.29,.27,v(-.4,-.5,i?.6:-.6));spalla[i].position.copy(S[i]);tra(braccio[i],S[i],r.m);gom[i].position.copy(r.m);
   const w=r.b.clone().sub(r.m).normalize();tra(avamb[i],r.m,r.b.clone().sub(w.clone().multiplyScalar(.04)));tra(polso[i],r.b.clone().sub(w.clone().multiplyScalar(.05)),r.b.clone().sub(w.clone().multiplyScalar(.01)));mano[i].position.copy(r.b).add(w.multiplyScalar(.04))}
 }
 posa(0);
 return {root,tav,corpo,P,posa}})();
