#!/usr/bin/env python3
"""Porta il gioco dell'aereo allo stile 'mondo illustrato' e aggiunge l'intro (missione / prova di pilotaggio).
Uso: python3 illustra_gioco.py originale.html fredoka.woff2 uscita.html"""
import re, sys, base64
src, fontf, out = sys.argv[1:4]
s = open(src).read()
parts = re.split(r'(<script[^>]*>|</script>)', s)
head, three, js = parts[0], parts[2], parts[6]
assert three.startswith('/* three.js r128')

def rep(t, a, b, n=1):
    c = t.count(a)
    assert c == n, (c, a[:80])
    return t.replace(a, b)

# ---------------- GIOCO ----------------
pre = '''
// ---------- STILE ILLUSTRATO ----------
// Tutte le superfici opache prendono facce piatte "low-poly": il materiale Lambert diventa un Phong opaco a facce piatte,
// e lo Standard nasce a facce piatte. Così vale anche per i pezzi che il gioco costruisce strada facendo.
{const P=THREE.MeshPhongMaterial,St=THREE.MeshStandardMaterial;
 THREE.MeshLambertMaterial=class extends P{constructor(p){super(Object.assign({shininess:0,specular:0x000000,flatShading:true},p||{}))}};
 THREE.MeshStandardMaterial=class extends St{constructor(p){super(Object.assign({flatShading:true},p||{}))}}}
let PROVA=false; // prova di pilotaggio: niente ostacoli, draghi, catapulte né varchi col vento
'''
js = rep(js, "// ---------- VALORI DA RITOCCARE ----------", pre + "// ---------- VALORI DA RITOCCARE ----------")

# luce e foschia calde
js = rep(js, "HAZE=col(0xcdd8e2)", "HAZE=col(0xf3d6bc)")
js = rep(js, "new THREE.HemisphereLight(col(0xa9c6ff),col(0x8a8f62),.62)", "new THREE.HemisphereLight(col(0xc4dcff),col(0xd9a47c),.85)")
js = rep(js, "sun=new THREE.DirectionalLight(col(0xffe6c4),2.4)", "sun=new THREE.DirectionalLight(col(0xffdcae),2.3)")
js = rep(js, "hemi.intensity=.62*(1-.84*tu);sun.intensity=2*(1-.96*tu);", "hemi.intensity=(.85+.35*ss(.3,1,citta(S.pos.z)))*(1-.88*tu);sun.intensity=2.3*(1-.96*tu);")
# città: stessa aria del resto del viaggio (foschia pesca, non grigio-azzurra)
js = rep(js, "sc.fog.color.copy(HAZE).lerp(CIELOC,.7*ss(.3,1,citta(S.pos.z)))", "sc.fog.color.copy(HAZE).lerp(CIELOC,.3*ss(.3,1,citta(S.pos.z)))")
# traforo: la luce del faro cambia colore lungo la galleria (lanterna calda, poi turchese, poi viola sulle montagne russe) e tinge anche il buio
js = rep(js, "faro=new THREE.PointLight(col(0xffe9c4),0,360,1.2),BUIO=col(0x120f0d);", "faro=new THREE.PointLight(col(0xffe9c4),0,420,1.1),BUIO=col(0x120f0d);const FA0=col(0xffb866),FA1=col(0x55cdf0),FA2=col(0xc47cf5),BU2=new THREE.Color();")
js = rep(js, "faro.intensity=2.6*tu;", "faro.intensity=1.9*tu;if(tu>0){const p=clamp((Math.abs(S.pos.z)-TM())/(ZU()-TM()),0,1),k=ss(0,1,p<.45?p/.45:(p-.45)/.55);faro.color.copy(p<.45?FA0:FA1).lerp(p<.45?FA1:FA2,k);sc.fog.color.lerp(BU2.copy(faro.color).multiplyScalar(.12),tu*.85)}")
js = rep(js, "scD.add(new THREE.HemisphereLight(col(0xa9c6ff),col(0x8a8f62),.7));const s=new THREE.DirectionalLight(col(0xffe6c4),2.3);",
         "scD.add(new THREE.HemisphereLight(col(0xc4dcff),col(0xd9a47c),1.1));const s=new THREE.DirectionalLight(col(0xffdcae),2.3);")
js = rep(js, "q.addColorStop(0,'#7fa6d6');q.addColorStop(.55,'#c7d8e8');q.addColorStop(1,'#e8e4da');",
         "q.addColorStop(0,'#5d9fe6');q.addColorStop(.55,'#a9d0f2');q.addColorStop(1,'#ffdcbc');")

# cielo disegnato: pesca all'orizzonte, azzurro pieno in alto, nuvole a bordo netto con l'ombra lilla
old_sky = js[js.index("void main(){vec3 n=normalize(d);float s=max(dot(n,normalize(vec3(-.55,.85,.5))),0.);"):js.index(" gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>")]
new_sky = '''void main(){vec3 n=normalize(d);float s=max(dot(n,normalize(vec3(-.55,.85,.5))),0.);
 vec3 c=mix(vec3(1.,.62,.40),vec3(.10,.34,.82),pow(clamp(n.y,0.,1.),.5))+vec3(1.,.75,.45)*pow(s,10.)*.35+vec3(1.,.9,.7)*smoothstep(.9975,.9985,s)*2.5;
 if(n.y>.01){vec2 q=n.xz/(n.y+.16)*1.1+vec2(t*.006,t*.002);float f=fb(q),k=smoothstep(.55,.58,f)*smoothstep(.01,.2,n.y);
  float l=smoothstep(-.015,.04,f-fb(q+vec2(.55,-.5)*.08));
  c=mix(c,mix(vec3(.62,.52,.74),vec3(1.,.94,.88),l),k*.95);}
 c=mix(c,mix(vec3(.80,.86,.93),vec3(.12,.30,.68),pow(clamp(n.y,0.,1.),.45))+vec3(1.,.9,.7)*smoothstep(.9975,.9985,s)*2.5,ci*.25);
'''
js = js.replace(old_sky, new_sky)

# roccia: banchi larghi dal pesca al crema, prati verde chiaro, niente rilievo fine (la luce la fanno le facce piatte)
old_col = js[js.index("  vec2 lato=(rkLato(vec2(vWp.z,vWp.y),fino)*wx"):js.index(".replace('#include <normal_fragment_maps>'")]
new_col = '''  float hq=clamp(vWp.y/235.,0.,1.),hb=hq*8.+.7*rkN(vWp.xz*.012)+.35*rkN(vec2(vWp.x+vWp.z,vWp.y)*.05),fa=floor(hb),fr=fract(hb);
  vec3 rc=mix(vec3(.66,.20,.12),vec3(.93,.64,.40),clamp(fa/7.,0.,1.))*(.86+.18*rkH(vec2(fa,3.)));
  // disegno dentro i banchi, sempre a tinte piatte: una riga scura alla base, in certi banchi una fascia chiara, macchie a bordo netto e crepe verticali
  float nit=smoothstep(1.6,.35,rkPx),ul=(vWp.x+vWp.z)*.055+1.6*rkN(vec2(vWp.y*.035,fa));
  float sotto=smoothstep(.11,.07,fr),fascia=step(.5,rkH(vec2(fa,5.)))*smoothstep(.40,.43,fr)*smoothstep(.66,.63,fr);
  float mac=smoothstep(.56,.58,rkF(vec2((vWp.x+vWp.z)*.03,vWp.y*.011)+fa*3.1));
  float cr=smoothstep(.045,.02,abs(fract(ul)-.5))*step(.5,rkH(vec2(floor(ul),fa+2.)))*smoothstep(.12,.2,fr)*nit;
  rc*=(1.-.26*sotto*nit)*(1.-.14*mac)*(1.-.24*cr);rc=mix(rc,rc*1.08+vec3(.035,.02,0.),fascia*.7);
  float verde=smoothstep(.0,.04,diffuseColor.g-max(diffuseColor.r,diffuseColor.b)*.92);
  vec3 prato=mix(vec3(.22,.48,.10),vec3(.40,.60,.13),rkN(vWp.xz*.025))*(.9+.15*rkN(vWp.xz*.3));
  vec3 piano=mix(diffuseColor.rgb*vec3(1.12,1.,.86),prato,verde);
  rkAlt=0.;diffuseColor.rgb=mix(piano,rc,rock);}`)
'''
js = js.replace(old_col, new_col)
js = rep(js, "normal=normalize(normal-(viewMatrix*vec4(0.,1.,0.,0.)).xyz*rkAlt*.055);", "normal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));")

# vegetazione più allegra: verdi pieni e qualche chioma calda
for a, b in [("0x5c7a3a", "0x6fae45"), ("0x6f8c45", "0x8cc152"), ("0x4f6e35", "0x5a9a40"),
             ("[palla(2.6,0,4.8,0,.8),0x3f5f2c]", "[palla(2.6,0,4.8,0,.8),0x5a9e46]"), ("[palla(1.9,1.7,4,.5,.85),0x4a6b33]", "[palla(1.9,1.7,4,.5,.85),0x74b04e]"),
             ("[palla(2,-1.5,4.2,-.7,.85),0x36542a]", "[palla(2,-1.5,4.2,-.7,.85),0x4b8a3f]"), ("[palla(1.5,.2,5.9,.9,.85),0x55753a]", "[palla(1.5,.2,5.9,.9,.85),0x8cbc52]"),
             ("[cono(1,6.5,1),0x2c4a2c]", "[cono(1,6.5,1),0x3f7d3f]"), ("[cono(.7,3.5,5.2),0x35573a]", "[cono(.7,3.5,5.2),0x55994a]"),
             ("[palla(2.6,0,5.6,0,.42),0x3c5e33]", "[palla(2.6,0,5.6,0,.42),0xe39a4a]"), ("[palla(1.8,1,6.2,.6,.4),0x48693a]", "[palla(1.8,1,6.2,.6,.4),0xf0b85a]"),
             ("[new THREE.DodecahedronGeometry(1,0),0x9a918a]", "[new THREE.DodecahedronGeometry(1,0),0xe8b48e]")]:
    js = rep(js, a, b)
# acqua turchese e meno lucida
js = rep(js, "new THREE.MeshPhongMaterial({color:col(0x58a6b4),map:onde,shininess:160,specular:0x999999,transparent:true,opacity:.9})",
         "new THREE.MeshPhongMaterial({color:col(0x4cc6cf),map:onde,shininess:40,specular:0x555555,transparent:true,opacity:.93})")

# pietra squadrata senza la trama fotografica dei mattoni: colore pieno, facce piatte
js = rep(js, "new THREE.MeshStandardMaterial({vertexColors:true,map:tMur,normalMap:nMur,roughness:.92,metalness:0})", "new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0})")
js = rep(js, "matMerlo=new THREE.MeshStandardMaterial({color:col(0xd6c9b4),map:tMur,normalMap:nMur,roughness:.92})", "matMerlo=new THREE.MeshStandardMaterial({color:col(0xead8bd),roughness:.92})")
# prova di pilotaggio: niente ostacoli né tratti speciali (restano abbazie e castelli, che sono paesaggio)
js = rep(js, "function barra(z){const n=", "function barra(z){if(PROVA)return null;const n=")
js = rep(js, "buchi.set(zg,T)}return T}", "buchi.set(zg,T)}return PROVA?null:T}")
js = rep(js, "function strut(z){const a=Math.abs(z)", "function strut(z){if(PROVA)return null;const a=Math.abs(z)")

# ultimo passaggio: un ritocco dei colori su tutta l'immagine (più saturi, ombre lilla)
grade = '''
// ---------- RITOCCO FINALE: si disegna in un'immagine a parte e la si ricolora, come una tavola illustrata ----------
const RT=ren.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget?new THREE.WebGLMultisampleRenderTarget(4,4,{encoding:THREE.sRGBEncoding}):new THREE.WebGLRenderTarget(4,4,{encoding:THREE.sRGBEncoding});if(RT.samples!==undefined)RT.samples=4;
const qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qSc=new THREE.Scene();
qSc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:RT.texture},k:{value:1}},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float k;void main(){vec3 x=texture2D(t,u).rgb,x0=x;float l=dot(x,vec3(.299,.587,.114));
  x=mix(vec3(l),x,1.2);x=mix(x*vec3(.9,.84,1.04)+vec3(.05,.03,.08),x,smoothstep(.05,.55,l));gl_FragColor=vec4(mix(x0,clamp(x*1.02,0.,1.),k),1.);}`})));
const dbs=new THREE.Vector2();
function rendi(s){qSc.children[0].material.uniforms.k.value=1-.15*ss(.3,1,citta(S.pos.z));ren.setRenderTarget(RT);ren.render(s,cam);ren.setRenderTarget(null);ren.render(qSc,qCam)}
'''
js = rep(js, "// ---------- DISEGNO ----------", grade + "// ---------- DISEGNO ----------")
js = rep(js, " ren.render(sc,cam);\n}", " tutor(dt);rendi(sc);\n}")
js = rep(js, " ren.render(scD,cam)}", " rendi(scD)}")
js = rep(js, "function misura(){ren.setSize(innerWidth,innerHeight,false);", "function misura(){ren.setSize(innerWidth,innerHeight,false);ren.getDrawingBufferSize(dbs);RT.setSize(dbs.x,dbs.y);")

# intro: missione o prova di pilotaggio
js = rep(js, "document.querySelectorAll('#hangar button')", "document.querySelectorAll('.hangar button')", 2)
js = rep(js, "function parti(){if(!$('menu').hidden)return;if(S.vinto){$('aiuto').hidden=false;$('tit').textContent='Pronto al volo';vai('decollo');return}",
         "function parti(){if(!$('menu').hidden||S.intro)return;if(S.vinto){mostraIntro();return}")
js = rep(js, "if(e.key==='Escape'){apriMenu($('menu').hidden);return}", "if(S.intro){if(e.key==='Enter'){e.preventDefault();missione()}return}if(e.key==='Escape'){apriMenu($('menu').hidden);return}")
js = rep(js, "$('imp').onclick=e=>{e.stopPropagation();apriMenu($('menu').hidden)};", "$('imp').onclick=e=>{e.stopPropagation();if(!S.intro)apriMenu($('menu').hidden)};")
intro = '''
// L'INTRO: si sceglie tra la missione (decollo da Milano e tutto il viaggio) e la prova di pilotaggio (volo libero nella gola)
// LA PROVA DI PILOTAGGIO: lezioni una dopo l'altra. Ognuna dice cosa fare e passa da sola quando l'hai fatto.
const LEZ=[
 {t:'Benvenuto! L\\'aereo vola da solo, a velocità costante. In alto a sinistra vedi velocità e quota.',dur:6},
 {t:'<b>Tira la cloche</b>: tieni premuto <kbd>↓</kbd> (o trascina la cloche in giù). Il muso sale: guadagna 25 metri.',ok:L=>L.su>=25},
 {t:'<b>Spingi la cloche</b>: tieni premuto <kbd>↑</kbd>. Il muso scende: perdi 25 metri.',ok:L=>L.giu>=25},
 {t:'<b>Inclina le ali</b>: premi <kbd>←</kbd> o <kbd>→</kbd>.',ok:L=>Math.abs(L.roll)>.45},
 {t:'Ora <b>rimetti le ali dritte</b> con la freccia opposta e tienile così un momento.',ok:L=>L.dritto>=1.5},
 {t:'<b>Curva</b>: inclina le ali e intanto tira un po\\' la cloche con <kbd>↓</kbd>. Gira di 30 gradi.',ok:L=>Math.abs(L.giro)>.52},
 {t:'Raddrizzati e torna in mezzo alla valle.',ok:L=>L.dritto>=1.5&&Math.abs(S.pos.x-centro(S.pos.z))<90},
 {t:'<b>Pedali del timone</b>: tieni <kbd>A</kbd> o <kbd>D</kbd>. Il muso va di lato senza inclinare le ali.',ok:L=>L.ped>=1.2},
 {t:'<b>Correzioni fini</b>: tieni <kbd>Shift</kbd> insieme a una freccia. La cloche si muove solo un po\\'.',ok:L=>L.fine>=1},
 {t:'<b>Attento al bordo</b>: sopra le pareti c\\'è un vento fortissimo che ti butta giù. Resta sotto.',dur:7},
 {t:'<b>Prova finita, bravo!</b> Vola quanto vuoi. Quando sei pronto: <kbd>Esc</kbd>, poi Torna all\\'inizio e Missione.',fine:true}];
const L={i:0,t:0,fatto:0};
function lezione(i){L.i=i;L.t=L.fatto=L.dritto=L.ped=L.fine=0;L.y0=S.pos.y;eu.setFromQuaternion(S.q,'YXZ');L.psi=eu.y;L.giro=0;L.su=L.giu=0;L.roll=0;
 const Z=LEZ[i];$('lezN').textContent=Z.fine?'Fatto':'Lezione '+(i+1)+' di '+(LEZ.length-1);$('lezT').innerHTML=Z.t;$('lezSalta').hidden=!!Z.fine;$('lez').classList.remove('ok')}
function tutor(dt){const e=$('lez');e.hidden=!PROVA||!!S.intro||!S.via;if(e.hidden||S.caduto||S.pausa)return;const Z=LEZ[L.i];
 if(L.fatto){L.fatto-=dt;if(L.fatto<=0)lezione(L.i+1);return}
 eu.setFromQuaternion(S.q,'YXZ');L.t+=dt;L.su=S.pos.y-L.y0;L.giu=L.y0-S.pos.y;L.roll=eu.z;L.dritto=Math.abs(eu.z)<.12?L.dritto+dt:0;
 L.giro=Math.atan2(Math.sin(eu.y-L.psi),Math.cos(eu.y-L.psi));if(Math.abs(S.rud)>.5)L.ped+=dt;if(tasti.shift&&(tasti.ArrowUp||tasti.ArrowDown||tasti.ArrowLeft||tasti.ArrowRight))L.fine+=dt;
 if(!Z.fine&&(Z.dur?L.t>=Z.dur:Z.ok(L))){L.fatto=Z.dur?.01:1.3;if(!Z.dur){$('lez').classList.add('ok');$('lezN').textContent='Fatto!'}}}
$('lezSalta').onclick=e=>{e.stopPropagation();if(LEZ[L.i+1])lezione(L.i+1)};
function rifaiTerreno(){for(const [k,m] of pezzi){m.visible=false;liberi.push(m)}pezzi.clear();coda.length=0}
const C0={largo:C.largo,curve:C.curve};
function modo(p){if(PROVA!==p){PROVA=p;C.largo=p?400:C0.largo;C.curve=p?70:C0.curve;CN[0].z=CN[1].z=NaN;rifaiTerreno()}}
function mostraIntro(){S.intro=true;S.vinto=false;S.pausa=false;$('menu').hidden=true;mv=false;$('tit').textContent='Pronto al volo';$('aiuto').hidden=false;$('via').hidden=true;$('msg').hidden=false;preparaDecollo(false)}
function missione(){S.intro=false;$('via').hidden=false;modo(false);vai('decollo')}
function prova(){S.intro=false;$('via').hidden=false;modo(true);vai('montagna');lezione(0)}
$('vaiMissione').onclick=e=>{e.stopPropagation();missione()};$('vaiProva').onclick=e=>{e.stopPropagation();prova()};
'''
js = rep(js, "// IMPOSTAZIONI: ricominciare dal decollo", intro + "// IMPOSTAZIONI: ricominciare dal decollo")
js = rep(js, "function vai(dove){$('menu').hidden=true;", "function vai(dove){if(dove==='intro'){mostraIntro();return}if(dove==='decollo')modo(false);$('menu').hidden=true;")
js = rep(js, "function botto(t){S.urti++;S.caduto=2.2;", "function botto(t){S.urti++;S.caduto=PROVA?1.3:2.2;")
js = rep(js, "$('via').textContent='Si riparte subito, poco più indietro.';", "$('via').textContent=PROVA?'Prova di pilotaggio: riparti subito.':'Si riparte subito, poco più indietro.';")
js = rep(js, "finale(S.pos.z)>.05?'Motore al minimo: posa le ruote sulla pista':'';",
         "finale(S.pos.z)>.05?'Motore al minimo: posa le ruote sulla pista':'';")
js = rep(js, "const foto=()=>({p:S.pos.toArray(),v:S.v.toArray(),q:S.q.toArray(),via:S.via&&!S.caduto});",
         "const foto=()=>({p:S.pos.toArray(),v:S.v.toArray(),q:S.q.toArray(),via:S.via&&!S.caduto&&!S.intro,prova:PROVA});")
js = rep(js, "function giro(t){let dt=Math.min(.1,(t-t0)/1000||0);t0=t;", "function giro(t){let dt=Math.min(.1,(t-t0)/1000||0);t0=t;if(PROVA&&S.via&&!S.caduto&&!DC.on&&Math.abs(S.pos.z)>ZT()-900){inizio(0,-1);DC.bianco=.9}")
js = rep(js, "inizio();preparaDecollo(false);", "inizio();preparaDecollo(false);S.intro=true;$('via').hidden=true;")
js = rep(js, "function avvia(d){if(d&&d.via&&d.p&&!pieno(d.p[0],d.p[1]-5,d.p[2])){",
         "function avvia(d){if(d&&d.prova){modo(true);lezione(0)}if(d&&d.via&&d.p&&!pieno(d.p[0],d.p[1]-5,d.p[2])){S.intro=false;$('msg').hidden=true;$('via').hidden=false;")

# ---------------- PAGINA ----------------
fb = base64.b64encode(open(fontf, 'rb').read()).decode()
font_css = ("/* Carattere Fredoka, licenza SIL Open Font License 1.1, incorporato nel file */\n"
            "@font-face{font-family:'Fredoka';font-style:normal;font-weight:400 700;font-display:swap;src:url(data:font/woff2;base64," + fb + ") format('woff2')}\n")
i0 = head.index('<style>') + len('<style>'); i1 = head.index('</style>')
head = head[:i0] + font_css + head[i1:]
css_new = '''
:root{color-scheme:light;--ink:#3b2a2a;--card:rgba(255,246,236,.92);--red:#d9563f;--line:rgba(59,42,42,.16)}
*{box-sizing:border-box}
html,body{height:100%}
body{margin:0;overflow:hidden;background:#f3d6bc;color:var(--ink);font:500 16px/1.35 Fredoka,"Trebuchet MS",sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.p{position:absolute;background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:20px;padding:10px;box-shadow:0 10px 28px rgba(90,45,25,.22)}
#vign{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 58%,rgba(120,50,30,.28) 100%)}
#dati{top:16px;left:16px;display:flex;gap:22px;padding:8px 16px}
#dati b{font-size:30px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums;display:inline-block;min-width:1.9em;text-align:right}
#spruzzo{position:absolute;inset:0;background:#dff6f4;opacity:0;pointer-events:none}
#liv{top:16px;left:50%;transform:translateX(-50%);font:600 20px Fredoka,sans-serif;padding:8px 18px;white-space:nowrap}
#vento{top:76px;left:16px;background:var(--red);color:#fff;border-color:transparent;font-weight:600;padding:8px 14px}
#cl{left:16px;bottom:16px}
#pad{width:104px;height:104px;border-radius:50%;background:rgba(59,42,42,.08);position:relative;cursor:grab;touch-action:none}
#pad:before,#pad:after{content:"";position:absolute;background:rgba(59,42,42,.25)}
#pad:before{left:50%;top:10px;bottom:10px;width:1.5px}#pad:after{top:50%;left:10px;right:10px;height:1.5px}
#pomo{position:absolute;z-index:1;left:50%;top:50%;width:36px;height:36px;margin:-18px;border-radius:50%;background:var(--red);border:3px solid #fff;box-shadow:0 2px 6px rgba(90,45,25,.35)}
.t{text-align:center;margin-top:8px}
#pd{right:16px;bottom:16px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
#pd button{font:inherit;font-weight:600;color:var(--ink);background:#fff;border:2px solid var(--line);border-radius:14px;min-height:52px;min-width:66px;padding:0 10px;cursor:pointer;touch-action:none}
#pd button.on{background:var(--red);color:#fff;border-color:var(--red)}button:focus-visible,summary:focus-visible{outline:3px solid var(--red);outline-offset:2px}
#pd .t{grid-column:1/3;margin:0}
#msg{max-height:calc(100% - 32px);overflow:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100% - 32px));padding:22px 24px}
#msg h1{margin:0 0 10px;font:600 34px/1.05 Fredoka,sans-serif}#msg p{margin:7px 0;font-size:17px}
.sub{opacity:.8}
.grande{display:block;width:100%;text-align:left;font:inherit;color:var(--ink);background:#fff;border:2px solid var(--line);border-radius:16px;padding:12px 16px;margin:10px 0;cursor:pointer}
.grande b{display:block;font-size:22px;font-weight:600;margin-bottom:2px}.grande span{font-size:15px;opacity:.85}
.grande:hover{border-color:var(--red)}#vaiMissione{background:var(--red);border-color:var(--red);color:#fff}#vaiMissione span{opacity:.95}
#msg h3,#menu h3{margin:12px 0 6px;font:600 18px Fredoka,sans-serif}
details{margin-top:12px;border-top:2px solid var(--line);padding-top:8px}summary{cursor:pointer;font-weight:600;min-height:32px;display:flex;align-items:center}
kbd{font:inherit;font-weight:600;background:rgba(59,42,42,.1);color:var(--ink);border-radius:6px;padding:1px 8px}
[hidden]{display:none!important}
#bianco{position:absolute;inset:0;background:#fff4ea;opacity:0;pointer-events:none}
#imp{top:16px;right:16px;width:52px;height:52px;padding:0;font-size:28px;line-height:1;color:var(--ink);cursor:pointer}
#menu{z-index:3;max-height:calc(100% - 24px);overflow:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(340px,calc(100% - 32px));padding:18px 20px;display:flex;flex-direction:column;gap:8px}
#menu h2{margin:0;font:600 26px Fredoka,sans-serif}#menu p{margin:0 0 6px}
#menu button{font:inherit;font-weight:600;font-size:17px;color:var(--ink);background:#fff;border:2px solid var(--line);border-radius:14px;min-height:46px;cursor:pointer;text-align:left;padding:0 14px}
#menu button:hover{border-color:var(--red)}
.hangar{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}.hangar button{font:inherit;font-weight:600;color:var(--ink);background:#fff;border:2px solid var(--line);border-radius:14px;cursor:pointer;text-align:center!important;padding:6px 4px!important;font-size:16px!important;min-height:52px}
.hangar button.on{background:var(--red)!important;color:#fff!important;border-color:var(--red)!important}.hangar i{display:block;width:22px;height:22px;margin:0 auto 3px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px var(--line)}
#menu #chiudi{background:var(--red);color:#fff;border-color:var(--red);text-align:center}
#lez{top:16px;left:50%;transform:translateX(-50%);width:min(500px,calc(100% - 330px));padding:10px 16px;display:flex;gap:12px;align-items:center}#lez.ok{border-color:#4f9a3f;background:#effae6}#lez small{display:block;font-size:13px;opacity:.75;font-weight:600}#lez p{margin:0;font-size:17px}#lezSalta{flex:none;font:inherit;font-weight:600;color:var(--ink);background:#fff;border:2px solid var(--line);border-radius:12px;min-height:40px;padding:0 12px;cursor:pointer}
@media(max-width:760px){#lez{top:84px;width:calc(100% - 32px)}}
@media(max-height:620px){#msg{top:16px;transform:translateX(-50%)}}
'''
j0 = head.index('<style>\n:root{color-scheme:light;') + len('<style>'); j1 = head.index('</style></head>')
head = head[:j0] + css_new + head[j1:]
hang = '<button data-aereo="steam"><i style="background:#b8923f"></i>Steam</button><button data-aereo="pizza"><i style="background:#f4f4f1"></i>Pizza</button><button data-aereo="tabakkata"><i style="background:#4e8a3a"></i>Tabakkata</button>'
head = rep(head, '<div id="liv"', '<div id="lez" class="p" hidden><div><small id="lezN"></small><p id="lezT"></p></div><button id="lezSalta">Salta</button></div>\n<div id="liv"')
head = rep(head, '<h3>Hangar</h3><div id="hangar">', '<button data-vai="intro">Torna all\'inizio</button><h3>Hangar</h3><div id="hangar" class="hangar">')
a0 = head.index('<div id="aiuto">'); a1 = head.index('<p id="via">')
aiuto = head[a0 + len('<div id="aiuto">'):a1]
aiuto = aiuto[:aiuto.rindex('</div>')]
aiuto = aiuto.replace("<p>Si decolla da Milano. Con <kbd>Esc</kbd> o &#9881; scegli da dove ripartire.</p>", "<p>In volo, con <kbd>Esc</kbd> o &#9881; metti in pausa e scegli da dove ripartire.</p>")
new_intro = ('<div id="aiuto"><p class="sub">Come vuoi partire?</p>'
             '<button id="vaiMissione" class="grande"><b>Missione</b><span>Decollo da Milano, poi montagna, città, traforo e atterraggio sulla pista.</span></button>'
             '<button id="vaiProva" class="grande"><b>Prova di pilotaggio</b><span>Un tutorial in una valle larga e senza ostacoli: ti spiega passo passo come si pilota.</span></button>'
             '<h3>Aereo</h3><div class="hangar">' + hang + '</div>'
             '<details><summary>Comandi e regole</summary>' + aiuto + '</details></div>\n')
head = head[:a0] + new_intro + head[a1:]
head = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="Gioco 3D nel browser in stile illustrato, con colori caldi e facce piatte: si pilota un aereo a elica in una gola di guglie color pesca dalle cime tonde, con un fiume turchese, abbazie, castelli, draghi e catapulte, poi una città, un traforo e una pista d&#39;atterraggio. All&#39;inizio si sceglie tra la missione, che parte con il decollo da Milano, e una prova di pilotaggio in volo libero senza ostacoli. Tre aerei a scelta; frecce per la cloche, A e D per il timone.">', head)

html = head + '<script>' + three + '</script>\n<script>' + js + '</script>\n</body></html>\n'
open(out, 'w').write(html)
print('ok', len(html))
