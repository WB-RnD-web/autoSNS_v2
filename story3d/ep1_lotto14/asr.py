import subprocess,numpy as np,sys,hashlib,re,difflib,json; sys.path.insert(0,"."); from script import S
from faster_whisper import WhisperModel
import soundfile as sf
k,n=int(sys.argv[1]),int(sys.argv[2]); m=WhisperModel("../asr",device="cpu",compute_type="int8",cpu_threads=1)
L=[l[0] for _,x in S for l in x]; o=open(f"asr{k}.txt","w"); f=lambda s:re.sub(r"[^가-힣0-9]","",s)
for i,l in enumerate(L):
    if i%n!=k: continue
    p="wav/"+hashlib.md5(l.encode()).hexdigest()[:12]+".wav"; raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout; g,_=m.transcribe(np.frombuffer(raw,np.float32),language="ko",beam_size=3); h=" ".join(x.text for x in g).strip()
    o.write(f"{difflib.SequenceMatcher(None,f(l),f(h)).ratio():.2f}\t{i}\t{sf.info(p).duration:.1f}\t{l}\t{h}\n"); o.flush()
