// ---------- IL GIOCO: si guida per Barcellona ----------
// Frecce: su accelera, giù frena e retromarcia, destra e sinistra sterzo. D (o spazio) = freno a mano. A = salto. R = rimette in strada.
// Con la cloche (schermo o telefono): avanti accelera, indietro frena, di lato sterza, bottone sinistro A = salto, destro D = freno a mano.
const S={stato:'intro',intro:true,pausa:false,x:0,z:0,y:0,psi:0,vx:0,vz:0,w:0,vy:0,bx:0,bz:0,sx:0,sy:0,terra:true,presa:1,vf:0,vl:0,acc:0,T:0,tA:false,mano:false,scossa:0,bagno:0,sotto:new Set(),salti:0,primo:true,giriR:0,tSalto:0,cam:V3(),camPsi:0,suolo:0,buono:null,tBuono:0,urto:0};S.auto=[S];
const tasti={};const ped={a:false,d:false};let drag=null;const ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const f=e.key.startsWith('Arrow');if(f||e.key===' ')e.preventDefault();tasti[f?e.key:e.key.toLowerCase()]=true;SUONO.via();
 if(e.key==='Escape'){apriMenu($('menu').hidden);return}if(S.pausa)return;if(e.key==='Enter'&&S.intro)missione();if(e.key.toLowerCase()==='r'&&!e.repeat&&!S.intro)rimetti()});
addEventListener('keyup',e=>{tasti[e.key]=tasti[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in tasti)tasti[k]=false;drag=null;ped.a=ped.d=false});
for(const [id,k] of [['ps','a'],['pdx','d']]){const b=$(id);b.onpointerdown=e=>{e.stopPropagation();SUONO.via();b.setPointerCapture(e.pointerId);ped[k]=true;b.classList.add('on')};b.onpointerup=b.onpointercancel=()=>{ped[k]=false;b.classList.remove('on')}}
{const pad=$('pad'),muovi=e=>{const r=pad.getBoundingClientRect(),R=r.width/2-18;let x=(e.clientX-r.left-r.width/2)/R,y=(e.clientY-r.top-r.height/2)/R;const l=Math.max(1,Math.hypot(x,y));drag={x:x/l,y:y/l}};
 pad.onpointerdown=e=>{e.stopPropagation();SUONO.via();pad.setPointerCapture(e.pointerId);muovi(e)};pad.onpointermove=e=>{if(drag)muovi(e)};pad.onpointerup=pad.onpointercancel=()=>{drag=null}}
function leggi(dt){let tx,ty,a,d;if(window.prova&&prova.cmd)[tx,ty,a,d]=prova.cmd;else{const fr=tasti.ArrowRight||tasti.ArrowLeft||tasti.ArrowUp||tasti.ArrowDown,an=fr?null:drag;
  tx=an?an.x:(tasti.ArrowRight?1:0)-(tasti.ArrowLeft?1:0);ty=an?an.y:(tasti.ArrowDown?1:0)-(tasti.ArrowUp?1:0);a=!!(tasti.a||ped.a);d=!!(tasti.d||ped.d||tasti[' '])}
 S.sx+=(tx-S.sx)*Math.min(1,dt*(tx?6.5:11));S.sy+=(ty-S.sy)*Math.min(1,dt*14);const su=a&&!S.tA;S.tA=a;S.mano=d;return su}
let tAvv=0;function avviso(t,p=''){$('trN').textContent=t;$('trP').textContent=p;const e=$('trick');e.hidden=false;e.classList.remove('vai');void e.offsetWidth;e.classList.add('vai');tAvv=1.7}

// ---------- fumo, scintille, segni delle gomme ----------
const FUMO=(()=>{const N=TEL?70:150,im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.3,0),new THREE.MeshLambertMaterial({transparent:true,opacity:.62,depthWrite:false}),N),P=[];im.frustumCulled=false;for(let i=0;i<N;i++){P.push({p:V3(),v:V3(),l:0,s:1,d:1});im.setColorAt(i,BIANCOC)}sc.add(im);let k=0;
 return {spara(x,y,z,vx,vy,vz,s,d,c){const i=k=(k+1)%N,q=P[i];q.p.set(x,y,z);q.v.set(vx,vy,vz);q.l=q.d=d;q.s=s;im.setColorAt(i,c||BIANCOC);im.instanceColor.needsUpdate=true},
  giro(dt){P.forEach((q,i)=>{if(q.l>0){q.l-=dt;q.v.multiplyScalar(1-1.6*dt);q.p.addScaledVector(q.v,dt)}const t=q.l/q.d;O3.position.copy(q.p);O3.rotation.set(i,i*2,0);O3.scale.setScalar(q.l>0?q.s*(1.9-t)*Math.min(1,t*2.5):0);O3.updateMatrix();im.setMatrixAt(i,O3.matrix)});im.instanceMatrix.needsUpdate=true}}})();
const SEGNI=(()=>{const N=TEL?500:1400,g=new THREE.BufferGeometry(),p=new Float32Array(N*12),I=[];for(let i=0;i<N;i++)I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);g.setAttribute('position',new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage));g.setIndex(I);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col(0x24242a),transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));m.frustumCulled=false;sc.add(m);let k=0;
 return {metti(a,b,y){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05||l>4)return;const nx=-dz/l*.11,nz=dx/l*.11;p.set([a[0]-nx,y,a[1]-nz,a[0]+nx,y,a[1]+nz,b[0]+nx,y,b[1]+nz,b[0]-nx,y,b[1]-nz],k*12);k=(k+1)%N;g.attributes.position.needsUpdate=true}}})();

// ---------- suoni fatti al momento: motore, gomme, botti ----------
const SUONO=(()=>{let C=null,on=true,mo,mo2,mf,mg,gg,gen;try{on=localStorage.getItem('auto-suoni')!=='no'}catch(_){}
 const rum=()=>{const b=C.createBuffer(1,C.sampleRate,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};let RU;
 return {get acceso(){return on},cambia(){on=!on;try{localStorage.setItem('auto-suoni',on?'si':'no')}catch(_){}if(gen)gen.gain.value=on?.5:0},
  via(){if(C){if(C.state==='suspended')C.resume();return}const K=window.AudioContext||window.webkitAudioContext;if(!K)return;C=new K();RU=rum();gen=C.createGain();gen.gain.value=on?.5:0;const cp=C.createDynamicsCompressor();gen.connect(cp);cp.connect(C.destination);
   mf=C.createBiquadFilter();mf.type='lowpass';mf.frequency.value=400;mf.Q.value=2;mg=C.createGain();mg.gain.value=0;mf.connect(mg);mg.connect(gen);mo=C.createOscillator();mo.type='sawtooth';mo2=C.createOscillator();mo2.type='square';const g2=C.createGain();g2.gain.value=.45;mo.connect(mf);mo2.connect(g2);g2.connect(mf);mo.start();mo2.start();
   const r=C.createBufferSource();r.buffer=RU;r.loop=true;const f=C.createBiquadFilter();f.type='bandpass';f.frequency.value=1150;f.Q.value=5;gg=C.createGain();gg.gain.value=0;r.connect(f);f.connect(gg);gg.connect(gen);r.start()},
  giro(v,gas,str,muto){if(!C)return;const t=C.currentTime,M=[0,11,20,31,43,70];let m=1;while(m<5&&v>M[m])m++;const r=.28+.72*clamp((v-M[m-1]*.55)/(M[m]-M[m-1]*.55),0,1),h=38+r*88;mo.frequency.setTargetAtTime(h,t,.05);mo2.frequency.setTargetAtTime(h*.5,t,.05);mf.frequency.setTargetAtTime(260+r*900+gas*900,t,.06);mg.gain.setTargetAtTime(muto?0:.10+.13*gas+.04*r,t,.06);gg.gain.setTargetAtTime(muto?0:str*.5,t,.04)},
  botto(f){if(!C)return;const s=C.createBufferSource(),g=C.createGain(),q=C.createBiquadFilter(),t=C.currentTime;s.buffer=RU;q.type='lowpass';q.frequency.value=300+f*900;g.gain.setValueAtTime(Math.min(1,.25+f*.9),t);g.gain.exponentialRampToValueAtTime(.001,t+.16+f*.3);s.connect(q);q.connect(g);g.connect(gen);s.start(t,Math.random()*.5,.6)}}})();

// ---------- la guida ----------
const PG=14,SALTO=8.8,VMAX=54;   // il salto arriva a 2,8 m: dai 45-50 km/h in su basta giusto per un'auto
function passo(dt){const fx=Math.sin(S.psi),fz=-Math.cos(S.psi),rx=-fz,rz=fx;let vf=S.vx*fx+S.vz*fz,vl=S.vx*rx+S.vz*rz;const gas=Math.max(0,-S.sy),fr=Math.max(0,S.sy),mano=S.mano;
 if(S.terra){const off=S.suolo>=2?.62:1;let a=0;
  if(gas>0)a+=vf<-1?20*gas:gas*(mano?.35:1)*12.5*Math.max(0,1-Math.pow(Math.max(0,vf)/(VMAX*off),1.7));
  if(fr>0)a-=vf>1?22*fr:9*fr*Math.max(0,1+vf/13);
  if(!gas&&!fr)a-=clamp(vf,-1,1)*2.6;if(S.suolo>=2)a-=vf*.35;if(mano)a-=Math.sign(vf)*Math.min(9,Math.abs(vf)*2.5);
  vf+=a*dt;S.acc+=(a-S.acc)*Math.min(1,dt*8);
  // sterzo: da fermo gira stretto, veloce gira largo; col freno a mano il dietro scappa
  const v=Math.abs(vf),R=5.2+v*.34,gmax=mano?2.5:Math.min(2.1,21/Math.max(6,v)),wt=clamp(S.sx*vf/R*1.35,-gmax,gmax)*(mano&&v>5?1.35:1);S.w+=(wt-S.w)*Math.min(1,dt*(mano?7:9));
  S.presa+=((mano?.1:1)-S.presa)*Math.min(1,dt*(mano?14:Math.abs(vl)>5?1.5:3.2));
  const V0=Math.hypot(vf,vl);vl*=Math.exp(-(1.1+9.5*S.presa*S.presa)*(S.suolo>=2?.6:1)*dt);const V1=Math.hypot(vf,vl);if(!mano&&V1>.5&&V0>V1&&vf>0)vf+=(V0-V1)*.72*(vf/V1);   // uscendo dalla derapata la velocità torna in avanti
  S.vx=fx*vf+rx*vl;S.vz=fz*vf+rz*vl}
 else S.w*=Math.exp(-.6*dt);
 S.psi+=S.w*dt;S.x+=S.vx*dt;S.z+=S.vz*dt;S.vf=vf;S.vl=vl;
 const t=suolo(S.x,S.z);S.suolo=t;const h=altezza(t);
 if(S.terra){if(t===4){S.terra=false;S.vy=0}else{const d=h-S.y;S.y+=clamp(d,-2.4*dt,2.4*dt)}}
 else{S.vy-=PG*dt;S.y+=S.vy*dt;if(t===4){if(S.y<MARE+.2&&!S.bagno){S.bagno=.01;SUONO.botto(.8);avviso('In acqua!');for(let i=0;i<26;i++)FUMO.spara(S.x+(Math.random()-.5)*3,MARE+.3,S.z+(Math.random()-.5)*3,(Math.random()-.5)*7,4+Math.random()*7,(Math.random()-.5)*7,.8,1.1,ACQC)}}
  else if(S.y<=h&&S.vy<=0){S.y=h;const b=-S.vy;S.vy=0;S.terra=true;S.schiac=Math.min(1,b/9);if(b>4){SUONO.botto(.2);S.scossa=Math.max(S.scossa,.12)}atterrato()}}
 // muri e alberi
 const v0=Math.hypot(S.vx,S.vz),c=contro(S,MIA.hl-MIA.hw,MIA.hw,.22);if(c>3){S.scossa=Math.max(S.scossa,Math.min(.7,c/26));if(S.T-S.urto>.25){S.urto=S.T;SUONO.botto(Math.min(1,c/22));for(let i=0;i<Math.min(9,c);i++)FUMO.spara(S.x+fx*1.6,S.y+.6,S.z+fz*1.6,(Math.random()-.5)*5,1+Math.random()*3,(Math.random()-.5)*5,.55,.7)}}
 // il bordo della mappa
 const m=22,x0=OX+m,x1=OX+NX*RQ-m,z0=OZ+m,z1=OZ+NZ*RQ-m;if(S.x<x0||S.x>x1||S.z<z0||S.z>z1){S.x=clamp(S.x,x0,x1);S.z=clamp(S.z,z0,z1);S.vx*=-.3;S.vz*=-.3;S.psi=Math.atan2(-S.x,S.z);avviso('La mappa finisce qui')}
 for(const v of TRAF)if(v.A)tocca(v);for(const v of sostaVicine)tocca(v)}
const ACQC=col(0xbfe6ea);
// due rettangoli girati: di quanto si toccano, e in che direzione
function tocca(v){const dx=v.x-S.x,dz=v.z-S.z,M=v.M,rr=M.hl+MIA.hl+.5;if(dx*dx+dz*dz>rr*rr)return;const A=[[Math.sin(S.psi),-Math.cos(S.psi),MIA.hl,MIA.hw],[Math.sin(v.psi),-Math.cos(v.psi),M.hl,M.hw]];let min=1e9,nx=0,nz=0;
 for(const [ax,az] of [[A[0][0],A[0][1]],[-A[0][1],A[0][0]],[A[1][0],A[1][1]],[-A[1][1],A[1][0]]]){let r=0;for(const [fx,fz,l,w] of A)r+=Math.abs(ax*fx+az*fz)*l+Math.abs(-ax*fz+az*fx)*w;const d=dx*ax+dz*az,o=r-Math.abs(d);if(o<=0)return;if(o<min){min=o;const s=d>0?1:-1;nx=ax*s;nz=az*s}}
 const su=S.y-v.y;if(su>M.h-.02){S.sotto.add(v);return}
 if(su>M.h-.55&&S.vy<0){S.y=v.y+M.h;S.vy=5.2;S.terra=false;v.sch=.72;setTimeout(()=>v.sch=1,140);S.sotto.delete(v);S.rimb=true;SUONO.botto(.5);avviso('Boing!');return}
 // urto: impulso lungo la normale, l'altra auto parte e gira
 const cx=S.x+nx*MIA.hl*.8,cz=S.z+nz*MIA.hl*.8,rvx=S.vx-(v.vx||0),rvz=S.vz-(v.vz||0),vn=rvx*nx+rvz*nz,m1=MIA.massa,m2=M.massa,q=m1/(m1+m2);S.x-=nx*min*(1-q);S.z-=nz*min*(1-q);v.x+=nx*min*q;v.z+=nz*min*q;
 if(vn>.3){const j=1.28*vn/(1/m1+1/m2);S.vx-=nx*j/m1;S.vz-=nz*j/m1;v.vx=(v.vx||0)+nx*j/m2;v.vz=(v.vz||0)+nz*j/m2;const lx=cx-v.x,lz=cz-v.z;v.w=(v.w||0)+clamp((lx*nz-lz*nx)*j/m2*.22,-4,4);S.w+=clamp(((cx-S.x)*-nz+(cz-S.z)*nx)*j/m1*.05,-1.6,1.6);
  if(vn>2.5){v.libero=Math.max(v.libero||0,.01);v.vy=Math.max(v.vy||0,Math.min(4,vn*.13));v.bz=clamp((lx*Math.cos(v.psi)+lz*Math.sin(v.psi))*vn*.012,-.4,.4);if(S.T-S.urto>.2){S.urto=S.T;S.scossa=Math.max(S.scossa,Math.min(.8,vn/24));SUONO.botto(Math.min(1,vn/20));for(let i=0;i<Math.min(12,vn);i++)FUMO.spara(cx,S.y+.7,cz,(Math.random()-.5)*7,1+Math.random()*4,(Math.random()-.5)*7,.5,.7,i%3?BIANCOC:SCINT)}}
  else if(v.sosta)v.libero=.01}}
const SCINT=col(0xffc24a),NOMEV={util:"un'auto",berl:"un'auto",furg:'un furgone',taxi:'un taxi',bus:'un autobus'};
function atterrato(){const n=S.sotto.size;if(n&&!S.rimb){S.salti+=n;$('sal').textContent=S.salti;const v=[...S.sotto][0];avviso(n>1?n+' in un salto solo!':'Saltat'+(/auto$/.test(NOMEV[v.k])?'a ':'o ')+NOMEV[v.k]+'!',n>1?'Doppietta':'')}S.sotto.clear();S.rimb=false}
let gomme=null;
function giro(dt){S.T+=dt;if(S.stato==='intro')return;
 if(S.bagno){S.bagno+=dt;S.y=Math.max(MARE-2.4,S.y-dt*1.6);S.vx*=1-2*dt;S.vz*=1-2*dt;if(S.bagno>1.7)rimetti();return}
 const su=leggi(dt);if(su&&S.terra&&S.T-S.tSalto>.2){S.vy=SALTO;S.terra=false;S.tSalto=S.T;S.sotto.clear();S.rimb=false;S.suola=1;SUONO.botto(.12);for(const s of [-1,1])FUMO.spara(S.x+Math.cos(S.psi)*s*.8,S.y+.1,S.z+Math.sin(S.psi)*s*.8,Math.cos(S.psi)*s*2,.4,Math.sin(S.psi)*s*2,.7,.5)}
 const n=Math.ceil(dt*120);for(let i=0;i<n;i++)passo(dt/n);
 // ogni tanto si segna un punto buono dove tornare
 S.tBuono+=dt;if(S.tBuono>.5&&S.terra&&S.suolo===0&&Math.hypot(S.vx,S.vz)>3){S.tBuono=0;S.buono=[S.x,S.z]}
 const V=Math.hypot(S.vx,S.vz),str=S.terra?clamp((Math.abs(S.vl)-2.2)/7,0,1)+(S.mano&&V>4?.35:0)+(S.sy>.6&&S.vf>12?.4:0):0;S.str=str;
 const g=[-1,1].map(s=>{const c=Math.cos(S.psi),q=Math.sin(S.psi);return [S.x+c*s*.76-q*1.24,S.z+q*s*.76+c*1.24]});if(str>.12&&S.suolo<2){if(gomme)g.forEach((p,i)=>SEGNI.metti(gomme[i],p,S.y+.02));gomme=g;if(Math.random()<dt*26*Math.min(1,str*1.5)){const p=g[Math.random()<.5?0:1];FUMO.spara(p[0],S.y+.15,p[1],S.vx*.2+(Math.random()-.5),.5+Math.random()*.6,S.vz*.2+(Math.random()-.5),.8+str*.6,.9)}}else gomme=null;
 if(S.suolo>=2&&S.terra&&V>5&&Math.random()<dt*22){const p=g[Math.random()<.5?0:1];FUMO.spara(p[0],S.y+.1,p[1],S.vx*.1,1+Math.random(),S.vz*.1,.5,.7,S.suolo===3?SABC:TERC)}
 SUONO.giro(V,Math.max(0,-S.sy),Math.min(1,str),S.pausa)}
const SABC=col(0xe6cf9c),TERC=col(0xa9946a);
function corpo(dt){const R=MIA.R,B=MIA.S,k=Math.min(1,dt*9);R.position.set(S.x,S.y,S.z);R.rotation.set(0,-S.psi,0);S.schiac=Math.max(0,(S.schiac||0)-dt*4);
 const aria=!S.terra;S.pit=(S.pit||0)+((S.bagno?-.35:aria?clamp(S.vy*.028,-.2,.2):clamp(S.acc*.0042,-.075,.06))-(S.pit||0))*k;S.rol=(S.rol||0)+((aria?0:clamp(S.w*S.vf*.0032,-.085,.085))-(S.rol||0))*k;
 B.rotation.set(S.pit,0,S.rol);B.position.y=(aria?.07:0)-S.schiac*.13;MIA.stop.visible=S.sy>.15||S.mano;S.giriR+=S.vf*dt/.34*(S.mano?.15:1);
 MIA.RU4.forEach((r,i)=>{r.w.rotation.x=-S.giriR;r.st.rotation.y=i<2?-S.sx*.5*clamp(1.2-Math.abs(S.vf)/60,.35,1):0;r.st.position.y=.34-(aria?.09:0)+(aria?S.pit*-r.z:0)*.6})}

// ---------- telecamera: dietro, più larga quando corri; non entra nei palazzi ----------
const guarda=V3();
function piazzaCamera(dt,subito){const V=Math.hypot(S.vx,S.vz),mov=V>4&&S.vf>-1?Math.atan2(S.vx,-S.vz):S.psi,m=S.vf<-3?S.psi+Math.PI*0:S.psi+ang(mov-S.psi)*.45,k=subito?1:1-Math.exp(-dt*(3.2+V*.05));S.camPsi+=ang(m-S.camPsi)*k;
 let D=6.3+V*.045,H=2.45+V*.012;const fx=Math.sin(S.camPsi),fz=-Math.cos(S.camPsi);
 // se dietro c'è un muro la telecamera si avvicina
 let t=1;const ax=S.x,az=S.z,bx=S.x-fx*(D+.6),bz=S.z-fz*(D+.6);for(let i=0;i<=2;i++){const k=kU(ax+(bx-ax)*i/2,az+(bz-az)*i/2);for(const m of MURI.get(k)||[]){const r1=bx-ax,r2=bz-az,s1=m.bx-m.ax,s2=m.bz-m.az,d=r1*s2-r2*s1;if(Math.abs(d)<1e-6)continue;const q=((m.ax-ax)*s2-(m.az-az)*s1)/d,u=((m.ax-ax)*r2-(m.az-az)*r1)/d;if(q>0&&q<t&&u>=0&&u<=1)t=q}}
 S.camT=subito?t:Math.min(t,(S.camT||1)+dt*.9);D=Math.max(1.6,D*S.camT);H+=(1-S.camT)*1.6;S.camY=subito?S.y:(S.camY||0)+(S.y-(S.camY||0))*(1-Math.exp(-dt*7));
 S.scossa*=Math.exp(-6*dt);const q=S.scossa,j=()=>(Math.random()-.5)*q;cam.position.set(S.x-fx*D+j(),Math.max(.5,S.camY+H+j()),S.z-fz*D+j());guarda.set(S.x+fx*5,S.camY+1.05,S.z+fz*5);cam.lookAt(guarda);
 const f=clamp((innerWidth<innerHeight?72:58)+V*.36,50,84);if(Math.abs(cam.fov-f)>.05){cam.fov+=(f-cam.fov)*Math.min(1,dt*4+(subito?1:0));cam.updateProjectionMatrix()}}

// ---------- cartina ----------
const CK=TEL?.28:.4,CARTA=(()=>{const c=document.createElement('canvas');c.width=NX*RQ*CK;c.height=NZ*RQ*CK;const g=c.getContext('2d');g.setTransform(CK,0,0,CK,-OX*CK,-OZ*CK);g.fillStyle='#ead9bd';g.fillRect(OX,OZ,NX*RQ,NZ*RQ);
 const L=(k,f)=>{g.fillStyle=f;g.beginPath();for(const R of RIQ)for(const an of R[k])for(const a of an){for(let i=0;i<a.length;i+=2)i?g.lineTo(a[i],a[i+1]):g.moveTo(a[i],a[i+1]);g.closePath()}g.fill('evenodd')};L('verde','#a9c07a');L('sabbia','#f3e2b4');L('acqua','#7fb9c6');
 g.lineCap=g.lineJoin='round';for(const p of [1,2,3,4,5,6]){g.strokeStyle=p>=4?'#fffdf6':'#fff8ea';g.lineWidth=[0,4,8,10,14,17,18][p];g.beginPath();for(const A of ARCHI)if(A.c===p)A.P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}
 const T=MAPPA.luoghi;for(const [k,t] of [['sagrada','#d9563f'],['glories','#2f6fd0'],['arc','#c9744d'],['colom','#3b7a5a'],['arts','#7e95a0'],['pedrera','#e0a030'],['catedral','#8a6a4a']]){g.fillStyle=t;g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.arc(T[k][0],T[k][1],24,0,7);g.stroke();g.fill()}return c})();
const gc=$('carta').getContext('2d');function carta(){const c=$('carta'),W=c.width,V=Math.hypot(S.vx,S.vz),z=(TEL?.62:.55)/(1+V*.012);gc.setTransform(1,0,0,1,0,0);gc.fillStyle='#ead9bd';gc.fillRect(0,0,W,W);gc.translate(W/2,W*.6);gc.rotate(-S.camPsi);gc.scale(z/CK,z/CK);gc.drawImage(CARTA,-(S.x-OX)*CK,-(S.z-OZ)*CK);
 gc.setTransform(1,0,0,1,W/2,W*.6);gc.rotate(S.psi-S.camPsi);gc.fillStyle='#d9563f';gc.strokeStyle='#fff';gc.lineWidth=3;gc.beginPath();gc.moveTo(0,-13);gc.lineTo(9,10);gc.lineTo(0,5);gc.lineTo(-9,10);gc.closePath();gc.stroke();gc.fill()}
let tVia=0,tC=0;function hud(dt){$('vel').textContent=Math.round(Math.abs(Math.hypot(S.vx,S.vz))*3.6);$('pomo').style.transform=`translate(${S.sx*34}px,${S.sy*34}px)`;tVia-=dt;tC-=dt;if(tVia<=0){tVia=.35;const o=viaVicina(S.x,S.z,0,true);if(o&&o.d<45){const n=o.A.n.replace(/ \(.*/,'');if($('via').textContent!==n)$('via').textContent=n}}if(tC<=0){tC=.033;carta()}if(tAvv>0){tAvv-=dt;if(tAvv<=0)$('trick').hidden=true}}

// ---------- partenze ----------
const PARTENZE=[{n:'Plaça Catalunya',x:-18,z:-118,v:[-440,-500]},{n:'Passeig de Gràcia',x:-290,z:-330,v:[-700,-900]},{n:'Sagrada Família',x:506,z:-2075,v:[358,-1839]},{n:'Arc de Triomf',x:702,z:-623,v:[885,-447]},{n:'Monumento a Colombo',x:367,z:1181,v:[645,1247]},{n:'Porto Olimpico',x:1957,z:-302,v:[2230,-40]},{n:'Torre Glòries',x:1750,z:-1666,v:[1626,-1833]},{n:"Plaça d'Espanya",x:-1785,z:1237,v:[-1685,1400]}];
function posa(x,z,vx,vz,cmin=2){let o=viaVicina(x,z,cmin)||viaVicina(x,z,1);if(!o)return;const A=o.A,q=lungo(A,clamp(o.s,Math.min(6,A.L/2),Math.max(A.L-6,A.L/2)),{});let d=1;if(vx!==undefined)d=(vx-q.x)*q.dx+(vz-q.z)*q.dz>=0?1:-1;else if(A.v)d=A.v;else d=Math.sin(S.psi)*q.dx-Math.cos(S.psi)*q.dz>=0?1:-1;
 Object.assign(S,{x:q.x,z:q.z,y:0,psi:Math.atan2(q.dx*d,-q.dz*d),vx:0,vz:0,vf:0,vl:0,w:0,vy:0,terra:true,bagno:0,presa:1,sx:0,sy:0,acc:0,suolo:0});S.sotto.clear();gomme=null;S.camPsi=S.psi;S.camT=1;for(const v of TRAF)if(v.A&&Math.hypot(v.x-S.x,v.z-S.z)<14){v.A=null;v.x=1e6}for(const v of sostaVicine)if(Math.hypot(v.x-S.x,v.z-S.z)<11){v.x+=1e5}}
function rimetti(){const b=S.buono;posa(b?b[0]:S.x,b?b[1]:S.z,undefined,undefined,1);piazzaCamera(.016,true)}
function vaiA(i){const p=PARTENZE[i];S.buono=null;posa(p.x,p.z,p.v[0],p.v[1]);S.primo=true;for(const v of TRAF)v.A=null;giroCitta(S.x,S.z,TEL?250:400);tSosta=0;giroSosta(0,S.x,S.z);giroTraffico(0,S);S.primo=false;for(const v of TRAF)if(v.A&&Math.hypot(v.x-S.x,v.z-S.z)<14){v.A=null;v.x=1e6}piazzaCamera(.016,true)}
function missione(i=0){if(!S.intro)return;if(typeof i!=='number')i=0;$('msg').hidden=true;S.intro=false;S.stato='guida';SUONO.via();avviso('Via!')}
function parti(){if(S.intro)missione()}
function apriMenu(a){$('menu').hidden=!a;S.pausa=a;$('suoni').textContent='Suoni: '+(SUONO.acceso?'accesi':'spenti');SUONO.giro(0,0,0,true)}
$('vai').onclick=e=>{e.stopPropagation();missione()};$('imp').onclick=e=>{e.stopPropagation();e.currentTarget.blur();apriMenu(true)};$('chiudi').onclick=e=>{e.stopPropagation();apriMenu(false)};$('strada').onclick=e=>{e.stopPropagation();apriMenu(false);S.intro?missione():rimetti()};$('suoni').onclick=e=>{e.stopPropagation();SUONO.cambia();$('suoni').textContent='Suoni: '+(SUONO.acceso?'accesi':'spenti')};
PARTENZE.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p.n;b.onclick=e=>{e.stopPropagation();apriMenu(false);if(S.intro)missione();vaiA(i);avviso(p.n)};$('da').append(b)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)SUONO.giro(0,0,0,true)});

// ---------- il giro di ogni fotogramma ----------
const om={c:sun.shadow.camera,R:TEL?60:95};{om.c.left=om.c.bottom=-om.R;om.c.right=om.c.top=om.R;om.c.near=1;om.c.far=420;om.c.updateProjectionMatrix();sun.shadow.mapSize.set(TEL?1024:3072,TEL?1024:3072);sun.shadow.normalBias=.12;sun.shadow.bias=-.0004}
const SOLE2=V3(-.52,.8,.42).normalize();cam.near=.4;cam.far=9000;cam.updateProjectionMatrix();sun.intensity=1.55;hemi.intensity=.95;hemi.color.copy(col(0xcfdcec));hemi.groundColor.copy(col(0xbfae98));ren.toneMappingExposure=1;
function luceSole(){const fx=Math.sin(S.camPsi),fz=-Math.cos(S.camPsi),q=om.R*2/sun.shadow.mapSize.x*8,x=Math.round((S.x+fx*om.R*.62)/q)*q,z=Math.round((S.z+fz*om.R*.62)/q)*q;sun.target.position.set(x,0,z);sun.position.set(x,0,z).addScaledVector(SOLE2,200)}
function mondo(dt,ms){giroCitta(S.x,S.z,ms);giroSosta(dt,S.x,S.z);giroTraffico(dt,S);FUMO.giro(dt)}
let ultimo=performance.now(),nF=0,sF=0;
function disegna(){const ora=performance.now(),vero=(ora-ultimo)/1000,dt=Math.min(.05,vero);ultimo=ora;
 if(!S.pausa){giro(dt);corpo(dt);if(S.intro)orbita(ora/1000);else piazzaCamera(dt);hud(dt);mondo(dt,4)}luceSole();skyM.uniforms.t.value=ora/1000;rendi();
 // dispositivo lento: si toglie qualcosa alla volta (risoluzione, distanza, ombre)
 if(vero<.5&&!S.pausa&&!S.intro){nF++;sF+=vero;if(nF>=150){const m=sF/nF;nF=sF=0;if(m>.027&&lento<4)alleggerisci()}}}
let lento=0;function alleggerisci(){lento++;if(lento===1){ren.setPixelRatio(1);misura()}else if(lento===2){VISTA.r*=.68;VISTA.dett*=.7;VISTA.alb*=.7;limita()}else if(lento===3){sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}ren.setPixelRatio(.75);misura()}else{ren.shadowMap.autoUpdate=false;sun.castShadow=false}}
function orbita(t){const a=S.psi+Math.PI+.75+Math.sin(t*.13)*.5;cam.position.set(S.x+Math.sin(a)*7.4,S.y+2.3,S.z-Math.cos(a)*7.4);cam.lookAt(S.x,S.y+1.15,S.z)}
window.aereo={stato:()=>S};
window.prova={auto:v=>Object.assign(v,{k:'berl',M:MODELLI.berl,col:VERNICE.berl[0],A:ARCHI[0],bx:0,bz:0,sch:1}),S,TRAF,ARCHI,NODI,RIQ,MURI,PARTENZE,VISTA,cam,ren,sc,sun,THREE,vaiA,posa,suolo,lungo,suArco,viaVicina,sceglie,puntoCorsia,uscite,sosta:()=>sostaVicine,missione,rimetti,giroCitta,
 giro:(n,dt=1/60)=>{for(let i=0;i<n;i++){giro(dt);corpo(dt);piazzaCamera(dt);hud(dt);mondo(dt,2)}},foto:(q=.9)=>{luceSole();rendi();return ren.domElement.toDataURL('image/jpeg',q)}};
misura();vaiA(0);S.stato='intro';
// prima si finisce la zona intorno, poi si parte
if(!/prova=1/.test(location.search))ren.setAnimationLoop(disegna);
