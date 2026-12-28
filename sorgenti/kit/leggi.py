import json,struct,sys,os
D="/tmp/kit/Downtown City MegaKit[Standard]/Exports/glTF (Godot)/"
def load(name):
    g=json.load(open(D+name+'.gltf'));b=open(D+g['buffers'][0]['uri'],'rb').read()
    def acc(i):
        a=g['accessors'][i];bv=g['bufferViews'][a['bufferView']];off=bv.get('byteOffset',0)+a.get('byteOffset',0)
        n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];fmt={5126:'f',5123:'H',5125:'I',5121:'B'}[a['componentType']];sz=struct.calcsize(fmt)
        st=bv.get('byteStride',n*sz);out=[]
        for k in range(a['count']):
            out.append(struct.unpack_from('<'+fmt*n,b,off+k*st))
        return out
    prims=[]
    # node transforms
    for nd in g['nodes']:
        if 'mesh' not in nd: continue
        m=g['meshes'][nd['mesh']]
        for p in m['primitives']:
            P=acc(p['attributes']['POSITION']);N=acc(p['attributes']['NORMAL']) if 'NORMAL' in p['attributes'] else None
            I=[i[0] for i in acc(p['indices'])] if 'indices' in p else list(range(len(P)))
            prims.append((g['materials'][p['material']]['name'],P,N,I,nd.get('translation'),nd.get('rotation'),nd.get('scale')))
    return prims
if __name__=='__main__':
    for nm in sys.argv[1:]:
        for mat,P,N,I,t,r,s in load(nm):
            # average normal of this material
            import statistics
            nz=sum(n[2] for n in N)/len(N);ny=sum(n[1] for n in N)/len(N);nx=sum(n[0] for n in N)/len(N)
            print(nm,mat,len(I)//3,'avgN',round(nx,2),round(ny,2),round(nz,2),'node',t,r,s)
