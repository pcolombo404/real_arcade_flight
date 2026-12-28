// ---------- DOPO L'AEREO: VOLO, MAGO, URTI, TELECAMERA ----------
const URTI=[[0,0,-3.3],[5,-.22,-1.3],[-5,-.22,-1.3],[0,1.6,4.2],[0,-1.4,-.8],[1.8,.1,3.6],[-1.8,.1,3.6]];
// urti divisi a fette lungo z, così se ne controllano pochi
const FETTA=60*VS/26,BIN={};for(const b of URTI_BOX){for(let k=Math.floor(b[4]/FETTA);k<=Math.floor(b[5]/FETTA);k++)(BIN[k]=BIN[k]||[]).push(b)}
function pieno(x,y,z,m=0){if(y<m)return true;const L=BIN[Math.floor(z/FETTA)];if(!L)return false;for(const b of L)if(x>b[0]-m&&x<b[1]+m&&y>b[2]-m&&y<b[3]+m&&z>b[4]-m&&z<b[5]+m)return true;return false}
const AUTO=/[?&]auto=1/.test(location.search); // pilota automatico, per provare che le case si attraversano
const S={pos:V3(),q:new THREE.Quaternion(),V:VEL,sx:0,sy:0,rud:0,fase:'intro',t:0,tempo:0,scala:VS,casa:0,k:0,ultimo:0,avviso:0};
// IL GIRO: i punti del vicolo e, dove una casa sbarra la strada, le sue tappe (finestra, dentro, porta). Ogni punto ha la direzione
// di marcia con cui ci si arriva: lo si è passato quando lo si è superato in quella direzione.
const GP=[];{const add=(x,y,z,ap,casa)=>GP.push({p:V3(x*VS,y*VS,z*VS),ap,casa});
 for(let k=0;k<GIRO.length;k++){add(...GIRO[k],0,-1);if(k+1<GIRO.length){const a=GIRO[k],b=GIRO[k+1],L=Math.hypot(b[0]-a[0],b[2]-a[2]);
  // le case che stanno su questo tratto, in ordine
  CASE.map((c,i)=>[c,i]).filter(([c])=>{const [x,,z]=c.wp[0],u=((x-a[0])*(b[0]-a[0])+(z-a[2])*(b[2]-a[2]))/L,w=Math.abs((x-a[0])*(b[2]-a[2])-(z-a[2])*(b[0]-a[0]))/L;return u>0&&u<L&&w<.5})
   .forEach(([c,i])=>{for(const [x,y,z,ap] of c.wp)add(x,y,z,ap,i)})}}
 for(let k=0;k<GP.length;k++){const a=k?GP[k-1].p:V3(0,0,(PRATO+5)*VS);GP[k].d=V3().subVectors(GP[k].p,a).setY(0).normalize()}}
// LE FRECCE: ai due lati di ogni finestra o porta da cui si passa, due frecce dorate che puntano al buco e ondeggiano
const FRECCE=[];{const oro=new THREE.MeshBasicMaterial({color:col(0xffc83a),side:THREE.DoubleSide}),bordo=new THREE.MeshBasicMaterial({color:col(0x5a3300),side:THREE.DoubleSide});
 const forma=s=>{const f=new THREE.Shape();f.moveTo(0,-.36*s);f.lineTo(.3*s,0);f.lineTo(.12*s,0);f.lineTo(.12*s,.36*s);f.lineTo(-.12*s,.36*s);f.lineTo(-.12*s,0);f.lineTo(-.3*s,0);f.closePath();return new THREE.ShapeGeometry(f)};
 const gO=forma(.8),gB=forma(1.05);gB.translate(0,.015,.01);const Z=V3(0,0,1),H=3.12,su=V3(0,1,0);
 for(let k=0;k<GP.length;k++){const g=GP[k];if(g.casa<0||!g.ap)continue;const fuori=!GP[k-1]||GP[k-1].casa!==g.casa,yk=g.p.y/VS,fin=Math.abs((yk%H)-1.85)<.2,mezza=fin?.47:.57;
  const dir=g.d.clone(),lato=V3().crossVectors(dir,su).normalize();
  for(const s of [-1,1]){const f=new THREE.Group(),m=new THREE.Group();m.add(new THREE.Mesh(gB,bordo),new THREE.Mesh(gO,oro));m.rotation.z=s*Math.PI/2;f.add(m);f.scale.setScalar(VS);f.quaternion.setFromUnitVectors(Z,dir);
   const verso=lato.clone().multiplyScalar(s),p=V3(g.p.x/VS,yk,g.p.z/VS).addScaledVector(dir,fuori?-.8:-.3).addScaledVector(verso,mezza+.5).multiplyScalar(VS);f.position.copy(p);sc.add(f);FRECCE.push({f,p,dir:verso.negate(),k})}}}
// i pulsanti e i riquadri del villaggio (si creano qui, così vanno uguali nella prova e nel gioco)
{const d=document.createElement('div');d.innerHTML='<button id="salta" class="p" hidden>Salta ▸</button><div id="vmsg" class="p" hidden></div><div id="fine" class="p" hidden><h1>Bravo!</h1><p id="fineT"></p><button id="rifai">Rifai il villaggio</button> <button id="dacapo">Ricomincia il viaggio</button></div>';for(const e of [...d.children])document.body.appendChild(e);
 const st=document.createElement('style');st.textContent='#salta{right:16px;bottom:150px;font:inherit;font-weight:700;cursor:pointer;padding:10px 16px;z-index:2;color:inherit}#vmsg{max-height:calc(100% - 32px);overflow:auto;left:50%;top:42%;transform:translate(-50%,-50%);width:min(420px,calc(100% - 32px));padding:20px 24px}#vmsg h1{margin:0 0 12px;font:700 30px/1.1 Cinzel,Georgia,serif}#vmsg p{margin:7px 0;font-size:18px}#fine{left:50%;top:42%;transform:translate(-50%,-50%);width:min(400px,calc(100% - 32px));padding:20px 24px;text-align:center;z-index:2}#fine h1{margin:0 0 10px;font:700 30px/1.1 Cinzel,Georgia,serif}#fine button{font:inherit;font-weight:700;font-size:17px;color:#fff;background:var(--red);border:0;border-radius:9px;min-height:46px;padding:0 16px;cursor:pointer;margin-top:10px}#fine #dacapo{background:rgba(128,128,128,.22);color:inherit}';document.head.appendChild(st)}
$('vmsg').onclick=e=>{e.stopPropagation();avanti()};
$('rifai').onclick=e=>{e.stopPropagation();ricomincia(true)};$('dacapo').onclick=e=>{e.stopPropagation();FINITO()};

// ---------- L'INTRO: atterrato sul prato, arriva il mago, colpo di bacchetta ----------
const fumo=[],NF=40;for(let i=0;i<NF;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:0xb7a2e8,transparent:true,opacity:0,depthWrite:false}));sc.add(m);fumo.push({m,e:9,v:V3()})}
const NSP=260,spP=new Float32Array(NSP*3),spV=[];for(let i=0;i<NSP;i++)spV.push({p:V3(),v:V3(),e:9,r:h2(i,77)});
const spG=new THREE.BufferGeometry();spG.setAttribute('position',new THREE.BufferAttribute(spP,3));
const stelline=new THREE.Points(spG,new THREE.PointsMaterial({map:PUNTO,color:0xfff0a0,size:2.2*VS/26*1.6,transparent:true,opacity:.95,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));stelline.frustumCulled=false;sc.add(stelline);
let nSp=0;const spara=(p,v,e=0)=>{const s=spV[nSp++%NSP];s.p.copy(p);s.v.copy(v);s.e=e};
const puff=(p,R)=>{for(const f of fumo){f.e=0;f.m.position.copy(p).add(V3((Math.random()-.5)*R,Math.random()*R*.8,(Math.random()-.5)*R));f.v.set((Math.random()-.5)*R*.5,R*.3,(Math.random()-.5)*R*.5);f.r=R*(.25+Math.random()*.25)}};
// il mago: a destra dell'aereo, un po' più avanti, girato verso l'aereo; l'aereo mini va a mettersi davanti alla sua mano
const MG={x:6.5,z:PRATO+2.5};MG.ry=Math.atan2(-MG.x,PRATO-MG.z);{const fx=Math.sin(MG.ry),fz=Math.cos(MG.ry);MG.dove=[MG.x+fx*.9,1.25,MG.z+fz*.9];MG.cam=[MG.dove[0]+fx*.6+fz*.15,1.33,MG.dove[2]+fz*.6-fx*.15];MG.guarda=[MG.dove[0]-fx*.5,1.33,MG.dove[2]-fz*.5]}
const TAPPE={arriva:1.2,alza:3.2,colpo:4.6,piccolo:5.2,fine:7.4};
function preparaIntro(){S.fase='intro';S.t=0;S.scala=VS;ae.scale.setScalar(VS);ae.position.set(0,1.47*VS,PRATO*VS);ae.rotation.set(0,0,0);ae.quaternion.identity();
 mago.visible=false;mago.position.set(MG.x*VS,0,MG.z*VS);mago.rotation.set(0,MG.ry,0);mago.userData.br.rotation.set(0,0,0);
 $('vmsg').hidden=true;$('fine').hidden=true;$('liv').hidden=true;$('salta').hidden=false;$('dati').hidden=true}
const _p=V3(),_q=V3();
function intro(dt){S.t+=dt;const t=S.t,T=TAPPE,br=mago.userData.br;
 if(t>T.arriva&&!mago.visible){mago.visible=true;puff(mago.position.clone().add(V3(0,.9*VS,0)),1.3*VS)}
 if(mago.visible){const a=ss(T.alza-1,T.alza,t)-ss(T.colpo,T.colpo+.5,t)*.6;br.rotation.x=-a*2.4;br.rotation.z=.25*Math.sin(t*7)*ss(T.alza-1,T.alza,t)*(t<T.colpo?1:0)}
 // dalla stella della bacchetta partono le scintille, al colpo volano sull'aereo
 if(mago.visible&&t>T.alza-.8&&t<T.piccolo+.3){mago.userData.st.getWorldPosition(_p);for(let i=0;i<(t>T.colpo?6:2);i++){if(t>T.colpo){_q.copy(ae.position).sub(_p).multiplyScalar(1.1).add(V3((Math.random()-.5)*VS*1.5,(Math.random()-.5)*VS,(Math.random()-.5)*VS*1.5));spara(_p,_q)}else spara(_p,V3((Math.random()-.5)*VS*.6,Math.random()*VS*.6,(Math.random()-.5)*VS*.6))}}
 if(t>T.colpo+.35&&!S.puffAereo){S.puffAereo=true;puff(ae.position.clone(),4*VS);LAMPO(.85)}
 LAMPO(-dt*1.6);
 // si rimpicciolisce girando su se stesso e va a mettersi vicino alla mano del mago
 const k=ss(T.colpo+.3,T.piccolo+.6,t);S.scala=VS*Math.pow(MINI/VS,k);ae.scale.setScalar(S.scala);
 const dove=V3(MG.dove[0]*VS,(MG.dove[1]+Math.sin(t*2.2)*.03)*VS,MG.dove[2]*VS);ae.position.lerpVectors(V3(0,1.47*VS,PRATO*VS),dove,ss(T.piccolo-.2,T.fine-.6,t));
 ae.rotation.set(0,k<1?k*Math.PI*4:0,0);if(t>T.fine-.6)ae.rotation.set(.04*Math.sin(t*2),0,.08*Math.sin(t*1.3));if(k>=1)ae.rotation.y=MG.ry+Math.PI*.5*ss(T.piccolo,T.fine,t)*0;
 // telecamera: prima da lontano (aereo grande, mago piccolo), poi vicino all'aereo mini con il mago enorme accanto
 const c=ss(T.colpo+.6,T.fine,t);
 const c0=V3(-1*VS,2*VS,(PRATO+10.5)*VS),l0=V3(2.5*VS,1.3*VS,(PRATO+1)*VS),c1=V3(...MG.cam).multiplyScalar(VS),l1=V3(...MG.guarda).multiplyScalar(VS);
 cam.position.lerpVectors(c0,c1,c);_p.lerpVectors(l0,l1,c);cam.lookAt(_p);
 if(t>T.fine&&$('vmsg').hidden){$('salta').hidden=true;mostra('Ora sei piccolo!','<p>Il mago ti ha rimpicciolito: vola per i vicoli e le piazzette del villaggio.</p><p>Ogni tanto una casa ti sbarra la strada: <b>entra dalla finestra con le persiane aperte</b> (o dalla porta) ed esci dall\'altra parte.</p><p>Sopra i tetti c\'è un incantesimo: non si passa.</p><p><kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> cloche, <kbd>A</kbd> <kbd>D</kbd> pedali, oppure la cloche sullo schermo.</p><p><b>Tocca o premi un tasto per volare</b></p>')}}
function mostra(t,h){$('vmsg').innerHTML='<h1>'+t+'</h1>'+h;$('vmsg').hidden=false}
function salta(){S.t=TAPPE.fine;S.puffAereo=true;mago.visible=true;intro(0)}
$('salta').onclick=e=>{e.stopPropagation();salta()};

// ---------- IL VOLO ----------
const eu=new THREE.Euler(),dq=new THREE.Quaternion(),yq=new THREE.Quaternion(),Y=V3(0,1,0),fw=V3(),F=V3(),avv=$('liv');
const verso=(a,b,p)=>a<b?Math.min(b,a+p):Math.max(b,a-p);
function partiDa(x,y,z){S.pos.set(x,y,z);S.q.identity();S.V=VEL;S.sx=S.sy=S.rud=0;S.fase='volo';S.scala=MINI;ae.scale.setScalar(MINI);$('vmsg').hidden=true;$('salta').hidden=true;$('dati').hidden=false;camPronta=false}
function avanti(){if(S.fase==='fine'){FINITO();return}if(S.fase==='intro'){if(S.t>=TAPPE.fine)partiDa(ae.position.x,ae.position.y,ae.position.z);S.k=0;S.casa=0;return}
 if(S.fase==='botto'){ // si riparte dall'ultimo punto del vicolo passato (mai da dentro una casa), guardando verso il prossimo
  let j=S.k-1;while(j>=0&&GP[j].casa>=0)j--;if(j<0){partiDa(0,1.85*VS,(PRATO-2)*VS);S.k=0;S.casa=0;return}
  const P=GP[j].p,N=GP[j+1].p;partiDa(P.x,P.y,P.z);S.q.setFromAxisAngle(Y,Math.atan2(-(N.x-P.x),-(N.z-P.z)));S.k=j+1;S.casa=GP[j+1].casa>=0?GP[j+1].casa:CASE.filter((c,i)=>GP.findIndex(g=>g.casa===i)<j).length;return}}
function ricomincia(daCapo){if(daCapo){S.casa=0;S.k=0;S.tempo=0;preparaIntro()}}
function botto(perche){S.fase='botto';puff(S.pos.clone(),.5*VS);mostra('Ti sei schiantato',`<p>${perche}</p><p><b>Tocca o premi un tasto per riprovare</b> da poco prima.</p>`)}
// la prossima tappa: un'apertura resta il bersaglio finché l'aereo non l'ha passata tutta
const _b=V3();
function avanza(){while(S.k<GP.length){const g=GP[S.k];if(_b.subVectors(S.pos,g.p).dot(g.d)>(g.ap?.8*VS:0)){if(g.casa>=0&&(S.k+1>=GP.length||GP[S.k+1].casa!==g.casa)){S.casa=g.casa+1;S.avviso=2;avv.textContent=S.casa<CASE.length?'Bravo! Casa '+S.casa+' attraversata':'Bravo! Tutte e tre!'}S.k++}else break}}
// la prossima tappa: davanti quanto manca (d), di quanto sei fuori (e, di lato e in altezza)
function bersaglio(){const g=GP[S.k];if(!g)return null;_b.subVectors(S.pos,g.p);const d=-_b.dot(g.d);return {g,d,dentro:g.casa>=0&&GP[S.k-1]&&GP[S.k-1].casa===g.casa,ap:g.ap,casa:g.casa}}
function passo(dt){S.tempo+=dt;
 // cloche: x>0 a destra, y>0 tirata (muso su)
 let tx,ty,tr;const fi=tasti.shift?.45:1;
 if(AUTO){const b=bersaglio();eu.setFromQuaternion(S.q,'YXZ');const T=b?(b.casa<0&&b.d<3.5*VS&&GP[S.k+1]&&GP[S.k+1].casa<0?GP[S.k+1].p:b.g.p):S.pos.clone().add(V3(0,0,-400)),dx=T.x-S.pos.x,dz=T.z-S.pos.z,L=Math.max(30,Math.hypot(dx,dz));
  let e=Math.atan2(-dx,-dz)-eu.y;e=Math.atan2(Math.sin(e),Math.cos(e));const pitW=Math.atan2(T.y-S.pos.y,L);const bankW=clamp(e*(b&&b.casa>=0&&L<8*VS?4:2.5),-.8,.8);const dentro=b&&b.casa>=0&&L<9*VS;tx=clamp((eu.z-(dentro?0:bankW))*(dentro?4:2),-1,1);ty=clamp((pitW-eu.x)*3,-1,1);tr=dentro?clamp(-e*4,-1,1):0}
 else{const fr=tasti.ArrowRight||tasti.ArrowLeft||tasti.ArrowUp||tasti.ArrowDown,an=fr?null:drag;tx=an?an.x:((tasti.ArrowRight?1:0)-(tasti.ArrowLeft?1:0))*fi;ty=an?an.y:((tasti.ArrowDown?1:0)-(tasti.ArrowUp?1:0))*fi;tr=(tasti.d||ped.d?1:0)-(tasti.a||ped.a?1:0)}
 S.sx=verso(S.sx,tx,(tx?3.2:4.5)*dt);S.sy=verso(S.sy,ty,(ty?3.2:4.5)*dt);S.rud=verso(S.rud,tr,(tr?3.2:4.5)*dt);
 eu.setFromQuaternion(S.q,'YXZ');const pit=eu.x,ban=eu.z;
 // ali che si rimettono dritte a cloche lasciata, muso che torna piano in orizzontale: l'aereo mini è facile
 const wx=S.sy*1.25-(Math.abs(S.sy)<.1?pit*.9:0),wz=-S.sx*2.1-(Math.abs(S.sx)<.1?ban*1.6:0),wy=-S.rud*.8;
 F.set(wx,wy,wz);const n=F.length();if(n>1e-6){dq.setFromAxisAngle(F.multiplyScalar(1/n),n*dt);S.q.multiply(dq)}
 yq.setFromAxisAngle(Y,1.5*Math.sin(ban)*Math.cos(pit)*dt);S.q.premultiply(yq).normalize(); // virata: inclinato, l'aereo gira
 fw.set(0,0,-1).applyQuaternion(S.q);S.V=clamp(S.V+(-9.81*fw.y*.9+(VEL-S.V)*.7)*dt,VMIN,VMAX);
 S.pos.addScaledVector(fw,S.V*dt);
 avanza();const b=bersaglio();S.bers=b;
 // l'incantesimo sopra i tetti e ai lati del prato
 S.avviso=Math.max(0,S.avviso-dt);
 if(S.pos.y>SOFFITTO){S.pos.y=SOFFITTO;eu.setFromQuaternion(S.q,'YXZ');if(eu.x>0){eu.x*=.5;S.q.setFromEuler(eu)}S.avviso=2.5;avv.textContent='L\'incantesimo del mago non ti fa passare sopra i tetti'}
 if(S.pos.z>2*VS&&Math.abs(S.pos.x)>6.5*VS){S.pos.x=Math.sign(S.pos.x)*6.5*VS;S.avviso=2.5;avv.textContent='Il mago ti vuole nella stradina del villaggio'}
 if(S.pos.z>(PRATO+6)*VS)S.pos.z=(PRATO+6)*VS;
 // case superate
 if(!S.avviso&&b&&b.casa>=0&&!b.dentro&&b.d<16*VS){const c=CASE[b.casa];{avv.textContent='Casa '+c.num+' di 3: '+(c.tipo==='dritta'?'dentro dalla finestra, fuori dalla finestra':c.tipo==='scendi'?'dentro dalla finestra, giù, fuori dalla porta':'dentro dalla porta, su, fuori dalla finestra');S.avviso=.01}}
 avv.hidden=!S.avviso;
 if(S.k>=GP.length){S.fase='fine';const m=Math.floor(S.tempo/60),s=Math.floor(S.tempo%60);$('fine').hidden=false;$('dati').hidden=true;$('fineT').innerHTML=TESTOFINE(S.tempo);return}
 // urti
 for(const u of URTI){F.set(u[0],u[1],u[2]).multiplyScalar(S.scala).applyQuaternion(S.q).add(S.pos);if(pieno(F.x,F.y,F.z)){botto(F.y<.5?'Hai toccato terra':'Sei finito contro un muro');return}}
}
// ---------- TELECAMERA: da dietro; dentro le case si avvicina, e non entra mai nei muri ----------
let camPronta=false;const cD=V3(),cL=V3(),cT=V3(),cS=V3();
function telecamera(dt){eu.setFromQuaternion(S.q,'YXZ');const yaw=eu.y;fw.set(-Math.sin(yaw),0,-Math.cos(yaw));
 const b=S.bers,den=b&&b.casa>=0&&(b.dentro||b.d<2.5*VS),dist=den?11:21,alt=den?3.2:6.5;
 cT.copy(S.pos).addScaledVector(fw,-dist);cT.y+=alt;
 // se la telecamera finirebbe dentro un muro, la si avvicina all'aereo
 let ok=1;for(let i=1;i<=10;i++){cS.lerpVectors(S.pos,cT,i/10);if(pieno(cS.x,cS.y,cS.z,2.5)){ok=(i-1)/10;break}}cT.lerpVectors(S.pos,cT,Math.max(.18,ok));
 if(!camPronta){cD.copy(cT);camPronta=true}else cD.lerp(cT,Math.min(1,dt*6));
 cL.copy(S.pos).addScaledVector(fw,18).add(V3(0,1.5,0));cam.position.copy(cD);cam.lookAt(cL)}
// ---------- DISEGNO DEL VILLAGGIO ----------
const clock=new THREE.Clock();
function disegna(){const dt=Math.min(clock.getDelta(),.05);giro(dt);ren.render(sc,cam)}
function giro(dt){
 if(S.fase==='intro')intro(dt);
 else if(S.fase==='volo'){passo(dt);if(S.fase==='volo'||S.fase==='fine'){ae.position.copy(S.pos);ae.quaternion.copy(S.q)}}
 if(S.fase!=='intro')telecamera(dt);
 // parti mobili dell'aereo
 const Mo=MOD[scelto];Mo.eli.rotation.z+=dt*(S.fase==='intro'&&S.t<TAPPE.colpo?6:31);Mo.tim.rotation.y=S.rud*.45;Mo.alD.rotation.x=-S.sx*.4;Mo.alS.rotation.x=S.sx*.4;Mo.eq.rotation.x=-S.sy*.42;for(const g of ingr)g.rotation.x+=dt*5;
 $('ps').classList.toggle('on',S.rud<-.05);$('pdx').classList.toggle('on',S.rud>.05);$('pomo').style.transform=`translate(${S.sx*34}px,${S.sy*34}px)`;
 if(S.fase==='volo'){$('vel').textContent=Math.round(S.V*3.6);$('quo').textContent=(S.pos.y/VS).toFixed(1)}
 // fumo e scintille
 for(const f of fumo){f.e+=dt;if(f.e>2.2){f.m.material.opacity=0;continue}f.m.position.addScaledVector(f.v,dt);f.m.scale.setScalar(f.r*(1+f.e));f.m.material.opacity=.45*(1-f.e/2.2)}
 for(let i=0;i<NSP;i++){const s=spV[i];s.e+=dt;if(s.e>1.4){spP[i*3+1]=-1e5;continue}s.p.addScaledVector(s.v,dt);s.v.y-=.3*VS*dt;spP.set([s.p.x,s.p.y,s.p.z],i*3)}spG.attributes.position.needsUpdate=true;
 scintille.material.opacity=.45+.3*Math.sin(performance.now()*.003);
 {const t=performance.now()*.004;for(const F of FRECCE){F.f.visible=S.fase==='intro'||S.k<=F.k;F.f.position.copy(F.p).addScaledVector(F.dir,Math.sin(t+F.k)*.18*VS)}}
 // il sole segue l'aereo, così le ombre restano nitide vicino a lui
 const C0=S.fase==='intro'?V3(0,0,PRATO*VS):S.pos;sole.target.position.set(C0.x,0,C0.z-100);sole.position.copy(sole.target.position).addScaledVector(SOLE,1400)}
// per entrare e uscire dal villaggio
function inizia(){S.casa=0;S.k=0;S.tempo=0;S.puffAereo=false;preparaIntro()}
function chiudi(){for(const id of ['salta','vmsg','fine'])$(id).hidden=true;$('liv').hidden=true}
