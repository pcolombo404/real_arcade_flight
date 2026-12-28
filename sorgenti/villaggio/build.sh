#!/bin/sh
# Unisce i pezzi della prova del villaggio in un file solo: villaggio.html
set -e
D=$(dirname "$0")
python3 -I - "$D" <<'PY'
import sys
d=sys.argv[1]+'/'
r=lambda f:open(d+f).read()
t=r('testa.html').replace('@@FONTS@@',r('fonts.html')).replace('@@CSS@@',r('css.html'))
js=r('med_runtime.js')+'\n'+r('villaggio.js')+'\n'+r('aereo_steam.js')+'\n'+r('gioco.js')+'\n'+r('avvio_prova.js')
out=t+'<script>\n'+r('three.js')+'\n</script>\n<script>\n'+r('med.js')+'\n</script>\n<script>\n'+js+'\n</script>\n</body></html>\n'
open(d+'villaggio.html','w').write(out)
print(len(out)//1024,'KB')
PY
