import sys,pathlib
d=pathlib.Path(sys.argv[1]);o=sys.argv[2]
r=lambda f:(d/f).read_text()
t=r('testa.html').replace('@@FONT@@',r('font.css')).replace('@@CSS@@',r('gioco.css'))
aereo='const AEREO=(()=>{\n'+r('aereo_steam.js')+'\nreturn ae})();\n'
js=r('pista.js')+'\n'+aereo+r('rider.js')+'\n'+r('gioco.js')
out=t+'<script>\n'+r('three.js')+'\n</script>\n<script>\n'+js+'\n</script>\n</body></html>\n'
open(o,'w').write(out);print(len(out)//1024,'KB')
