import time
while not (__import__('os').path.exists('render3.log') and 'DONE3' in open('render3.log').read()): time.sleep(2)
import json,os,subprocess,shutil
T=json.load(open("timing.json")); shutil.rmtree("all",ignore_errors=True); os.makedirs("all"); k=0; miss=[]
for e in T:
    for i in range(e["nf"]):
        p=f'fr/{e["n"]}/{i:04d}.jpg'
        if not os.path.exists(p): miss.append(p); continue
        os.symlink(os.path.abspath(p),f"all/{k:05d}.jpg"); k+=1
print("장수",k,"빠짐",len(miss),miss[:3])
if not miss: subprocess.run(["ffmpeg","-y","-v","error","-framerate","24","-i","all/%05d.jpg","-i","mix.wav","-c:v","libx264","-preset","medium","-crf","21","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-shortest","-movflags","+faststart","롱폼1편_로또14억_시안.mp4"],check=True); print("영상 완성")
