import sys,os,hashlib,json,time,numpy as np,soundfile as sf
sys.path.insert(0,os.path.dirname(__file__)); from script import S
from supertonic import TTS
k,n=int(sys.argv[1]),int(sys.argv[2]); os.makedirs("wav",exist_ok=True)
t=TTS(model_dir="../voice",auto_download=False,intra_op_num_threads=1); st=t.get_voice_style("F2")
L=[l[0] for _,x in S for l in x]; s0=time.time()
for i,l in enumerate(L):
    if i%n!=k: continue
    p="wav/"+hashlib.md5(l.encode()).hexdigest()[:12]+".wav"
    if os.path.exists(p): continue
    w,d=t.synthesize(l,voice_style=st,total_steps=10,speed=.98,lang="ko",silence_duration=.28); sf.write(p,np.squeeze(w),t.sample_rate)
print(k,round(time.time()-s0),"초")
