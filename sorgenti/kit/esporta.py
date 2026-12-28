# Esporta alcuni pezzi del Quaternius Downtown City MegaKit (CC0) in un formato compatto per il gioco:
# per ogni pezzo: posizioni int16 (1/4000 di metro), indici uint16, e per ogni gruppo di triangoli il materiale.
# Le pareti interne, i pavimenti e gli "interni finti" dietro i vetri si buttano: nel gioco non si vedono.
import json,struct,base64,sys
from leggi import load
PEZZI=sys.argv[2:]
VIA={'MI_InteriorWall','MI_InteriorFloor','MI_InteriorRoof','MI_FakeInterior','MI_FakeInterior_1','MI_FakeInterior_2','MI_FakeInterior_3','MI_FakeInterior_4'}
out={};mats=[]
for nm in PEZZI:
    P=[];I=[];G=[]
    for mat,Pp,N,Ii,t,r,s in load(nm):
        if mat in VIA: continue
        assert t is None and r is None and s is None,(nm,t,r,s)
        if mat not in mats: mats.append(mat)
        b=len(P)//3;i0=len(I)
        for p in Pp: P+= [round(v*4000) for v in p]
        I+=[b+i for i in Ii]
        G.append([mats.index(mat),i0,len(Ii)])
    assert max(abs(v) for v in P)<32767 and len(P)//3<65536
    out[nm]={'p':base64.b64encode(struct.pack('<%dh'%len(P),*P)).decode(),'i':base64.b64encode(struct.pack('<%dH'%len(I),*I)).decode(),'g':G}
    print(nm,len(P)//3,'vert',len(I)//3,'tri',file=sys.stderr)
open(sys.argv[1],'w').write('const KIT='+json.dumps({'m':mats,'pezzi':out},separators=(',',':'))+';\n')
