"""Aggiunge al gioco dell'aereo le note allo schianto: il gioco si ferma e chiede cosa cambiare.
Le note vanno nel database dell'artefatto (collezione "schianti"), da dove Claude le legge.
Uso: python3 innesta_note.py GIOCO.html USCITA.html  (rilanciabile: toglie un blocco vecchio)"""
import re, sys
src, out = sys.argv[1:3]
g = open(src).read()
g = re.sub(r'\n<!-- ===== NOTE ALLO SCHIANTO: inizio.*?NOTE ALLO SCHIANTO: fine ===== -->\n', '', g, flags=re.S)
BLOCCO = r'''
<!-- ===== NOTE ALLO SCHIANTO: inizio blocco ===== -->
<style>
#nota{position:fixed;inset:0;display:grid;place-items:center;background:rgba(20,14,10,.45);z-index:60;font-family:Fredoka,Nunito,system-ui,sans-serif}
#nota[hidden]{display:none}
#nota .box{width:min(560px,92vw);background:#fff7ec;color:#2a1d14;border-radius:22px;padding:22px;box-shadow:0 18px 50px rgba(0,0,0,.3)}
#nota h2{margin:0 0 4px;font-size:28px;line-height:1.1}
#nota p{margin:0 0 12px;font-size:16px;color:#6b5848}
#nota textarea{width:100%;box-sizing:border-box;min-height:110px;border:2px solid #e8b48a;border-radius:14px;padding:12px;font:17px/1.4 Fredoka,Nunito,sans-serif;background:#fff;color:#2a1d14;resize:vertical}
#nota textarea:focus{outline:3px solid #e8462e;outline-offset:1px}
#nota .riga{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;align-items:center}
#nota button{min-height:46px;border:0;border-radius:14px;padding:0 18px;font:600 17px Fredoka,Nunito,sans-serif;cursor:pointer}
#nota .si{background:#e8462e;color:#fff}#nota .no{background:#f0dcc8;color:#2a1d14}
#nota label{font-size:15px;color:#6b5848;display:flex;gap:6px;align-items:center;margin-left:auto}
#notaStato{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);background:rgba(42,29,20,.85);color:#fff;font:15px Fredoka,Nunito,sans-serif;padding:6px 14px;border-radius:12px;z-index:59;pointer-events:none;opacity:0;transition:opacity .3s}
</style>
<div id="nota" hidden><div class="box" role="dialog" aria-labelledby="notaTit">
 <h2 id="notaTit">Che cosa cambio?</h2>
 <p id="notaDove"></p>
 <textarea id="notaTesto" placeholder="Es. questo ponte è troppo basso, alzalo di 20 metri"></textarea>
 <div class="riga"><button class="si" id="notaSalva">Salva e riparti</button><button class="no" id="notaSalta">Riparti senza nota</button>
  <label><input type="checkbox" id="notaSempre" checked> Chiedi a ogni schianto</label></div>
</div></div>
<div id="notaStato"></div>
<script>
{
const A=window.aereo,$=i=>document.getElementById(i),box=$('nota'),txt=$('notaTesto');let db=null,prima=0,qui=null;
if(window.claude&&claude.use)claude.use('db').then(x=>{db=x}).catch(()=>{});
const avviso=t=>{const s=$('notaStato');s.textContent=t;s.style.opacity=1;clearTimeout(avviso.k);avviso.k=setTimeout(()=>s.style.opacity=0,2600)};
const tappa=d=>d<A.ZT()?'montagna':d<A.ZC()?'città':d<A.TM()?'campagna':d<A.ZU()?'traforo':'atterraggio';
function punto(){const S=A.S,z=S.pos.z,d=Math.round(-z),B=A.barra(z),T=A.tratto(z),dx=S.pos.x-A.centro(z);
 const vic=B&&Math.abs(B.z-z)<120?{ostacolo:B.nome||'ostacolo',n:B.n,dOst:Math.round(-B.z)}:{};if(T&&Math.abs(T.z-z)<160){vic.tratto=T.tipo;vic.nT=T.n}
 return Object.assign({d,lato:Math.round(dx),quota:Math.round(S.pos.y-A.alt(S.pos.x,z)),altezza:Math.round(S.pos.y),motivo:$('tit').textContent,tappa:tappa(d),vel:Math.round(S.v.length()*3.6)},vic)}
function apri(){qui=punto();A.S.pausa=true;dispatchEvent(new Event('blur'));$('notaDove').textContent=`${qui.motivo} · ${(qui.d/1000).toLocaleString('it-IT',{maximumFractionDigits:1})} km, ${qui.tappa}${qui.ostacolo?' · '+qui.ostacolo:''} · a ${qui.quota} m da terra`;
 txt.value='';box.hidden=false;setTimeout(()=>txt.focus(),30)}
function chiudi(){box.hidden=true;if(document.activeElement)document.activeElement.blur();dispatchEvent(new Event('blur'));A.S.pausa=false;qui=null} // nessun tasto resta premuto
async function salva(){const t=txt.value.trim(),p=qui;chiudi();if(!t)return;const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),doc=Object.assign({testo:t,t:new Date().toISOString()},p);
 if(!db){avviso('Non riesco a salvarla qui: scrivimela in chat');return}
 try{await db.doc('schianti/'+id).set(doc);avviso('Nota salvata')}catch(e){avviso('Nota non salvata: riprova o scrivimela in chat')}}
$('notaSalva').onclick=salva;$('notaSalta').onclick=chiudi;
box.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();chiudi()}else if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();salva()}});
(function guarda(){const c=A.S.caduto>0;if(c&&!prima&&!A.S.pausa&&$('notaSempre').checked&&box.hidden)apri();prima=c;requestAnimationFrame(guarda)})();
}
</script>
<!-- ===== NOTE ALLO SCHIANTO: fine blocco ===== -->
'''
META = '<meta name="claude:search" content="Gioco di volo in un canyon illustrato, poi in città e in un traforo, fino alla pista. A ogni schianto il gioco si ferma e chiede una nota su cosa cambiare del percorso, che viene salvata. Sembra un gioco arcade di aerei a ostacoli.">'
if 'name="claude:search"' not in g:
    g = re.sub(r'(</title>)', r'\1' + META, g, count=1)
i = g.rindex('</body>')
g = g[:i] + BLOCCO + g[i:]
open(out, 'w').write(g)
print('ok:', out)
