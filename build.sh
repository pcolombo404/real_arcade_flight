#!/bin/sh
# Rifà il gioco pubblicabile in public/ (index.html = il gioco, cloche.html = la pagina del telefono).
# Catena: game.js + head.html -> villaggio (extra) -> Alpi (seconda missione) -> three.js -> stile illustrato -> cloche.
# Uso, dalla cartella della repo:  sh build.sh        Serve solo python3.
set -e
R=$(cd "$(dirname "$0")" && pwd)
S=$R/sorgenti
W=$(mktemp -d)
trap 'rm -rf "$W"' EXIT

cp "$S/gioco/game.js" "$S/gioco/head.html" "$W/"
python3 -I "$S/villaggio/innesta_villaggio.py" "$S/villaggio" "$W/game.js" "$W/head.html"
python3 -I "$S/alpi/innesta_alpi.py" "$S/alpi" "$W/game.js" "$W/head.html"
python3 -I -c "
import sys;W=sys.argv[1];S=sys.argv[2]
h=open(W+'/head.html').read();t=open(S+'/gioco/three.js').read();g=open(W+'/game.js').read()
open(W+'/base.html','w').write(h+'<script>'+t+'</script>\n<script>'+g+'</script>\n</body></html>\n')" "$W" "$S"
python3 -I "$S/gioco/illustra_gioco.py" "$W/base.html" "$S/gioco/fredoka.woff2" "$W/out.html"
python3 -I "$S/cloche/innesta_cloche.py" "$W/out.html" "$W/index.html"

mkdir -p "$R/public"
cp "$W/index.html" "$W/cloche.html" "$R/public/"
echo "fatto: public/index.html ($(wc -c < "$R/public/index.html") byte) e public/cloche.html"
