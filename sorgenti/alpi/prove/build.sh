#!/bin/sh
# Unisce le scene di prova della missione in montagna in un file solo. Uso: build.sh <uscita.html> <three.js>
set -e
D=$(dirname "$0")
{ printf '<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>Missione in montagna (prove)</title><style>html,body{margin:0;background:#000}</style></head><body>\n<script>\n'
  cat "$2"; printf '\n</script>\n<script>\n'
  cat "$D/scena.js" "$D/aereo_steam.js" "$D/foto.js"; printf '\n</script></body></html>\n'; } > "$1"
echo ok $(wc -c < "$1")
