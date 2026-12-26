import json,hashlib,re; from script import S; import soundfile as sf
G={"city":{0:.35,1:.9,2:1.6,3:1.3,4:1.6,5:1.0,6:1.1},"road":{2:.9,4:2.4,5:2.8,6:2.4,7:1.4,8:1.3,9:1.3,10:.8},"taxi":{0:.7,1:.9,5:1.3},
"money":{2:.8,3:1.0,4:.9,8:.7,9:1.1,11:.8,12:1.5,13:.7,14:1.2,16:1.0,17:1.3,19:.8},"lake":{0:.7,4:.6,5:3.6,7:.9,8:1.3,10:1.2,11:.8,12:1.1,13:1.0},
"street":{0:.8,2:.9,3:.7},"house":{0:.7,3:.8,4:.9,5:.8,6:.7,7:.9,8:1.2,9:1.0,10:1.2,11:1.6,12:1.6,13:.5},"end":{0:.9,1:1.3,2:.8,3:4.0}}
FR=24; out=[]; off=0
for n,x in S:
    t=.15 if n=='city' else .9; L=[]
    for i,(a,b) in enumerate(x):
        h=hashlib.md5(a.encode()).hexdigest()[:12]; d=sf.info(f"wav/{h}.wav").duration
        L.append({"s":round(t,3),"e":round(t+d,3),"c":b,"w":h}); t+=d+G[n].get(i,.45)
    dur=round((t+.7)*FR)/FR; out.append({"n":n,"dur":dur,"off":off,"f0":round(off*FR),"nf":round(dur*FR),"L":L}); off=round(off+dur,6)
json.dump(out,open("timing.json","w"),ensure_ascii=False); print([(o["n"],o["dur"]) for o in out],round(off/60,2),"분")
