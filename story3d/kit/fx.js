// 꼴마다 쓰는 화면 효과 — 옛날 필름, 문제 보기 칸, 생각할 시간 띠. 장면에서는 K.film · K.ask · K.timer 로 쓴다.
// draw 가 부를 때마다 처음으로 되돌린다(안 부르면 안 보인다).
export function fx(K,cv){
  const el=(id,css)=>{const e=document.createElement('div');e.id=id;e.style.cssText=css;document.body.insertBefore(e,document.getElementById('hud'));return e};
  // 필름: 알갱이 판을 장마다 다른 자리에 놓는다(시각으로 정해지니 언제 찍어도 같다)
  const g=K.tex(720,405,(x,w,h)=>{const d=x.createImageData(w,h);let s=11;for(let i=0;i<w*h;i++){s=(s*16807)%2147483647;const v=128+((s>>8)%256-128)*.75;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0)}).image.toDataURL();
  const gr=el('grain',`position:absolute;inset:-200px;background:url(${g});mix-blend-mode:overlay;opacity:0`);
  const vg=el('vig','position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 52%,rgba(20,10,0,.72) 100%);opacity:0');
  const sc=el('scr','position:absolute;top:0;bottom:0;width:2px;background:rgba(255,255,255,.55);opacity:0');
  let base='';
  K.film=(k,t=K.t)=>{const n=Math.round(t*24),r=(n*7919%997)/997,q=(n*104729%991)/991;cv.style.filter=k>.005?`${base} grayscale(${.9*k}) sepia(${.5*k}) contrast(${1+.14*k}) brightness(${1+(.05+.035*(r-.5))*k})`:base;
    gr.style.opacity=.34*k;gr.style.transform=`translate(${Math.round(r*180)}px,${Math.round(q*180)}px)`;vg.style.opacity=k;sc.style.opacity=k*(q>.72?.6:0);sc.style.left=8+r*84+'%'};
  // 보기 칸: K.ask(['연탄 한 장','쌀 한 가마'],나타남 0~1,답 번호(0부터) 또는 -1)
  const as=el('ask','position:absolute;left:0;right:0;top:34px;display:flex;justify-content:center;gap:22px;opacity:0');let cur='';
  K.ask=(items,a,ans=-1)=>{const key=items.join('|');if(key!=cur){as.textContent='';items.forEach((s,i)=>{const d=document.createElement('div'),b=document.createElement('b');b.textContent=i+1;d.append(b,document.createTextNode(s));as.append(d)});cur=key}
    as.style.opacity=a;[...as.children].forEach((d,i)=>{const on=ans<0||i==ans;d.className=ans<0?'':on?'ok':'no';d.style.transform=`translateY(${(1-Math.min(1,a*1.6-i*.2))*-60}px)`})};
  // 생각할 시간: 1 에서 0 으로 줄어드는 띠
  const tb=el('tbar','position:absolute;left:290px;right:290px;top:150px;height:18px;border-radius:9px;background:rgba(16,32,58,.75);border:4px solid #10203a;opacity:0'),ti=document.createElement('div');ti.style.cssText='height:100%;border-radius:6px;background:#ffd21f;transform-origin:0 0';tb.append(ti);
  K.timer=(k,a=1)=>{tb.style.opacity=k>0?a:0;ti.style.transform=`scaleX(${Math.max(0,Math.min(1,k))})`;ti.style.background=k<.3?'#ff5a3c':'#ffd21f'};
  K.fx0=(t,look)=>{K.t=t;base=look=='mini'?'saturate(1.22) contrast(1.04)':'';K.film(0,t);K.timer(0);as.style.opacity=0}}
