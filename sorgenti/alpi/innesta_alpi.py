#!/usr/bin/env python3
"""Mette la missione in montagna (le Alpi) dentro il gioco dell'aereo (sorgenti: game.js e head.html).
Uso: python3 -I innesta_alpi.py <cartella sorgenti della montagna> <game.js> <head.html>
 - mette in game.js, tra due righe-segno, la valle e il volo (creaAlpi) e l'oggetto AL;
 - aggancia: dopo l'atterraggio parte la missione in montagna (vittoria); parti() passa i tasti; giro() la disegna; vai('alpi') dalle Impostazioni.
 - aggiunge il pulsante "Alpi (seconda missione)" nelle Impostazioni (head.html).
Si può rilanciare: toglie il blocco vecchio e mette quello nuovo; gli agganci li mette una volta sola.
Da lanciare DOPO innesta_villaggio.py."""
import sys, pathlib
D, GJ, HH = map(pathlib.Path, sys.argv[1:4])
r = lambda n: (D / n).read_text()
INI, FIN = '// ===== MISSIONE IN MONTAGNA (inizio: blocco messo da innesta_alpi.py, si cambia in gioco-aereo/montagna/sorgenti) =====', '// ===== MISSIONE IN MONTAGNA (fine) ====='
def rep(t, a, b):
    assert t.count(a) == 1, (t.count(a), a[:80]); return t.replace(a, b)
blocco = '\n'.join([INI,
 "// Dopo l'atterraggio si riparte dal prato di un paese alpino e si sale fino al rifugio sul ghiacciaio, dove si atterra col vento di traverso.",
 "// Ha la sua scena, la sua telecamera e il suo stato; usa il renderer, l'aereo scelto (ae, MOD, scelto), i comandi e le costanti del volo (C, K, G).",
 "function creaAlpi(GREN,FINITO){",
 r('alpi_scena.js'), r('alpi_volo.js'),
 "return {giro,avanti,inizia,chiudi,sc,cam,S,passo,partiDa,cosa,cosaSeg,MOBILI,acquaDiga,quota,fondo,cv,prua,LINEA,RIPARTI,ANIMA,DG,GA,GR,VI,TR,FUN,PT,AQ,FR,PISTA,BUFERE,rendiA,disegna,sb,BIVI,cielo,dist,larg,parete,INIZIO}}",
 "const AL={on:false,m:null,",
 " // dopo le Alpi si scende a Milano con lo snowboard, che è un'altra pagina (snowboard.html); nell'artefatto c'è una pagina sola e si ricomincia",
 " giu:!window.claude,entra(d){if(!this.m)this.m=creaAlpi(ren,()=>{if(this.giu)location.href='snowboard.html';else{this.esci();vai('decollo')}});",
 "  this.on=true;DC.on=false;S.via=false;S.vinto=false;S.caduto=0;for(const id of ['msg','vento','liv'])$(id).hidden=true;$('spruzzo').style.opacity=0;ae.scale.setScalar(1);this.m.sc.add(ae);$('dati').hidden=false;this.m.inizia(Object.assign({giu:this.giu},d));return true},",
 " esci(){if(!this.on)return;this.on=false;this.m.chiudi();sc.add(ae)},",
 " giro(dt){this.m.giro(dt)},avanti(){this.m.avanti()}};",
 FIN])
g = GJ.read_text()
if INI in g:
    g = g[:g.index(INI)] + g[g.index(FIN) + len(FIN) + 1:]
g = rep(g, "const camP=V3(),camU=V3(0,1,0),tasti={};let drag=null;", blocco + "\nconst camP=V3(),camU=V3(0,1,0),tasti={};let drag=null;")
AG = [("if(VL.on){VL.avanti();return}if(DC.on){", "if(AL.on){AL.avanti();return}if(VL.on){VL.avanti();return}if(DC.on){"),
      ("if(S.via&&!DC.on&&!VL.on&&!S.pausa)", "if(S.via&&!DC.on&&!VL.on&&!AL.on&&!S.pausa)"),
      ("if(VL.on)VL.giro(dt);else if(DC.on)decollo(dt);else disegna(dt);", "if(AL.on)AL.giro(dt);else if(VL.on)VL.giro(dt);else if(DC.on)decollo(dt);else disegna(dt);"),
      (" if(dove==='villaggio'){VL.entra({});return}VL.esci();", " if(dove==='alpi'){VL.esci();AL.entra({});return}AL.esci();\n if(dove==='villaggio'){VL.entra({});return}VL.esci();"),
      ("function vittoria(){", "function vittoria(){if(AL.entra({tempo:S.tempo,urti:S.urti}))return;"),
      ("window.aereo={VL,vai,", "window.aereo={AL,VL,vai,")]
for a, b in AG:
    if b not in g: g = rep(g, a, b)
GJ.write_text(g)
h = HH.read_text()
if 'data-vai="alpi"' not in h:
    h = rep(h, '<button data-vai="pista">Atterraggio</button>', '<button data-vai="pista">Atterraggio</button><button data-vai="alpi">Alpi (seconda missione)</button>')
HH.write_text(h)
print('ok', len(g))
