// ===================== BARCELLONA: si entra in città con la neve e si scende la Rambla fino a plaça Catalunya =====================
// I palazzi usano i pezzi del Downtown City MegaKit di Quaternius (CC0) e le funzioni del gioco dell'aereo; anche la torre Glòries e le
// due torri del porto vengono da lì: build.py li prende da sorgenti/gioco/game.js, così non ci sono due copie da tenere uguali.
const PAL=[],XC=cx(4400);   // la strada è dritta: XC è il suo centro
const FAMC=['crema','crema','mattone','crema','loft','crema'],INCROCIO=[4519,4545],QP=baseY(4900);   // QP = la quota della piazza
const DENTRO_CITTA=(o,s0=4200,s1=5700,lontano=2300)=>{sc.add(o);TRATTI.push({s0,s1,o,lontano});return o};
const ist=(g,m,L,s0,s1,lontano,ombra=true)=>{const im=new THREE.InstancedMesh(g,m,L.length),o=new THREE.Object3D();L.forEach(([x,y,z,k=1,ry=0,c],i)=>{o.position.set(x,y,z);if(Array.isArray(k))o.scale.set(...k);else o.scale.setScalar(k);o.rotation.y=ry;o.updateMatrix();im.setMatrixAt(i,o.matrix);if(c!==undefined)im.setColorAt(i,col(c))});im.castShadow=ombra;im.receiveShadow=true;im.frustumCulled=false;return DENTRO_CITTA(im,s0,s1,lontano)};
{const FUORI=23,nuclei={},tetti=[],balconi=[],tende=[],mm=TEL?.8:1;let seme2=11;const r2=()=>(seme2=(seme2*16807)%2147483647)/2147483647;
 const metti=(x0,x1,y0,y1,z0,z1,f,pz,vicino,l)=>{const k=f+'|'+pz+'|'+(l<0?0:1);(nuclei[k]||(nuclei[k]=[])).push(sB(x0,x1,y0-9,y1,z0,z1));tetti.push(sB(x0-.3,x1+.3,y1,y1+.5,z0-.3,z1+.3));
  if(vicino){const out={};kitPalazzo(out,FAM[f],[[x0-.6,x1+.6,y0,y1,z0-.6,z1+.6]],pz,[l>0,l<0,true,true]);const mods={};for(const n in out)mods[n]=new Float32Array(out[n]);PAL.push({id:PAL.length+1,mods,s:-(z0+z1)/2})}};
 // la prima fila, ai lati della Rambla: balconi di ferro a ogni piano e tende colorate sopra le botteghe
 for(const l of [-1,1]){let s=4300;while(s<4800){let w=15+Math.floor(r2()*4)*3;if(s<INCROCIO[1]&&s+w>INCROCIO[0]){s=INCROCIO[1];continue}if(s+w>4806)w=4806-s;if(w<12)break;
   const n=4+Math.floor(r2()*3),y=baseY(s+w/2),x0=XC+l*FUORI,x1=XC+l*(FUORI+14),f=FAMC[Math.floor(r2()*6)];metti(Math.min(x0,x1),Math.max(x0,x1),y,y+n*4.5,-(s+w-.6),-(s+.6),f,Math.floor(r2()*FAM[f].piani.length),true,l);
   const m=Math.floor(w/5),xf=x0-l*.7;for(let i=0;i<m;i++){const z=-(s+(i+.5)*w/m);tende.push([xf-l*.9,y+3.5,z,1,l>0?0:Math.PI,[0xd9563f,0xf2b632,0x2e8a5b,0x2f6fd0,0xf4efe6][Math.floor(r2()*5)]]);for(let j=1;j<n;j++)if(r2()<.75)balconi.push([xf-l*.45,y+j*4.5+.15,z,1,l>0?0:Math.PI])}s+=w}}
 // i lati della piazza, più indietro
 for(const l of [-1,1])for(const s of [4812,4858,4904]){const x0=XC+l*50,x1=XC+l*68;metti(Math.min(x0,x1),Math.max(x0,x1),QP,QP+27,-(s+44),-s,l<0&&s===4858?'mattone':'crema',0,true,l)}
 // dietro, la città a perdita d'occhio: scatole con la facciata fotografata e la neve sui tetti
 for(let i=0;i<210*mm;i++){const s=4325+r2()*1000,l=r2()<.5?-1:1,d=50+r2()*340;if(s>4790&&d<88)continue;const w=16+r2()*20,p=14+r2()*14,h=13.5+Math.floor(r2()*4)*4.5,y=baseY(Math.min(s,4900)),x=XC+l*d,f=FAMC[i%6];if(Math.hypot(x-XC+150,s-5230)<75)continue;metti(x-p/2,x+p/2,y,y+h,-s-w/2,-s+w/2,f,i%FAM[f].piani.length,false,1)}
 for(let i=0;i<34;i++){const x=XC+(i-17)*24,s=5120+(i%3)*30;if(Math.abs(x-XC+150)<62)continue;metti(x-10,x+10,QP,QP+18+(i*7%4)*4.5,-s-12,-s+12,FAMC[i%6],0,false,1)}
 for(const k in nuclei){const [f,pz,om]=k.split('|'),o=new THREE.Mesh(fondiK(nuclei[k]),kitTrama(f,+pz));o.receiveShadow=true;o.castShadow=om==='1';DENTRO_CITTA(o)}   // la fila a sinistra non fa ombra: il sole è basso e tutta la strada resterebbe al buio
 const o=new THREE.Mesh(fondiK(tetti),M(0xf1f4fb));o.receiveShadow=true;DENTRO_CITTA(o);
 const pi=new THREE.Mesh(new THREE.PlaneGeometry(5200,2600).rotateX(-Math.PI/2),M(0xe6ebf5));pi.position.set(XC,QP-1.2,-4340-1300);DENTRO_CITTA(pi);
 {const p=[sB(-.5,.5,-.12,0,-1.1,1.1),sB(-.52,-.46,.9,.98,-1.1,1.1)];for(let i=-5;i<=5;i++)p.push(sB(-.5,-.47,0,.92,i*.21-.015,i*.21+.015));for(const w of [-1.08,1.08])p.push(sB(-.5,.5,.9,.96,w-.02,w+.02));ist(fondiK(p),FERRO,balconi,4290,4810,420,false)}
 {const t=new THREE.BoxGeometry(1.9,.08,3.6);t.rotateZ(.38);ist(t,new THREE.MeshLambertMaterial(),tende,4290,4810,600,false)}}

// ---------- LO SFONDO: Sagrada Família, torre Glòries, le torri del porto, il Tibidabo ----------
{const per={},agg=(g,m)=>(per[m]||(per[m]=[])).push(g),gruppo=(mat,x,z,ry,y=QP)=>{const g=new THREE.Group();for(const m in per){const o=new THREE.Mesh(fondiK(per[m]),mat[m]||mat.x);o.castShadow=false;o.receiveShadow=true;g.add(o);delete per[m]}g.position.set(x,y,z);g.rotation.y=ry;return DENTRO_CITTA(g,4000,6500,2600)};
 // la Sagrada Família: le torri a pigna traforate, la grande torre di Gesù con la croce, navate a punta
 const torre=(u,w,r,h,cima)=>{const pr=[];for(let i=0;i<=10;i++){const t=i/10;pr.push(new THREE.Vector2(r*Math.pow(1-Math.pow(t,2.1),.62)+.35,h*t))}const g=new THREE.LatheGeometry(pr,9);g.translate(u,0,w);agg(g,'pietra');for(let k=0;k<7;k++){const t=.38+k*.075,q=r*Math.pow(1-Math.pow(t,2.1),.62)+.5;for(let a=0;a<6;a++){const f=new THREE.BoxGeometry(.9,h*.045,.9);f.translate(u+Math.cos(a*1.047)*q,h*t,w+Math.sin(a*1.047)*q);agg(f,'scuro')}}
  const c=new THREE.OctahedronGeometry(r*.42,0);c.translate(u,h+r*.35,w);agg(c,cima)};
 for(const [w,h] of [[-15,94],[-5.2,108],[5.2,108],[15,94]]){torre(0,w,5,h,'oro');torre(62,w,5,h-4,'rosso')}torre(31,0,10.5,158,'bianco');for(const [u,w] of [[20,-11],[42,-11],[20,11],[42,11]])torre(u,w,5.4,126,'oro');torre(52,0,7,132,'oro');
 agg(sB(27.5,34.5,164,166,-.8,.8),'bianco');agg(sB(30.2,31.8,158,171,-.8,.8),'bianco');
 agg(sB(0,62,0,38,-15,15),'pietra');agg(sB(24,40,0,42,-34,34),'pietra');{const c=new THREE.Shape();c.moveTo(-19,0);c.lineTo(19,0);c.lineTo(0,46);c.lineTo(-19,0);const g=new THREE.ExtrudeGeometry(c,{depth:3,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(-6.5,0,0);agg(g,'chiara')}for(const w of [-10,0,10])agg(sB(-7,-6,0,w?11:16,w-3,w+3),'scuro');
 gruppo({pietra:M(0xd9b98c),chiara:M(0xe6cba2),scuro:M(0x6b523c),oro:LUCIDO(0xf2b632,90,0xffffff),rosso:M(0xd9563f),bianco:M(0xf7f1e4)},XC-150,-5195,Math.PI/2-.35);
 const F=n=>FAMOSI.find(f=>f.n.startsWith(n));F('Torre Gl').v(agg);
 {const g=per.rossoblu.map(x=>x.index?x.toNonIndexed():x);per.rossoblu=g}
 {const g=gruppo({rossoblu:new THREE.MeshPhongMaterial({color:col(0x2f5f9e),shininess:80,specular:col(0x99bbdd),flatShading:true}),x:M(0x2f5f9e)},XC+185,-5330,Math.PI/2),a=[];for(let i=0;i<150;i++){const t=.03+h2(i,1)*.86,r=19*Math.sqrt(1-Math.pow(t,3.2))+.7,q=h2(i,2)*6.283;a.push([XC+185+Math.cos(q)*r,QP+144*t,-5351+Math.sin(q)*r,1,-q,[0xd9483b,0xe8743a,0xd9483b,0x5aa0d0][i%4]])}ist(sB(-.3,.3,-2.6,2.6,-1.9,1.9),new THREE.MeshLambertMaterial(),a,4000,6500,2600,false)}
 F('Torre Mapfre').v(agg);gruppo({mapfre:M(0x7e95a0),scuro:M(0x3d4a52),bianco:M(0xeef0ee),oro:LUCIDO(0xe0a030,80,0xffffff),x:M(0x7e95a0)},XC+330,-4900,Math.PI/2);
 // il Tibidabo: la collina in fondo con la chiesa e la torre delle antenne
 {const g=new THREE.ConeGeometry(400,240,18,5);const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=(h2(i%19*7+Math.round(p.getY(i)),3)-.5);if(p.getY(i)<119){p.setX(i,p.getX(i)*(1+k*.22));p.setY(i,p.getY(i)+k*22)}}g.translate(0,120,0);const n=g.toNonIndexed(),q=n.attributes.position,C=[],v=col(0x5d8064),b=col(0xe9eef5);for(let i=0;i<q.count;i+=3){const c=h2(i,9)<.42?v:b;for(let j=0;j<3;j++)C.push(c.r,c.g,c.b)}n.setAttribute('color',new THREE.Float32BufferAttribute(C,3));n.computeVertexNormals();
  const o=new THREE.Mesh(n,new THREE.MeshLambertMaterial({vertexColors:true}));o.position.set(XC+60,QP-10,-5640);DENTRO_CITTA(o,4000,7000,3200);
  agg(sB(-17,17,0,20,-13,13),'pietra');agg(sB(-9,9,20,38,-9,9),'pietra');for(const u of [-14,14])for(const w of [-10,10])agg(sC(3.4,.4,20,42,u,w,6),'pietra');agg(sC(7,.8,38,60,0,0,6),'pietra');agg(sC(1.3,1.3,60,68,0,0,6),'oro');agg(sC(1.6,1,0,90,95,0,6),'bianco');agg(sB(88,102,52,64,-6,6),'bianco');
  const c=gruppo({pietra:M(0xe3d2b4),oro:LUCIDO(0xf2b632,90,0xffffff),bianco:M(0xf1f1ee)},XC+60,-5640,0,QP+208);TRATTI[TRATTI.length-1].lontano=3200;TRATTI[TRATTI.length-1].s1=7000}}

// ---------- LA RAMBLA: Colombo, platani, lampioni, chioschi dei fiori, mosaico, Boqueria, fontana di Canaletes ----------
const RAMO_L=[-1,1];
{// la colonna di Colombo all'ingresso
 const g=new THREE.Group(),s=4262,x=XC-24,y=quota(x,-s),b=M(0x8f8a7c),fe=M(0x4f6257);g.position.set(x,y,-s);
 for(const [r0,r1,y0,y1,m,n] of [[8,8,-3,1,PIETRA,12],[6,5.6,1,3,PIETRA,12],[3.4,2.8,3,11,b,8],[1.5,1.25,11,46,fe,12],[1.3,2.6,46,48.4,b,12],[2.7,2.7,48.4,49.2,LUCIDO(0xe0a030,80,0xffffff),12],[1.5,1.7,49.2,52,b,10],[.85,.6,52,57,fe,7]]){const o=new THREE.Mesh(sC(r0,r1,y0,y1,0,0,n),m);o.castShadow=o.receiveShadow=true;g.add(o)}
 {const h=new THREE.Mesh(new THREE.IcosahedronGeometry(.62,1),fe);h.position.y=57.6;g.add(h);tubo(V3(.3,55.9,0),V3(2.9,56.7,-1.2),.2,fe,6,g)}salda(g);DENTRO_CITTA(g,4240,4290,1600)}
{// i platani: tronco chiaro a macchie, rami nudi con la neve sopra e qualche foglia rimasta
 const unisci=L=>{const P=[],C=[];for(const [g0,c0] of L){const g=g0.index?g0.toNonIndexed():g0,a=g.attributes.position,c=col(c0);for(let i=0;i<a.count;i++){P.push(a.getX(i),a.getY(i),a.getZ(i));C.push(c.r,c.g,c.b)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g};
 const ramo=(a,b,r)=>{const L=a.distanceTo(b),g=new THREE.CylinderGeometry(r*.55,r,L,5);g.translate(0,L/2,0);g.applyMatrix4(new THREE.Matrix4().compose(a,new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),b.clone().sub(a).normalize()),V3(1,1,1)));return g};
 const pz=[[sC(.34,.24,-.4,4,0,0,7),0xb9ae93]];for(let k=0;k<4;k++)pz.push([sB(-.2,.2,.6+k*.9,1+k*.9,.18-(k%2)*.4,.3-(k%2)*.4),0x8d8468]);
 for(let k=0;k<6;k++){const a=k*1.05,p=V3(Math.cos(a)*2.3,7+h2(k,2)*1.6,Math.sin(a)*2.3),q=V3(0,3.8,0);pz.push([ramo(q,p,.17),0xa79c82]);const n=ramo(q.clone().add(V3(0,.14,0)),p.clone().add(V3(0,.12,0)),.11);pz.push([n,0xf3f6fc]);
  for(const u of [-.6,.6]){const e=p.clone().add(V3(Math.cos(a+u)*1.6,1.5,Math.sin(a+u)*1.6));pz.push([ramo(p,e,.08),0xa79c82]);if((k+(u>0))%2)pz.push([new THREE.IcosahedronGeometry(.75,0).scale(1.2,.7,1.2).translate(e.x,e.y,e.z),k%3?0xc98f3c:0xb4772f]);else pz.push([new THREE.IcosahedronGeometry(.6,0).scale(1.2,.5,1.2).translate(e.x,e.y,e.z),0xf3f6fc])}}
 const L=[];for(let s=4306;s<4804;s+=13)for(const l of RAMO_L)if(!(s>INCROCIO[0]-3&&s<INCROCIO[1]+2)){const x=XC+l*15.2;L.push([x,quota(x,-s),-s,.95+h2(s,l)*.3,h2(s,l+5)*6])}
 ist(unisci(pz),new THREE.MeshLambertMaterial({vertexColors:true}),L,4296,4810,600);
 // i lampioni a cinque bracci
 const lam=[],glo=[];for(let s=4312;s<4800;s+=39)for(const l of RAMO_L)if(!(s>INCROCIO[0]-3&&s<INCROCIO[1]+2)){const x=XC+l*13.4,y=quota(x,-s);lam.push([x,y,-s]);for(let k=0;k<5;k++){const a=k*1.2566;glo.push([x+(k?Math.cos(a)*.62:0),y+(k?4.35:4.9),-s+(k?Math.sin(a)*.62:0)])}}
 ist(fondiK([sC(.2,.16,-.3,.9,0,0,8),sC(.09,.06,.9,4.6,0,0,6),...[1,2,3,4].map(k=>{const g=sB(0,.62,4,4.07,-.03,.03);g.rotateY(-k*1.2566);return g})]),M(0x2f4f46),lam,4296,4810,500);ist(new THREE.SphereGeometry(.2,8,6),new THREE.MeshBasicMaterial({color:0xfff0c4,toneMapped:false}),glo,4296,4810,600,false);
 // i banchi dei fiori ai lati
 const fio=[],ban=[],tet=[];for(let s=4330,i=0;s<4790;s+=31,i++)for(const l of RAMO_L){if(s>INCROCIO[0]-8&&s<INCROCIO[1]+4)continue;if((i+(l>0))%2)continue;const x=XC+l*18.6,y=quota(x,-s);ban.push([x,y,-s]);tet.push([x,y+2.75,-s,1,0,[0x2e8a5b,0xd9563f,0xf2b632][i%3]]);for(let k=0;k<26;k++)fio.push([x-l*(.9+h2(k,i)*.9),y+.35+Math.floor(k/9)*.3,-s-2+(k%9)*.5,.8+h2(k,i+3)*.5,k,[0xd9483b,0xf2b632,0xf6efe2,0xe8743a,0xf08fa0][Math.floor(h2(k,i+9)*5)]])}
 ist(sB(-1,1,-.3,2.6,-2.4,2.4),M(0x3d5a50),ban,4296,4810,500);ist(fondiK([sB(-1.9,1.9,0,.12,-2.7,2.7),sB(-1.5,1.5,.12,.3,-2.3,2.3)]),new THREE.MeshLambertMaterial(),tet,4296,4810,500);ist(new THREE.IcosahedronGeometry(.26,0),new THREE.MeshLambertMaterial(),fio,4296,4810,260,false)}
const insegna=(testo,fondo,colore,w,h,x,y,z,ry,s,fisso)=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const q=c.getContext('2d');q.fillStyle=fondo;q.fillRect(0,0,c.width,c.height);q.fillStyle=colore;q.textAlign='center';q.textBaseline='middle';q.font='600 '+Math.round(c.height*.66)+'px Fredoka,sans-serif';q.fillText(testo,512,c.height*.54,960);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
 const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));p.position.set(x,y,z);p.rotation.y=ry;return DENTRO_CITTA(p,s-5,s+5,700)};
{// il mercato della Boqueria: l'arco di ferro coi vetri colorati, a sinistra
 const s=4478,x=XC-21.6,y=quota(x,-s),g=new THREE.Group();g.position.set(x,y,-s);g.rotation.y=Math.PI/2;for(const u of [-7,7])box(.7,8,.7,FERRO,u,4,0,g);
 {const n=14;for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n,o=box(1.62,1.5,.25,LUCIDO([0xd9483b,0xf2b632,0x2f8a5b,0x2f6fd0,0xf6efe2][i%5],60,0xffffff),Math.cos(a)*6.6,8+Math.sin(a)*4.4,0,g);o.rotation.z=a}}box(14.6,1.7,.4,M(0x2f4f46),0,8,0,g);salda(g);DENTRO_CITTA(g,4470,4486,700);insegna('LA BOQUERIA','#2f4f46','#ffd36b',12,1.4,x+.25,y+8,-s,Math.PI/2,s)
 // il mosaico tondo in mezzo alla Rambla, con macchie e segni di colore
 const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.beginPath();q.arc(256,256,254,0,7);q.fillStyle='#f3ead8';q.fill();q.lineWidth=12;q.strokeStyle='#2a2622';q.stroke();q.save();q.clip();
 for(const [px,py,r,k] of [[170,180,92,'#d9483b'],[350,150,58,'#2f6fd0'],[330,340,84,'#f2b632'],[150,370,46,'#2a2622'],[250,265,30,'#2f8a5b']]){q.beginPath();q.arc(px,py,r,0,7);q.fillStyle=k;q.fill();q.stroke()}q.beginPath();q.moveTo(40,300);q.bezierCurveTo(180,220,260,460,480,240);q.stroke();q.restore();
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;const D=new THREE.PlaneGeometry(11,11,14,14).rotateX(-Math.PI/2),p=D.attributes.position,s2=4462;for(let i=0;i<p.count;i++){const a=XC+p.getX(i),z=-s2+p.getZ(i);p.setXYZ(i,a,quota(a,z)+.05,z)}
 const o=new THREE.Mesh(D,new THREE.MeshLambertMaterial({map:t,transparent:true}));o.receiveShadow=true;DENTRO_CITTA(o,4455,4470,400)}
{// la fontana di Canaletes, a destra appena prima della piazza
 const s=4786,x=XC+17.4,y=quota(x,-s),g=new THREE.Group(),f=LUCIDO(0x3d4a44,40,0x888888);g.position.set(x,y,-s);for(const [r0,r1,y0,y1] of [[1.5,1.5,-.3,.35],[.7,.5,.35,1.3],[1.15,1.15,1.3,1.5],[.45,.3,1.5,3.1],[.12,.1,3.1,5]])g.add(new THREE.Mesh(sC(r0,r1,y0,y1,0,0,10),f));for(let k=0;k<4;k++){const h=new THREE.Mesh(new THREE.SphereGeometry(.24,8,6),new THREE.MeshBasicMaterial({color:0xfff0c4,toneMapped:false}));h.position.set(k<3?Math.cos(k*2.1)*.6:0,k<3?4.6:5.2,k<3?Math.sin(k*2.1)*.6:0);g.add(h)}DENTRO_CITTA(g,4780,4792,400)}
{// i chioschi in mezzo: dal salto si atterra sul tetto e si scivola fino in fondo
 const s0=4617,s1=4650,a=sullaNeve(s0,0,2.6),b=sullaNeve(s1,0,2.3),R=aggiungiRail([a,b],'chioschi'),g=new THREE.Group();const o=new THREE.Group();o.position.copy(a);o.lookAt(b);g.add(o);const L=R.len;
 for(let k=0;k<4;k++){const z0=k*L/4+.12,l=L/4-.24,c=[0xd9563f,0xf2b632,0x2e8a5b,0x2f6fd0][k];box(1.9,2.3,l,M(0x3d5a50),0,-1.7,z0+l/2,o);box(1.94,.9,l*.8,M(0xf6e3b0),0,-1.5,z0+l/2,o);box(2.6,.14,l+.1,M(c),0,-.13,z0+l/2,o)}box(1.7,.06,L,BIANCO,0,-.03,L/2,o);salda(g);DENTRO_CITTA(g,s0,s1,700)}
// ---------- l'autobus rosso, fermo di traverso all'incrocio: si salta ----------
{const s=4531.4,g=new THREE.Group(),y=baseY(s)+.05,RO=LUCIDO(0xd23b30,50,0x777777),VE=LUCIDO(0x5d7f92,90,0xffffff),SC=M(0x2a2826);g.position.set(XC,y,-s);
 box(11.2,1.25,2.4,RO,0,.98,0,g);box(11,.95,2.3,VE,0,2,0,g);box(11.2,.22,2.4,RO,0,2.5,0,g);box(10.6,.14,2.1,BIANCO,0,2.66,0,g);for(let k=-4;k<=4;k++)box(.1,.95,2.36,SC,k*1.22,2,0,g);
 for(const u of [-3.6,3.6])for(const w of [-1.05,1.05]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.34,14).rotateX(Math.PI/2),SC);r.position.set(u,.46,w);r.castShadow=true;g.add(r)}
 for(const w of [-.8,.8]){const f=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),M(0xfff2b0));f.position.set(-5.62,.9,w);g.add(f)}salda(g);DENTRO_CITTA(g,s-5,s+5,700);insegna('59  Plaça Catalunya','#1f1d1b','#ffb03a',4.4,.44,XC,y+2.5,-s+1.23,0,s)}

// ---------- PLAÇA CATALUNYA: due fontane, la scalinata rovesciata, i grandi magazzini in fondo, la metro ----------
{const g=new THREE.Group(),pt=M(0xddd2bd),AC=LUCIDO(0x8ed0e4,100,0xffffff);const f=(x,s)=>{for(const [r0,r1,y0,y1,m] of [[7.4,7.4,-.5,.7,pt],[6.8,6.8,.7,.76,AC],[1.3,1,.7,2.6,pt],[3,3.2,2.6,3,pt],[2.8,2.8,3,3.06,AC],[.5,.4,3,4.6,pt],[1.4,1.5,4.6,4.85,pt]]){const o=new THREE.Mesh(sC(r0,r1,y0,y1,0,0,20),m);o.position.set(x,QP,-s);o.castShadow=o.receiveShadow=true;g.add(o)}for(let k=0;k<12;k++){const a=k*.5236,o=new THREE.Mesh(new THREE.ConeGeometry(.18,1.5+h2(k,2),5).rotateX(Math.PI),AC);o.position.set(x+Math.cos(a)*3.1,QP+2.2,-s+Math.sin(a)*3.1);g.add(o)}};   // coi ghiaccioli
 f(XC-19,4924);f(XC+19,4924);
 for(let k=0;k<7;k++)box(6+k*1.3,1.5,5,M(k%2?0xcfc3ad:0xd9cdb6),XC+33+k*.65,QP+.7+k*1.5,-4906,g);   // la scalinata rovesciata
 // i grandi magazzini: un palazzo chiaro, curvo, a fasce orizzontali
 const cv=(y0,y1,r,m)=>{const q=[];for(let i=0;i<=16;i++){const a=-.62+i*1.24/16;q.push([Math.sin(a)*r,-Math.cos(a)*r+92])}q.push([Math.sin(.62)*r*.9,30],[-Math.sin(.62)*r*.9,30]);const sh=new THREE.Shape();q.forEach(([x,z],i)=>i?sh.lineTo(x,z):sh.moveTo(x,z));const e=new THREE.ExtrudeGeometry(sh,{depth:y1-y0,bevelEnabled:false});e.rotateX(Math.PI/2);e.translate(0,y1,0);const o=new THREE.Mesh(e,m);o.scale.z=-1;o.position.set(XC,QP,-4958);o.castShadow=o.receiveShadow=true;g.add(o)};
 const ch=M(0xeee3cf),ve=LUCIDO(0x4d6b7a,80,0xaaccdd);ch.side=ve.side=THREE.DoubleSide;for(let k=0;k<8;k++){cv(k*4.4-(k?0:3),k*4.4+2.9,60,ch);cv(k*4.4+2.9,k*4.4+4.4,59,ve)}cv(35.2,38,60.6,ch);cv(38,38.6,60,BIANCO);
 salda(g);DENTRO_CITTA(g,4850,5100,2300);
 // la metro: rombo rosso sul palo
 const m=new THREE.Group(),x=XC-31,s=4850,y=quota(x,-s);m.position.set(x,y,-s);tubo(V3(0,-.3,0),V3(0,3.4,0),.08,FERRO,6,m);const r=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.5,.14).rotateZ(Math.PI/4),M(0xd23b30));r.position.y=4.3;m.add(r);DENTRO_CITTA(m,4840,4860,500);insegna('M','#d23b30','#ffffff',1,1,x,y+4.32,-s+.1,0,s)}
// ---------- transenne, luminarie, albero di Natale ----------
{const L=[],o=new THREE.Object3D();for(let s=4290;s<4904;s+=2.3)for(const l of RAMO_L)if(!(s>4524&&s<4539))L.push([s,l*(LARGA(s)+.5)]);
 const im=new THREE.InstancedMesh(fondiK([sB(-.04,.04,.95,1.05,-1.05,1.05),sB(-.04,.04,.25,.33,-1.05,1.05),...[-1,-.6,-.2,.2,.6,1].map(z=>sB(-.03,.03,.05,1,z-.03,z+.03)),sB(-.35,.35,0,.06,-.8,-.7),sB(-.35,.35,0,.06,.7,.8)]),LUCIDO(0x9aa3ad,60,0xaaaaaa),L.length);
 L.forEach(([s,d],i)=>{const x=cx(s)+d,p=LARGA(s+1)-LARGA(s-1);o.position.set(x,quota(x,-s),-s);o.rotation.set(-Math.atan((baseY(s-1)-baseY(s+1))/2),Math.atan(-Math.sign(d)*p/2),0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=true;im.frustumCulled=false;DENTRO_CITTA(im,4290,4904,500);
 const lp=[],COL=[0xffd36b,0xff7a5c,0xfff2cf,0x8fd0ff],fili=[];for(let s=4325;s<4800;s+=39){if(Math.abs(s-4532)<18)continue;const y=baseY(s)+12;let pr=null;for(let i=0;i<=26;i++){const t=i/26,p=V3(XC-23+46*t,y-5.6*t*(1-t),-s);lp.push([p.x,p.y-.2,p.z,1,0,COL[i%4]]);if(pr)fili.push(pr.x,pr.y,pr.z,p.x,p.y,p.z);pr=p}}
 ist(new THREE.IcosahedronGeometry(.18,0),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),lp,4310,4810,600,false);
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(fili,3));DENTRO_CITTA(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:col(0x3a3d42)})),4310,4810,400)}
{const x=XC-30,s=4882,y=quota(x,-s),g=new THREE.Group();g.position.set(x,y,-s);const ve=M(0x2c6b45);tubo(V3(0,0,0),V3(0,3,0),.5,LEGNO,8,g);
 for(let k=0;k<6;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(6-k*.9,5.4-k*.3,12),ve);c.position.y=4.4+k*2.9;c.castShadow=true;g.add(c)}DENTRO_CITTA(g,4870,4890,900);
 const L=[],CO=[0xffd36b,0xff6a4d,0xfff2cf,0x7cc8ff];for(let i=0;i<150;i++){const t=i/150,a=i*2.4,r=(1-t)*5.7+.25;L.push([x+Math.cos(a)*r,y+2.4+t*18.5,-s+Math.sin(a)*r,1,0,CO[i%4]])}ist(new THREE.IcosahedronGeometry(.24,0),new THREE.MeshBasicMaterial({toneMapped:false}),L,4870,4890,900,false);
 const st=new THREE.Mesh(new THREE.OctahedronGeometry(1.1,0),new THREE.MeshBasicMaterial({color:0xffe08a,toneMapped:false}));st.position.y=22.4;g.add(st)}
// la gente dietro le transenne: saltella quando passi; all'arrivo volano i coriandoli
const GENTE=(()=>{const L=[],N=TEL?110:230;for(let i=0;i<N;i++){const piazza=i<N*.5,l=i%2?1:-1;let s,d;if(piazza){const a=h2(i,5);s=4826+a*76;d=l*(LARGA(s)+1.3+h2(i,6)*3)}else{s=4310+h2(i,8)*490;if(s>4518&&s<4546)s=4512;d=l*(13.2+h2(i,6)*1.9)}L.push([cx(s)+d,s,-l,.9+h2(i,9)*.2,h2(i,3)*6])}
 // un gruppetto in fondo, davanti alle fontane
 for(let i=0;i<(TEL?26:50);i++)L.push([XC-19+i%25*1.6,4906+Math.floor(i/25)*1.4+h2(i,2),0,.9+h2(i,9)*.2,h2(i,3)*6]);
 const CO=[0xd9563f,0x2f6fd0,0xf2b632,0x2e9e5b,0x7a4a8a,0xf4efe6,0x3a3d42,0xe88a3a].map(col),PE=[0xf0c29c,0xd9a27c,0x9c6a48].map(col);CO[4]=col(0x1f7a8c);
 const co=new THREE.InstancedMesh(fondiK([sC(.24,.19,.75,1.42,0,0,7),sC(.11,.12,0,.78,-.11,0,5),sC(.11,.12,0,.78,.11,0,5),sB(-.36,-.24,.85,1.4,-.07,.07),sB(.24,.36,.85,1.4,-.07,.07)]),new THREE.MeshLambertMaterial(),L.length),te=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.15,1),new THREE.MeshLambertMaterial(),L.length),be=new THREE.InstancedMesh(new THREE.SphereGeometry(.165,7,4,0,7,0,1.5),new THREE.MeshLambertMaterial(),L.length);
 const y=L.map(p=>quota(p[0],-p[1]));L.forEach((p,i)=>{co.setColorAt(i,CO[i%8]);te.setColorAt(i,PE[i%3]);be.setColorAt(i,CO[(i*5+3)%8])});for(const m of [co,te,be]){m.castShadow=m!==be;sc.add(m);TRATTI.push({s0:4300,s1:4910,o:m,lontano:380})}
 const o=new THREE.Object3D();return t=>{if(!co.visible)return;L.forEach((p,i)=>{const h=Math.max(0,Math.sin(t*7+p[4]))*.22;o.scale.setScalar(p[3]);o.position.set(p[0],y[i]+h,-p[1]);o.rotation.set(0,p[2]*Math.PI/2,0);o.updateMatrix();co.setMatrixAt(i,o.matrix);o.position.y+=1.6*p[3];o.updateMatrix();te.setMatrixAt(i,o.matrix);o.position.y+=.03;o.updateMatrix();be.setMatrixAt(i,o.matrix)});for(const m of [co,te,be])m.instanceMatrix.needsUpdate=true}})();
const CORIANDOLI=(()=>{const N=TEL?160:360,im=new THREE.InstancedMesh(new THREE.PlaneGeometry(.22,.14),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false}),N),P=[],o=new THREE.Object3D(),CO=[0xd9563f,0x2f6fd0,0xf2b632,0x2e9e5b,0xfff6ec].map(col);im.frustumCulled=false;im.visible=false;sc.add(im);for(let i=0;i<N;i++){im.setColorAt(i,CO[i%5]);P.push({p:V3(),v:V3()})}
 return {via(c){im.visible=true;P.forEach((q,i)=>{const l=i%2?1:-1;q.p.set(c.x+l*9,c.y+.5,c.z-6-h2(i,1)*8);q.v.set(-l*(2+h2(i,2)*6),9+h2(i,3)*9,(h2(i,4)-.5)*8)})},spegni(){im.visible=false},
  giro(dt,t){if(!im.visible)return;P.forEach((q,i)=>{q.v.y=Math.max(-1.6,q.v.y-9*dt);q.v.x*=1-.8*dt;q.v.z*=1-.8*dt;q.p.addScaledVector(q.v,dt);const g=quota(q.p.x,q.p.z)+.03;if(q.p.y<g){q.p.y=g;q.v.set(0,0,0)}o.position.copy(q.p);o.rotation.set(t*3+i,t*2+i*2,i);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true}}})();
// i pezzi veri del kit solo sui palazzi vicini
let kitQuando=0;function giroCitta(dt,s,t){if(s<4050){if(kitFirma!=='')kitAggiorna([]);return}GENTE(t);CORIANDOLI.giro(dt,t);kitQuando-=dt;if(kitQuando>0)return;kitQuando=.35;const V=TEL?90:135;kitAggiorna(PAL.filter(P=>P.s>s-25&&P.s<s+V))}
