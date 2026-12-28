import sys,os,json,subprocess; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import sound,numpy as np,soundfile as sf
from math import gcd
from scipy.signal import resample_poly,butter,sosfilt
S=os.getcwd()+'/'; W=S+'w_dam'; tm=json.load(open(W+'/timing.json'))[0]; SR=48000; END=27.2; N=int(END*SR); K=sound._kit(np); R=np.random.default_rng(8); M_=N+SR*8; V=np.zeros(M_); X=np.zeros(M_); T=np.arange(M_)/SR
def put(b,x,at,g):
    i=max(0,int(at*SR)); x=np.squeeze(x)[:len(b)-i]; b[i:i+len(x)]+=g*x
for l in tm['L']:
    w,sr=sf.read(f"{W}/wav/{l['w']}.wav"); g=gcd(SR,sr); x=resample_poly(w,SR//g,sr//g); put(V,x/np.sqrt(np.mean(x[np.abs(x)>.02]**2))*.15,l['s'],1)
bp=lambda x,lo,hi:sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x); n=lambda:R.standard_normal(M_); env=lambda ts,vs:np.interp(T,ts,vs)
sw=lambda f,ph=0:.6+.4*np.sin(2*np.pi*f*T+ph)
# 여의도: 물이 불어나는 소리 → 댐: 바람과 새 → 겨울: 칼바람, 멀리서부터 커지는 물소리
X+=bp(n(),60,260)*env([0,.2,4.5,7.6,7.95],[.10,.12,.15,.17,0])*sw(.23)+bp(n(),500,2600)*env([0,4.6,7.7,7.95],[.016,.02,.03,0])*sw(.31,1)
X+=bp(n(),250,900)*env([7.9,8.1,13.8,14.0,20.9,21.05],[0,.05,.06,.022,.022,0])*sw(.17)
X+=bp(n(),500,1500)*env([21.0,21.15,24,END],[0,.045,.04,.02])*sw(.21,2)
gr=env([22.0,23.4,25.2,END-.05,END],[0,.03,.14,.42,.42]); X+=bp(n(),35,160)*gr+bp(n(),300,2400)*gr*.30
def chirp(f,d=.09): t=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*(f*t+900*t*t/d*np.sin(9*t/d)))*np.sin(np.pi*t/d)**2
for t0 in(8.6,8.75,8.9,10.7,10.82,12.3,12.42,12.54,16.9,17.02,19.4,19.55): put(X,chirp(3300+R.random()*700),t0,.022)
put(X,K['whoosh'](1.5,200,1200),12.2,.10); put(X,K['rise'](1.7,220,620),14.95,.055); put(X,K['pop'](520),16.5,.10); put(X,K['thud'](55,1.1),21.04,.35); put(X,K['thud'](48,1.4),23.36,.42)
for t0 in(23.9,24.5,24.9,25.4,25.7,26.1,26.4,26.7): put(X,bp(R.standard_normal(SR),900,5200)[:int(.12*SR)]*np.exp(-np.arange(int(.12*SR))/SR*45),t0,.10+.02*(t0-23))
y=np.tanh((V*1.25+X)[:N]*1.1); y[-200:]*=np.linspace(1,0,200); sf.write(S+'_d.wav',y,SR); subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',S+'_d.wav','-af',f'loudnorm=I=-14.5:TP=-1.5:LRA=11,atrim=0:{END}','-ar','48000','-ac','2',S+'dam.wav'],check=True); print(sound.loudness(S+'dam.wav'))
r=lambda b,a,c:round(20*np.log10(np.sqrt(np.mean(b[int(a*SR):int(c*SR)]**2))+1e-9),1); print([(r(V*1.25,l['s'],l['e']),r(X,l['s'],l['e'])) for l in tm['L']])
