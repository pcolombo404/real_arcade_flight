"""Terzo giro di sola grafica alle Alpi (2026-12-27): la valanga ha una nuvola di neve polverosa davanti ai blocchi.
Uso: python3 -I grafica_alpi3.py <alpi_scena.js>   (dopo grafica_alpi.py e grafica_alpi2.py; sostituzioni uniche). Niente urti, niente rnd() in più."""
import sys
f=sys.argv[1];s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]);s=s.replace(a,b)
r("for(const im of IM){im.castShadow=true;im.frustumCulled=false;im.count=0;im.visible=false;sc.add(im)}",
  "for(const im of IM){im.castShadow=true;im.frustumCulled=false;im.count=0;im.visible=false;sc.add(im)}\n"
  " // la nuvola di neve polverosa che corre davanti alla massa (solo da guardare)\n"
  " const IMP=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.36,depthWrite:false}),Math.ceil(NV/5)+1);IMP.frustumCulled=false;IMP.count=0;IMP.visible=false;IMP.renderOrder=2;sc.add(IMP);")
r("neve.push({tipo,ra,a:V3(x-340,y+160,z),b:V3(x,y,z),r:rnd(),rx:rnd()*3,rz:rnd()*3})}","neve.push({tipo,ra,a:V3(x-340,y+160,z),b:V3(x,y,z),r:rnd(),rx:rnd()*3,rz:rnd()*3,pol:k%5===0})}")
r("const n=[0,0,0,0];for(const N of neve){","const n=[0,0,0,0];let np=0;for(const N of neve){")
r("IM[N.tipo].setMatrixAt(n[N.tipo]++,on.matrix)}","IM[N.tipo].setMatrixAt(n[N.tipo]++,on.matrix);if(N.pol){on.position.z+=16;on.position.y+=5;on.scale.setScalar(N.ra*2);on.updateMatrix();IMP.setMatrixAt(np++,on.matrix)}}\n  IMP.count=np;IMP.visible=np>0;IMP.instanceMatrix.needsUpdate=true;")
open(f,'w').write(s);print('ok')
