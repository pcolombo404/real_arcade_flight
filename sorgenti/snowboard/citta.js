// ===================== MILANO: si entra in città con la neve, fino a piazza Duomo =====================
// I palazzi usano i pezzi del Downtown City MegaKit di Quaternius (CC0) e le funzioni del gioco dell'aereo: build.py li prende da
// sorgenti/gioco/game.js (kit, facciate, Duomo), così non ci sono due copie da tenere uguali.
const PAL=[],XC=cx(3000);   // la strada è dritta: XC è il suo centro
const FAMC=['crema','mattone','crema','loft','crema','vetro'];
{const FUORI=17,nuclei={},tetti=[],mm=TEL?.8:1;let seme2=7;const r2=()=>(seme2=(seme2*16807)%2147483647)/2147483647;
 const metti=(x0,x1,y0,y1,z0,z1,f,pz,vicino,l)=>{(nuclei[f+'|'+pz+'|'+(l<0?0:1)]||(nuclei[f+'|'+pz+'|'+(l<0?0:1)]=[])).push(sB(x0,x1,y0-9,y1,z0,z1));tetti.push(sB(x0-.3,x1+.3,y1,y1+.5,z0-.3,z1+.3));
  if(vicino){const out={};kitPalazzo(out,FAM[f],[[x0-.6,x1+.6,y0,y1,z0-.6,z1+.6]],pz,[l>0,l<0,true,true]);const mods={};for(const n in out)mods[n]=new Float32Array(out[n]);PAL.push({id:PAL.length+1,mods,s:-(z0+z1)/2})}};
 // la prima fila, sul filo dei marciapiedi; all'altezza del tram c'è l'incrocio
 for(const l of [-1,1]){let s=2966;while(s<3372){let w=18+Math.floor(r2()*4)*3;if(s<3214&&s+w>3192){s=3214;continue}if(s+w>3380)w=3380-s;if(w<12)break;
   const n=4+Math.floor(r2()*3),y=baseY(s+w/2),x0=XC+l*FUORI,x1=XC+l*(FUORI+14),f=FAMC[Math.floor(r2()*6)];metti(Math.min(x0,x1),Math.max(x0,x1),y,y+n*4.5,-(s+w-.6),-(s+.6),f,Math.floor(r2()*FAM[f].piani.length),true,l);s+=w}}
 // i lati della piazza, più indietro
 for(const l of [-1,1])for(const s of [3386,3428,3470]){const x0=XC+l*46,x1=XC+l*62,y=baseY(3420);metti(Math.min(x0,x1),Math.max(x0,x1),y,y+22.5,-(s+40),-s,'crema',0,true,l)}
 // dietro, la città a perdita d'occhio: scatole con la facciata fotografata e la neve sui tetti
 for(let i=0;i<190*mm;i++){const s=2985+r2()*900,l=r2()<.5?-1:1,d=40+r2()*330;if(s>3375&&d<75)continue;const w=16+r2()*20,p=14+r2()*14,h=13.5+Math.floor(r2()*6)*4.5,y=baseY(Math.min(s,3500)),x=XC+l*d,f=FAMC[i%6];metti(x-p/2,x+p/2,y,y+h,-s-w/2,-s+w/2,f,i%FAM[f].piani.length,false,1)}
 for(let i=0;i<34;i++){const x=XC+(i-17)*24,s=3690+(i%3)*30,y=baseY(3600);metti(x-10,x+10,y,y+18+(i*7%5)*4.5,-s-12,-s+12,FAMC[i%6],0,false,1)}
 // Torre Velasca e Pirellone, riconoscibili sullo sfondo
 const y=baseY(3500)-2,ag=(k,g)=>(nuclei[k]||(nuclei[k]=[])).push(g);
 {const x=XC-95,z=-3640;ag('crema|0|1',sB(x-13,x+13,y,y+66,z-13,z+13));ag('crema|0|1',sB(x-19,x+19,y+69,y+98,z-19,z+19));tetti.push(sB(x-20,x+20,y+98,y+99.5,z-20,z+20),sC(26*.707,4,y+99.5,y+107,x,z,4,Math.PI/4))}
 {const x=XC+130,z=-3700,g=sP([[-35,0],[-20,-9],[20,-9],[35,0],[20,9],[-20,9]],y,y+124);g.translate(x,0,z);ag('vetro|0|1',g);tetti.push(sB(x-34,x+34,y+125,y+127,z-9,z+9))}
 for(const k in nuclei){const [f,pz,om]=k.split('|'),o=new THREE.Mesh(fondiK(nuclei[k]),kitTrama(f,+pz));o.receiveShadow=true;o.castShadow=om==='1';sc.add(o);TRATTI.push({s0:2900,s1:4200,o,lontano:2300})}   // la fila a sinistra non fa ombra: il sole è basso e tutta la strada resterebbe al buio
 const o=new THREE.Mesh(fondiK(tetti),M(0xf1f4fb));o.receiveShadow=true;sc.add(o);TRATTI.push({s0:2900,s1:4200,o,lontano:2300});
 const pi=new THREE.Mesh(new THREE.PlaneGeometry(5200,2600).rotateX(-Math.PI/2),M(0xe6ebf5));pi.position.set(XC,baseY(3600)-1.2,-3010-1300);sc.add(pi);TRATTI.push({s0:2900,s1:4200,o:pi,lontano:2300})}

// ---------- IL DUOMO, in fondo alla piazza (le forme sono quelle del gioco dell'aereo) ----------
{const per={},mat={marmo:M(0xf0e2d4),marmoP:M(0xe2cfc0),scuro:M(0x4d4844),oro:LUCIDO(0xf2b632,90,0xffffff)};const agg=(g,m)=>(per[m]||(per[m]=[])).push(g);FAMOSI[0].v(agg);
 // qui ci si arriva davanti, quindi la facciata ha i dettagli: contrafforti, cornici, portali con la cuspide, finestroni e la raggiera del rosone
 for(const [w,h] of [[-32,33],[-22,33],[-10.5,61],[10.5,61],[22,33],[32,33]]){agg(sB(.4,2,0,h,w-1.5,w+1.5),'marmoP');agg(sB(0,2,0,4,w-2,w+2),'marmo');for(let y=9;y<h-3;y+=6)agg(sB(.1,2,y,y+.5,w-1.8,w+1.8),'marmo')}
 for(const w of [-27,-16.3,0,16.3,27]){const g=w?9:13,q=w?2.2:2.6;agg(sB(.9,2,0,g+.8,w-q-.8,w-q),'marmoP');agg(sB(.9,2,0,g+.8,w+q,w+q+.8),'marmoP');const c=new THREE.Shape();c.moveTo(-q-1.4,0);c.lineTo(q+1.4,0);c.lineTo(0,q*2);c.lineTo(-q-1.4,0);const e=new THREE.ExtrudeGeometry(c,{depth:1.4,bevelEnabled:false});e.rotateY(Math.PI/2);e.translate(.7,g+.6,w);agg(e,'marmo');
  if(w)agg(sB(1.6,2.2,g+8,g+16,w-1.5,w+1.5),'scuro'),agg(sB(1.4,2,g+7.2,g+8,w-2,w+2),'marmo')}
 for(const w of [-14,14])for(const y of [36,46])agg(sB(1.6,2.2,y,y+7,w-1.2,w+1.2),'scuro');
 for(let a=0;a<6;a++){const g=sB(.5,1,-6,6,-.22,.22);g.rotateX(a*Math.PI/6);g.translate(0,42,0);agg(g,'marmo')}{const g=new THREE.TorusGeometry(6.3,.6,6,28);g.rotateY(Math.PI/2);g.translate(1.2,42,0);agg(g,'marmo')}
 agg(sB(1,2,20,20.8,-9,9),'marmo');agg(sB(1,2,54,54.7,-9,9),'marmo');
 const g=new THREE.Group();for(const m in per){const o=new THREE.Mesh(fondiK(per[m]),mat[m]);o.castShadow=o.receiveShadow=true;g.add(o)}
 g.position.set(XC,baseY(3500)-.3,-3492);g.rotation.y=Math.PI/2;sc.add(g);TRATTI.push({s0:2900,s1:4200,o:g,lontano:2300});
 for(let k=0;k<4;k++)box(60-k*2,.35,2,M(0xd9d2cc),XC,baseY(3485)+.17+k*.35,-3482-k*2)}   // il sagrato

// ---------- transenne, luminarie, tram, albero di Natale, gente ----------
const FOLLA=[];
{const o=new THREE.Object3D(),L=[];for(let s=2944;s<3462;s+=2.3)for(const l of [-1,1])if(!(s>3190&&s<3206))L.push([s,l*(LARGA(s)+.5)]);
 const u=(...g)=>fondiK(g),im=new THREE.InstancedMesh(u(sB(-.04,.04,.95,1.05,-1.05,1.05),sB(-.04,.04,.25,.33,-1.05,1.05),...[-1,-.6,-.2,.2,.6,1].map(z=>sB(-.03,.03,.05,1,z-.03,z+.03)),sB(-.35,.35,0,.06,-.8,-.7),sB(-.35,.35,0,.06,.7,.8)),LUCIDO(0x9aa3ad,60,0xaaaaaa),L.length);
 L.forEach(([s,d],i)=>{const x=cx(s)+d,p=LARGA(s+1)-LARGA(s-1);o.position.set(x,quota(x,-s),-s);o.rotation.set(Math.atan((baseY(s-1)-baseY(s+1))/2)*-1,Math.atan(-Math.sign(d)*p/2),0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=true;sc.add(im);TRATTI.push({s0:2940,s1:3470,o:im,lontano:500});
 // le luminarie: un filo tra i palazzi con le lampadine
 const lp=[],COL=[0xffd36b,0xff7a5c,0xfff2cf,0x8fd0ff],fili=[];for(let s=2990;s<3370;s+=38){if(Math.abs(s-3200)<16)continue;const y=baseY(s)+11;let pr=null;for(let i=0;i<=22;i++){const t=i/22,p=V3(XC-17+34*t,y-2.6*4*t*(1-t)*.5,-s);lp.push([p,COL[i%4]]);if(pr)fili.push(pr.x,pr.y,pr.z,p.x,p.y,p.z);pr=p}}
 const gl=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.17,0),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),lp.length);lp.forEach(([p,c],i)=>{o.rotation.set(0,0,0);o.position.copy(p).add(V3(0,-.2,0));o.updateMatrix();gl.setMatrixAt(i,o.matrix);gl.setColorAt(i,col(c))});sc.add(gl);TRATTI.push({s0:2980,s1:3400,o:gl,lontano:600});
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(fili,3));const li=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:col(0x3a3d42)}));sc.add(li);TRATTI.push({s0:2980,s1:3400,o:li,lontano:400})}
// il tram giallo di Milano, fermo di traverso all'incrocio: si salta
{const s=3201.2,g=new THREE.Group(),y=baseY(s)+.05,GI=LUCIDO(0xf0a92c,50,0x777777),CR=LUCIDO(0xfbeecb,40,0x666666),VE=LUCIDO(0x9cc4da,90,0xffffff),SC=M(0x3a3430);g.position.set(XC,y,-s);sc.add(g);TRATTI.push({s0:3190,s1:3210,o:g,lontano:700});
 box(12.4,1.1,2.1,GI,0,.95,0,g);box(12.2,.95,2,CR,0,1.95,0,g);box(12.6,.18,2.2,GI,0,2.45,0,g);box(11.4,.16,1.7,BIANCO,0,2.6,0,g);box(12.42,.12,2.14,SC,0,1.46,0,g);
 for(let k=-5;k<=5;k++)for(const w of [-1.02,1.02])box(.86,.66,.04,VE,k*1.08,1.95,w,g);for(const u of [-6.12,6.12]){box(.06,.7,1.5,VE,u,1.95,0,g);const f=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0xfff2b0}));f.position.set(u*1.01,1,0);g.add(f)}
 box(3.2,.5,1.5,SC,-3.6,.32,0,g);box(3.2,.5,1.5,SC,3.6,.32,0,g);for(const w of [-.72,.72])box(150,.08,.09,FERRO,0,.02,w,g);
 const c=document.createElement('canvas');c.width=512;c.height=64;const q=c.getContext('2d');q.fillStyle='#3a3430';q.fillRect(0,0,512,64);q.fillStyle='#ffd36b';q.textAlign='center';q.font='600 46px Fredoka,sans-serif';q.fillText('1  Duomo',256,49);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 const ta=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.4),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));ta.position.set(0,2.36,1.13);salda(g);g.add(ta)}
// l'albero di Natale della piazza
{const x=XC-27,s=3452,y=quota(x,-s),g=new THREE.Group();g.position.set(x,y,-s);sc.add(g);TRATTI.push({s0:3440,s1:3460,o:g,lontano:900});const ve=M(0x2c6b45);tubo(V3(0,0,0),V3(0,3,0),.5,LEGNO,8,g);
 for(let k=0;k<6;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(6-k*.9,5.4-k*.3,12),ve);c.position.y=4.4+k*2.9;c.castShadow=true;g.add(c)}
 const N=150,o=new THREE.Object3D(),im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.24,0),new THREE.MeshBasicMaterial({toneMapped:false}),N),CO=[0xffd36b,0xff6a4d,0xfff2cf,0x7cc8ff];for(let i=0;i<N;i++){const t=i/N,a=i*2.4,r=(1-t)*5.7+.25;o.position.set(Math.cos(a)*r,2.4+t*18.5,Math.sin(a)*r);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,col(CO[i%4]))}g.add(im);
 const st=new THREE.Mesh(new THREE.OctahedronGeometry(1.1,0),new THREE.MeshBasicMaterial({color:0xffe08a,toneMapped:false}));st.position.y=22.4;g.add(st)}
// la gente dietro le transenne: saltella quando passi; all'arrivo volano i coriandoli
const GENTE=(()=>{const L=[],N=TEL?110:230;for(let i=0;i<N;i++){const piazza=i<N*.5,l=i%2?1:-1;let s,d;if(piazza){const a=h2(i,5);s=3388+a*72;d=l*(LARGA(s)+1.3+h2(i,6)*3)}else{s=2990+h2(i,8)*380;if(s>3186&&s<3216)s=3180;d=l*(13.2+h2(i,6)*1.9)}L.push([cx(s)+d,s,-l,.9+h2(i,9)*.2,h2(i,3)*6])}
 // un gruppetto in fondo, davanti al sagrato
 for(let i=0;i<(TEL?26:50);i++)L.push([XC-19+i%25*1.6,3466+Math.floor(i/25)*1.4+h2(i,2),0,.9+h2(i,9)*.2,h2(i,3)*6]);
 const CO=[0xd9563f,0x2f6fd0,0xf2b632,0x2e9e5b,0x7a4a8a,0xf4efe6,0x3a3d42,0xe88a3a].map(col),PE=[0xf0c29c,0xd9a27c,0x9c6a48].map(col);CO[4]=col(0x1f7a8c);
 const co=new THREE.InstancedMesh(fondiK([sC(.24,.19,.75,1.42,0,0,7),sC(.11,.12,0,.78,-.11,0,5),sC(.11,.12,0,.78,.11,0,5),sB(-.36,-.24,.85,1.4,-.07,.07),sB(.24,.36,.85,1.4,-.07,.07)]),new THREE.MeshLambertMaterial(),L.length),te=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.15,1),new THREE.MeshLambertMaterial(),L.length),be=new THREE.InstancedMesh(new THREE.SphereGeometry(.165,7,4,0,7,0,1.5),new THREE.MeshLambertMaterial(),L.length);
 const y=L.map(p=>quota(p[0],-p[1]));L.forEach((p,i)=>{co.setColorAt(i,CO[i%8]);te.setColorAt(i,PE[i%3]);be.setColorAt(i,CO[(i*5+3)%8])});for(const m of [co,te,be]){m.castShadow=m!==be;sc.add(m);TRATTI.push({s0:2980,s1:3470,o:m,lontano:380})}
 const o=new THREE.Object3D();return t=>{if(!co.visible)return;L.forEach((p,i)=>{const h=Math.max(0,Math.sin(t*7+p[4]))*.22;o.scale.setScalar(p[3]);o.position.set(p[0],y[i]+h,-p[1]);o.rotation.set(0,p[2]*Math.PI/2,0);o.updateMatrix();co.setMatrixAt(i,o.matrix);o.position.y+=1.6*p[3];o.updateMatrix();te.setMatrixAt(i,o.matrix);o.position.y+=.03;o.updateMatrix();be.setMatrixAt(i,o.matrix)});for(const m of [co,te,be])m.instanceMatrix.needsUpdate=true}})();
const CORIANDOLI=(()=>{const N=TEL?160:360,im=new THREE.InstancedMesh(new THREE.PlaneGeometry(.22,.14),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false}),N),P=[],o=new THREE.Object3D(),CO=[0xd9563f,0x2f6fd0,0xf2b632,0x2e9e5b,0xfff6ec].map(col);im.frustumCulled=false;im.visible=false;sc.add(im);for(let i=0;i<N;i++){im.setColorAt(i,CO[i%5]);P.push({p:V3(),v:V3()})}
 return {via(c){im.visible=true;P.forEach((q,i)=>{const l=i%2?1:-1;q.p.set(c.x+l*9,c.y+.5,c.z-6-h2(i,1)*8);q.v.set(-l*(2+h2(i,2)*6),9+h2(i,3)*9,(h2(i,4)-.5)*8)})},spegni(){im.visible=false},
  giro(dt,t){if(!im.visible)return;P.forEach((q,i)=>{q.v.y=Math.max(-1.6,q.v.y-9*dt);q.v.x*=1-.8*dt;q.v.z*=1-.8*dt;q.p.addScaledVector(q.v,dt);const g=quota(q.p.x,q.p.z)+.03;if(q.p.y<g){q.p.y=g;q.v.set(0,0,0)}o.position.copy(q.p);o.rotation.set(t*3+i,t*2+i*2,i);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true}}})();
// i pezzi veri del kit solo sui palazzi vicini
let kitQuando=0;function giroCitta(dt,s,t){if(s<2700){if(kitFirma!=='')kitAggiorna([]);return}GENTE(t);CORIANDOLI.giro(dt,t);kitQuando-=dt;if(kitQuando>0)return;kitQuando=.35;const V=TEL?95:170;kitAggiorna(PAL.filter(P=>P.s>s-25&&P.s<s+V))}
