// ===================== IL VILLAGGIO MEDIEVALE (prova a parte) =====================
// Dopo l'atterraggio arriva il mago, un colpo di bacchetta e l'aereo diventa piccolo. Poi si vola per la stradina del villaggio:
// tre case la sbarrano e si passa DENTRO, entrando dalla finestra con le persiane aperte e uscendo dalla porta (o al contrario).
// Il villaggio è fatto coi pezzi del Medieval Village MegaKit di Quaternius (CC0). Le misure del kit sono in metri veri;
// il mondo è il kit ingrandito VS volte, così l'aereo resta delle sue misure (10 m di apertura) e sembra piccolo come un passero.
const VS=26;               // un metro del kit = 26 metri del mondo: la finestra larga 95 cm diventa 25 m, l'aereo mini ne fa 8
const MINI=.8;             // scala dell'aereo rimpicciolito
const VEL=60,VMIN=45,VMAX=75; // velocità dell'aereo mini, m/s del mondo: la stessa del resto del gioco (paolo, 2026-12-26)
const SOFFITTO=6.5*VS;
const PRATO=12;           // dove si ferma l'aereo dopo l'atterraggio, metri del kit davanti al villaggio     // sopra i tetti c'è l'incantesimo del mago: non si passa
const $=id=>document.getElementById(id);
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const col=c=>new THREE.Color(c).convertSRGBToLinear();
const M=c=>new THREE.MeshLambertMaterial({color:col(c)});
const h2=(i,j)=>{let n=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const TEL=matchMedia('(pointer:coarse)').matches;

// ---------- RENDERER, CIELO, LUCE ----------
const ren=new THREE.WebGLRenderer({antialias:!TEL,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio,TEL?1.5:2));ren.setSize(innerWidth,innerHeight);
ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.92;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(ren.domElement);
const sc=new THREE.Scene();
const cielo=(()=>{const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#3d7fd0');q.addColorStop(.5,'#8fc0ec');q.addColorStop(1,'#e8f1f4');g.fillStyle=q;g.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
sc.background=cielo;
{const es=new THREE.Scene(),m=new THREE.Mesh(new THREE.SphereGeometry(100,32,16),new THREE.MeshBasicMaterial({map:cielo,side:THREE.BackSide}));es.add(m);const gr=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshBasicMaterial({color:0x4c6a34}));gr.rotation.x=-Math.PI/2;gr.position.y=-2;es.add(gr);
 sc.environment=new THREE.PMREMGenerator(ren).fromScene(es,.02).texture}
for(const m of MEDMAT)if(m.isMeshStandardMaterial)m.envMapIntensity=.7;
sc.add(new THREE.HemisphereLight(col(0xcfe2ff),col(0x5d5a3c),.75));
const sole=new THREE.DirectionalLight(col(0xfff0d8),2.4);sole.castShadow=true;sole.shadow.mapSize.set(TEL?1024:2048,TEL?1024:2048);{const k=sole.shadow.camera;k.left=k.bottom=-420;k.right=k.top=420;k.near=10;k.far=2400}
sole.shadow.bias=-.0006;sole.shadow.normalBias=.6;sc.add(sole);sc.add(sole.target);
const SOLE=V3(-.45,.8,.4).normalize();
sc.fog=new THREE.Fog(col(0xcfe0ee),900,5200);
const cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.3,9000);
addEventListener('resize',()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});

// un puntino tondo e sfumato per scintille e stelline
const PUNTO=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.7)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
// ---------- IL VILLAGGIO ----------
// Coordinate del kit: la strada va verso -z, larga 6 m tra le facciate (x da -3 a 3). Si entra nel villaggio a z=0.
const PZ={},URTI_BOX=[],INTERNI=[],LUCI=[];
const H=3.12; // altezza di un piano del kit
// mette un pezzo del kit nel mondo: posizione in metri del kit, rotazione attorno a y
const metti=(nm,x,y,z,ry=0,sx=1)=>medMetti(PZ,nm,x*VS,y*VS,z*VS,ry,VS,sx);
// scatola che urta, in metri del kit (x0,x1,y0,y1,z0,z1)
const muro=(x0,x1,y0,y1,z0,z1)=>URTI_BOX.push([Math.min(x0,x1)*VS,Math.max(x0,x1)*VS,y0*VS,y1*VS,Math.min(z0,z1)*VS,Math.max(z0,z1)*VS]);
// una casa nel suo riferimento: larga W (x locale), profonda D (z locale), la facciata davanti guarda +z locale.
// T trasforma (x,z) locali in coordinate del kit; ry è la rotazione della casa.
function casaT(cx,cz,ry){const c=Math.cos(ry),s=Math.sin(ry);return (x,z)=>[cx+x*c+z*s,cz-x*s+z*c]}
const TETTI={'4x4':1,'4x6':1,'6x6':1,'6x8':1,'6x10':1,'8x8':1,'8x10':1};
// facce: per ogni lato (0 davanti, 1 destra, 2 dietro, 3 sinistra) e piano, la lista dei moduli: 'f' finestra, 'p' porta, 'm' muro, 'g' graticcio, 'F' finestra aperta, 'P' porta aperta, 'v' vuoto
function casa(o){const {cx,cz,ry,W,D,piani,seme}=o,T=casaT(cx,cz,ry),r=k=>h2(seme*7+k,seme*13+k*3);
 const intonaco=o.intonaco!==undefined?o.intonaco:r(1)>.35; // piani alti a intonaco col graticcio, o tutti di pietra
 const lati=[[W,D/2,0],[D,W/2,Math.PI/2],[W,-D/2,Math.PI],[D,-W/2,-Math.PI/2]]; // lunghezza del lato, distanza dal centro, rotazione locale
 for(let l=0;l<4;l++){const [Ln,dist,rl]=lati[l],n=Ln/2;
  for(let p=0;p<piani;p++)for(let i=0;i<n;i++){
   const u=-Ln/2+1+2*i; // centro del modulo lungo il lato
   // posizione locale del modulo: sul lato l, a distanza dist, spostato di u lungo il lato
   const lx=l===0?u:l===2?-u:dist,lz=l===0||l===2?dist:l===1?-u:u;
   const [x,z]=T(lx,lz),rot=ry+rl,y=p*H;
   let tipo=(o.facce&&o.facce[l]&&o.facce[l][p]&&o.facce[l][p][i])||null;
   if(!tipo){const q=r(100+l*31+p*7+i);tipo=p===0?(l===0&&i===Math.floor(n/2)&&o.porta!==false?'p':q<.45?'f':'m'):(q<.55?'f':q<.75&&intonaco?'g':'m')}
   const pietra=p===0||!intonaco,base=pietra?'Wall_UnevenBrick':'Wall_Plaster';
   if(tipo==='f'||tipo==='F'){metti(base+'_Window_'+(r(200+i+p)<.7||tipo==='F'?'Wide_Round':'Thin_Round'),x,y,z,rot);
    const largo=r(200+i+p)<.7||tipo==='F';
    if(tipo==='F'){metti('WindowShutters_Wide_Round_Open',x,y,z,rot)}
    else{metti(largo?'Window_Wide_Round1':'Window_Thin_Round1',x,y,z,rot);const q=r(300+i+p*5+l);if(q<.5)metti(largo?'WindowShutters_Wide_Round_Open':'WindowShutters_Thin_Round_Open',x,y,z,rot);else if(q<.65)metti(largo?'WindowShutters_Wide_Round_Closed':'WindowShutters_Thin_Round_Closed',x,y,z,rot)}}
   else if(tipo==='p'||tipo==='P'){metti(base+'_Door_Round',x,y,z,rot);
    if(tipo==='p')metti(r(400+i)<.5?'Door_4_Round':'Door_8_Round',x-.55*Math.cos(rot),y,z+.55*Math.sin(rot),rot);
   } // la porta da cui si passa è senza battente: spalancata
   else if(tipo==='g')metti('Wall_Plaster_WoodGrid',x,y,z,rot);
   else if(tipo!=='v')metti(pietra?(p===0?'Wall_UnevenBrick_Straight':'Wall_UnevenBrick_Straight'):(p===1?'Wall_Plaster_Straight_Base':'Wall_Plaster_Straight'),x,y,z,rot);
   // edera su qualche muro della casa
   if(!o.vuota&&p===piani-1&&r(500+l*9+i)<.12)metti(r(600+i)<.5?'Prop_Vine1':'Prop_Vine2',x,y+H*.85,z,rot);
  }
  // spigoli: pietra al pianterreno, travi di legno sopra
  for(let p=0;p<piani;p++){const [x,z]=T(l===0||l===1?W/2:-W/2,l===0||l===3?D/2:-D/2);metti(p===0||!intonaco?'Corner_Exterior_Brick':'Corner_Exterior_Wood',x,p*H,z,ry+rl+Math.PI/4*0)}
 }
 // tetto a capanna: colmo lungo z locale, i due timpani davanti e dietro
 const ht=piani*H,k=W+'x'+D;
 if(TETTI[k]){const [x,z]=T(0,0);metti('Roof_RoundTiles_'+k,x,ht,z,ry);for(const s of [1,-1]){const [a,b]=T(0,s*D/2);metti('Roof_Front_Brick'+W,a,ht,b,ry+(s<0?Math.PI:0))}
  if(!o.vuota&&r(700)<.7){const [a,b]=T(W*.22,D*(r(701)-.5)*.6);metti(r(702)<.5?'Prop_Chimney':'Prop_Chimney2',a,ht+W*.3,b,ry)}}
 // urti: il corpo della casa (se non è da attraversare) e il tetto a gradini
 const box=(lx0,lx1,y0,y1,lz0,lz1)=>{const [a,b]=T(lx0,lz0),[c,d]=T(lx1,lz1);muro(a,c,y0,y1,b,d)};
 if(!o.vuota){box(-W/2,W/2,0,ht,-D/2,D/2);INTERNI.push([T,W,D,ht])}
 for(let i=0;i<4;i++){const f=(i+1)/4;box(-W/2*(1-f*.85)-.3,W/2*(1-f*.85)+.3,ht-.6+i*W*.17,ht+(i+1)*W*.17,-D/2-.3,D/2+.3)}
 return T}

// ---------- LA PIANTA DEL VILLAGGIO ----------
// Il villaggio è su una griglia di caselle da 2 m (la casella k copre da 2k-1 a 2k+1). Vicoli larghi 3 caselle (6 m) e piazzette da 7x7
// (14 m) sono "aperti"; tutto intorno, fino a 5 caselle dai vicoli, si costruisce: le case si incastrano da sole lungo i bordi,
// con la facciata sul vicolo o sulla piazza. Il giro: dal prato a sud, piazza del pozzo, a ovest piazza del mercato, giù a sud,
// piazza dell'albero, poi a est fino alla piazza grande dove finisce.
const APERTO=new Map(),USATO=new Map(),key=(i,j)=>i+','+j;
const rett=(i0,i1,j0,j1,tipo)=>{for(let i=Math.min(i0,i1);i<=Math.max(i0,i1);i++)for(let j=Math.min(j0,j1);j<=Math.max(j0,j1);j++)APERTO.set(key(i,j),tipo)};
rett(-1,1,0,-12,'v');           // vicolo dall'ingresso
rett(-3,3,-13,-19,'p');         // piazza del pozzo
rett(-4,-16,-15,-17,'v');       // vicolo verso ovest
rett(-23,-17,-13,-19,'p');      // piazza del mercato
rett(-21,-19,-20,-34,'v');      // vicolo verso sud
rett(-23,-17,-35,-41,'p');      // piazza dell'albero
rett(-16,-4,-37,-39,'v');       // vicolo verso est
rett(-3,5,-35,-43,'p');         // piazza grande, la fine
// il giro, per il pilota automatico, le ripartenze e gli avvisi: punti in metri del kit [x, y, z]
const GIRO=[[0,1.85,2],[0,1.85,-24],[0,3.1,-32],[-8,1.85,-32],[-32,1.85,-32],[-40,1.85,-32],[-40,1.85,-40],[-40,1.85,-45.5],[-40,1.85,-68],[-40,1.85,-76],[-32,1.85,-76],[-8,1.85,-76],[2,1.85,-78]];
// le case da attraversare: in quale vicolo, la facciata davanti (in metri lungo il vicolo), la direzione di marcia, il tipo
const ATTRAVERSO=[{x:-14,z:-32,dir:[-1,0],tipo:'dritta'},{x:-40,z:-54,dir:[0,-1],tipo:'scendi'},{x:-26,z:-76,dir:[1,0],tipo:'sali'}];
const VOLTONE={x:-40,z:-40.5,dir:[0,-1]}; // una casa costruita sopra il vicolo: si passa sotto
const fra=(a,b,x)=>x>=Math.min(a,b)-1e-9&&x<=Math.max(a,b)+1e-9;
// dove si può costruire: caselle non aperte entro 5 caselle da una aperta
const TERRA=new Set();for(const k of APERTO.keys()){const [i,j]=k.split(',').map(Number);for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){const kk=key(i+a,j+b);if(!APERTO.has(kk))TERRA.add(kk)}}
// le case attorno all'ingresso stanno solo a nord del prato (j<=0)
for(const k of [...TERRA]){const j=+k.split(',')[1];if(j>0)TERRA.delete(k)}
const libera=(i,j)=>TERRA.has(key(i,j))&&!USATO.has(key(i,j));
const MIS={4:[8,10],3:[6,8,10],2:[4,6]}; // larghezza in caselle -> profondità in metri possibili (tetti che ci sono nel kit)
let nCasa=0;
// impacchetta le case lungo i bordi: per ogni casella aperta con terra accanto, prova una casa larga W caselle e profonda D
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
function impacchetta(){const ap=[...APERTO.keys()].map(k=>k.split(',').map(Number));
 for(const [di,dj] of DIRS){ // dir = dal vicolo verso la casa
  // caselle di bordo in questa direzione, in ordine lungo il bordo
  const bordo=ap.filter(([i,j])=>TERRA.has(key(i+di,j+dj))).sort((a,b)=>di?(a[0]*di-b[0]*di)||(a[1]-b[1]):(a[1]*dj-b[1]*dj)||(a[0]-b[0]));
  for(const [i,j] of bordo){const i0=i+di,j0=j+dj;if(!libera(i0,j0))continue;
   const ux=dj?1:0,uz=di?1:0; // direzione lungo il bordo
   const scelte=[4,3,2].sort((a,b)=>h2(nCasa*3+a,i0*7+j0)-h2(nCasa*3+b,i0*7+j0));let fatta=false;
   for(const W of scelte){for(const Dm of [...MIS[W]].sort((a,b)=>h2(a+nCasa,j0)-h2(b+nCasa,i0))){const Dc=Dm/2;let ok=true;
     for(let a=0;a<W&&ok;a++)for(let b=0;b<Dc&&ok;b++){const ci=i0+ux*a+di*b,cj=j0+uz*a+dj*b;if(!libera(ci,cj))ok=false;
      if(b===0&&!APERTO.has(key(ci-di,cj-dj)))ok=false} // tutta la facciata deve guardare il vicolo
     if(!ok)continue;
     for(let a=0;a<W;a++)for(let b=0;b<Dc;b++)USATO.set(key(i0+ux*a+di*b,j0+uz*a+dj*b),nCasa);
     // centro e rotazione: la facciata (z locale +) guarda verso -dir
     const cx=2*(i0+ux*(W-1)/2+di*(Dc-1)/2),cz=2*(j0+uz*(W-1)/2+dj*(Dc-1)/2),ry=Math.atan2(-di,-dj);
     casa({cx,cz,ry,W:W*2,D:Dm,piani:2+(h2(nCasa,5)<.4?1:0),seme:nCasa+11});nCasa++;fatta=true;break}if(fatta)break}
   if(!fatta){USATO.set(key(i0,j0),-1);muretto(2*i0,2*j0,Math.atan2(-di,-dj))}}}}
// dove non entra una casa: un pezzo di muro di pietra alto due piani, con l'edera
function muretto(x,z,ry){for(let p=0;p<2;p++){metti('Wall_UnevenBrick_Straight',x+Math.sin(ry),p*H,z+Math.cos(ry),ry);metti('Wall_UnevenBrick_Straight',x-Math.sin(ry),p*H,z-Math.cos(ry),ry+Math.PI)}
 metti('Prop_Vine1',x+Math.sin(ry)*1.02,2*H*.9,z+Math.cos(ry)*1.02,ry);muro(x-1,x+1,0,2*H+.3,z-1,z+1)}

// la casa da attraversare: larga quanto il vicolo (6 m), profonda 10, due piani. Facciata davanti verso chi arriva.
const CASE=[];
function casaDaAttraversare(c,seme){const D=10,W=6,[dx,dz]=c.dir,cx=c.x+dx*D/2,cz=c.z+dz*D/2,ry=Math.atan2(-dx,-dz),T=casaT(cx,cz,ry),tipo=c.tipo;
 const fr=[['f','m','f'],['f','m','f']],bk=[['f','m','f'],['f','m','f']];
 if(tipo==='dritta'){fr[1][1]='F';bk[1][1]='F'}
 if(tipo==='scendi'){fr[1][1]='F';bk[0][1]='P'}
 if(tipo==='sali'){fr[0][1]='P';bk[1][1]='F'}
 casa({cx,cz,ry,W,D,piani:2,seme,vuota:true,intonaco:true,facce:[fr,[['m','m','m','m','m'],['m','f','m','f','m']],bk,[['m','m','m','m','m'],['m','f','m','f','m']]]});
 const box=(x0,x1,y0,y1,z0,z1)=>{const [a,b]=T(x0,z0),[e,f]=T(x1,z1);muro(a,e,y0,y1,b,f)};
 const t=.34,zF=D/2,zB=-D/2;
 // urti dei muri davanti e dietro, modulo per modulo, lasciando libere le aperture (misurate sui pezzi del kit)
 for(const [lato,z0] of [[0,zF],[2,zB]])for(let p=0;p<2;p++)for(let i=0;i<3;i++){const x=-2+2*i,y=p*H,f=lato===0?fr[p][i]:bk[p][2-i],zz=lato===0?[z0-t,z0+.12]:[z0-.12,z0+t];
  // urti un po' più larghi del buco vero: a tutta velocità si passa se si è dentro la cornice (la punta dell'ala può sfiorarla)
  if(f==='F'){box(x-1,x-.62,y,y+H,...zz);box(x+.62,x+1,y,y+H,...zz);box(x-.62,x+.62,y,y+.95,...zz);box(x-.62,x+.62,y+2.75,y+H,...zz)}
  else if(f==='P'){box(x-1,x-.7,y,y+H,...zz);box(x+.68,x+1,y,y+H,...zz);box(x-.7,x+.68,y+2.45,y+H,...zz)}
  else box(x-1,x+1,y,y+H,...zz)}
 for(const s of [-1,1])box(s*3-s*t,s*3+s*.12,0,2*H,zB,zF);
 // pavimento del primo piano: tutto (dritta), solo davanti (scendi: buco dietro), solo dietro (sali)
 for(let ix=-2;ix<=2;ix+=2)for(let iz=0;iz<5;iz++){const z=zF-1-2*iz,[x,zz]=T(ix,z);
  if(!(tipo==='scendi'&&iz>=1)&&!(tipo==='sali'&&iz<4)){metti('Floor_WoodDark',x,H,zz,ry);metti('Floor_WoodDark',x,H-.02,zz,ry)}
  metti('Floor_Brick',x,.016,zz,ry);metti('Floor_WoodLight',x,2*H-.03,zz,ry)}
 if(tipo==='dritta')box(-3,3,H-.25,H+.05,zB,zF);else if(tipo==='scendi')box(-3,3,H-.25,H+.05,zF-2,zF);else box(-3,3,H-.25,H+.05,zB,zB+2);
 // arredi lontani dal passaggio: scala lungo il muro di sinistra, casse a destra, un arco di legno al pianterreno
 {const [x,z]=T(-2.1,zF-1.6);metti('Stair_Interior_Solid',x,0,z,ry);box(-3,-1.25,0,H,zF-6.3,zF-1.6)}
 for(const [a,b,y,r] of [[2.2,zF-2.2,0,.3],[2.3,zF-3.4,0,.1],[2.25,zF-2.8,1.06,.7]]){const [x,z]=T(a,b);metti('Prop_Crate',x,y,z,ry+r)}box(1.6,3,0,2.12,zF-4,zF-1.6);
 
 {const [x,z]=T(0,0),L=new THREE.PointLight(col(0xffb35a),2.2,9*VS,1.6);L.position.set(x*VS,1.9*VS,z*VS);sc.add(L);LUCI.push(L)}
 // le tappe dentro la casa: [x, y, z, è un'apertura]
 const tp=tipo==='dritta'?[[zF,H+1.85,1],[zB,H+1.85,1]]:tipo==='scendi'?[[zF,H+1.85,1],[zF-2.4,H+.95,0],[zB,1.25,1]]:[[zF,1.25,1],[zB+2.4,H+.95,0],[zB,H+1.85,1]];
 const wp=tp.map(([z,y,ap])=>{const [x,zz]=T(0,z);return [x,y,zz,ap]});
 CASE.push({tipo,wp,dir:c.dir,num:CASE.length+1})}
// il voltone: una casa sopra il vicolo, aperta sotto; si passa sotto il primo piano
function voltone(v){const D=4,W=6,[dx,dz]=v.dir,cx=v.x+dx*D/2,cz=v.z+dz*D/2,ry=Math.atan2(-dx,-dz),T=casaT(cx,cz,ry);
 const vv=['v','v','v'],sv=['v','v'];casa({cx,cz,ry,W,D,piani:3,seme:91,vuota:true,intonaco:true,facce:[[vv,['f','g','f'],['f','m','f']],[sv,['m','m'],['m','m']],[vv,['f','g','f'],['m','f','m']],[sv,['m','m'],['m','m']]]});
 for(let ix=-2;ix<=2;ix+=2)for(let iz=-1;iz<=1;iz+=2){const [x,z]=T(ix,iz);metti('Floor_WoodDark',x,H-.02,z,ry+Math.PI)}
 const box=(x0,x1,y0,y1,z0,z1)=>{const [a,b]=T(x0,z0),[e,f]=T(x1,z1);muro(a,e,y0,y1,b,f)};box(-3,3,H-.2,3*H,-D/2,D/2);
 for(const s of [-1,1])for(const q of [-1,1]){const [x,z]=T(s*2.85,q*1.85);metti('Prop_Support',x,0,z,ry+(s<0?Math.PI:0))}
 {const [x,z]=T(0,0),b=new THREE.Mesh(new THREE.BoxGeometry((W-.65)*VS,(2*H-.1)*VS,(D-.65)*VS),new THREE.MeshLambertMaterial({color:col(0x2a1d14),emissive:col(0x1a0d05)}));b.position.set(x*VS,2*H*VS,z*VS);b.rotation.y=ry;sc.add(b)}}

for(const c of ATTRAVERSO)casaDaAttraversare(c,CASE.length*17+5);
voltone(VOLTONE);
// le caselle occupate dalle case da attraversare e dal voltone non sono terra da costruire (sono "aperte", stanno nel vicolo)
impacchetta();
// i ciottoli su tutte le caselle aperte; nelle piazze un bordo di pietra al posto dei ciottoli sotto le case
const SOTTO=ATTRAVERSO.map(c=>[c.x,c.z,c.dir,10]);
const coperta=(x,z)=>SOTTO.some(([a,b,[dx,dz],D])=>{const u=(x-a)*dx+(z-b)*dz,w=Math.abs((x-a)*dz-(z-b)*dx);return u>0&&u<D&&w<3});
for(const [k,t] of APERTO){const [i,j]=k.split(',').map(Number);if(t==='v'&&(i+j)%1===0&&coperta(2*i,2*j))continue;metti(t==='p'?'Floor_Brick':'Floor_UnevenBrick',2*i,.01,2*j,(i+j)%2?0:Math.PI/2)}
for(let z=3;z<40;z+=2)for(let x=-1;x<=1;x+=2)metti('Floor_UnevenBrick',x,.005,z,0);
// la piazza del pozzo: una vasca tonda di pietra con la colonna e l'acqua
const PIETRA=new THREE.MeshStandardMaterial({map:MEDTX.RockTrim,normalMap:MEDTX.RockTrimN,roughness:.9});
{const g=new THREE.Group(),v=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.8,.75,28,1,true),PIETRA);v.position.y=.37;g.add(v);
 const o=new THREE.Mesh(new THREE.TorusGeometry(1.72,.12,8,32),PIETRA);o.rotation.x=Math.PI/2;o.position.y=.75;g.add(o);
 const a=new THREE.Mesh(new THREE.CircleGeometry(1.68,28),new THREE.MeshStandardMaterial({color:col(0x3d86b8),roughness:.15,metalness:.1}));a.rotation.x=-Math.PI/2;a.position.y=.6;g.add(a);
 const c=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,1.8,12),PIETRA);c.position.y=1.3;g.add(c);const t=new THREE.Mesh(new THREE.CylinderGeometry(.6,.25,.3,16),PIETRA);t.position.y=2.25;g.add(t);
 g.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});g.position.set(0,0,-32*VS);g.scale.setScalar(VS);sc.add(g);muro(-1.8,1.8,0,.8,-33.8,-30.2);muro(-.6,.6,0,2.45,-32.6,-31.4)}
// la piazza del mercato: banchi con il tetto di tela, casse e il carro
{const tele=[0xc0392b,0xe0b040,0x3f7fbf,0x6a9a3a];
 const banco=(x,z,ry,k)=>{const g=new THREE.Group(),L=new THREE.MeshStandardMaterial({map:MEDTX.WoodTrim,roughness:.8});
  const pi=new THREE.Mesh(new THREE.BoxGeometry(2.4,.9,1.1),L);pi.position.y=.45;g.add(pi);for(const sx of [-1.1,1.1])for(const sz of [-.5,.5]){const p=new THREE.Mesh(new THREE.BoxGeometry(.08,2.2,.08),L);p.position.set(sx,1.1,sz);g.add(p)}
  const te=new THREE.Mesh(new THREE.BoxGeometry(2.7,.06,1.6),new THREE.MeshLambertMaterial({color:col(tele[k%4])}));te.position.y=2.25;te.rotation.x=.18;g.add(te);
  for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),M([0xd04020,0xf0a030,0x80b040,0xe8d070][(i+k)%4]));f.position.set(-.9+i*.45,.98,(h2(i,k)-.5)*.5);g.add(f)}
  g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});g.position.set(x*VS,0,z*VS);g.rotation.y=ry;g.scale.setScalar(VS);sc.add(g);
  const c=Math.abs(Math.cos(ry))>.5;muro(x-(c?1.35:.8),x+(c?1.35:.8),0,2.35,z-(c?.8:1.35),z+(c?.8:1.35))};
 banco(-36.5,-27.5,0,0);banco(-43.5,-27.5,0,1);banco(-44.5,-36.5,Math.PI/2,2);banco(-35.5,-36.6,Math.PI,3);
 metti('Prop_Wagon',-45,0,-31,0);muro(-46,-44,0,1.6,-34.2,-30.1);metti('Prop_Crate',-35,0,-30.5,.2);metti('Prop_Crate',-35.2,1.06,-30.4,.6);muro(-35.6,-34.4,0,2.15,-31.1,-29.9)}
// la piazza grande: casse e carro, e la fine con una bandiera
metti('Prop_Wagon',3.5,0,-38,Math.PI*.6);muro(1.5,5.5,0,1.6,-40,-36);

// carro, casse e staccionate davanti al villaggio; il palo della porta del villaggio
metti('Prop_Wagon',-7,0,6,.4);metti('Prop_Crate',-6,0,9.5,.3);metti('Prop_Crate',-6.4,0,10.7,.9);metti('Prop_Crate',8,0,4,.2);
for(let z=4;z<26;z+=2.05){metti('Prop_WoodenFence_Single',-4,0,z,Math.PI/2);if(z>PRATO+5)metti('Prop_WoodenFence_Single',4,0,z,Math.PI/2)} // a destra, vicino al mago, la staccionata non c'è: l'aereo mini parte da lì
// interni bui delle case piene: dietro i vetri non si vede il vuoto
{const g=new THREE.BoxGeometry(1,1,1),m=new THREE.MeshLambertMaterial({color:col(0x2a1d14),emissive:col(0x1a0d05)});
 const im=new THREE.InstancedMesh(g,m,INTERNI.length),q=new THREE.Matrix4(),R=new THREE.Matrix4(),Sm=new THREE.Matrix4();
 INTERNI.forEach(([T,W,D,ht],i)=>{const [x,z]=T(0,0),[a,b]=T(1,0);const ry=Math.atan2(-(b-z),a-x);R.makeRotationY(ry);Sm.makeScale((W-.65)*VS,(ht-.1)*VS,(D-.65)*VS);q.makeTranslation(x*VS,ht/2*VS,z*VS).multiply(R).multiply(Sm);im.setMatrixAt(i,q)});sc.add(im)}
medCostruisci(sc,PZ);
// prato con l'erba a chiazze
{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#5e8a3a';g.fillRect(0,0,256,256);for(let i=0;i<900;i++){g.fillStyle=`hsla(${80+h2(i,1)*30},${40+h2(i,2)*25}%,${30+h2(i,3)*22}%,.5)`;g.beginPath();g.arc(h2(i,4)*256,h2(i,5)*256,2+h2(i,6)*7,0,7);g.fill()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(60,60);t.encoding=THREE.sRGBEncoding;
 const pr=new THREE.Mesh(new THREE.PlaneGeometry(20000,20000),new THREE.MeshLambertMaterial({map:t}));pr.rotation.x=-Math.PI/2;pr.receiveShadow=true;sc.add(pr)}
// alberi tondi e colline intorno, nello stile illustrato
{const tr=M(0x5a4030),fo=[M(0x4f7d33),M(0x5f8f3a),M(0x3f6b2c)];
 const albero=(x,z,q)=>{const g=new THREE.Group(),t=new THREE.Mesh(new THREE.CylinderGeometry(.18*q,.28*q,3*q,7),tr);t.position.y=1.5*q;t.castShadow=true;g.add(t);
  for(let i=0;i<7;i++){const r=(1.1+h2(x*9+i,z)*1)*q,b=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),fo[i%3]);b.position.set((h2(i,x)-.5)*2.6*q,(3.6+h2(i+3,z)*2.2)*q,(h2(i+7,x)-.5)*2.6*q);b.castShadow=true;g.add(b)}
  g.position.set(x*VS,0,z*VS);g.scale.setScalar(VS);sc.add(g)};
 for(let i=0;i<26;i++){const s=i%2?1:-1,z=38-i*1.5,x=s*(10+h2(i,4)*12);albero(x,z,.8+h2(i,8)*.6)}
 for(let i=0;i<50;i++){const s=i%2?1:-1,z=-h2(i,1)*110,x=s>0?20+h2(i,2)*14:-58-h2(i,2)*14;albero(x,z,1+h2(i,3)*.7)}for(let i=0;i<20;i++)albero(-50+h2(i,4)*70,-96-h2(i,5)*14,1+h2(i,6)*.6);
 // l'albero della piazza
 albero(-44.5,-80.5,1.1);muro(-45,-44,0,3.4,-81,-80);muro(-47,-42,3.6,7,-83,-78);
 const coll=new THREE.MeshLambertMaterial({color:col(0x6a9448)});for(let i=0;i<14;i++){const a=i/14*Math.PI*2,R=(180+h2(i,5)*80)*VS,m=new THREE.Mesh(new THREE.SphereGeometry((50+h2(i,6)*40)*VS,24,12),coll);m.position.set(Math.cos(a)*R,-20*VS,Math.sin(a)*R-60*VS);m.scale.y=.45;sc.add(m)}}
// l'incantesimo sopra i tetti: scintille che brillano piano, si vedono solo da vicino
const AP=[...APERTO.keys()].map(k=>k.split(',').map(Number)),NSC=900,scP=new Float32Array(NSC*3);for(let i=0;i<NSC;i++){const [a,b]=AP[Math.floor(h2(i,9)*AP.length)];scP[i*3]=(2*a+(h2(i,1)-.5)*2)*VS;scP[i*3+1]=SOFFITTO+(h2(i,2)-.3)*.6*VS;scP[i*3+2]=(2*b+(h2(i,3)-.5)*2)*VS}
const scG=new THREE.BufferGeometry();scG.setAttribute('position',new THREE.BufferAttribute(scP,3));
const scintille=new THREE.Points(scG,new THREE.PointsMaterial({map:PUNTO,color:0xd9b8ff,size:6,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));sc.add(scintille);

// ---------- IL MAGO ----------
// tunica blu stellata, cappello a punta, barba bianca, bacchetta con la stella. In metri del kit (alto 1,9 m), poi ingrandito.
const mago=new THREE.Group();{const BL=M(0x2b3f8f),BL2=M(0x3550a8),PEL=M(0xf0c8a0),BAR=M(0xf4f2ee),ORO=new THREE.MeshPhongMaterial({color:col(0xe8c050),emissive:col(0x553300),shininess:80});
 const p=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;mago.add(o);return o};
 p(new THREE.ConeGeometry(.42,1.25,16,1,true),BL,0,.62,0);p(new THREE.CylinderGeometry(.2,.3,.35,12),BL2,0,1.25,0);
 p(new THREE.SphereGeometry(.16,14,10),PEL,0,1.52,0);const b=p(new THREE.ConeGeometry(.14,.46,10),BAR,0,1.2,.1);b.rotation.x=Math.PI;p(new THREE.SphereGeometry(.035,8,6),PEL,0,1.5,.16);for(const sx of [-1,1]){const ba=p(new THREE.SphereGeometry(.05,8,6),BAR,sx*.06,1.44,.12);ba.scale.set(1.4,.6,.8)}
 p(new THREE.SphereGeometry(.035,6,4),M(0x202020),-.06,1.56,.14);p(new THREE.SphereGeometry(.035,6,4),M(0x202020),.06,1.56,.14);
 p(new THREE.CylinderGeometry(.34,.34,.03,20),BL,0,1.63,0);const ca=p(new THREE.ConeGeometry(.2,.62,16),BL,0,1.95,0);ca.rotation.z=.12;
 for(let i=0;i<9;i++){const s=p(new THREE.OctahedronGeometry(.035),ORO,Math.cos(i*2.4)*.32,.3+i*.11,Math.sin(i*2.4)*.32);s.scale.y=1.6}
 for(let i=0;i<4;i++)p(new THREE.OctahedronGeometry(.03),ORO,Math.cos(i*1.6)*.13,1.82+i*.08,Math.sin(i*1.6)*.13);
 // braccio con la bacchetta: gruppo con la spalla per perno
 const br=new THREE.Group();br.position.set(.26,1.3,0);mago.add(br);const m1=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.5,8),BL2);m1.position.y=-.22;m1.castShadow=true;br.add(m1);
 const ma=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),PEL);ma.position.y=-.48;br.add(ma);const ba=new THREE.Mesh(new THREE.CylinderGeometry(.012,.018,.5,6),M(0x3a2414));ba.position.set(0,-.5,.22);ba.rotation.x=Math.PI/2;br.add(ba);
 const st=new THREE.Mesh(new THREE.OctahedronGeometry(.05),new THREE.MeshBasicMaterial({color:0xfff2a8}));st.position.set(0,-.5,.48);br.add(st);mago.userData={br,st}}
mago.scale.setScalar(VS);mago.visible=false;sc.add(mago);

// ---------- L'AEREO ----------
