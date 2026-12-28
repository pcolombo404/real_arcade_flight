// ---------- SOLO NELLA PROVA A PARTE: comandi, lampo bianco, avvio ----------
const tasti={},ped={a:false,d:false};let drag=null;
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const f=e.key.startsWith('Arrow');if(f)e.preventDefault();tasti[f?e.key:e.key.toLowerCase()]=true;tasti.shift=e.shiftKey;if(e.key===' '||e.key==='Enter'||f)avanti()});
addEventListener('keyup',e=>{tasti[e.key]=tasti[e.key.toLowerCase()]=false;tasti.shift=e.shiftKey});
addEventListener('blur',()=>{for(const k in tasti)tasti[k]=false;drag=null;ped.a=ped.d=false});
for(const [id,k] of [['ps','a'],['pdx','d']]){const b=$(id);b.onpointerdown=e=>{e.stopPropagation();avanti();b.setPointerCapture(e.pointerId);ped[k]=true};b.onpointerup=b.onpointercancel=()=>{ped[k]=false}}
{const pad=$('pad'),muovi=e=>{const r=pad.getBoundingClientRect(),R=r.width/2-18;let x=(e.clientX-r.left-r.width/2)/R,y=(e.clientY-r.top-r.height/2)/R;const l=Math.max(1,Math.hypot(x,y));drag={x:x/l,y:y/l}};
 pad.onpointerdown=e=>{e.stopPropagation();avanti();pad.setPointerCapture(e.pointerId);muovi(e)};pad.onpointermove=e=>{if(drag)muovi(e)};pad.onpointerup=pad.onpointercancel=()=>{drag=null}}
ren.domElement.addEventListener('pointerdown',()=>avanti());
const LAMPO=v=>{const e=$('bianco');e.style.opacity=v>=0?v:Math.max(0,parseFloat(e.style.opacity||0)+v)};
const TESTOFINE=t=>`Hai attraversato il villaggio in ${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}.`;
const FINITO=()=>ricomincia(true);
function avvia(){inizia();if(AUTO){salta();partiDa(0,1.85*VS,(PRATO-2)*VS)}ren.setAnimationLoop(disegna)}
// per le prove: fotografie senza far girare il disegno, e il volo del pilota automatico
window.prova={S,CASE,giro:(n,dt=1/60)=>{for(let i=0;i<n;i++)giro(dt)},foto:()=>{ren.render(sc,cam);return ren.domElement.toDataURL('image/jpeg',.85)},
 vista:(x,y,z,tx,ty,tz)=>{cam.position.set(x*VS,y*VS,z*VS);cam.lookAt(tx*VS,ty*VS,tz*VS);ren.render(sc,cam);return ren.domElement.toDataURL('image/jpeg',.85)},pronto:()=>medCariche===Object.keys(MEDT).length,avvia,salta,partiDa,ferma:()=>ren.setAnimationLoop(null)};
if(!/prova=1/.test(location.search))avvia();else preparaIntro();
