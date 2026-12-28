import math,sys,io,urllib.request,concurrent.futures as cf,numpy as np
from PIL import Image
lat,lon,z,n=38.2115,127.8465,14,3
def xy(la,lo,z): k=2**z; return (lo+180)/360*k,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*k
x,y=xy(lat,lon,z); x0,y0=int(x)-n,int(y)-n; N=2*n+1
def g(a):
    i,j=a; u=f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x0+i}/{y0+j}.png'
    d=np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=30).read())).convert('RGB')).astype(float); return i,j,d[...,0]*256+d[...,1]+d[...,2]/256-32768
H=np.zeros((N*256,N*256))
with cf.ThreadPoolExecutor(8) as e:
    for i,j,d in e.map(g,[(i,j) for i in range(N) for j in range(N)]): H[j*256:(j+1)*256,i*256:(i+1)*256]=d
px=40075016.686*math.cos(math.radians(lat))/2**z/256; np.save('geo/h.npy',H); cx,cy=(x-x0)*256,(y-y0)*256
print(H.shape,'m/px',round(px,2),'center',round(cx),round(cy),H.min(),H.max(),'at',H[int(cy),int(cx)]); 
gy,gx=np.gradient(H,px); s=1/np.sqrt(1+gx**2+gy**2); sh=np.clip((-gx*-.6+-gy*-.5+.6)*s,0,1); v=np.stack([sh*255]*3,-1).astype('uint8'); lo=H<np.percentile(H,8); v[lo]=v[lo]*[.5,.7,1]
im=Image.fromarray(v); from PIL import ImageDraw; ImageDraw.Draw(im).ellipse((cx-9,cy-9,cx+9,cy+9),outline='red',width=3); im.resize((1000,1000)).save('geo/h.jpg')
