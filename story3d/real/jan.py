import urllib.request,re,json,os,math,numpy as np,rasterio,concurrent.futures as cf
from rasterio.warp import reproject,Resampling; from rasterio.transform import from_origin; from PIL import Image
os.environ.update(AWS_NO_SIGN_REQUEST='YES',GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR')
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/'; g=lambda u:urllib.request.urlopen(u,timeout=20).read().decode(); P=[]
for y,m in((2025,1),(2025,2),(2026,1),(2026,2),(2025,12)): P+=re.findall(r'<Prefix>([^<]+L2A/)</Prefix>',g(f'{B}?list-type=2&prefix=sentinel-s2-l2a-cogs/52/S/CH/{y}/{m}/&delimiter=/'))
def c(p):
    i=p.rstrip('/').split('/')[-1]
    try: q=json.loads(g(f'{B}{p}{i}.json'))['properties']; return q.get('eo:cloud_cover',99)+q.get('s2:nodata_pixel_percentage',0),q.get('s2:snow_ice_percentage',0),p
    except Exception: return 200,0,p
with cf.ThreadPoolExecutor(16) as e: r=sorted(e.map(c,P)); [print(round(a,1),round(b,1),p) for a,b,p in r[:8]]
r=[x for x in r if x[0]<12]; best=max(r,key=lambda x:x[1]) if r else sorted(r)[0]; print('고름',best)
lat,lon,z,n=38.2115,127.8465,14,3; k=2**z; W=40075016.686; x=(lon+180)/360*k; y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*k; x0,y0=int(x)-n,int(y)-n; R=W/k/512; T=from_origin(x0*W/k-W/2,W/2-y0*W/k,R,R); N=7*512; o=np.zeros((3,N,N),'uint8')
def b_(b):
    with rasterio.open(B+best[2]+'TCI.tif') as s: reproject(rasterio.band(s,b),o[b-1],dst_transform=T,dst_crs='EPSG:3857',resampling=Resampling.cubic)
with cf.ThreadPoolExecutor(3) as e: list(e.map(b_,(1,2,3)))
a=o.transpose(1,2,0); Image.fromarray(a).save('geo/jan.png'); Image.fromarray(a[1000:2600,900:2500]).resize((800,800)).save('geo/jan.jpg'); print(a.mean((0,1)))
