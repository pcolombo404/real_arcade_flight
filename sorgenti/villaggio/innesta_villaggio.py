#!/usr/bin/env python3
"""Mette il villaggio del mago dentro il gioco dell'aereo (sorgenti: game.js e head.html).
Uso: python3 -I innesta_villaggio.py <cartella sorgenti del villaggio> <game.js> <head.html>
 - mette in game.js, tra due righe-segno, i pezzi del kit (MED, MEDT) e il villaggio intero (creaVillaggio) e l'oggetto VL;
 - aggancia: il villaggio è un quadro extra (Impostazioni), NON parte dopo l'atterraggio; parti() passa i tasti al villaggio; giro() lo disegna;
   vai('villaggio') dalle Impostazioni; uscendo verso un altro tratto si torna al gioco.
 - aggiunge il pulsante "Villaggio del mago" nelle Impostazioni (head.html).
Si può rilanciare: toglie il blocco vecchio e mette quello nuovo; gli agganci li mette una volta sola."""
import sys, re, pathlib
V, GJ, HH = map(pathlib.Path, sys.argv[1:4])
r = lambda n: (V / n).read_text()
INI, FIN = '// ===== VILLAGGIO DEL MAGO (inizio: blocco messo da innesta_villaggio.py, si cambia nei sorgenti del villaggio) =====', '// ===== VILLAGGIO DEL MAGO (fine) ====='
def rep(t, a, b):
    assert t.count(a) == 1, (t.count(a), a[:80]); return t.replace(a, b)
vil = r('villaggio.js')
vil = rep(vil, vil[vil.index('const ren=new THREE.WebGLRenderer'):vil.index('\n', vil.index('document.body.prepend(ren.domElement);'))], 'const ren=GREN; // il renderer è quello del gioco')
vil = rep(vil, "addEventListener('resize',()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});",
          "const misuraV=()=>{cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?75:60;cam.updateProjectionMatrix()};addEventListener('resize',misuraV);misuraV();")
gio = r('gioco.js')
blocco = '\n'.join([INI,
 "// Dopo l'atterraggio arriva il mago, rimpicciolisce l'aereo e si vola nel villaggio medievale (Medieval Village MegaKit di Quaternius, CC0).",
 "// Il villaggio ha la sua scena, la sua telecamera e il suo stato; usa il renderer, l'aereo scelto (ae, MOD, scelto) e i comandi del gioco.",
 r('med.js').strip(),
 "function creaVillaggio(GREN,LAMPO,TESTOFINE,FINITO){",
 r('med_runtime.js'), vil, gio,
 "return {giro:dt=>{giro(dt);ren.render(sc,cam)},passi:(n,dt=1/60)=>{for(let i=0;i<n;i++)giro(dt)},foto:()=>{ren.render(sc,cam);return ren.domElement.toDataURL('image/jpeg',.8)},avanti,inizia,chiudi,sc,S,GP,CASE,salta,partiDa,VS,MG}}",
 "const VL={on:false,m:null,d:null,",
 " entra(d){if(!this.m)this.m=creaVillaggio(ren,v=>{DC.bianco=v>=0?v:Math.max(0,DC.bianco+v)},t=>{const T=(this.d.tempo||0)+t,m=Math.floor(T/60),s=Math.floor(T%60);return this.d.tempo?`Montagna, città, traforo e villaggio: viaggio finito in <b>${m} min ${s} s</b>, con <b>${this.d.urti}</b> ${this.d.urti===1?'incidente':'incidenti'} prima del villaggio.`:`Hai attraversato il villaggio in <b>${m} min ${s} s</b>.`},()=>{this.esci();vai('decollo')});",
 "  this.d=d||{};this.on=true;DC.on=false;S.via=false;S.vinto=false;S.intro=false;S.caduto=0;for(const id of ['msg','vento','liv'])$(id).hidden=true;$('spruzzo').style.opacity=0;this.m.sc.add(ae);this.m.inizia();return true},",
 " esci(){if(!this.on)return;this.on=false;this.m.chiudi();ae.scale.setScalar(1);sc.add(ae);$('dati').hidden=false},",
 " giro(dt){this.m.giro(dt)},avanti(){this.m.avanti()}};",
 FIN])
g = GJ.read_text()
if INI in g:
    g = g[:g.index(INI)] + g[g.index(FIN) + len(FIN) + 1:]
g = rep(g, "const camP=V3(),camU=V3(0,1,0),tasti={};let drag=null;", blocco + "\nconst camP=V3(),camU=V3(0,1,0),tasti={};let drag=null;")
AG = [("if(DC.on){if(!DC.partito){DC.partito=true;", "if(VL.on){VL.avanti();return}if(DC.on){if(!DC.partito){DC.partito=true;"),
      ("if(S.via&&!DC.on&&!S.pausa)", "if(S.via&&!DC.on&&!VL.on&&!S.pausa)"),
      ("if(DC.on)decollo(dt);else disegna(dt);", "if(VL.on)VL.giro(dt);else if(DC.on)decollo(dt);else disegna(dt);"),
      (" if(dove==='decollo'){preparaDecollo(true);return}", " if(dove==='villaggio'){VL.entra({});return}VL.esci();\n if(dove==='decollo'){preparaDecollo(true);return}"),
      ("window.aereo={vai,", "window.aereo={VL,vai,")]
# paolo (2026-12-26): il villaggio NON fa più parte della missione, è un quadro extra dalle Impostazioni: si toglie l'aggancio all'atterraggio
g = g.replace("function vittoria(){if(VL.entra({tempo:S.tempo,urti:S.urti}))return;", "function vittoria(){")
for a, b in AG:
    if b not in g: g = rep(g, a, b)
GJ.write_text(g)
h = HH.read_text()
h = h.replace('<button data-vai="villaggio">Villaggio del mago</button>', '<button data-vai="villaggio">Extra: villaggio del mago</button>')
if 'data-vai="villaggio"' not in h:
    h = rep(h, '<button data-vai="pista">Atterraggio</button>', '<button data-vai="pista">Atterraggio</button><button data-vai="villaggio">Extra: villaggio del mago</button>')
HH.write_text(h)
print('ok', len(g))
