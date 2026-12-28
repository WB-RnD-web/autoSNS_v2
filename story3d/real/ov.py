# 여의도 진짜 건물 바닥 모양과 높이 받기 (Overture · OpenStreetMap)
import urllib.request,re,io,sys,time,json,concurrent.futures as cf,pyarrow.parquet as pq,shapely.wkb as wkb
H='https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/'; get=lambda u,h={}:urllib.request.urlopen(urllib.request.Request(u,headers=h),timeout=40).read()
rel=sorted(re.findall(r'<Prefix>(release/[^<]+/)</Prefix>',get(H+'?list-type=2&prefix=release/&delimiter=/').decode()))[-1]
box=(126.895,37.500,126.965,37.552)
class F(io.RawIOBase):
    def __init__(s,u,n): s.u,s.n,s.p,s.c=u,n,0,{}
    def readable(s):return True
    def seekable(s):return True
    def tell(s):return s.p
    def seek(s,o,w=0): s.p=o if w==0 else s.p+o if w==1 else s.n+o; return s.p
    def read(s,k=-1):
        if k<0:k=s.n-s.p
        if k==0:return b''
        b=get(s.u,{'Range':f'bytes={s.p}-{min(s.p+k,s.n)-1}'}); s.p+=len(b); return b
def ls(pre):
    o=[];t=''
    while 1:
        x=get(H+f'?list-type=2&prefix={pre}'+(f'&continuation-token={urllib.parse.quote(t)}' if t else '')).decode(); o+=[(a,int(b)) for a,b in re.findall(r'<Key>([^<]+\.parquet)</Key>.*?<Size>(\d+)</Size>',x)]; m=re.search(r'<NextContinuationToken>([^<]+)<',x)
        if not m:return o
        t=m.group(1)
import urllib.parse
def scan(a):
    k,n=a; f=pq.ParquetFile(F(H+urllib.parse.quote(k),n)); md=f.metadata; hit=[]
    ix={md.schema.column(i).path:i for i in range(md.num_columns)}
    for g in range(md.num_row_groups):
        r=md.row_group(g); q=lambda c:r.column(ix[c]).statistics
        if q('bbox.xmin').min<=box[2] and q('bbox.xmax').max>=box[0] and q('bbox.ymin').min<=box[3] and q('bbox.ymax').max>=box[1]: hit.append(g)
    out=[]
    for g in hit:
        cols=[c for c in('geometry','height','num_floors','names','bbox','min_height') if c in f.schema_arrow.names]
        for d in f.read_row_group(g,columns=cols).to_pylist():
            b=d['bbox']
            if b['xmin']<box[2] and b['xmax']>box[0] and b['ymin']<box[3] and b['ymax']>box[1]:
                p=wkb.loads(d['geometry']); nm=(d.get('names') or {}).get('primary') if d.get('names') else None
                for q_ in (p.geoms if p.geom_type=='MultiPolygon' else [p]): out.append([nm,d.get('height'),d.get('num_floors'),d.get('min_height'),[[round(x,7),round(y,7)] for x,y in q_.exterior.coords]])
    return k,hit,out
for ty in sys.argv[1:]:
    t=time.time(); L=ls(rel+f'theme=buildings/type={ty}/'); print(rel,ty,len(L)); A=[]
    with cf.ThreadPoolExecutor(24) as e:
        for k,h,o in e.map(scan,L): A+=o; h and print(k[-30:],h,len(o))
    json.dump(A,open(f'geo/yeouido_{ty}.json','w'),ensure_ascii=False); hh=[a for a in A if a[1]]; print(len(A),'높이 있음',len(hh),'층 있음',sum(1 for a in A if a[2]),round(time.time()-t)); print([(a[0],a[1]) for a in sorted(hh,key=lambda a:-a[1])[:14]]); print([(a[0],a[1],a[2]) for a in A if a[0] and any(w in a[0] for w in('63','육삼','국회의사당','의사당'))][:10])
