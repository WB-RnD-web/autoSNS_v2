# 장면마다 사이 그림을 채워 24장으로 → 자막 · 이름표 얹기 → 소리. comp.py 나갈파일 [장면…]
import subprocess,json,sys,os,glob,numpy as np,concurrent.futures as cf
from PIL import Image
OUT=sys.argv[1]; W,H=1080,1920; END=27.2
SEG=[('A',8,0,4.60),('B',8,4.60,7.92),('C',10,7.92,13.94),('D',5,13.94,21.04),('F',12,21.04,END)]
if len(sys.argv)>2: SEG=[s for s in SEG if s[0] in sys.argv[2:]]
os.makedirs('seg2',exist_ok=True)
def seg(s):
    n,fps,a,b=s; m=round((b-a)*24); r=subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-framerate',str(fps),'-i',f'mv/{n}/%04d.png','-vf',f'minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,tpad=stop_mode=clone:stop=30,scale={W}:{H}:flags=lanczos,unsharp=5:5:0.45,setsar=1','-frames:v',str(m),'-c:v','libx264','-crf','12','-preset','veryfast','-pix_fmt','yuv420p',f'seg2/{n}.mp4'],capture_output=True,text=True); return n,m,r.stderr[-300:]
with cf.ThreadPoolExecutor(2) as e: print(list(e.map(seg,SEG)))
L=json.load(open('w_dam/timing.json'))[0]['L']; sp={os.path.basename(p)[:-4]:np.asarray(Image.open(p).convert('RGBA')).astype('f4')/255 for p in glob.glob('sp/*.png')}
box={}
for k,v in sp.items():
    if k[0]!='p': ys,xs=np.where(v[...,3]>0); box[k]=(xs.min(),ys.min(),v[ys.min():ys.max()+1,xs.min():xs.max()+1])
def put(im,sp_,x,y,al=1.):
    h,w=sp_.shape[:2]; x,y=int(round(x)),int(round(y)); x0,y0=max(0,x),max(0,y); x1,y1=min(W,x+w),min(H,y+h)
    if x1<=x0 or y1<=y0 or al<=0: return
    q=sp_[y0-y:y1-y,x0-x:x1-x]; a=q[...,3:]*al; r=im[y0:y1,x0:x1]; r[:]=r*(1-a)+q[...,:3]*a*255
def J(n,f): return json.load(open(f'mv/{n}/{f:04d}.json'))
def track(n,fps,key):
    m=len(glob.glob(f'mv/{n}/*.json')); q=[J(n,f) for f in range(m)]; ts=np.arange(m)/fps; return lambda t,i: np.interp(t,ts,[x[key][i] if isinstance(x[key],list) else x[key] for x in q])
AU=['-i','dam.wav'] if os.path.exists('dam.wav') and len(sys.argv)<=2 else []
enc=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-',*AU,'-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p',*(['-c:a','aac','-b:a','192k','-shortest'] if AU else []),'-movflags','+faststart',OUT],stdin=subprocess.PIPE)
fade=lambda t,a,b,d=.12: float(np.clip(min((t-a)/d,(b-t)/d+1),0,1))
for n,fps,a,b in SEG:
    dec=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-i',f'seg2/{n}.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE); tr={k:track(n,fps,k) for k in({'A':('63빌딩',),'D':('ghost','물','g')}.get(n,()))}; f=0
    while True:
        raw=dec.stdout.read(W*H*3)
        if len(raw)<W*H*3: break
        im=np.frombuffer(raw,'u1').reshape(H,W,3).astype('f4').copy(); t=a+f/24; u=f/24
        if n=='A': s=sp['p63']; put(im,s,tr['63빌딩'](u,0)*W-s.shape[1]/2,(1-tr['63빌딩'](u,1))*H-s.shape[0]+14,fade(u,.5,99))
        if n=='D':
            s=sp['pnow']; put(im,s,tr['물'](u,0)*W-s.shape[1]/2,(1-tr['물'](u,1))*H-s.shape[0]+12,fade(u,.25,2.0)); s=sp['pfull']; put(im,s,tr['ghost'](u,0)*W-s.shape[1]/2,(1-tr['ghost'](u,1))*H-s.shape[0]+12,fade(u,2.5,99))
        if t<7.92: x,y,q=box['t']; put(im,q,x,y,1. if t<7.8 else (7.92-t)/.12)
        for i,l in enumerate(L):
            s0=max(0,l['s']-.08) if i else 0; e0=(L[i+1]['s']-.08) if i<len(L)-1 else 99
            if s0<=t<e0: x,y,q=box[f'c{i}']; k=min(1,(t-s0)/.10) if i else 1; put(im,q,x,y+(1-k)*14,k)
        enc.stdin.write(np.clip(im,0,255).astype('u1').tobytes()); f+=1
enc.stdin.close(); enc.wait(); print('끝',OUT)
