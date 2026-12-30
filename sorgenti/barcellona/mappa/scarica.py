import pyarrow.parquet as pq, pyarrow as pa, urllib.request, re, io, sys, time
from concurrent.futures import ThreadPoolExecutor
B='https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/'; R='release/2026-12-16.0/'
X0,Y0,X1,Y1=2.143,41.368,2.206,41.416
def get(u,h={}):
    for k in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=h),timeout=60)
        except Exception as e:
            err=e; time.sleep(1+k)
    raise err
class F(io.RawIOBase):
    def __init__(s,k,n): s.k,s.n,s.p=k,n,0
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s,o,w=0): s.p=o if w==0 else s.p+o if w==1 else s.n+o; return s.p
    def read(s,n=-1):
        if n<0:n=s.n-s.p
        if n==0:return b''
        d=get(B+s.k,{'Range':f'bytes={s.p}-{min(s.n,s.p+n)-1}'}).read(); s.p+=len(d); return d
def files(th):
    t=None;out=[]
    while 1:
        u=B+f'?list-type=2&prefix={R}{th}/'+(f'&continuation-token={urllib.parse.quote(t,safe="")}' if t else '')
        x=get(u).read().decode()
        out+=[(k,int(n)) for k,n in re.findall(r'<Key>(.*?)</Key>.*?<Size>(\d+)</Size>',x)]
        m=re.search('<NextContinuationToken>(.*?)</',x)
        if not m: return out
        t=m[1]
import urllib.parse
def uno(a):
    k,n=a; f=pq.ParquetFile(F(k,n),pre_buffer=False); md=f.metadata; r=[]
    names=[md.row_group(0).column(i).path_in_schema for i in range(md.num_columns)]
    ix={c:names.index('bbox.'+c) for c in('xmin','xmax','ymin','ymax')}
    for g in range(md.num_row_groups):
        rg=md.row_group(g); s={c:rg.column(i).statistics for c,i in ix.items()}
        if s['xmin'].min<=X1 and s['xmax'].max>=X0 and s['ymin'].min<=Y1 and s['ymax'].max>=Y0: r.append(g)
    if not r: return None
    t=f.read_row_groups(r); b=t['bbox'].combine_chunks()
    import pyarrow.compute as pc
    m=pc.and_(pc.and_(pc.less(b.field('xmin'),X1),pc.greater(b.field('xmax'),X0)),pc.and_(pc.less(b.field('ymin'),Y1),pc.greater(b.field('ymax'),Y0)))
    print(k[-60:],r,t.num_rows,flush=True); return t.filter(m)
for th,o in[('theme=transportation/type=segment','strade'),('theme=buildings/type=building','case'),('theme=base/type=land_use','uso'),('theme=base/type=water','acqua'),('theme=base/type=land','terra')]:
    fs=files(th); print(th,len(fs),flush=True)
    with ThreadPoolExecutor(24) as e: ts=[t for t in e.map(uno,fs) if t is not None and t.num_rows]
    t=pa.concat_tables(ts); pq.write_table(t,o+'.parquet'); print(o,t.num_rows,flush=True)
