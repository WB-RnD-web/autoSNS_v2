import json,numpy as np,soundfile as sf,subprocess,sys
SR=48000; T=json.load(open("timing.json")); tot=T[-1]["off"]+T[-1]["dur"]; N=int(tot*SR)+SR
V=np.zeros(N,np.float32); FX=np.zeros(N,np.float32)
def put(buf,x,t,g=1.):
    i=int(t*SR)
    if i<0 or i>=N: return
    x=x[:N-i]; buf[i:i+len(x)]+=g*x.astype(np.float32)
from math import gcd
from scipy.signal import resample_poly,butter,sosfilt
for e in T:
    for l in e["L"]:
        w,sr=sf.read(f"wav/{l['w']}.wav",dtype="float32"); g=gcd(SR,sr); put(V,resample_poly(w,SR//g,sr//g),e["off"]+l["s"])
R=np.random.default_rng(3); t=lambda d:np.arange(int(d*SR))/SR
def env(x,a=.005,r=.05):
    n=len(x);e=np.ones(n);A=int(a*SR);B=int(r*SR);e[:A]=np.linspace(0,1,A);e[-B:]*=np.linspace(1,0,B);return x*e
def bell(f=1318.5,d=1.1): u=t(d);return env(.5*np.sin(6.283*f*u)*np.exp(-5*u)+.27*np.sin(6.283*f*1.498*u)*np.exp(-7*u)+.13*np.sin(6.283*f*2*u)*np.exp(-10*u))
def pop(f=420): u=t(.16);return env(np.sin(6.283*(f*u+f*1.6*u*u*2))*np.exp(-22*u),.003,.03)
def thud(f=70,d=.5): u=t(d);return env((np.sin(6.283*(f*u-30*u*u))*np.exp(-9*u)+.25*nz(d,200)*np.exp(-30*u)),.002,.05)
def nz(d,lo=None,hi=None):
    x=R.standard_normal(int(d*SR))
    if lo and hi: x=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
    elif lo: x=sosfilt(butter(2,lo,'low',fs=SR,output='sos'),x)
    return x/(np.abs(x).max()+1e-9)
def whoosh(d=1.2,lo=300,hi=2500): u=t(d);return nz(d,lo,hi)*np.sin(3.1416*u/d)**2
def flap(): return nz(.05,1500,6000)*np.exp(-60*t(.05))
def coin(): u=t(.35);f=2300+R.random()*900;return env((np.sin(6.283*f*u)+.6*np.sin(6.283*f*1.52*u))*np.exp(-16*u)*.5,.001,.05)
def sad(): 
    out=np.zeros(int(1.3*SR))
    for i,f in enumerate((392,349,294)):
        u=t(.42+.3*(i==2)); x=env((np.sin(6.283*f*u)+.35*np.sin(6.283*2*f*u))*.5*np.exp(-2.4*u),.02,.1); k=int(i*.27*SR); out[k:k+len(x)]+=x[:len(out)-k]
    return out
E={e["n"]:e for e in T}; at=lambda n,i,k="s",d=0:E[n]["off"]+E[n]["L"][i][k]+d
# 도시: 종이 팔락임이 점점 빨라진다
a,b=at("city",0,"s",1.7),at("city",5,"s",.2); x=a
while x<b: k=(x-a)/(b-a); put(FX,flap(),x,.10+.08*R.random()); x+=.16-.09*k
for i,f in((2,520),(3,620),(4,740)): put(FX,pop(f),at("city",i,"s",-.12),.30)
put(FX,thud(),b,.55); put(FX,whoosh(2.6,200,1600),at("city",6,"s",-.4),.16); put(FX,bell(),at("city",6,"s",2.0),.30)
# 길
for i in range(5): put(FX,pop(430+i*45),at("road",0,"s",.55+i*.16),.22)
put(FX,whoosh(3.0,150,1300),at("road",4,"s",2.5),.22); d=E["road"]["L"]; ws=at("road",3)-at("road",0); w=nz(at("road",6)-at("road",0),420)*.05; put(FX,env(w,1.5,3.),at("road",0))
w=nz(at("road",8)-at("road",6),600)*(.05+.03*np.sin(6.283*.17*t(at("road",8)-at("road",6)))[:int((at("road",8)-at("road",6))*SR)]); put(FX,env(w,2.,2.),at("road",6))
for i in(5,6,7): put(FX,bell(988,.8),at("road",i,"s",-.2),.13)
put(FX,bell(),at("road",9,"e",.25),.28)
for i in range(16): put(FX,bell(1046*2**([0,2,4,7,9][i%5]/12)*(1+(i//5)*.0),.6),at("road",10,"s",.1+i*.13),.07)
# 택시
e=E["taxi"]; h=nz(e["dur"],170)*.10; put(FX,env(h,1.2,1.2),e["off"]); put(FX,pop(500),at("taxi",3,"s",1.6),.3); 
u=t(at("taxi",4,"e")-at("taxi",4,"s")-1.8); s=np.sin(6.283*np.cumsum(690+150*np.sin(6.283*.55*u))/SR)*np.linspace(.0,1,len(u))*.035; put(FX,env(s,.4,.7),at("taxi",4,"s",2.2))
# 돈더미
m=lambda i,d:at("money",i,"s",d); put(FX,bell(),m(2,2.5),.26); put(FX,pop(430),m(1,1.6),.3); put(FX,pop(520),m(2,.9),.3)
for i in range(20): put(FX,flap(),m(1,4.5+i*.05),.16)
for i in range(10): put(FX,thud(62+i*3,.45),m(2,3.15+i*.1),.62-.03*i)
for q,f in((m(4,2.4),430),(m(4,4.0),500),(m(6,.5),430),(m(6,1.2),480),(m(6,2.9),560)): put(FX,pop(f),q,.34); put(FX,whoosh(.7,500,3000),q-.45,.07)
put(FX,thud(95,.7),m(7,1.65),.6); u=t(.8); put(FX,env(sum(np.sin(6.283*f*u) for f in(523,811,1370))*np.exp(-6*u)*.3,.001,.1),m(7,1.65),.28)
for q in(m(10,.5),m(10,1.5),m(10,2.6),m(10,3.9)): put(FX,thud(160,.12),q,.25)
for q in(X:=at("money",11,"e",-1.4),X+.6): put(FX,thud(60,.6),q,.45)
q0,q1=at("money",14,"s",-.3),at("money",14,"e",.3); n=0; x=q0
while x<q1: put(FX,pop(760-420*(x-q0)/(q1-q0)),x,.10); x+=.21
put(FX,thud(60,.7),q1,.5); al=at("money",15,"e",-1.6)
for i in range(4): u=t(.16); put(FX,env(np.sin(6.283*(880 if i%2 else 1175)*u)*.5,.005,.03),al+i*.3,.12)
for i in range(5): put(FX,pop(430+i*45),m(16,2.75+i*.2),.24)
put(FX,sad(),m(17,.25),.24); put(FX,env(nz(4.5,170)*.10,1.5,1.8),m(18,1.6))
# 끝
put(FX,bell(988),at("end",1,"s",-.9),.2); put(FX,bell(),at("end",3,"e",.4),.24)
sf.write("v.wav",V,SR); sf.write("fx.wav",np.clip(FX,-1,1),SR)
import os; MU=os.environ.get("MUSIC","../pipeline/assets/radio/gymnopedie1.mp3")
f=(f"[0:a]loudnorm=I=-15:TP=-2:LRA=9,aresample={SR},asplit=2[v][sc];[1:a]volume=0.62[fx];"
   f"[2:a]atrim=0:{tot+1:.2f},aresample={SR},aformat=channel_layouts=mono,volume=-15dB,afade=t=in:d=3,afade=t=out:st={tot-4:.2f}:d=4[m];[m][sc]sidechaincompress=threshold=0.03:ratio=3:attack=120:release=1200[md];"
   f"[v][fx][md]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.89,atrim=0:{tot:.3f}[o]")
subprocess.run(["ffmpeg","-y","-v","error","-i","v.wav","-i","fx.wav","-stream_loop","-1","-i",MU,"-filter_complex",f,"-map","[o]","-ac","2","-ar",str(SR),"mix.wav"],check=True)
print(round(tot,2),"초  목소리/효과음 최대",round(float(np.abs(V).max()),2),round(float(np.abs(FX).max()),2))
