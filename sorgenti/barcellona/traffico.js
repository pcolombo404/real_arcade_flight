// ---------- IL TRAFFICO: segue le strade vere, coi loro sensi unici ----------
const NT=TEL?26:48,TRAF=[],PARCO_T=new Parco(NT+4),PARCO_S=new Parco(TEL?70:150);
const uscite=(n,A0)=>{const o=[];for(const A of NODI[n].a){if(A.c<1||A===A0)continue;if(A.a===n&&A.v>=0)o.push([A,1]);if(A.b===n&&A.v<=0)o.push([A,-1])}return o};
const oL={};
function puntoCorsia(A,d,s,off,o){lungo(A,d>0?s:A.L-s,o);const dx=o.dx*d,dz=o.dz*d;o.dx=dx;o.dz=dz;o.x+=-dz*off;o.z+=dx*off;return o}   // off = scarto a destra di chi guida
const corsia=(A,r)=>{if(A.v===0)return Math.max(1.2,A.w/4);const n=Math.max(1,Math.round(A.w/3.1));return A.w>=6?(-(n-1)/2+Math.floor(r*n))*A.w/n:0};
function nasce(v,px,pz,minD,maxD){for(let t=0;t<60;t++){const a=Math.random()*6.283,r=minD+Math.random()*(maxD-minD),L=GRIGLIA.get(kG(px+Math.cos(a)*r,pz+Math.sin(a)*r));if(!L)continue;const A=L[Math.floor(Math.random()*L.length)];if(A.c<2||A.L<14||A.w<4.5)continue;
  const d=A.v||(Math.random()<.5?1:-1),s=Math.random()*A.L,k=Math.random(),mod=k<.34?'util':k<.6?'berl':k<.8?'taxi':k<.93?'furg':A.c>=3&&A.w>8?'bus':'util',cor=Math.random();puntoCorsia(A,d,s,corsia(A,cor),oL);
  if(Math.hypot(oL.x-px,oL.z-pz)<minD*.8||TRAF.some(q=>q!==v&&q.A&&Math.hypot(q.x-oL.x,q.z-oL.z)<13))continue;
  Object.assign(v,{k:mod,M:MODELLI[mod],col:VERNICE[mod][Math.floor(Math.random()*VERNICE[mod].length)],A,d,s,cor,x:oL.x,z:oL.z,y:0,psi:Math.atan2(oL.dx,-oL.dz),v:7,vx:0,vz:0,w:0,vy:0,bx:0,bz:0,sch:1,libero:0,fermo:0,pros:null,vmax:(mod==='bus'?8.5:9)+A.c+Math.random()*3});return true}v.A=null;return false}
for(let i=0;i<NT;i++)TRAF.push({A:null,x:1e6,z:1e6,y:0});
function sceglie(v){const n=v.d>0?v.A.b:v.A.a,U=uscite(n,v.A);if(!U.length)return null;const p=U.map(([A,d])=>{lungo(v.A,v.d>0?v.A.L:0,oL);const ax=oL.dx*v.d,az=oL.dz*v.d;lungo(A,d>0?0:A.L,oL);const c=ax*oL.dx*d+az*oL.dz*d;return c<-.75?.001:(c>.7?3:1)*(A.c+.2)*(v.k==='bus'&&A.w<7?.02:1)});let r=Math.random()*p.reduce((a,b)=>a+b,0);for(let i=0;i<U.length;i++){r-=p[i];if(r<=0)return U[i]}return U[0]}
function giroTraffico(dt,G){for(const v of TRAF){const D=v.A?Math.hypot(v.x-G.x,v.z-G.z):1e9;if(D>330||v.A&&v.libero>9&&D>70){nasce(v,G.x,G.z,G.primo?25:150,G.primo?280:310);continue}
  if(v.libero>0){liberaGiro(v,dt);v.libero+=dt;continue}
  // il punto da inseguire, un po' più avanti lungo la strada (e in quella dopo l'incrocio)
  if(!v.pros)v.pros=sceglie(v);const av=3.5+v.v*.55;let s=v.s+av;if(s<=v.A.L||!v.pros)puntoCorsia(v.A,v.d,Math.min(s,v.A.L),corsia(v.A,v.cor),oL);else puntoCorsia(v.pros[0],v.pros[1],Math.min(s-v.A.L,v.pros[0].L),corsia(v.pros[0],v.cor),oL);
  const tx=oL.x-v.x,tz=oL.z-v.z,th=Math.atan2(tx,-tz),e=ang(th-v.psi),fx=Math.sin(v.psi),fz=-Math.cos(v.psi);
  let vm=v.vmax*clamp(1.15-Math.abs(e)*1.3,.25,1);
  // chi ho davanti? freno
  const vede=6+v.v*1.15;v.att=0;if(!(v.pazienza>0)){for(const q of TRAF.concat(G.auto)){if(q===v||!q.x)continue;const dx=q.x-v.x,dz=q.z-v.z,a=dx*fx+dz*fz,l=Math.abs(-dx*fz+dz*fx),hl=(q.M||MIA).hl;if(a>0&&a<vede+hl+v.M.hl&&l<1.75){vm=Math.min(vm,Math.max(0,(a-hl-v.M.hl-2)*1.1));v.att=q===G.auto?2:1}}
   if(v.v<.4){v.fermo+=dt;if(v.fermo>(v.att===2?6:3.5)){v.pazienza=2.5;v.fermo=0}}else v.fermo=0}else{v.pazienza-=dt;vm=Math.min(vm,4)}
  v.v+=clamp(vm-v.v,-11*dt,3*dt);v.psi+=clamp(e*2.6,-1.5,1.5)*dt*clamp(v.v/3,0,1.6);v.x+=Math.sin(v.psi)*v.v*dt;v.z-=Math.cos(v.psi)*v.v*dt;v.vx=Math.sin(v.psi)*v.v;v.vz=-Math.cos(v.psi)*v.v;
  v.s+=v.v*dt;{const o=suArco(v.A,v.x,v.z),q=v.d>0?o.s:v.A.L-o.s;if(o.d<14&&q>v.s-4)v.s+=(q-v.s)*Math.min(1,dt*3)}
  while(v.s>=v.A.L-.05){if(!v.pros){v.A=null;v.x=1e6;break}v.s-=v.A.L;[v.A,v.d]=v.pros;v.pros=sceglie(v);if(!isFinite(v.s)||v.s<0)v.s=0}
  v.sch=1}
 PARCO_T.scrivi(TRAF.filter(v=>v.A))}
// un'auto colpita: scivola, gira, si ferma
function liberaGiro(v,dt){v.x+=v.vx*dt;v.z+=v.vz*dt;v.psi+=v.w*dt;const k=Math.exp(-1.7*dt),V=Math.hypot(v.vx,v.vz),f=Math.max(0,V-5*dt)/(V||1)*k;v.vx*=f;v.vz*=f;v.w*=Math.exp(-2.4*dt);
 v.vy-=14*dt;v.y+=v.vy*dt;const g=altezza(suolo(v.x,v.z));if(v.y<g){v.y=g;v.vy=v.vy<-3?-v.vy*.25:0}v.bz*=Math.exp(-4*dt);v.bx*=Math.exp(-4*dt);if(V>.6)contro(v,v.M.hl*.55,v.M.hw,.25)}
// muri: due cerchi, davanti e dietro. Torna quanto forte si è preso il muro
function contro(v,l,r,rimb){let max=0;for(const s of [1,-1]){const cx=v.x+Math.sin(v.psi)*l*s,cz=v.z-Math.cos(v.psi)*l*s;let X=cx,Z=cz;const kx=Math.floor(X/CU),kz=Math.floor(Z/CU);
  const spingi=(nx,nz,p,f)=>{X+=nx*p;Z+=nz*p;v.x+=nx*p;v.z+=nz*p;const rx=X-v.x,rz=Z-v.z,ux=v.vx-v.w*rz,uz=v.vz+v.w*rx,vn=ux*nx+uz*nz;if(vn<0){max=Math.max(max,-vn);const j=-(1+rimb)*vn*f;v.vx+=nx*j;v.vz+=nz*j;v.w+=clamp((rx*nz-rz*nx)*j*.16,-2.6,2.6);const t=v.vx*-nz+v.vz*nx;v.vx-=-nz*t*.03;v.vz-=nx*t*.03}};
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=(kx+i)*8192+kz+j;for(const m of MURI.get(k)||[]){if((v.y||0)>m.h)continue;const dx=m.bx-m.ax,dz=m.bz-m.az,q=dx*dx+dz*dz||1,t=clamp(((X-m.ax)*dx+(Z-m.az)*dz)/q,0,1),ex=X-m.ax-dx*t,ez=Z-m.az-dz*t,d=Math.hypot(ex,ez);if(d<r&&d>1e-4)spingi(ex/d,ez/d,r-d,1)}
   for(const [tx,tz] of TRONCHI.get(k)||[]){if((v.y||0)>3)continue;const ex=X-tx,ez=Z-tz,d=Math.hypot(ex,ez);if(d<r+.2&&d>1e-4)spingi(ex/d,ez/d,r+.2-d,1)}}}return max}

// ---------- LE AUTO PARCHEGGIATE lungo i marciapiedi ----------
const SOSTA=new Map();let sostaVicine=[];
function sostaDi(R){if(SOSTA.has(R))return SOSTA.get(R);const L=[];for(const A of R.archi){if(A.c<1||A.c>3||A.w<7.4||A.L<34)continue;for(const l of A.v?[-1,1]:[1,-1]){let s=15;while(s<A.L-15){const r=h2(A.i*13+l,Math.floor(s*3));if(h2(A.i,l+9)<.3||r>.62){s+=5.6;continue}const k=r<.26?'util':r<.52?'berl':'furg',M=MODELLI[k];lungo(A,s,oL);const nx=-oL.dz*l,nz=oL.dx*l,d=A.w/2-1.08,x=oL.x+nx*d,z=oL.z+nz*d;
   const vers=A.v?A.v:l;if(suolo(x,z)===0&&suolo(x+nx*1.6,z+nz*1.6)!==0&&!L.some(q=>Math.hypot(q.x-x,q.z-z)<5.2))L.push({k,M,col:VERNICE[k][Math.floor(h2(A.i,Math.floor(s))*VERNICE[k].length)],x,z,y:0,psi:Math.atan2(oL.dx*vers,-oL.dz*vers)+(r-.3)*.08,vx:0,vz:0,vy:0,w:0,bx:0,bz:0,v:0,sosta:true});s+=5.6+r*2}}}
 SOSTA.set(R,L);return L}
let tSosta=0;function giroSosta(dt,x,z){tSosta-=dt;let mosse=false;for(const v of sostaVicine)if(v.libero>0){liberaGiro(v,dt);mosse=true;if(Math.hypot(v.vx,v.vz)<.05&&v.y<.2&&Math.abs(v.w)<.05)v.libero=0}
 if(tSosta<=0){tSosta=.4;const rag=TEL?140:230;sostaVicine=[];for(const R of RIQ)if(distR(R,x,z)<rag)for(const v of sostaDi(R))if(Math.hypot(v.x-x,v.z-z)<rag)sostaVicine.push(v);sostaVicine.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));mosse=true}if(mosse)PARCO_S.scrivi(sostaVicine)}
