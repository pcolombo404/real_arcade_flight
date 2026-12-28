// ===================== MISSIONE IN MONTAGNA: IL VOLO =====================
// Lo stesso volo del gioco (stesse formule e stesse costanti C, K, G): portanza, resistenza, derapata, motore, rollio.
// In più: la bufera dei passi (come il vento dei varchi), il vento sopra le creste, l'acqua degli scarichi della diga,
// l'aria sottile in quota e il vento di traverso sulla pista del rifugio, dove si atterra.
let DATI={};
const S={pos:V3(),v:V3(),q:new THREE.Quaternion(),w:V3(),sx:0,sy:0,rud:0,t:0,tempo:0,urti:0,fase:'pronto',caduto:0,calma:0,wf:0,jf:0,acq:0,atterrato:false,vinto:false};
const vento=V3(),vl=V3(),F=V3(),dq=new THREE.Quaternion(),qi=new THREE.Quaternion(),eu=new THREE.Euler(),Yax=V3(0,1,0);
const verso=(a,b,p)=>a<b?Math.min(b,a+p):Math.max(b,a-p);
// punti dell'aereo che urtano (pancia, punte delle ali, muso) e i due segmenti per i cavi (ala, fusoliera)
const URTI=[[0,-1.2,-.8],[-5,-.3,-.75],[5,-.3,-.75],[0,0,-3.2],[-2.5,-.3,-.75],[2.5,-.3,-.75],[0,.9,4]];
const _a=V3(),_b=V3(),_p=V3();
const buferaQui=z=>{let B=null,d=1e9;for(const b of BUFERE){const e=Math.abs(z-b.z);if(e<d){d=e;B=b}}return d<400?B:null};
const finale=z=>ss(PISTA.z0+520,PISTA.z0+220,z);       // in atterraggio il motore va al minimo
const VENTO_PISTA=16;                                  // vento di traverso sulla pista, m/s, da sinistra
function partiDa(z,dx,dy,vel=60){const x=cv(z)+dx,y=fondo(z)+dy,yaw=prua(z);S.pos.set(x,y,z);S.q.setFromAxisAngle(Yax,yaw);S.v.set(0,0,-vel).applyQuaternion(S.q);S.w.set(0,0,0);
 S.sx=S.sy=S.rud=S.wf=S.jf=S.acq=0;S.atterrato=false;S.caduto=0;camP.copy(S.pos).add(V3(0,4,16).applyQuaternion(S.q));camU.set(0,1,0)}
function riparti(){const z=S.pos.z;let R=RIPARTI[0];for(const r of RIPARTI)if(r[0]>z+120)R=r;
 // vicino a una bufera si riparte 360 m prima, così il vento è pieno come la prima volta (come nei varchi del gioco)
 for(const B of BUFERE)if(z<B.z+300&&z>B.z-200&&R[0]<B.z+360){const r=RIPARTI.filter(r=>r[0]>=B.z+360).pop();if(r)R=r}
 // atterraggio sbagliato: si riparte appena fuori dalla grotta, con tutto l'avvicinamento davanti
 if(z<PISTA.z0+400)R=RIPARTI.filter(r=>r[0]>=PISTA.z0+400).pop();
 if(R[0]>GA.z0&&z<GA.z0)rimettiValanga();if(z<GR.z0+200)rimettiGrotta();
 partiDa(R[0],R[1],R[2]);S.calma=3}
function botto(perche){S.urti++;S.caduto=2.2;$('tit').textContent=perche;$('aiuto').hidden=true;$('via').textContent='Si riparte subito, un po\' più indietro.';$('msg').hidden=false;for(let i=0;i<14;i++){const f=fumo[i];f.e=0;f.m.position.copy(S.pos);f.v.set((Math.random()-.5)*14,Math.random()*10,(Math.random()-.5)*14)}}
const perche=n=>n==='roccia'?'Hai toccato la roccia':n==='neve'?'Sei finito nella neve':n==='il lago'?'Sei finito nel lago':n==='la valanga'?'Travolto dalla valanga: dentro la galleria eri al riparo':'Sei finito contro '+n;
function passo(dt){S.tempo+=dt;
 if(S.atterrato){const sp=Math.hypot(S.v.x,S.v.z),ns=Math.max(0,sp-7*dt);S.v.y=0;if(sp>0){S.v.x*=ns/sp;S.v.z*=ns/sp}S.pos.addScaledVector(S.v,dt);S.pos.y+=(pistaY(S.pos.z)+3.47-S.pos.y)*Math.min(1,8*dt);
  eu.setFromQuaternion(S.q,'YXZ');eu.x*=Math.exp(-4*dt);eu.z*=Math.exp(-6*dt);S.q.setFromEuler(eu);S.sx=S.sy=S.rud=0;S.w.set(0,0,0);if(ns<.5&&!S.vinto){S.vinto=true;fine()}return}
 const fr=tasti.ArrowRight||tasti.ArrowLeft||tasti.ArrowUp||tasti.ArrowDown,an=fr?null:drag;
 const fi=tasti.shift?C.fine:1,tx=an?an.x:((tasti.ArrowRight?1:0)-(tasti.ArrowLeft?1:0))*fi,ty=an?an.y:((tasti.ArrowDown?1:0)-(tasti.ArrowUp?1:0))*fi;
 S.sx=verso(S.sx,tx,an?14*dt:(tx?C.prontezza:C.ritorno)*dt);S.sy=verso(S.sy,ty,an?14*dt:(ty?C.prontezza:C.ritorno)*dt);
 const tr=(tasti.d||ped.d?1:0)-(tasti.a||ped.a?1:0);S.rud=verso(S.rud,tr,(tr?C.prontezza:C.ritorno)*dt);
 S.t+=dt;S.calma=Math.max(0,S.calma-dt);const T=S.t,z=S.pos.z;
 // vento sopra le creste, a raffiche (come sopra le guglie)
 const Ho=fondo(z)+Math.min(parete(z)*.82,cielo(z)),wf=S.wf=ss(Ho-6,Ho+18,S.pos.y);
 if(wf>0){const th=1.3*Math.sin(T*.7)+.9*Math.sin(T*1.9+1),fz=wf*C.vento*(1+.35*Math.sin(T*2.3)+.25*Math.sin(T*5.1));vento.set(Math.cos(th)*fz,-wf*(10+8*Math.sin(T*3.1)),Math.sin(th)*fz)}else vento.set(0,0,0);
 // la bufera: sale piano prima del passo, è al massimo davanti al passo, poi cala; a raffiche, ti solleva e ti fa rollare
 const Bf=buferaQui(z);{const d=Bf?z-Bf.z:0;S.jf=Bf?(Bf.f||1)*(d>0?Math.pow(ss(240,0,d),1.6):ss(-150,0,d))*(1-ss(0,1.5,S.calma)):0}
 if(S.jf>0){const r=1+.45*Math.sin(T*5.3)+.3*Math.sin(T*11.7+1);vento.x-=Bf.l*C.ventoBuchi*S.jf*r;vento.y+=C.ventoBuchi*.35*S.jf*Math.sin(T*3.1+2);S.w.z+=Bf.l*S.jf*1.1*r*dt}
 // sulla pista: vento forte di traverso da sinistra, a raffiche
 const vp=S.vp=ss(PISTA.z0+900,PISTA.z0+500,z);if(vp>0)vento.x+=vp*VENTO_PISTA*(1+.35*Math.sin(T*1.7)+.25*Math.sin(T*4.3+1));
 vl.copy(S.v).sub(vento).applyQuaternion(qi.copy(S.q).invert());
 const aria=1-.16*ss(250,430,S.pos.y);                 // in quota l'aria è sottile: l'ala porta meno
 const V=Math.max(vl.length(),1),al=Math.atan2(-vl.y,-vl.z),be=Math.atan2(vl.x,Math.max(-vl.z,1)),Q=K*V*V*aria;
 let cl=.35+5*clamp(al,-.28,.28);if(Math.abs(al)>.28)cl*=Math.max(.35,1-(Math.abs(al)-.28)*3.5);
 const cd=.06+.05*cl*cl+(Math.abs(al)>.28?.4:0),f=1/V;
 F.set(0,-vl.z*f,vl.y*f).multiplyScalar(Q*cl);
 F.addScaledVector(vl,-f*Q*cd);F.x-=Q*be*C.derapata;F.z-=Math.min(5,C.potenza/V)*(1-(1-C.minimo)*finale(z));
 // acqua degli scarichi della diga: una gran spinta in giù, come la cascata
 const aq=acquaDiga(S.pos);S.acq+=(aq-S.acq)*Math.min(1,dt*(aq?30:3));
 F.applyQuaternion(S.q);F.y-=G+aq*C.cascata;if(aq){S.v.multiplyScalar(1-.5*dt);S.w.z+=3*Math.sin(T*9)*dt}
 F.x+=wf*C.vento*.7*Math.sin(T*2.9);F.y+=wf*C.vento*.5*Math.sin(T*4.7+2);
 S.v.addScaledVector(F,dt);
 eu.setFromQuaternion(S.q,'YXZ');
 const eff=clamp(V/45,.25,1.25),at=S.sy*(S.sy>0?C.tira:C.spingi)-(1-Math.abs(S.sy))*clamp(S.v.y*.002,-.05,.05)*(1-2*(S.q.x*S.q.x+S.q.z*S.q.z))+wf*.12*Math.sin(T*3.7+1);
 S.w.x+=((at-al)*9*eff-S.w.x*3)*dt;
 const rz=(-S.sx*C.rollio+be*C.rollioDaTimone)*eff+wf*(3*Math.sin(T*4.3)+1.8*Math.sin(T*7.7+2));
 S.w.z+=(rz-S.w.z)*Math.min(1,6*dt);S.w.y+=(-be*2.5-S.rud*C.timone*eff-S.w.y)*Math.min(1,5*dt);
 const n=S.w.length();if(n>1e-6){dq.setFromAxisAngle(F.copy(S.w).multiplyScalar(1/n),n*dt);S.q.multiply(dq).normalize()}
 S.pos.addScaledVector(S.v,dt);
 // ATTERRAGGIO: le ruote toccano la pista. Scendi piano, ali quasi livellate, muso non in giù, e dritto lungo la pista (col vento di traverso si arriva col muso girato: va raddrizzato col timone all'ultimo)
 if(z<PISTA.z0+40&&z>PISTA.z1){const yg=pistaY(z),dx=S.pos.x-cv(z);if(Math.abs(dx)<20&&S.pos.y-yg<=3.55){eu.setFromQuaternion(S.q,'YXZ');let dy=eu.y-prua(z);dy=Math.atan2(Math.sin(dy),Math.cos(dy));
   if(S.v.y>-C.toccata&&Math.abs(eu.z)<.3&&eu.x>-.12&&Math.abs(dy)<.7){S.atterrato=true;S.v.set(0,0,-Math.hypot(S.v.x,S.v.z)).applyAxisAngle(Yax,prua(z));S.q.setFromEuler(eu.set(eu.x,prua(z),eu.z,'YXZ'));return}
   botto(S.v.y<=-C.toccata?'Atterraggio troppo duro':Math.abs(eu.z)>=.3?'Hai toccato con un\'ala':eu.x<=-.12?'Hai toccato di muso':'Hai toccato troppo di traverso');return}}
 if(z<PISTA.z1-150&&!S.atterrato){botto('Hai mancato la pista del rifugio');return}
 // urti: i punti dell'aereo, e l'ala e la fusoliera intere contro cavi e corde
 for(const u of URTI){_p.set(u[0],u[1],u[2]).applyQuaternion(S.q).add(S.pos);const c=cosa(_p);if(c){botto(perche(c));return}}
 _a.set(-5,-.3,-.75).applyQuaternion(S.q).add(S.pos);_b.set(5,-.3,-.75).applyQuaternion(S.q).add(S.pos);let c=cosaSeg(_a,_b);
 if(!c){_a.set(0,0,-3.2).applyQuaternion(S.q).add(S.pos);_b.set(0,.9,4).applyQuaternion(S.q).add(S.pos);c=cosaSeg(_a,_b)}if(c){botto(perche(c));return}
}

// ---------- TELECAMERA (come nel gioco: dietro, si inclina un po' con l'aereo, non entra nella roccia) ----------
const camP=V3(),camU=V3(0,1,0),meta=V3(),tmp=V3(),su=V3(),av=V3();
const fumo=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6,0),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));sc.add(m);fumo.push({m,e:9,v:V3()})}
// le strisce del vento attorno all'aereo (come nel gioco)
const NSO=140,so=[],spA=new Float32Array(NSO*6),sgA=new THREE.BufferGeometry();for(let i=0;i<NSO;i++)so.push(V3((Math.random()-.5)*160,(Math.random()-.5)*80,(Math.random()-.5)*160));
sgA.setAttribute('position',new THREE.BufferAttribute(spA,3));const strieA=new THREE.LineSegments(sgA,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.6}));strieA.frustumCulled=false;sc.add(strieA);
function disegna(dt){
 const t=S.t;for(const f of ANIMA)f(t,S.pos,dt);
 ae.position.copy(S.pos);ae.quaternion.copy(S.q);MOD[scelto].eli.rotation.z+=dt*31;
 {const Mo=MOD[scelto];Mo.tim.rotation.y=S.rud*.45;Mo.alD.rotation.x=-S.sx*.4;Mo.alS.rotation.x=S.sx*.4;Mo.eq.rotation.x=-S.sy*.42}
 $('ps').classList.toggle('on',S.rud<-.05);$('pdx').classList.toggle('on',S.rud>.05);
 su.set(0,1,0).applyQuaternion(S.q);av.set(0,0,-1).applyQuaternion(S.q);
 tmp.copy(S.v);if(tmp.lengthSq()<1)tmp.copy(av);tmp.normalize().lerp(av,.5).normalize();
 const k=1-Math.exp(-3.2*dt);camU.lerp(meta.set(0,1,0).lerp(su,.45),k).normalize();
 meta.copy(S.pos).addScaledVector(tmp,-15).addScaledVector(camU,4);
 camP.addScaledVector(S.fase==='volo'&&!S.caduto?S.v:V3(),dt);camP.lerp(meta,1-Math.exp(-5*dt));for(let i=0;i<8&&cosa(_p.set(camP.x,camP.y-2,camP.z));i++)camP.lerp(S.pos,.2);
 cam.position.copy(camP);cam.up.copy(camU);cam.lookAt(meta.copy(S.pos).addScaledVector(tmp,14).addScaledVector(camU,1));
 sky.position.copy(camP);skyM.uniforms.t.value+=dt;
 sun.target.position.set(Math.round(S.pos.x/16)*16,S.pos.y-40,Math.round(S.pos.z/16)*16);sun.position.copy(sun.target.position).addScaledVector(SOLE,900);
 // nella grotta: meno luce del sole, nebbia azzurra
 {const g=S.pos.z<GR.z0+40&&S.pos.z>GR.z1-40&&S.pos.y<tettoG(S.pos.x,S.pos.z)+10?1:0;S.gr=(S.gr||0)+(g-(S.gr||0))*Math.min(1,dt*2);sun.intensity=2.3*(1-.85*S.gr);hemi.intensity=.85*(1-.4*S.gr);sc.fog.color.copy(HAZE).lerp(col(0x7fd0e8),S.gr);sc.fog.near=500-300*S.gr;sc.fog.far=3400-1900*S.gr}
 for(const f of fumo){f.e+=dt;f.m.material.opacity=f.e<1.5?.7*(1-f.e/1.5):0;if(f.e<1.5){f.m.position.addScaledVector(f.v,dt);f.m.scale.setScalar(1+f.e*3)}}
 const R=pad.clientWidth/2-18;$('pomo').style.transform=`translate(${S.sx*R}px,${S.sy*R}px)`;
 $('vel').textContent=Math.round(S.v.length()*3.6);$('quo').textContent=Math.max(0,Math.round(S.pos.y-quota(S.pos.x,S.pos.z)));
 {const e=$('vento'),w=S.wf>=.15,j=S.jf>=.15,p=(S.vp||0)>=.3&&!S.atterrato;e.hidden=!(w||j||p)||!!S.caduto||S.fase!=='volo';if(!e.hidden)e.textContent=w?'Vento forte in alto: torna giù nella gola':j?'Bufera dal passo: vento di traverso':'Vento forte da sinistra: muso controvento'}
 {const e=$('liv'),z=S.pos.z,tx=S.fase!=='volo'||S.caduto||S.atterrato?'':BIVI.some(B=>z<B.z0+250&&z>B.z1)?'Bivio: a sinistra le guglie, a destra i muri di roccia':z<TR.z+500&&z>TR.z-40?'Il trampolino attraversa la valle: passa tra i cavalletti o sopra, attento agli sciatori':FUN.qui?'Le seggiovie a più piani: infilati tra un piano e l\'altro':z<PT.z1+300&&z>PT.z2-40?'I ponti tibetani dondolano':z<DG.z+400&&z>DG.z-30?'La diga: entra nello scarico asciutto':z<GA.z0+450&&z>GA.z1?'Valanga! Riempie tutta la valle: entra nella galleria a destra':z<AQ.z+450&&z>AQ.z-60?'Le aquile scendono in picchiata':z<VI.z+350&&z>VI.z-30?'Il viadotto: l\'arco in mezzo è il più alto':z<FR.z+450&&z>FR.z-60?'Frana! Gli stambecchi spingono i sassi giù dalla cengia a destra':z<GR.z0+350&&z>GR.z1?'La grotta sotto il ghiacciaio':z<PISTA.z0+800&&z>PISTA.z1?'Atterra sulla pista del rifugio: vento forte da sinistra':'';e.hidden=!tx;if(tx&&e.textContent!==tx)e.textContent=tx}
 strieA.visible=S.wf>.02||S.jf>.02||(S.vp||0)>.05;if(strieA.visible){strieA.material.opacity=.7*Math.max(S.wf,S.jf,(S.vp||0)*.8);tmp.copy(vento).sub(S.v);let n=0;for(const o of so){o.addScaledVector(tmp,dt);o.x=((o.x+80)%160+160)%160-80;o.y=((o.y+40)%80+80)%80-40;o.z=((o.z+80)%160+160)%160-80;
  spA[n++]=S.pos.x+o.x;spA[n++]=S.pos.y+o.y;spA[n++]=S.pos.z+o.z;spA[n++]=S.pos.x+o.x+tmp.x*.05;spA[n++]=S.pos.y+o.y+tmp.y*.05;spA[n++]=S.pos.z+o.z+tmp.z*.05}sgA.attributes.position.needsUpdate=true}
 rendiA()}

// ---------- ENTRATA, PARTENZA, FINE ----------
function inizia(d){DATI=d||{};S.tempo=0;S.urti=0;S.vinto=false;S.t=0;S.fase='pronto';scegliScarico(Math.floor(Math.random()*3));rimettiValanga();rimettiGrotta();partiDa(INIZIO,0,30);
 $('tit').textContent='Missione in montagna';$('aiuto').hidden=true;
 $('via').innerHTML='Si riparte dal paese e si sale fino al rifugio sul ghiacciaio.<br>Trampolino, seggiovie, ponti tibetani, la diga, la valanga, le aquile, la frana, le bufere e la grotta di ghiaccio.<br>In cima atterri sulla pista del rifugio, con il vento forte di traverso: muso controvento, e raddrizza col timone prima di toccare.<br><br><b>Premi un tasto per partire</b>';$('msg').hidden=false}
function avanti(){if(S.fase==='pronto'){S.fase='volo';$('msg').hidden=true;S.calma=0;return}if(S.fase==='fine'){FINITO()}}
function fine(){S.fase='fine';const T=S.tempo+(DATI.tempo||0),m=Math.floor(T/60),s=Math.floor(T%60),u=S.urti+(DATI.urti||0);
 if(DATI.giu)try{sessionStorage.setItem('volo-finito',JSON.stringify({tempo:T,urti:u}))}catch(_){}
 $('tit').textContent='Sei atterrato al rifugio!';$('aiuto').hidden=true;
 $('via').innerHTML=(DATI.tempo?'Milano, montagna, città, traforo e Alpi: in volo per ':'Missione in montagna finita in ')+'<b>'+m+' min '+s+' s</b>, con <b>'+u+'</b> '+(u===1?'incidente':'incidenti')+'.<br><br>'+(DATI.giu?'Non è finita: si torna a Milano in snowboard, dai rail ai cavi della seggiovia fino in piazza Duomo.<br><br><b>Premi un tasto per scendere</b>':'<b>Premi un tasto per ricominciare</b>');$('msg').hidden=false}
function giro(dt){
 if(S.fase==='volo'&&!S.pausa){if(S.caduto){S.caduto-=dt;if(S.caduto<=0){riparti();$('msg').hidden=true}}else{const n=Math.ceil(dt*120);for(let i=0;i<n&&!S.caduto&&S.fase==='volo';i++)passo(dt/n)}}
 disegna(dt)}
function chiudi(){for(const id of ['msg','vento','liv'])$(id).hidden=true}
