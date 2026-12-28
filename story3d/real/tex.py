# 위성 사진을 지형 격자(웹 메르카토르)에 맞춰 옮기기
import os,math,numpy as np,rasterio
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_origin
from scipy import ndimage as nd
from PIL import Image
os.environ.update(AWS_NO_SIGN_REQUEST='YES',GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR')
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/52/S/CH/'
lat,lon,z,n=38.2115,127.8465,14,3; k=2**z; W=40075016.686
x=(lon+180)/360*k; y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*k; x0,y0=int(x)-n,int(y)-n
R=W/k/256/2; T=from_origin(x0*W/k-W/2,W/2-y0*W/k,R,R); N=7*512
def get(path):
    o=np.zeros((3,N,N),'uint8')
    with rasterio.open(B+path+'TCI.tif') as s:
        for b in(1,2,3): reproject(rasterio.band(s,b),o[b-1],dst_transform=T,dst_crs='EPSG:3857',resampling=Resampling.cubic)
    return o.transpose(1,2,0)
import concurrent.futures as cf
with cf.ThreadPoolExecutor(2) as e: a,b=e.map(get,['2026/5/S2B_52SCH_20260501_0_L2A/','2025/9/S2A_52SCH_20250910_0_L2A/'])
Image.fromarray(a).save('geo/may.png'); Image.fromarray(b).save('geo/sep.png'); print(a.shape,a.mean((0,1)),b.mean((0,1)))
H=np.load('geo/h.npy'); bad=(H<60)|(H>1400); print('이상한 칸',bad.sum()); idx=nd.distance_transform_edt(bad,return_distances=False,return_indices=True); H=H[tuple(idx)]; np.save('geo/h2.npy',H); print(H.min(),H.max(),np.percentile(H,[1,5,50]))
c=(880,908); print('댐 둘레 높이'); print(H[c[1]-40:c[1]+90:10,c[0]-60:c[0]+80:10].astype(int))
Image.fromarray(a).crop((1760-260,1816-260,1760+260,1816+260)).resize((1040,1040),3).save('geo/dam.jpg')
