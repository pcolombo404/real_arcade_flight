// ---------- FOTOGRAFIE DELLE PROPOSTE ----------
alberi();
const elica=MOD.steam.eli;
// mette l'aereo in x,y,z con prua (yaw), beccheggio (pitch) e rollio; la telecamera insegue come nel gioco: 15 m dietro, 4 sopra
function posa(x,y,z,yaw=0,pitch=0,roll=0,dist=15,alto=4,guarda=14){
 ae.position.set(x,y,z);ae.rotation.set(0,0,0);ae.rotateY(yaw);ae.rotateX(pitch);ae.rotateZ(roll);ae.scale.setScalar(1);ae.visible=true;
 const fw=V3(0,0,-1).applyQuaternion(ae.quaternion),up=V3(0,1,0).applyQuaternion(ae.quaternion);
 cam.position.copy(ae.position).addScaledVector(fw,-dist).addScaledVector(up,alto);cam.up.set(0,1,0);
 cam.lookAt(ae.position.clone().addScaledVector(fw,guarda).addScaledVector(up,1));
 sun.position.copy(ae.position).addScaledVector(SOLE,1200);sun.target.position.copy(ae.position);sky.position.copy(cam.position)}
function vista(px,py,pz,tx,ty,tz){cam.position.set(px,py,pz);cam.up.set(0,1,0);cam.lookAt(tx,ty,tz);sun.position.set(tx,ty,tz).addScaledVector(SOLE,1200);sun.target.position.set(tx,ty,tz);sky.position.copy(cam.position)}
const foto=()=>{rendi();return ren.domElement.toDataURL('image/jpeg',.88)};
const yawA=(z,dz=-40)=>Math.atan2(-(cv(z+dz)-cv(z)),-dz)*-1; // prua lungo la valle
function prua(z){const a=cv(z-30)-cv(z);return Math.atan2(-a,30)}
const SCATTI={
 paese:()=>{const z=40;posa(cv(z)+6,34,z,prua(z),.05,-.12);return foto()},
 paeseAlto:()=>{vista(cv(-60)+260,230,-60,cv(-420),40,-420);ae.visible=false;return foto()},
 funivia:()=>{const z=FUN.z+180;posa(cv(z)-14,62,z,prua(z)+.06,.05,.16);return foto()},
 funiviaLato:()=>{vista(cv(FUN.z)-330,150,FUN.z+330,cv(FUN.z)+40,90,FUN.z-40);ae.position.set(cv(FUN.z)-10,70,FUN.z+60);ae.rotation.set(0,prua(FUN.z),.1);return foto()},
 ponti:()=>{const z=PT.z1+150;posa(cv(z),120,z,prua(z),-.08,.05);return foto()},
 diga:()=>{const z=DG.z+230;posa(cv(z)+4,84,z,prua(z),.03,0,15,4,40);return foto()},
 galleria:()=>{const z=GA.z0+170;posa(cv(z)+20,22,z,prua(z)-.05,-.02,.1,16,4,20);return foto()},
 dentroGalleria:()=>{const z=GA.z0-60;posa(cv(z)+21,10,z,prua(z),0,0,15,3,14);return foto()},
 viadotto:()=>{const z=VI.z+200;posa(cv(z)+2,44,z,prua(z),.02,-.05,15,4,30);return foto()},
 ghiacciaio:()=>{const z=RI.z+640;const y=quota(cv(z),z);posa(cv(z),y+40,z,prua(z),-.07,.08,15,5,30);return foto()},
 rifugio:()=>{const z=RI.z+110;const y=quota(cv(z),z);posa(cv(z)-6,y+12,z,prua(z)-.12,-.06,-.1,15,4,40);return foto()},
 grotta:()=>{grotta.visible=true;terreno.visible=false;sky.visible=false;sc.background=col(0x7fd0e8);const f=sc.fog;sc.fog=new THREE.Fog(col(0x7fd0e8),60,700);const hi=hemi.intensity,si=sun.intensity;hemi.intensity=.35;sun.intensity=0;
  const z=-90;posa(GR.x+18*Math.sin(z/160),GR.y+2,z,0,0,.12);const r=foto();sc.fog=f;grotta.visible=false;terreno.visible=true;sky.visible=true;sc.background=null;hemi.intensity=hi;sun.intensity=si;return r},

 trampolino:()=>{const z=TR.z+95;posa(cv(z)+8,30,z,prua(z)-.1,.06,.12,15,4,30);return foto()},
 trampolinoLato:()=>{vista(cv(TR.z)+120,70,TR.z+260,cv(TR.z)-30,55,TR.z);ae.position.set(cv(TR.z)+2,34,TR.z+70);ae.rotation.set(0,prua(TR.z),0);return foto()},
 frana:()=>{const z=FR.z+190;posa(cv(z)+4,40,z,prua(z)+.05,.12,-.1,15,4,30);return foto()},
 aquila:()=>{const z=AQ.z+120,f=fondo(z);posa(cv(z)-6,f+48,z,prua(z),.06,.06,15,4,30);return foto()},
 bufera:()=>{const z=BUF.z+170,f=fondo(z);posa(cv(z)+12,f+55,z,prua(z)-.25,.0,.3,15,4,30);return foto()},
 ventoPista:()=>{const z=RI.z+260,y=quota(cv(z),z),yw=prua(z);
  posa(cv(z)+4,y+16,z,yw+.42,-.08,.2,15,4,30);           // il muso punta controvento (a sinistra), l'aereo scivola lungo la pista
  const fw=V3(Math.sin(-yw)*0,0,-1);cam.position.set(cv(z+16)+2,y+21,z+16);cam.lookAt(cv(z-40),y+8,z-40);return foto()},
};
window.prova={SCATTI,pronto:()=>true,scatta:n=>SCATTI[n](),valle:{cv,quota,larg,fondo}};
