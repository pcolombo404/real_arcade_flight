"""Dalla mappa vera (Overture Maps / OpenStreetMap, scaricata da scarica.py) al file compatto che usa il gioco.
Uso: python3 -I fai_mappa.py <cartella coi .parquet> <uscita mappa.b64>      Servono pyarrow, shapely 2, numpy.
Coordinate: metri, x verso est, z verso sud, origine in plaça Catalunya. Passo Q = 0,2 m. Il formato è descritto in LEGGIMI.txt."""
import sys,math,base64,json,collections
import numpy as np, pyarrow.parquet as pq, shapely
from shapely import STRtree,affinity
from shapely.geometry import box,Polygon,LineString,Point,MultiPoint
from shapely.ops import unary_union,substring,transform
D,OUT=sys.argv[1],sys.argv[2]
LON0,LAT0=2.17005,41.38702;KX=111320*math.cos(math.radians(LAT0))*1.0;KY=111132
X0,Y0,X1,Y1=2.1435,41.3685,2.2055,41.4155
Q=.2;T=250
def P(t,m=None):
    g=shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False))
    return shapely.transform(g,lambda a:np.column_stack([(a[:,0]-LON0)*KX,-(a[:,1]-LAT0)*KY]))
R=lambda f:pq.read_table(f'{D}/{f}.parquet')
bx0,bx1=(X0-LON0)*KX,(X1-LON0)*KX;bz0,bz1=-(Y1-LAT0)*KY,-(Y0-LAT0)*KY
TX0,TZ0=math.floor(bx0/T),math.floor(bz0/T);NX,NZ=math.ceil(bx1/T)-TX0,math.ceil(bz1/T)-TZ0
DOM=box(TX0*T,TZ0*T,(TX0+NX)*T,(TZ0+NZ)*T);print('riquadri',NX,NZ,DOM.bounds)
# ---------- strade ----------
CL={'trunk':(12,6),'motorway':(12,6),'primary':(12.5,5),'secondary':(11,4),'tertiary':(10,3),'residential':(9,2),'unclassified':(8,2),'living_street':(6.5,1),'service':(4,1),'pedestrian':(6,0)}
s=R('strade');sg=P(s);nomi=[''];ni={'':0};SEG=[]
cols={c:s[c].to_pylist() for c in('class','names','connectors','level_rules','road_flags','access_restrictions')}
for i in range(s.num_rows):
    c=cols['class'][i]
    if c not in CL:continue
    L=sg[i]
    if L.geom_type!='LineString' or L.length<1:continue
    via=[]                                   # i pezzi in galleria non si disegnano
    for r in cols['level_rules'][i] or []:
        if r['value']<0:via.append(r['between'] or [0,1])
    for r in cols['road_flags'][i] or []:
        if {'is_tunnel','is_indoor','is_covered'}&set(r['values']) - ({'is_covered'}):via.append(r['between'] or [0,1])
    vers=0
    for a in cols['access_restrictions'][i] or []:
        w=a['when'] or {}
        if a['access_type']=='denied' and w.get('heading') and not w.get('mode') and not w.get('using'):vers=1 if w['heading']=='backward' else -1
    n=(cols['names'][i] or {}).get('primary') or ''
    if n not in ni:ni[n]=len(nomi);nomi.append(n)
    co=sorted((x['at'],x['connector_id']) for x in cols['connectors'][i])
    SEG.append((L,c,vers,ni[n],co,via))
uso=collections.Counter(k for S in SEG if S[1]!='pedestrian' for _,k in S[4])
# ---------- palazzi (servono anche per la larghezza delle strade) ----------
b=R('case');bg=P(b);BB=[]
names=[(x or {}).get('primary') or '' for x in b['names'].to_pylist()];hh=b['height'].to_pylist();fl=b['num_floors'].to_pylist();mh=b['min_height'].to_pylist();un=b['is_underground'].to_pylist();cl=b['class'].to_pylist()
SPEC={'Basílica de la Sagrada Família':'sagrada','Torre Glòries':'glories','Hotel Arts':'arts','Torre Mapfre':'mapfre','Arc de Triomf':'arc','Monument a Colom':'colom','Catedral de la Santa Creu i Santa Eulàlia':'catedral','Casa Milà':'pedrera','Casa Batlló':'batllo'};LUOGHI={}
for i in range(b.num_rows):
    if un[i] or (mh[i] or 0)>3 or cl[i] in('roof','carport','bridge_structure'):continue
    for p in shapely.get_parts(bg[i]):
        if p.geom_type!='Polygon' or p.area<18:continue
        h=hh[i] or (fl[i] and fl[i]*3.35+1.6) or (4 if p.area<45 else 9 if p.area<120 else 16.5)
        sp=SPEC.get(names[i])
        if sp:
            r=p.minimum_rotated_rectangle;c=np.array(r.exterior.coords);e=[c[1]-c[0],c[2]-c[1]];l=[math.hypot(*q) for q in e];k=e[0] if l[0]>=l[1] else e[1]
            q=(r.centroid.x,r.centroid.y,math.atan2(k[1],k[0]),max(l),min(l))
            if sp not in LUOGHI or LUOGHI[sp][3]*LUOGHI[sp][4]<q[3]*q[4]:LUOGHI[sp]=q
        BB.append([p,h,sp])
print(len(BB),LUOGHI)
tb=STRtree([x[0] for x in BB])
# larghezza vera: quanto spazio c'è tra i palazzi ai lati della mezzeria
ARCHI=[];strade=[];pedo=[]
def largo(L,c):
    w,_=CL[c];ps=[L.interpolate(t,normalized=True) for t in np.linspace(.1,.9,7)]
    d=np.sort([p.distance(BB[tb.nearest(p)][0]) for p in ps])
    m=d[3]*2;return max(3.4 if c in('service','living_street','pedestrian') else 5,min(w,m-3.5 if m>9 else m*.72))
nodi={};NP=[]
def nodo(k,p):
    if k not in nodi:nodi[k]=len(NP);NP.append(p)
    return nodi[k]
for L,c,v,n,co,via in SEG:
    tagli=[a for a,_ in co if a<=0 or a>=1 or True]
    if tagli[0]>0:co=[(0,f'i{id(L)}')]+co
    if co[-1][0]<1:co=co+[(1,f'f{id(L)}')]
    # si spezza ai connettori che sono incroci veri
    k=[0]+[j for j in range(1,len(co)-1) if uso[co[j][1]]>1]+[len(co)-1]
    w=largo(L,c)
    for a,z in zip(k,k[1:]):
        ta,tz=co[a][0],co[z][0]
        if any(ta<q[1]-1e-6 and tz>q[0]+1e-6 and (min(tz,q[1])-max(ta,q[0]))>.3*(tz-ta) for q in via):continue
        l=substring(L,ta,tz,normalized=True)
        if l.length<.5 or l.geom_type!='LineString' or not DOM.intersects(l):continue
        (pedo if c=='pedestrian' else strade).append((l,w))
        if c!='pedestrian':ARCHI.append((l,w,CL[c][1],v,n,nodo(co[a][1],l.coords[0]),nodo(co[z][1],l.coords[-1])))
print('archi',len(ARCHI),'nodi',len(NP))
A=unary_union([l.buffer(w/2,quad_segs=3) for l,w in strade]);A=A.buffer(2.6,quad_segs=2).buffer(-2.6,quad_segs=2).simplify(.18)
Ps=unary_union([l.buffer(w/2,quad_segs=2) for l,w in pedo])
# ---------- verde, sabbia, acqua ----------
def strato(f,cls,ar=60):
    t=R(f);g=P(t);c=t['class'].to_pylist();u=t['subtype'].to_pylist()
    return unary_union([shapely.make_valid(q).buffer(0) for q,k,z in zip(g,c,u) if (k in cls or z in cls) and q.geom_type in('Polygon','MultiPolygon') and q.area>ar])
acqua=strato('acqua',{'sea','ocean','dock','water','basin','lake','pond','reservoir'},40)
sabbia=strato('terra',{'beach'}).union(strato('terra',{'sand'},400))
verde=strato('uso',{'park','garden','grass','meadow','flowerbed','village_green'})
libero=A.buffer(.6);acqua=acqua.difference(libero.union(Ps)).intersection(DOM).buffer(-.5).buffer(.5).simplify(.4)
sabbia=sabbia.difference(libero.union(acqua)).intersection(DOM).simplify(.5)
sentieri=unary_union([q.buffer(1.6,quad_segs=1) for q,c in zip(sg,cols['class']) if c in('footway','path','cycleway') and q.geom_type=='LineString'])
verde=verde.difference(unary_union([A.buffer(2.2),acqua,sabbia,Ps,sentieri])).intersection(DOM).buffer(-1).buffer(1,quad_segs=2).simplify(.5)
print('strade m2',int(A.area),'acqua',int(acqua.area),'verde',int(verde.area),'sabbia',int(sabbia.area))
# ---------- palazzi: via dalle strade, muri nascosti ----------
corr=[l.buffer(min(w/2+.7,w*.75),quad_segs=2) for l,w in strade if w>3.3]+[l.buffer(2.4,quad_segs=1) for l,w in pedo];tc=STRtree(corr);PAL=[]
for p,h,sp in BB:
    if sp=='arc':continue
    q=p.simplify(.35)
    if not q.is_valid:q=q.buffer(0)
    if sp in(None,'pedrera','batllo','catedral'):
        k=tc.query(q,predicate='intersects')
        if len(k):q=q.difference(unary_union([corr[j] for j in k])).buffer(-.3,join_style=2).buffer(.3,join_style=2).simplify(.3)
    for u in shapely.get_parts(q):
        if u.geom_type!='Polygon' or u.area<18 or not DOM.contains(u.centroid):continue
        u=Polygon(u.exterior,[r for r in u.interiors if Polygon(r).area>25]);PAL.append((shapely.geometry.polygon.orient(u,1),h,{'sagrada':1,'glories':1,'arts':1,'mapfre':1,'colom':1}.get(sp,0)))
if 'arc' in LUOGHI:                       # l'Arc de Triomf: due piloni, in mezzo si passa
    x,z,a,l,w=LUOGHI['arc']
    for k in(-1,1):PAL.append((shapely.geometry.polygon.orient(affinity.translate(affinity.rotate(box(-3.6,-4,3.6,4),a,origin=(0,0),use_radians=True),x+math.cos(a)*k*10.2,z+math.sin(a)*k*10.2),1),29,1))
tp=STRtree([p for p,_,_ in PAL]);HP=np.array([h for _,h,_ in PAL]);TA=STRtree(shapely.get_parts(A.union(Ps)))
pts=[];own=[]
for i,(p,h,_) in enumerate(PAL):
    for r in [p.exterior,*p.interiors]:
        c=np.array(r.coords)
        for a,z in zip(c,c[1:]):
            d=z-a;l=math.hypot(*d) or 1;n=np.array([d[1],-d[0]])/l   # fuori, con l'anello antiorario
            for t in(.12,.5,.88):pts.append(a+d*t+n*.7);own.append(i)
pts=shapely.points(np.array(pts));own=np.array(own)
a,bq=tp.query(pts,predicate='within');ok=own[a]!=bq;a,bq=a[ok],bq[ok]
cop=np.zeros(len(pts));np.maximum.at(cop,a,HP[bq])
vic=np.zeros(len(pts),bool);aa,_=TA.query(pts,predicate='dwithin',distance=17);vic[aa]=True
cop=cop.reshape(-1,3);vic=vic.reshape(-1,3);H1=HP[own.reshape(-1,3)[:,0]]
FLAG=np.where((cop>=H1[:,None]-.6).all(1),0,np.where((cop>0).sum(1)>=2,1,np.where(vic[:,1],3,2)));print('muri',np.bincount(FLAG))
# ---------- alberi ----------
t=R('terra');g=P(t);al=[(q.x,q.y) for q,c in zip(g,t['class'].to_pylist()) if c=='tree' and q.geom_type=='Point' and DOM.contains(q)]
pa=shapely.points(np.array(al));bad=np.zeros(len(al),bool);bad[tp.query(pa,predicate='dwithin',distance=.8)[0]]=True
TR=STRtree(shapely.get_parts(A));bad[TR.query(pa,predicate='dwithin',distance=.35)[0]]=True
al=[q for q,k in zip(al,bad) if not k];print('alberi',len(al))
# ---------- scrittura ----------
B=bytearray()
def u(n):
    n=int(n);assert n>=0
    while n>127:B.append(n&127|128);n>>=7
    B.append(n)
zz=lambda n:(int(n)<<1)^(int(n)>>63)
q=lambda v:int(round(v/Q))
def anello(c,fl=None,ox=0,oz=0):
    v=[];f=[]
    for j,(x,z) in enumerate(c[:-1]):
        k=(q(x-ox),q(z-oz))
        if v and k==v[-1]:
            if fl is not None:f[-1]=fl[j]
            continue
        v.append(k);f.append(0 if fl is None else fl[j])
    u(len(v));px=pz=0
    for (x,z),k in zip(v,f):
        u(zz(x-px)<<2|k if fl is not None else zz(x-px));u(zz(z-pz));px,pz=x,z
def poligoni(g):
    ps=[p for p in shapely.get_parts(g) if p.geom_type=='Polygon' and p.area>.6];u(len(ps))
    for p in ps:
        u(1+len(p.interiors))
        for r in [p.exterior,*p.interiors]:anello(list(r.coords),None,ox,oz)
per=collections.defaultdict(list);k=0
for i,(p,h,sp) in enumerate(PAL):
    n=sum(len(r.coords)-1 for r in [p.exterior,*p.interiors]);c=p.centroid;per[int(c.x//T)-TX0,int(c.y//T)-TZ0].append((p,h,sp,FLAG[k:k+n]));k+=n
pal=collections.defaultdict(list)
for x,z in al:pal[int(x//T)-TX0,int(z//T)-TZ0].append((x,z))
dim=collections.Counter()
for iz in range(NZ):
    for ix in range(NX):
        ox,oz=(ix+TX0)*T,(iz+TZ0)*T;C=box(ox,oz,ox+T,oz+T);n0=len(B)
        W=acqua.intersection(C);G=verde.intersection(C);SA=sabbia.intersection(C);S1=A.intersection(C)
        M=C.difference(unary_union([W,G,SA,S1]))
        poligoni(M);poligoni(G);poligoni(SA);poligoni(W)
        if W.area>1:u(1);poligoni(S1)
        else:u(0)
        dim['suolo']+=len(B)-n0;n0=len(B)
        L=per[ix,iz];u(len(L))
        for p,h,sp,f in L:
            u(min(1000,round(h*2))<<1|sp);u(1+len(p.interiors));j=0
            for r in [p.exterior,*p.interiors]:m=len(r.coords)-1;anello(list(r.coords),list(map(int,f[j:j+m])),ox,oz);j+=m
        dim['palazzi']+=len(B)-n0;n0=len(B)
        L=sorted(pal[ix,iz],key=lambda a:(int(a[0]//20),a[1]));u(len(L));px=pz=0
        for x,z in L:x,z=q(x-ox),q(z-oz);u(zz(x-px));u(zz(z-pz));px,pz=x,z
        dim['alberi']+=len(B)-n0
n0=len(B);u(len(NP));px=pz=0
for x,z in NP:x,z=q(x),q(z);u(zz(x-px));u(zz(z-pz));px,pz=x,z
u(len(ARCHI))
for l,w,c,v,n,a,z in ARCHI:
    pts=list(l.simplify(.3).coords)[1:-1];u(a);u(z);u(round(w*5));u(c);u(v+1);u(n);u(len(pts));px,pz=q(NP[a][0]),q(NP[a][1])
    for x,y in pts:x,y=q(x),q(y);u(zz(x-px));u(zz(y-pz));px,pz=x,y
dim['rete']=len(B)-n0
json.dump({'q':Q,'t':T,'x0':TX0,'z0':TZ0,'nx':NX,'nz':NZ,'nomi':nomi,'luoghi':{k:[round(x,2) for x in v] for k,v in LUOGHI.items()},'b':base64.b64encode(B).decode()},open(OUT,'w'),ensure_ascii=False,separators=(',',':'))
print(dict(dim),'palazzi',len(PAL),'totale',len(B))
