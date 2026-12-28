// ---------- VILLAGGIO COL MEDIEVAL VILLAGE MEGAKIT (Quaternius, CC0) ----------
// I pezzi sono in MED (geometrie compresse) e le trame in MEDT. medGeo(nome) rifà la geometria; medMetti(lista,nome,x,y,z,ry,s)
// aggiunge una copia; medCostruisci(scena,lista) disegna tutte le copie con un InstancedMesh per pezzo.
const MEDTX={};let medCariche=0;
for(const k in MEDT){const im=new Image(),t=new THREE.Texture(im);im.onload=()=>{t.needsUpdate=true;medCariche++};im.src=MEDT[k];t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(!k.endsWith('N'))t.encoding=THREE.sRGBEncoding;t.anisotropy=4;MEDTX[k]=t}
const MEDMAT=(()=>{const T=MEDTX,L=(t,c=[1,1,1],r=.9)=>new THREE.MeshStandardMaterial({flatShading:false,map:T[t],normalMap:T[t+'N']||null,color:new THREE.Color(c[0],c[1],c[2]),roughness:r,metalness:0});
 const D={MI_WoodTrim:L('WoodTrim'),MI_WoodTrim_Wear:L('WoodTrim',[.92,.86,.8]),MI_Plaster:L('Plaster',[1.18,1.08,.92]),MI_UnevenBrick:L('UnevenBrick'),MI_Brick:L('Brick'),MI_RockTrim:L('RockTrim'),
  MI_MetalOrnaments:L('MetalOrnaments',[1,1,1],.5),MI_RoundTiles:L('RoundTiles'),
  MI_WindowGlass:new THREE.MeshStandardMaterial({color:new THREE.Color(.75,.8,.85),transparent:true,opacity:.25,roughness:.1,depthWrite:false}),
  MI_Vine:new THREE.MeshStandardMaterial({map:T.Vine,color:new THREE.Color(.16,.36,.08),alphaTest:.5,side:THREE.DoubleSide,roughness:.8})};
 for(const k in D)if(D[k].normalMap)D[k].normalScale=new THREE.Vector2(1,-1);
 return MED.m.map(n=>D[n])})();
const MEDG={};
function medGeo(nm){if(MEDG[nm])return MEDG[nm];const d=MED.pezzi[nm];if(!d)throw new Error('pezzo '+nm);const dec=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
 const P=new Int16Array(dec(d.p)),N=new Int8Array(dec(d.n)),U=new Int16Array(dec(d.u)),I=new Uint16Array(dec(d.i));
 const pos=new Float32Array(P.length),nor=new Float32Array(N.length),uv=new Float32Array(U.length);
 for(let i=0;i<P.length;i++)pos[i]=P[i]/MED.q;for(let i=0;i<N.length;i++)nor[i]=N[i]/127;for(let i=0;i<U.length;i++)uv[i]=U[i]/MED.qu;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 g.setIndex(new THREE.BufferAttribute(I,1));for(const [m,i0,n] of d.g)g.addGroup(i0,n,m);g.computeBoundingSphere();
 return MEDG[nm]=g}
const _mq=new THREE.Quaternion(),_mv=new THREE.Vector3(),_ms=new THREE.Vector3(),_mm=new THREE.Matrix4(),_my=new THREE.Vector3(0,1,0);
function medMetti(L,nm,x,y,z,ry=0,s=1,sx=1){(L[nm]=L[nm]||[]).push(_mm.compose(_mv.set(x,y,z),_mq.setFromAxisAngle(_my,ry),_ms.set(s*sx,s,s)).toArray())}
function medCostruisci(sc,L,ombre=true){const out=[];for(const nm in L){const a=L[nm],im=new THREE.InstancedMesh(medGeo(nm),MEDMAT,a.length);
  a.forEach((m,i)=>im.setMatrixAt(i,_mm.fromArray(m)));im.castShadow=im.receiveShadow=ombre;sc.add(im);out.push(im)}return out}
