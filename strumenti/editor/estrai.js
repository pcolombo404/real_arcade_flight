// Estrae il percorso dal gioco (window.aereo) e scrive percorso.json per la lavagna.
// uso: node estrai.js <gioco.html> <uscita.json>
const {chromium}=require('playwright');const fs=require('fs');
const [,,GIOCO,OUT]=process.argv;
(async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:400}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+GIOCO);await p.waitForFunction(()=>window.aereo,null,{timeout:90000});
const dati=await p.evaluate(async()=>{
 const A=window.aereo,C=A.C,R=v=>Math.round(v*10)/10;
 const L=Math.ceil(A.RW1()+200),PASSO=5;
 // altezza dei palazzi in un punto (come nelPalazzo, ma restituisce la quota del tetto)
 const altPal=(x,z)=>{if(A.citta(z)<.3)return 0;const K=A.can(z);let ch=1,c=K.c1;if(K.f&&Math.abs(x-K.c2)-K.b2<Math.abs(x-K.c1)-(x<K.c1?K.b1L:K.b1R)){ch=2;c=K.c2}
  const l=x<c?-1:1,P=A.palazzo(z,ch,l);if(!P)return 0;const u=(x-P.x0)*l,w=z-P.z;let h=0;for(const t of P.t.concat(P.dietro))if(u>t[0]&&u<t[1]&&w>t[4]&&w<t[5])h=Math.max(h,t[3]);return h};
 // profilo lungo il percorso (si vola verso z negativo: distanza d = -z)
 const prof=[];
 for(let d=0;d<=L;d+=PASSO){const z=-d,K=A.can(z),c=K.c1,t=A.tetto(c,z);
  let hp=0;if(A.citta(z)>.3)for(let u=-1;u<=1;u+=2)for(let k=5;k<=70;k+=5){const x=c+u*((u<0?K.b1L:K.b1R)+k);hp=Math.max(hp,altPal(x,z))}
  prof.push([d,R(c),R(K.b1L),R(K.b1R),R(K.f),R(K.c2),R(K.b2),R(A.orlo(z)),R(A.citta(z)),R(A.tun(z)),R(A.alt(c,z)),t>1e8?-1:R(t),R(hp)])}
 // vista dall'alto: una griglia di quote, 5 m per casella, x da -X a X
 const X=520,DX=5,nx=Math.round(2*X/DX)+1,nd=Math.floor(L/PASSO)+1,H=new Float32Array(nx*nd),pal=new Uint8Array(nx*nd);
 for(let j=0;j<nd;j++){const z=-j*PASSO;for(let i=0;i<nx;i++){const x=-X+i*DX,h=A.alt(x,z)-A.sal(z),hp=altPal(x,z);H[j*nx+i]=Math.max(h,hp);pal[j*nx+i]=hp>h?1:0}}
 // immagine: d verso destra, x verso il basso (sinistra del pilota in alto)
 const cv=new OffscreenCanvas(nd,nx),cx=cv.getContext('2d'),im=cx.createImageData(nd,nx),mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
 for(let j=0;j<nd;j++)for(let i=0;i<nx;i++){const k=j*nx+i,h=H[k],o=(i*nd+j)*4;let col;
  if(pal[k])col=mix([168,178,190],[70,84,104],Math.min(1,h/160));
  else if(h<5){const ci=A.citta(-j*PASSO);col=mix([236,222,184],[214,216,214],ci)}
  else col=mix([214,176,120],[112,74,50],Math.min(1,h/260));
  const sl=i>0&&i<nx-1?(H[k-1]-H[k+1])/(2*DX):0,f=sl>.5?1.12:sl<-.5?.84:1;col=col.map(v=>Math.round(v/12)*12);
  im.data[o]=col[0]*f;im.data[o+1]=col[1]*f;im.data[o+2]=col[2]*f;im.data[o+3]=255}
 cx.putImageData(im,0,0);
 const png=async c=>{const bl=await c.convertToBlob({type:'image/png'});const u=new Uint8Array(await bl.arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return 'data:image/png;base64,'+btoa(s)};
 const altoPng=await png(cv);
 const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
 // sezione vista di fronte: 1 = pieno. x relativo al centro del canale
 const sezione=(z,x0,x1,y1,dd=2)=>{const w=Math.round((x1-x0)/dd)+1,h=Math.round(y1/dd)+1,m=new Uint8Array(w*h),y0=A.sal(z);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)m[j*w+i]=A.pieno(x0+i*dd,y0+j*dd,z)?1:0;
  // due strati: terreno e palazzi (fissi) e l'ostacolo (si può spostare sulla lavagna)
  const cv=new OffscreenCanvas(w,h),cx=cv.getContext('2d'),im=cx.createImageData(w,h),cv2=new OffscreenCanvas(w,h),cx2=cv2.getContext('2d'),im2=cx2.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(m[j*w+i]){const o=((h-1-j)*w+i)*4,x=x0+i*dd,y=y0+j*dd,g=y<A.alt(x,z)||y>A.tetto(x,z),pal=!g&&A.citta(z)>.8&&A.nelPalazzo(x,y,z);
   if(g||pal){im.data[o]=g?150:120;im.data[o+1]=g?110:130;im.data[o+2]=g?74:146;im.data[o+3]=255;m[j*w+i]=2}else{im2.data[o]=58;im2.data[o+1]=63;im2.data[o+2]=71;im2.data[o+3]=255}}
  cx.putImageData(im,0,0);cx2.putImageData(im2,0,0);return {x0:R(x0),dd,w,h,y0:R(y0),m,cv,cv2}};
 const el=[];
 // ostacoli
 for(let n=0;n<80;n++){const zb=-(C.primoArco+n*C.passoArchi);if(-zb>A.RW0())break;const B=A.barra(zb);if(!B)continue;
  const c=B.c,x0=c-B.bl-60,x1=c+B.br+60,yt=Math.min(300,A.orlo(zb)+50),s=sezione(zb,x0,x1,yt);
  // a che quote e in che punti si passa dentro il canyon
  const mm=s.m,liberoY=[],liberoX=[];
  for(let j=0;j<s.h;j++){let k=0;for(let i=0;i<s.w;i++){const x=x0+i*s.dd;if(x>c-B.bl&&x<c+B.br&&!mm[j*s.w+i])k++}liberoY.push(k)}
  const info={tipo:'ostacolo',n,d:-zb,nome:B.nome||'ostacolo',c:R(c),bl:R(B.bl),br:R(B.br),sez:s,liberoY:liberoY.map((k,j)=>k?1:0).join('')};
  if(B.cr&&B.cr.foro){const f=B.cr.foro;info.foro={x:R(f.x),y:R(f.y),r:R(f.r),cat:!!f.cat}}
  if(B.fori)info.fori=B.fori.map(f=>({x:R(f.x),y:R(f.y),rx:R(f.rx),ry:R(f.ry)}));
  if(B.cr&&B.cr.pil){const pl=B.cr.pil;info.cade={x:R(pl.xp),verso:pl.s,L:R(pl.L)}}
  if(B.sl)info.lastre=B.sl.map(l=>[R(l.y1),R(l.y2)]);
  if(B.pili)info.pili=B.pili.map(v=>R(c+v));
  if(B.acq)info.acqua=R(B.acq);
  el.push(info)}
 // tratti speciali a metà tra due ostacoli
 for(let n=0;n<80;n++){const zg=-(C.primoArco+(n+.5)*C.passoArchi);if(-zg>A.RW0())break;const T=A.tratto(zg);if(!T)continue;
  const info={tipo:T.tipo,n,d:-zg,lato:T.l,c:R(T.c),bl:R(T.bl),br:R(T.br),nome:{vento:'varco col vento',drago:'drago',draghi:'nido dei draghi',catapulta:'catapulta',passerella:'passerella di vetro',abbazia:'abbazia',castello:'castello'}[T.tipo]||T.tipo};
  if(T.tipo==='passerella')info.y=R(T.y);
  if(T.tipo==='drago'||T.tipo==='draghi')info.draghi=A.nido(T).map(d=>({x:R(d.x),y:R(d.y),d:R(-d.z),l:d.l,len:R(d.len)}));
  if(T.tipo==='catapulta'){const k=A.alt(T.c+T.l*18,zg);info.cat={x:R(T.c+T.l*18),y:R(k)}}
  if(T.ed)info.ed={x:R(T.ed.x)};
  const x0=T.c-T.bl-60,x1=T.c+T.br+60;info.sez=sezione(zg,x0,x1,Math.min(300,A.orlo(zg)+50));
  el.push(info)}
 // bivi e passaggi segreti
 const vis=new Set();for(let d=0;d<L;d+=100){const T=A.strut(-d);if(T&&!vis.has(T)){vis.add(T);el.push({tipo:T.tipo,d:T.a0,d1:T.a1,lato:T.s,nome:T.tipo==='bivio'?'bivio':'passaggio segreto'})}}
 // palazzi famosi in città
 const fam=[],visP=new Set();for(let d=A.ZT();d<A.ZC()+200;d+=35)for(const ch of [1,2])for(const l of [-1,1]){const P=A.palazzo(-d,ch,l);if(P&&P.n&&!visP.has(P.id)){visP.add(P.id);fam.push({nome:P.n.replace(/ · .*/,''),d:R(-P.z),x:R(P.x0+l*20),l})}}
 for(const e of el)if(e.sez){const c=e.sez;c.png=await png(c.cv);c.png2=await png(c.cv2);delete c.cv;delete c.cv2;delete c.m}
 el.sort((a,b)=>a.d-b.d);el.forEach((e,i)=>e.num=i+1);
 return {creato:new Date().toISOString(),L,PASSO,tappe:{ZT:A.ZT(),ZC:A.ZC(),TM:A.TM(),RU:A.RU(),ZU:A.ZU(),RW0:A.RW0(),RW1:A.RW1()},
  C:{primoArco:C.primoArco,passoArchi:C.passoArchi,ventoBuchi:C.ventoBuchi,vento:C.vento},
  prof,alto:{X,DX,nx,nd,png:altoPng},el,fam};
});
fs.writeFileSync(OUT,JSON.stringify(dati));console.log('ok',dati.el.length,'elementi',(fs.statSync(OUT).size/1e6).toFixed(2),'MB');
await b.close()})();
