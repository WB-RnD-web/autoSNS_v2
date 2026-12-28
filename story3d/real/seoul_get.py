import math,io,os,urllib.request,concurrent.futures as cf,numpy as np,json,re
from PIL import Image
lat,lon=37.5205,126.9330; W=40075016.686
def xy(la,lo,z): k=2**z; return (lo+180)/360*k,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*k
def dem(z,n):
    x,y=xy(lat,lon,z); x0,y0=int(x)-n,int(y)-n; N=2*n+1; H=np.zeros((N*256,N*256),'f4')
    def g(a):
        i,j=a; d=np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x0+i}/{y0+j}.png',timeout=30).read())).convert('RGB')).astype(float); return i,j,d[...,0]*256+d[...,1]+d[...,2]/256-32768
    with cf.ThreadPoolExecutor(12) as e:
        for i,j,d in e.map(g,[(i,j) for i in range(N) for j in range(N)]): H[j*256:(j+1)*256,i*256:(i+1)*256]=d
    return H,x0,y0
import rasterio; from rasterio.warp import reproject,Resampling; from rasterio.transform import from_origin
os.environ.update(AWS_NO_SIGN_REQUEST='YES',GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR')
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/'; g=lambda u:urllib.request.urlopen(u,timeout=20).read().decode(); P=[]
for y,m in((2025,5),(2025,6),(2025,9),(2025,10),(2026,5),(2026,6),(2026,9),(2026,10)): P+=re.findall(r'<Prefix>([^<]+L2A/)</Prefix>',g(f'{B}?list-type=2&prefix=sentinel-s2-l2a-cogs/52/S/CG/{y}/{m}/&delimiter=/'))
def c(p):
    i=p.rstrip('/').split('/')[-1]
    try: q=json.loads(g(f'{B}{p}{i}.json'))['properties']; return q.get('eo:cloud_cover',99)+q.get('s2:nodata_pixel_percentage',0),p
    except Exception: return 200,p
with cf.ThreadPoolExecutor(16) as e: r=sorted(e.map(c,P)); print(r[:4])
def tex(z,n,mul):
    k=2**z; H,x0,y0=dem(z,n); Rr=W/k/256/mul; T=from_origin(x0*W/k-W/2,W/2-y0*W/k,Rr,Rr); N=(2*n+1)*256*mul; o=np.zeros((3,N,N),'uint8')
    def b_(b):
        with rasterio.open(B+r[0][1]+'TCI.tif') as s: reproject(rasterio.band(s,b),o[b-1],dst_transform=T,dst_crs='EPSG:3857',resampling=Resampling.cubic)
    with cf.ThreadPoolExecutor(3) as e: list(e.map(b_,(1,2,3)))
    return H,o.transpose(1,2,0),dict(z=z,x0=x0,y0=y0,mul=mul)
A=tex(14,2,2); F=tex(11,1,2)
for nm,(H,o,d) in(('n',A),('f',F)): np.save(f'geo/s{nm}.npy',H); Image.fromarray(o).save(f'geo/s{nm}.png'); json.dump(d,open(f'geo/s{nm}.json','w')); print(nm,H.shape,H.min(),H.max(),o.mean((0,1)))
im=Image.fromarray(A[1]); im.resize((900,900)).save('geo/s1.jpg'); Image.fromarray(F[1]).resize((900,900)).save('geo/s2.jpg')
