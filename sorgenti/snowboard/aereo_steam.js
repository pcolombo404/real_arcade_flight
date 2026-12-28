const ae=new THREE.Group();sc.add(ae);
// AEREO STEAMPUNK: fusoliera d'ottone con fasce di rame e muso di ferro, biplano con ali di tela e centine di legno, caldaie di rame, ciminiera che sbuffa
const METAL=(c,sp)=>new THREE.MeshPhongMaterial({color:col(c),shininess:90,specular:col(sp)});
const OTTONE=METAL(0xb8923f,0xffe2a0),RAME=METAL(0xb4652f,0xffb080),FERRO=METAL(0x3a3d42,0x9098a0),TELA=M(0xdcc9a3),LEGNO=M(0x6b4a2e),SCURO=FERRO,ROSSO=TELA,CREMA=M(0xcdb88e);
const pezzo=(geo,m,x,y,z,p=ae)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
const B=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
const cil=(a,b,l,n=12)=>{const c=new THREE.CylinderGeometry(a,b,l,n);c.rotateX(-Math.PI/2);return c};
// fusoliera: un profilo fatto ruotare attorno all'asse, colorato a fasce
{const pr=[[0,-3.25],[.3,-3.18],[.56,-2.9],[.68,-2.2],[.74,-1.2],[.74,-.2],[.68,.9],[.52,2.1],[.33,3.2],[.17,4],[0,4.3]].map(a=>new THREE.Vector2(a[0],a[1])),g=new THREE.LatheGeometry(pr,20);g.rotateX(Math.PI/2);g.scale(1,1.08,1);
 const P=g.attributes.position,K=new Float32Array(P.count*3),fe=col(0x3a3d42),ra=col(0xb4652f),ot=col(0xb8923f);for(let i=0;i<P.count;i++){const z=P.getZ(i),k=z<-2.3?fe:(((z+9)%1.15)<.16)?ra:ot;K.set([k.r,k.g,k.b],i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(K,3));g.computeVertexNormals();pezzo(g,new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,specular:col(0xffe2a0)}),0,0,0)}
// abitacolo aperto: bordo d'ottone e piccolo parabrezza
{const an=new THREE.TorusGeometry(.5,.09,8,18);an.rotateX(Math.PI/2);pezzo(an,OTTONE,0,.78,.15).scale.set(1,1,1.5)}
const vetro=pezzo(new THREE.SphereGeometry(.5,14,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhongMaterial({color:col(0x6b5a34),shininess:160,specular:0xffffff,transparent:true,opacity:.6}),0,.72,-.55);vetro.scale.set(.85,.8,.9);
// ali e piano di coda: una sagoma rastremata con le punte arrotondate, a cui si dà spessore
const sagoma=(ap,cr,ct,fr)=>{const f=new THREE.Shape();f.moveTo(0,0);f.lineTo(ap-.5,-fr);f.quadraticCurveTo(ap,-fr-.05,ap,-fr-ct*.5);f.quadraticCurveTo(ap,-fr-ct,ap-.5,-fr-ct);f.lineTo(0,-cr);f.lineTo(-ap+.5,-fr-ct);f.quadraticCurveTo(-ap,-fr-ct,-ap,-fr-ct*.5);f.quadraticCurveTo(-ap,-fr-.05,-ap+.5,-fr);
 const g=new THREE.ExtrudeGeometry(f,{depth:.1,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2,curveSegments:6});g.rotateX(Math.PI/2);return g}; // dopo la rotazione: bordo d'attacco verso -z
pezzo(sagoma(5,1.45,.85,.22),TELA,0,-.22,-1.55);                        // ala bassa
for(let x=-4;x<=4;x+=1)if(x)pezzo(B(.07,.05,1.05),LEGNO,x,-.15,-.95); // centine di legno
for(const s of [-1,1]){pezzo(B(.12,.75,.14),FERRO,s*1.3,-.75,-.8);const r=pezzo(cil(.34,.34,.18),FERRO,s*1.3,-1.13,-.8);r.rotation.y=Math.PI/2;pezzo(cil(.13,.13,.22,8),OTTONE,s*1.3,-1.13,-.8).rotation.y=Math.PI/2; // carrello con mozzi d'ottone
 pezzo(cil(.24,.24,1.9,10),RAME,s*.86,-.12,.7);pezzo(new THREE.SphereGeometry(.24,10,8),RAME,s*.86,-.12,-.25);pezzo(new THREE.SphereGeometry(.24,10,8),RAME,s*.86,-.12,1.65); // caldaie di rame sui fianchi
 pezzo(cil(.05,.05,1.3,6),OTTONE,s*.7,.25,-1.2)}                                                                                                       // tubi
pezzo(B(.1,.45,.1),FERRO,0,-.75,-2.5);pezzo(cil(.25,.25,.16),FERRO,0,-1.18,-2.5).rotation.y=Math.PI/2;
// ciminiera, con gli sbuffi di vapore
const cim=pezzo(new THREE.CylinderGeometry(.2,.26,1.3,10),FERRO,0,1.05,-2.1);cim.rotation.x=.35;pezzo(new THREE.TorusGeometry(.22,.05,6,12),OTTONE,0,1.62,-1.9).rotation.x=Math.PI/2-.35;
const ingr=[];for(const s of [-1,1]){const g=new THREE.Group();g.position.set(s*.78,.2,-1.9);g.rotation.z=Math.PI/2;ae.add(g);const c=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.1,10),OTTONE);c.castShadow=true;g.add(c);for(let a=0;a<10;a++){const d=new THREE.Mesh(new THREE.BoxGeometry(.13,.1,.13),OTTONE);d.position.set(Math.cos(a*.628)*.46,0,Math.sin(a*.628)*.46);d.rotation.y=-a*.628;g.add(d)}ingr.push(g)} // ingranaggi che girano
const NV=14,vapore=[];for(let i=0;i<NV;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));m.frustumCulled=false;sc.add(m);vapore.push({m,e:9,v:V3()})}
let tVap=2,iVap=0,nVap=0,tSc=0;
const cerniera=(x,y,z,geo,m)=>{const h=new THREE.Group();h.position.set(x,y,z);ae.add(h);geo.translate(0,0,geo.parameters.depth/2);const o=new THREE.Mesh(geo,m);o.castShadow=true;h.add(o);return h};
const alS=cerniera(-3.4,-.27,-.62,B(1.9,.09,.36),CREMA),alD=cerniera(3.4,-.27,-.62,B(1.9,.09,.36),CREMA);
pezzo(sagoma(1.9,.85,.5,.12),ROSSO,0,.2,3.05);const eq=cerniera(0,.12,3.85,B(3.5,.1,.56),CREMA);
const dv=new THREE.Shape();dv.moveTo(0,0);dv.lineTo(1.5,0);dv.lineTo(1.5,1.6);dv.lineTo(.95,1.6);
const dg=new THREE.ExtrudeGeometry(dv,{depth:.12,bevelEnabled:false});dg.rotateY(-Math.PI/2);pezzo(dg,TELA,.06,.1,2.75);pezzo(B(.16,1.75,.1),LEGNO,0,.95,2.82).rotation.x=-.53;
const tim=cerniera(0,.9,4.25,B(.1,1.6,.5),CREMA);
const eli=new THREE.Group();eli.position.set(0,0,-3.15);ae.add(eli);const og=new THREE.ConeGeometry(.3,.6,10);og.rotateX(-Math.PI/2);pezzo(og,OTTONE,0,0,-.15,eli);
pezzo(B(.2,3,.07),LEGNO,0,0,0,eli);
const disco=pezzo(new THREE.CircleGeometry(1.5,24),new THREE.MeshBasicMaterial({color:0x26343f,transparent:true,opacity:.13,side:2,depthWrite:false}),0,0,-3.17);disco.castShadow=false;
const MOD={steam:{g:ae,eli,alS,alD,eq,tim}};
let scelto='steam';
