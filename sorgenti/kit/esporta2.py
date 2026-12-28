# Esporta pezzi e palazzi del Quaternius Downtown City MegaKit (CC0) per il gioco, con le coordinate delle trame.
# Per ogni pezzo: posizioni int16 (1/2000 m), uv int16 (1/2000), indici uint16, gruppi [materiale, inizio, quanti].
import json,struct,base64,sys
D="/tmp/kit/Downtown City MegaKit[Standard]/Exports/glTF (Godot)/"
VIA={'MI_InteriorWall','MI_InteriorFloor','MI_InteriorRoof','MI_Glass'}
def load(nm):
    g=json.load(open(D+nm+'.gltf'));b=open(D+g['buffers'][0]['uri'],'rb').read()
    def acc(i):
        a=g['accessors'][i];bv=g['bufferViews'][a['bufferView']];off=bv.get('byteOffset',0)+a.get('byteOffset',0)
        n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];fmt={5126:'f',5123:'H',5125:'I'}[a['componentType']];st=bv.get('byteStride',n*struct.calcsize(fmt))
        return [struct.unpack_from('<'+fmt*n,b,off+k*st) for k in range(a['count'])]
    out=[]
    for nd in g['nodes']:
        if 'mesh' not in nd: continue
        assert not any(k in nd for k in ('translation','rotation','scale')),nm
        for p in g['meshes'][nd['mesh']]['primitives']:
            out.append((g['materials'][p['material']]['name'],acc(p['attributes']['POSITION']),acc(p['attributes']['TEXCOORD_0']),[i[0] for i in acc(p['indices'])]))
    return out
mats=[];res={};S=1000;SU=2000
for nm in sys.argv[2:]:
    P=[];U=[];I=[];G=[]
    for mat,Pp,Uu,Ii in load(nm):
        if mat in VIA: continue
        if mat not in mats: mats.append(mat)
        # tieni solo i vertici usati
        used=sorted(set(Ii));remap={v:k for k,v in enumerate(used)};b=len(P)//3;i0=len(I)
        for v in used: P+=[round(c*S) for c in Pp[v]];U+=[round(max(-16,min(16,c))*SU) for c in Uu[v]]
        I+=[b+remap[i] for i in Ii];G.append([mats.index(mat),i0,len(Ii)])
    assert max(map(abs,P))<32767 and len(P)//3<65536,nm
    res[nm]={'p':base64.b64encode(struct.pack('<%dh'%len(P),*P)).decode(),'u':base64.b64encode(struct.pack('<%dh'%len(U),*U)).decode(),'i':base64.b64encode(struct.pack('<%dH'%len(I),*I)).decode(),'g':G}
    print(nm,len(P)//3,len(I)//3,file=sys.stderr)
open(sys.argv[1],'w').write('const KIT='+json.dumps({'m':mats,'q':S,'qu':SU,'pezzi':res},separators=(',',':'))+';\n')
