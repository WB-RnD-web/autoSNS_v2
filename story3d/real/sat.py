import urllib.request,re,json,concurrent.futures as cf,os
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/'; g=lambda u:urllib.request.urlopen(u,timeout=20).read().decode()
P=[]
for y,m in ((2025,5),(2025,6),(2025,9),(2025,10),(2026,5),(2026,6),(2026,9)):
    P+=[p for p in re.findall(r'<Prefix>([^<]+L2A/)</Prefix>',g(f'{B}?list-type=2&prefix=sentinel-s2-l2a-cogs/52/S/CH/{y}/{m}/&delimiter=/'))]
def c(p):
    i=p.rstrip('/').split('/')[-1]
    try: d=json.loads(g(f'{B}{p}{i}.json')); q=d['properties']; return q.get('eo:cloud_cover',99),q.get('s2:nodata_pixel_percentage',0),p,i
    except Exception as e: return 100,0,p,str(e)[:40]
with cf.ThreadPoolExecutor(12) as e: r=sorted(e.map(c,P))
[print(round(a,1),round(b,1),i) for a,b,p,i in r[:10]]
import rasterio; from rasterio.warp import transform; from rasterio.windows import Window; from PIL import Image,ImageDraw
import numpy as np; k=0
os.environ.update(AWS_NO_SIGN_REQUEST='YES',GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR')
def crop(z):
    a,b,p,i=z
    try:
        with rasterio.open(B+p+'TCI.tif') as s:
            X,Y=transform('EPSG:4326',s.crs,[127.8465],[38.2115]); r_,c_=s.index(X[0],Y[0]); w=Window(c_-330,r_-330,660,660); return i,s.read(window=w).transpose(1,2,0)
    except Exception as e: return i,str(e)[:100]
with cf.ThreadPoolExecutor(4) as e: o=list(e.map(crop,[z for z in r if z[1]<50][:6]))
im=Image.new('RGB',(1980,1320)); 
for n,(i,d) in enumerate(o):
    if isinstance(d,str): print(i,d); continue
    t=Image.fromarray(d).resize((660,660)); q=ImageDraw.Draw(t); q.text((8,8),i,fill='yellow'); q.ellipse((325,325,335,335),outline='red'); im.paste(t,(n%3*660,n//3*660))
im.save('geo/sat.jpg',quality=90)
