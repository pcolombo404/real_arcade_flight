// ---------- IL GIOCO: discesa, salti, rail, trick, punti ----------
// Comandi (gli stessi della cloche del telefono):
//  cloche a destra/sinistra = curvi (sulla neve) / giri su te stesso (in aria, col bottone sinistro)
//  cloche avanti = ti accucci e prendi velocità (in aria, col bottone sinistro: front flip)
//  cloche indietro = freni di traverso (in aria, col bottone sinistro: back flip)
//  bottone destro (D, spazio) = tieni premuto per caricare, lascia per saltare
//  bottone sinistro (A) = trick in aria; da solo, con la cloche al centro, è la presa alla tavola. Sul rail: boardslide.
{const s=PARCHEGGIO.s,x=cx(s)+PARCHEGGIO.d,z=-s;AEREO.position.set(x,quota(x,z)+1.05,z);AEREO.rotation.y=-2.2}
const G=9.81,AUTO=/auto=1/.test(location.search);
const S={stato:'intro',intro:true,pausa:false,pos:V3(),psi:0,v:0,vy:0,vel:V3(),spin:0,flip:0,spinV:0,flipV:0,
 aria:0,presaT:0,spin0:0,R:null,rt:0,ru:0,bal:0,slide:0,railM:0,giuRail:0,lasciaA:false,caduta:0,tempo:0,punti:0,combo:0,comboT:0,carica:0,saltoGiu:false,
 sx:0,sy:0,tA:false,tD:false,camDir:V3(0,0,-1),finito:false,T:0,lean:0,tocco:0,ultimo:''};
const tasti={};const ped={a:false,d:false};let drag=null;
// il corpo ruota attorno al baricentro (per i flip), non attorno alla tavola
const PERNO=new THREE.Group(),DENTRO=new THREE.Group();RIDER.root.add(PERNO);PERNO.position.y=.85;PERNO.add(DENTRO);DENTRO.position.y=-.85;DENTRO.add(RIDER.tav);DENTRO.add(RIDER.corpo);
const baseQ=new THREE.Quaternion(),tmpQ=new THREE.Quaternion(),mtx=new THREE.Matrix4();
function basis(fwd,up){const f=fwd.clone().sub(up.clone().multiplyScalar(fwd.dot(up))).normalize(),r=f.clone().cross(up).normalize();mtx.makeBasis(r,up,f.clone().negate());return new THREE.Quaternion().setFromRotationMatrix(mtx)}
const dirDi=psi=>V3(Math.sin(psi),0,-Math.cos(psi));
const ang=a=>Math.atan2(Math.sin(a),Math.cos(a));

// ---------- neve sollevata ----------
const SPR=(()=>{const N=TEL?120:220,g=new THREE.IcosahedronGeometry(.055,0),im=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:col(0xffffff),emissive:col(0x6a7590)}),N);im.frustumCulled=false;sc.add(im);
 const P=[];for(let i=0;i<N;i++)P.push({p:V3(),v:V3(),l:0,s:1});let k=0;const o=new THREE.Object3D();
 return {spara(p,v,n,f=1){for(let j=0;j<n;j++){const q=P[k=(k+1)%N];q.p.copy(p).add(V3((Math.random()-.5)*.4,Math.random()*.15,(Math.random()-.5)*.4));q.v.copy(v).add(V3((Math.random()-.5)*2.5*f,Math.random()*2.2*f,(Math.random()-.5)*2.5*f));q.l=.5+Math.random()*.5;q.s=.6+Math.random()*1.2}},
  giro(dt){P.forEach((q,i)=>{if(q.l>0){q.l-=dt;q.v.y-=5*dt;q.v.multiplyScalar(1-2*dt);q.p.addScaledVector(q.v,dt)}o.position.copy(q.p);o.scale.setScalar(q.l>0?q.s*Math.min(1,q.l*2.5):0);o.rotation.set(i,i*.7,0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true}}})();

// ---------- comandi ----------
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const f=e.key.startsWith('Arrow');if(f||e.key===' ')e.preventDefault();tasti[f?e.key:e.key.toLowerCase()]=true;tasti.shift=e.shiftKey;
 if(e.key==='Escape'){apriMenu($('menu').hidden);return}if(e.key==='Enter'&&S.intro)missione()});
addEventListener('keyup',e=>{tasti[e.key]=tasti[e.key.toLowerCase()]=false;tasti.shift=e.shiftKey});
addEventListener('blur',()=>{for(const k in tasti)tasti[k]=false;drag=null;ped.a=ped.d=false});
for(const [id,k] of [['ps','a'],['pdx','d']]){const b=$(id);b.onpointerdown=e=>{e.stopPropagation();b.setPointerCapture(e.pointerId);ped[k]=true;b.classList.add('on')};b.onpointerup=b.onpointercancel=()=>{ped[k]=false;b.classList.remove('on')}}
{const pad=$('pad'),muovi=e=>{const r=pad.getBoundingClientRect(),R=r.width/2-18;let x=(e.clientX-r.left-r.width/2)/R,y=(e.clientY-r.top-r.height/2)/R;const l=Math.max(1,Math.hypot(x,y));drag={x:x/l,y:y/l}};
 pad.onpointerdown=e=>{e.stopPropagation();pad.setPointerCapture(e.pointerId);muovi(e)};pad.onpointermove=e=>{if(drag)muovi(e)};pad.onpointerup=pad.onpointercancel=()=>{drag=null}}
function leggi(dt){let tx,ty,a,d;
 if(window.prova&&prova.cmd){[tx,ty,a,d]=prova.cmd}
 else if(AUTO){[tx,ty,a,d]=pilota()}
 else{const fr=tasti.ArrowRight||tasti.ArrowLeft||tasti.ArrowUp||tasti.ArrowDown,an=fr?null:drag;
  tx=an?an.x:(tasti.ArrowRight?1:0)-(tasti.ArrowLeft?1:0);ty=an?an.y:(tasti.ArrowDown?1:0)-(tasti.ArrowUp?1:0);
  a=!!(tasti.a||ped.a||tasti.shift);d=!!(tasti.d||ped.d||tasti[' '])}
 S.sx+=(tx-S.sx)*Math.min(1,dt*(tx?9:12));S.sy+=(ty-S.sy)*Math.min(1,dt*(ty?9:12));
 const dGiu=d&&!S.tD,dSu=!d&&S.tD;S.tA=a;S.tD=d;return {dGiu,dSu}}
// pilota automatico, solo per le prove (?auto=1): segue la pista, prende salti e rail, fa un trick per salto
function prossimo(s){let m=null;const ok=(q,d)=>isola(q)<1||d*AUTO_RAMO>0;for(const K of SALTI)if(!K.mini&&K.lip>s-2&&K.lip<s+90&&ok(K.lip,K.d)&&(!m||K.lip<m.s))m={s:K.lip,d:K.d};
 for(const R of RAIL){const s0=-R.a.z,d=R.a.x-cx(s0);if(!ok(s0,d))continue;if(AUTO_LATO&&RAIL.some(Q=>Q!==R&&Math.abs(Q.a.z-R.a.z)<3&&(Q.a.x-R.a.x)*AUTO_LATO>0&&ok(s0,Q.a.x-cx(s0))))continue;if(s0>s-5&&s0<s+90&&(!m||s0-6<m.s))m={s:s0-6,d}}
 const T=OSTACOLI.find(o=>o.tipo==='bus');if(!m&&s>T.s-20&&s<T.s+3)m={s:T.s,d:0};
 if(!m&&BIVI.some(B=>s>B.a-60&&s<B.b-10))m={s:s+99,d:25*AUTO_RAMO};return m}
function pilota(){const s=-S.pos.z,d=S.pos.x-cx(s);
 if(S.stato==='rail')return [clamp(-S.bal*2.5,-1,1),0,AUTO_SLIDE,false];
 if(S.stato==='aria'){const giro=S.vel.y>-1.5;return [giro?1:0,0,giro&&S.aria<.9,false]}
 const m=prossimo(s),dt=m?m.d:0,th=tangente(s+6)+clamp(-(d-dt)*.08,-.35,.35);
 const spinge=m&&m.s-s<70&&S.v<17?-1:0;return [clamp(ang(th-S.psi)*3,-1,1),spinge,false,false]}
let AUTO_SLIDE=false,AUTO_LATO=0,AUTO_RAMO=1;

// ---------- messaggi ----------
let tTrick=0;
function trick(nome,pt){S.combo=Math.min(5,S.combo+1);S.comboT=2.6;const g=Math.round(pt*S.combo/10)*10;S.punti+=g;S.ultimo=nome;
 $('trN').textContent=nome;$('trP').textContent='+'+g+(S.combo>1?'  (×'+S.combo+')':'');$('trick').hidden=false;$('trick').classList.remove('vai');void $('trick').offsetWidth;$('trick').classList.add('vai');tTrick=2.2}
function avviso(t){$('trN').textContent=t;$('trP').textContent='';$('trick').hidden=false;$('trick').classList.remove('vai');void $('trick').offsetWidth;$('trick').classList.add('vai');tTrick=1.8}

// ---------- fisica ----------
function aTerra(){const p=S.pos,s=-p.z;p.y=quota(p.x,p.z);S.vy=0;S.stato='giu'}
function metti(s,d=0,v=6){S.pos.set(cx(s)+d,0,-s);S.psi=tangente(s);S.v=v;S.spin=S.flip=S.spinV=S.flipV=0;S.R=null;aTerra();{const [gx,gz]=pend(S.pos.x,S.pos.z),dr=dirDi(S.psi);S.vy=(gx*dr.x+gz*dr.z)*v}S.camDir.copy(dirDi(S.psi));
 baseQ.copy(basis(dirDi(S.psi),normale(S.pos.x,S.pos.z)));piazzaCamera(1)}
function cadi(perche){if(S.stato==='caduto')return;const prima=S.stato;S.stato='caduto';S.caduta=0;S.combo=0;S.R=null;avviso(perche);SPR.spara(S.pos,V3(0,1,0),30,1.4);
 if(prima==='giu')S.vel.copy(dirDi(S.psi).multiplyScalar(S.v));else if(prima==='rail')S.vel.copy(S.vel.lengthSq()?S.vel:V3());S.vel.y=Math.min(0,S.vel.y)}
function salta(forza){const n=S.stato==='rail'?V3(0,1,0):normale(S.pos.x,S.pos.z);
 const base=S.stato==='rail'?S.rd.clone().multiplyScalar(S.ru):dirDi(S.psi).multiplyScalar(S.v).add(V3(0,S.vy,0));
 S.vel.copy(base).addScaledVector(n,3+3.4*forza);if(S.stato==='rail'){S.vel.x-=S.rd.z*S.sx*4.2;S.vel.z+=S.rd.x*S.sx*4.2;S.railFine()}   // dal rail si salta anche di lato: così si passa a quello di fianco
 S.pos.y+=.05;S.daSalto=S.stato==='giu'&&SALTI.some(K=>!K.mini&&Math.abs(-S.pos.z-K.lip)<4);S.stato='aria';S.aria=0;S.presaT=0;S.spin0=S.spin;SPR.spara(S.pos,V3(0,.5,0),10)}
function inAria(){S.daSalto=S.stato==='giu'&&SALTI.some(K=>!K.mini&&Math.abs(-S.pos.z-K.lip)<4);S.stato='aria';S.aria=0;S.presaT=0;S.spin0=S.spin}
function prendiRail(){if(S.saltoGiu||S.giuRail>0)return false;const p=S.pos,moto=S.stato==='aria'?S.vel:dirDi(S.psi).multiplyScalar(S.v).add(V3(0,S.vy,0));let M=null;
 for(const R of RAIL){if(!R.on)continue;const t=railT(R,p.z);if(t<0||t>.92)continue;const c=railP(R,t),l=Math.hypot(p.x-c.x,p.z-c.z);
  if(l>R.presa||M&&M.l<l)continue;const dy=p.y-c.y,D=railD(R,t);if(dy<-R.giu||dy>R.su)continue;if(S.stato==='aria'&&S.vel.y-D.y*S.vel.length()>(R.tipo==='cavo'?7:4))continue;
  const mh=V3(moto.x,0,moto.z),vh=mh.length();if(vh<2||mh.normalize().dot(V3(D.x,0,D.z).normalize())<.75)continue;M={R,t,c,l,D}}
 if(!M)return false;const {R,t,c,D}=M;if(S.stato==='aria'&&R!==S.ultimoRail&&(S.daRail||S.daSalto&&S.aria>.3))trick('Transfer '+(S.daRail?'da rail a rail':'dal salto al rail'),S.daRail?300:200);S.ultimoRail=R;S.daRail=S.daSalto=false;
 S.stato='rail';S.R=R;S.rt=t;S.rd=D;S.ru=Math.max(4,moto.dot(D));S.scarto=p.clone().sub(c);S.bal=(Math.random()-.5)*.2;S.railM=0;S.slideM=0;S.slide=0;S.psi=Math.atan2(D.x,-D.z);
 fissaLato();S.flip=0;S.flipV=0;SPR.spara(p,V3(0,1,0),8,.6);return true}
// equilibrio perso: niente capitombolo, si scivola giù di lato e si continua (via i punti del rail e la combo)
function scivola(){const D=S.rd,l=Math.sign(S.bal);S.vel.copy(D).multiplyScalar(S.ru*.85);S.vel.x-=D.z*l*2;S.vel.z+=D.x*l*2;S.vel.y+=.6;S.combo=0;avviso('Scivolato giù dal '+S.R.nome.split(' ')[0]);S.R=null;S.giuRail=1.2;S.carica=0;SPR.spara(S.pos,V3(0,.5,0),10);inAria()}
S.railFine=()=>{const R=S.R,m=S.railM;if(m>2){const bs=S.slideM>m*.5;trick((bs?'Boardslide':'50-50')+' sul '+R.nome+' · '+m.toFixed(0)+' m',Math.round(m*(bs?45:28)*R.pm))}S.R=null;S.slideM=0;S.daRail=true};
// quello contro cui si sbatte: i piloni della seggiovia e il tram (s, d = dove; ls, ld = mezza misura; h = quanto è alto)
const OSTACOLI=[...[1748,1805,3662].map(s=>({s,d:0,ls:.5,ld:.45,h:8,nome:'Contro il pilone!'})),...COLONNE.map(([s,d])=>({s,d,ls:.9,ld:.9,h:9,nome:'Contro il ghiaccio!'})),
 {tipo:'bus',s:4531.4,d:0,ls:1.3,ld:5.6,h:2.6,nome:'Contro l\'autobus!'},{s:4633.5,d:0,ls:16.5,ld:1.05,h:2,nome:'Contro i chioschi!'}];
function sbatti(){const p=S.pos,s=-p.z;for(const o of OSTACOLI)if(Math.abs(s-o.s)<o.ls+.2&&Math.abs(p.x-cx(o.s)-o.d)<o.ld+.2&&p.y<quota(p.x,p.z)+o.h){
  const v=S.stato==='aria'?S.vel.clone():dirDi(S.psi).multiplyScalar(S.v);cadi(o.nome);S.vel.set(v.x*.2,1.5,-v.z*.15);S.oltre=o.s+o.ls+3;return}
 for(const C of CREPACCI)if(s>C.s0-1&&s<C.s1+1&&scavo(s,p.x-cx(s))>3&&p.y<baseY(s)-tab(BK,s)*(p.x-cx(s))-1.8){cadi('Nel crepaccio!');S.vel.multiplyScalar(.15);S.indietro={s:C.s0-60,d:C.lato?25*C.lato:0};return}}
// i pezzi della discesa: il cartellino quando ci entri, e da dove ripartire (Impostazioni)
const SEZ=[{s:4,n:'Il rifugio'},{s:930,n:'Il bosco'},{s:1012,n:'I curvoni'},{s:1640,n:'La vecchia seggiovia'},{s:2050,n:'I tronchi'},{s:2160,n:'Bivio: tronchi a sinistra, crepacci a destra'},{s:2640,n:'Altri curvoni'},{s:3030,v:19,n:'Il grande crepaccio'},
 {s:3155,n:'Bivio: grotta a sinistra, transfer a destra'},{s:3560,n:'Di nuovo sui cavi'},{s:3745,n:'Ultimi curvoni'},{s:3998,v:19,n:'Laggiù c\'è Barcellona!'},{s:4245,n:'La Rambla'},{s:4700,n:'Ultimo salto: plaça Catalunya!'}];
let tLiv=0;function consiglio(t){$('liv').textContent=t;$('liv').hidden=false;tLiv=3}

function giro(dt){S.T+=dt;if(S.stato==='intro'||S.stato==='arrivo'&&S.v<.2){SPR.giro(dt);return}
 const {dGiu,dSu}=leggi(dt),p=S.pos,s=-p.z;giroTronchi(dt,s,p.x-cx(s));
 for(let i=SEZ.length-1;i>0;i--)if(s>SEZ[i].s){if(S.sez<i){S.sez=i;consiglio(SEZ[i].n)}break}
 if(S.stato!=='caduto'&&S.stato!=='arrivo')S.tempo+=dt;
 if(S.giuRail>0)S.giuRail-=dt;
 if(S.comboT>0&&S.stato==='giu'){S.comboT-=dt;if(S.comboT<=0)S.combo=0}
 // carica del salto: tieni premuto, lascia per saltare
 if(dGiu&&(S.stato==='giu'||S.stato==='rail'))S.carica=.001;
 if(S.carica>0&&S.tD)S.carica=Math.min(1,S.carica+dt/.45);
 if(dSu&&S.carica>0){const f=S.carica;S.carica=0;if(S.stato==='giu'||S.stato==='rail'){salta(f);S.saltoGiu=true;setTimeout(()=>S.saltoGiu=false,350)}}
 if(S.stato==='giu'||S.stato==='arrivo'){
  const dir=dirDi(S.psi),r=V3(Math.cos(S.psi),0,Math.sin(S.psi)),[gx,gz]=pend(p.x,p.z),along=gx*dir.x+gz*dir.z,lat=gx*r.x+gz*r.z;
  const fin=S.stato==='arrivo',acc=fin?0:Math.max(0,-S.sy),fre=fin?1:Math.max(0,S.sy);
  let a=-G*along/Math.sqrt(1+along*along)-.035*G-(.0042-.0016*acc)*S.v*S.v;
  if(acc>0&&S.v<9)a+=1.4*acc;                 // spinta col piede quando sei lento
  a-=fre*(fin?9:5.5)*Math.min(1,S.v/2);if(S.v<.3&&a<0)a=0;
  S.v=Math.max(0,S.v+a*dt);
  const sterzo=fin?0:S.sx;S.psi+=sterzo*1.75*clamp(S.v/5,.35,1)*dt-lat*.9*clamp(S.v/6,.2,1)*dt*(1-Math.abs(sterzo)*.6);
  if(S.v<1.2&&!fin){const giu=Math.atan2(-gx,gz);S.psi+=ang(giu-S.psi)*Math.min(1,dt*1.2)}
  S.lean+=((sterzo*S.v/14)-S.lean)*Math.min(1,dt*6);
  p.x+=Math.sin(S.psi)*S.v*dt;p.z-=Math.cos(S.psi)*S.v*dt;
  // le reti ai bordi: rimbalzi verso il centro
  const s2=-p.z,d=p.x-cx(s2),f=fuori(s2,d);
  if(f!==null){const v=Math.sign(f-d),fianco=Math.abs(d)<isola(s2)+1;p.x=cx(s2)+f;const th=tangente(s2)+(fianco?v*.2:0),rel=ang(S.psi-th);if(rel*v<0){S.psi=th-rel*.4;S.v*=.8;avviso('Contro la rete!');SPR.spara(p,V3(0,.5,0),16)}}
  const hN=quota(p.x,p.z),yb=p.y+S.vy*dt-.5*G*dt*dt;
  if(yb>hN+.03&&!fin){p.y=yb;S.vel.copy(dir).multiplyScalar(S.v);S.vel.y=S.vy-G*dt;inAria()}
  else{const vyN=(hN-p.y)/Math.max(dt,1e-3);S.vy=S.vy+(vyN-S.vy)*Math.min(1,dt*30);p.y=hN}
  if(S.stato==='giu'&&!prendiRail())sbatti();
  // neve dalla coda quando curvi forte o freni
  const scia=(Math.abs(S.sx)*.7+fre)*Math.min(1,S.v/8);if(scia>.25&&Math.random()<scia*dt*40){const coda=p.clone().addScaledVector(dir,-.5);SPR.spara(coda,dir.clone().multiplyScalar(S.v*.3).addScaledVector(r,-Math.sign(S.sx||1)*2),1)}
  const qb=basis(dir,normale(p.x,p.z));baseQ.slerp(qb,Math.min(1,dt*14));
  if(S.stato==='giu'&&!S.finito&&s2>FINE)arrivo();
 }
 else if(S.stato==='aria'){S.aria+=dt;const v=S.vel;v.y-=G*dt;v.x*=1-.02*dt;v.z*=1-.02*dt;
  if(!S.tA)S.lasciaA=false;   // se esci dal rail col bottone del boardslide ancora premuto, il trick parte solo se lo ripremi
  if(S.tA&&!S.lasciaA&&!(S.giuRail>0)){// trick: la cloche dice quale
   const cen=Math.abs(S.sx)<.3&&Math.abs(S.sy)<.3;S.spinV+=((cen?0:S.sx*7.5)-S.spinV)*Math.min(1,dt*10);S.flipV+=((cen?0:-S.sy*6.2)-S.flipV)*Math.min(1,dt*10);if(cen)S.presaT+=dt}
  else{// senza trick la rotazione si chiude da sola sul mezzo giro più vicino
   const rs=chiudi(S.spin,S.spinV,Math.PI)-S.spin,rf=chiudi(S.flip,S.flipV,2*Math.PI)-S.flip;S.spinV+=(clamp(rs*7,-7.5,7.5)-S.spinV)*Math.min(1,dt*8);S.flipV+=(clamp(rf*7,-6.2,6.2)-S.flipV)*Math.min(1,dt*8);
   const h=Math.hypot(v.x,v.z);if(h>1){const a=Math.atan2(v.x,-v.z)+S.sx*.35*dt;v.x=Math.sin(a)*h;v.z=-Math.cos(a)*h}}
  S.spin+=S.spinV*dt;S.flip+=S.flipV*dt;
  p.addScaledVector(v,dt);
  const s2=-p.z,d=p.x-cx(s2),f=fuori(s2,d);if(f!==null){const l=Math.sign(f-d);p.x=cx(s2)+f;if(v.x*l<0)v.x*=-.3}
  if(!prendiRail()){const hN=quota(p.x,p.z);if(p.y<=hN&&scavo(s2,p.x-cx(s2))<3)atterra(hN);else sbatti()}
  const h=V3(v.x,0,v.z);if(h.lengthSq()>1){const up=normale(p.x,p.z);baseQ.slerp(basis(h.normalize(),up.lerp(V3(0,1,0),.4).normalize()),Math.min(1,dt*2.2))}
 }
 else if(S.stato==='rail'){const R=S.R,D=S.rd=railD(R,S.rt);S.ru+=(-G*D.y-.9-(R.tipo==='cavo'?.006*S.ru*S.ru:0))*dt;S.ru=Math.max(3,S.ru);S.rt+=S.ru*dt/R.len;S.railM+=S.ru*dt;
  S.slide+=((S.tA?1:0)-S.slide)*Math.min(1,dt*10);if(S.tA)S.slideM+=S.ru*dt;
  // equilibrio: il segno e il corpo vanno dalla parte dove spingi la cloche; R.eq dice quanto è ballerino
  const [cade,balla]=R.eq;S.bal+=(S.bal*cade+(Math.sin(S.T*2.7+R.len)*.55+Math.sin(S.T*5.1)*.35)*balla)*dt+S.sx*2.4*dt;
  S.scarto.multiplyScalar(Math.max(0,1-dt*9));p.copy(railP(R,S.rt)).add(S.scarto);S.psi=Math.atan2(D.x,-D.z);   // lo scarto: se arrivi di lato la tavola ci va sopra piano, non di scatto
  if(R.tipo!=='cavo'&&Math.random()<dt*20)SPR.spara(p,V3(0,.3,0),1,.4);
  baseQ.slerp(basis(D,V3(0,1,0).addScaledVector(D,-D.y).normalize()),Math.min(1,dt*14));
  if(Math.abs(S.bal)>1)scivola()
  else if(S.rt>=1){S.vel.copy(D).multiplyScalar(S.ru);S.vel.y+=1;S.lasciaA=S.tA;S.railFine();inAria()}}
 else if(S.stato==='caduto'){S.caduta+=dt;const v=S.vel;v.multiplyScalar(Math.max(0,1-2.2*dt));p.addScaledVector(v,dt);
  const hN=quota(p.x,p.z);if(p.y>hN)p.y=Math.max(hN,p.y-6*dt);else p.y=hN;
  if(S.caduta>1.7&&S.indietro){const q=S.indietro;S.indietro=null;metti(q.s,q.d,18);avviso('Riprova!')}
  else if(S.caduta>1.7){const s2=Math.max(-p.z+2,S.oltre||0),w=LARGA(s2)*.6;S.oltre=0;const I=isola(s2),d=p.x-cx(-p.z);metti(s2,I>1?Math.sign(d||1)*(I+LARGA(s2))/2:clamp(d,-w,w)*.6,7);avviso('Riparti!')}}
 SPR.giro(dt);
}
// dove si chiude la rotazione quando lasci il bottone: si va avanti nel verso in cui stai girando, se hai fatto più di un terzo del giro
function chiudi(a,V,u){const f=a/u;return (V>.8?Math.ceil(f-.35):V<-.8?Math.floor(f+.35):Math.round(f))*u}
// si scia in tutti e due i lati: spin resta 0 (piede sinistro avanti) o 180° (piede destro avanti); alla posa ci pensa RIDER.P.sw
function fissaLato(){S.spin=Math.round(S.spin/Math.PI)%2?Math.PI:0;S.spinV=0}
function atterra(hN){S.daRail=S.daSalto=false;S.ultimoRail=null;const p=S.pos,v=S.vel,n=normale(p.x,p.z);p.y=hN;
 const rs=Math.abs(ang(S.spin-Math.round(S.spin/Math.PI)*Math.PI)),rf=Math.abs(ang(S.flip));
 const dur=-v.dot(n);
 if(rs>.8||rf>.9){S.spinV=S.flipV=0;cadi(rf>.9?'Atterrato di testa!':'Atterrato storto!');return}
 if(dur>20){cadi('Atterraggio troppo duro!');return}
 // punti del salto
 const giri=Math.round(Math.abs(S.spin-S.spin0)/Math.PI),flip=Math.round((S.flip)/(2*Math.PI)),nomi=[];let pt=0;
 if(flip){nomi.push((Math.abs(flip)>1?'Doppio ':'')+(flip>0?'front flip':'back flip'));pt+=Math.abs(flip)*500}
 if(giri){nomi.push(String(giri*180));pt+=giri*100}
 if(S.presaT>.25){nomi.push(S.presaT>1?'presa lunga':'presa');pt+=150+Math.round(S.presaT*300)}
 if(S.aria>.6)pt+=Math.round(S.aria*100);
 if(nomi.length){const t=nomi.join(' + ');trick(t.charAt(0).toUpperCase()+t.slice(1),pt+50)}else if(S.aria>.8)trick('Aria · '+S.aria.toFixed(1).replace('.',',')+' s',pt);
 // si riparte nella direzione in cui si stava volando, con la velocità che resta lungo la neve
 const vt=v.clone().addScaledVector(n,dur);S.v=Math.hypot(vt.x,vt.z)*(1-.02*Math.max(0,dur-4));S.psi=Math.atan2(v.x,-v.z);
 fissaLato();S.flip=0;S.spinV=S.flipV=0;
 S.vy=vt.y;S.stato='giu';S.tocco=Math.min(1,dur/9);SPR.spara(p,V3(0,.6,0),Math.round(8+dur*2))}
const minuti=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function arrivo(){S.finito=true;S.stato='arrivo';CORIANDOLI.via(V3(cx(FINE+20),quota(cx(FINE+20),-FINE-20),-FINE-20));let rec=0;const intera=S.da===0;
 try{rec=+localStorage.getItem('snowboard-record')||0;if(intera&&S.punti>rec)localStorage.setItem('snowboard-record',S.punti)}catch(_){}
 const t=S.tempo;setTimeout(()=>{if(!S.finito)return;$('msgT').textContent=VOLO||intera?'Hai finito il gioco!':'Arrivo!';
  $('msgP').innerHTML='Sei in plaça Catalunya: da Milano a Barcellona, passando per le Alpi.<br><b>'+S.punti+'</b> punti in '+minuti(t)+(VOLO?'<br>In volo: '+minuti(VOLO.tempo)+', urti '+VOLO.urti:'')+(!intera?'':S.punti>rec&&rec?'<br>Nuovo record!':rec?'<br>Il tuo record: '+rec:'');
  $('vai').textContent='Rifai la discesa';$('daccapo').hidden=false;$('auto').hidden=false;$('istr').hidden=true;$('msg').hidden=false},3200)}

// ---------- il corpo, la tavola, la telecamera ----------
const lookT=V3();
function piazzaCamera(k){const p=S.pos;let f;
 if(S.stato==='aria'){f=V3(S.vel.x,0,S.vel.z);if(f.lengthSq()<.5)f.copy(S.camDir)}else if(S.stato==='rail')f=V3(S.rd.x,0,S.rd.z);else f=dirDi(S.psi);
 f.normalize();S.camDir.lerp(f,k<1?Math.min(1,k*1.6):1).normalize();
 const fin=S.stato==='arrivo',back=fin?7:S.stato==='aria'?5:4.3,up=fin?1.6:S.stato==='aria'?2:1.8;
 const want=p.clone().addScaledVector(S.camDir,-back).add(V3(0,up,0));const hc=quota(want.x,want.z)+1.2;if(want.y<hc)want.y=hc;
 cam.position.lerp(want,k<1?Math.min(1,k*2):1);lookT.lerp(p.clone().addScaledVector(S.camDir,2.6).add(V3(0,fin?2.6:.8,0)),k);cam.lookAt(lookT)}
function corpo(dt){const P=RIDER.P,r=RIDER.root,p=S.pos,k=Math.min(1,dt*9);r.position.copy(p);r.quaternion.copy(baseQ);
 const aria=S.stato==='aria',rail=S.stato==='rail',cad=S.stato==='caduto';
 // nell'ordine: inclinazione in curva e flip rispetto a dove si va, poi il giro della tavola (spin) e la messa di traverso (freno, boardslide), sempre col petto a valle
 const lato=Math.cos(S.spin)<0?1:0;P.sw+=(lato-P.sw)*Math.min(1,dt*9);
 const trav=rail?S.slide*Math.PI/2:S.stato==='giu'?Math.max(0,S.sy)*.9*Math.min(1,S.v/4):0;P.traverso=trav;
 PERNO.rotation.set(0,0,0);PERNO.rotateZ(S.stato==='giu'?-clamp(S.lean,-.5,.5)*.8:rail?-S.bal*.25:0);PERNO.rotateX(-S.flip);
 PERNO.rotateY(-S.spin+(lato?-trav:trav));
 if(cad){PERNO.rotateZ(-Math.min(1.3,S.caduta*4));PERNO.position.y=.85-Math.min(.7,S.caduta*2)}else PERNO.position.y=.85;
 S.tocco=Math.max(0,S.tocco-dt*2.5);
 const acc=S.carica>0?.9:S.stato==='giu'?Math.max(0,-S.sy)*.85+S.tocco*.8:aria?(S.tA?.6:.35):rail?.35:0;
 P.acc+=(acc-P.acc)*k;P.inclina+=((S.stato==='giu'?clamp(S.lean*2.2,-1,1)*Math.cos(S.spin):0)-P.inclina)*k;P.frena+=((S.stato==='giu'?Math.max(0,S.sy)*Math.min(1,S.v/3):0)-P.frena)*k;
 P.aria+=((aria?1:0)-P.aria)*k;P.braccia+=((aria?.8:rail?.6:.15+Math.min(.3,S.v/60))-P.braccia)*k;P.presa+=((aria&&S.tA&&S.presaT>0?1:0)-P.presa)*Math.min(1,dt*12);
 P.equil+=((rail?S.bal:0)-P.equil)*k;P.t=S.T;if(cad){P.braccia=1;P.acc=.8}
 RIDER.posa(dt)}
function hud(dt){$('vel').textContent=Math.round((S.stato==='aria'?Math.hypot(S.vel.x,S.vel.z):S.stato==='rail'?S.ru:S.v)*3.6);$('pti').textContent=S.punti;
 const t=S.tempo;$('tem').textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 $('combo').hidden=!(S.combo>1&&S.comboT>0);$('comboN').textContent='×'+S.combo;
 $('eq').hidden=S.stato!=='rail';if(S.stato==='rail')$('eqP').style.left=(50+clamp(S.bal,-1,1)*46)+'%';
 if(tLiv>0){tLiv-=dt;if(tLiv<=0)$('liv').hidden=true}
 if(tTrick>0){tTrick-=dt;if(tTrick<=0)$('trick').hidden=true}}
const luceSole=()=>{const c=S.pos.clone().addScaledVector(S.camDir,18);sun.position.copy(c).addScaledVector(SOLE,120);sun.target.position.copy(c)};
// il mondo attorno: si accende solo quello che è vicino
function mondo(dt,t){const s=-S.pos.z;accendi(s);giroSeggiovia(t);giroCitta(dt,s,t)}
let ultimo=performance.now();
function disegna(){const ora=performance.now(),dt=Math.min(.05,(ora-ultimo)/1000);ultimo=ora;
 if(!S.pausa){giro(dt);corpo(dt);if(S.intro)orbita(ora/1000);else piazzaCamera(1-Math.exp(-dt*7));hud(dt)}
 mondo(dt,ora/1000);luceSole();skyM.uniforms.t.value=ora/1000;rendi()}

// ---------- inizio, menu, fine ----------
// i dati del volo, se si arriva dalle Alpi: servono alla schermata finale
let VOLO=null;try{VOLO=JSON.parse(sessionStorage.getItem('volo-finito'));sessionStorage.removeItem('volo-finito')}catch(_){}
function missione(da=0){if(!S.intro&&S.stato!=='arrivo')return;if(typeof da!=='number')da=0;$('msg').hidden=true;S.intro=false;S.finito=false;S.punti=0;S.tempo=0;S.combo=0;S.da=da;S.sez=da;S.giuRail=0;S.carica=0;S.bal=0;S.lean=0;S.indietro=null;S.oltre=0;S.daRail=S.daSalto=false;S.ultimoRail=null;rimettiTronchi();CORIANDOLI.spegni();
 {const v=SEZ[da].v||12;metti(SEZ[da].s,da?0:-7,da?v:6);if(da)S.v=v}if(da){S.stato='giu';$('trick').hidden=true;consiglio(SEZ[da].n);return}S.stato='giu';S.v=6;avviso('Via!')}
function parti(){if(S.stato==='arrivo'||S.intro)missione()}
function apriMenu(a){$('menu').hidden=!a;S.pausa=a}
$('vai').onclick=e=>{e.stopPropagation();missione()};$('imp').onclick=e=>{e.stopPropagation();apriMenu(true)};$('chiudi').onclick=e=>{e.stopPropagation();apriMenu(false)};
for(const b of document.querySelectorAll('[data-da]'))b.onclick=e=>{e.stopPropagation();apriMenu(false);S.intro=true;missione(+b.dataset.da)};
$('daccapo').onclick=e=>{e.stopPropagation();location.href='index.html'};
$('rifai').onclick=e=>{e.stopPropagation();apriMenu(false);S.intro=true;missione()};
window.aereo={stato:()=>S};
// in attesa: lo snowboarder sta fermo vicino all'aereo, la telecamera gira piano
function orbita(t){const p=S.pos,c=p.clone().lerp(AEREO.position,.35),a=Math.sin(t*.09)*.9+.5;cam.position.set(c.x+Math.cos(a)*11,c.y+3.2,c.z-Math.sin(a)*11);cam.lookAt(c.x,c.y+.6,c.z)}
function attesa(){metti(4,-7,0);S.stato='intro'}
attesa();
// per le prove
window.prova={S,RIDER,RAIL,SALTI,TRONCHI,SEZ,ren,cx,quota,railT,railP,lato:v=>{AUTO_LATO=v},ramo:v=>{AUTO_RAMO=v},scavo,isola,LARGA,OSTACOLI,CREPACCI,pilota,giro:(n,dt=1/60)=>{for(let i=0;i<n;i++){giro(dt);corpo(dt);piazzaCamera(1-Math.exp(-dt*7));hud(dt);mondo(dt,S.T)}},
 foto:()=>{mondo(1,S.T);luceSole();rendi();return ren.domElement.toDataURL('image/jpeg',.88)},
 vista:(x,y,z,tx,ty,tz)=>{mondo(1,S.T);cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);rendi();return ren.domElement.toDataURL('image/jpeg',.88)},
 metti,missione,ferma:()=>ren.setAnimationLoop(null),avvia:()=>ren.setAnimationLoop(disegna),auto:v=>{AUTO_SLIDE=!!v}};
if(!/prova=1/.test(location.search))ren.setAnimationLoop(disegna);
if(AUTO&&!/prova=1/.test(location.search))missione();
