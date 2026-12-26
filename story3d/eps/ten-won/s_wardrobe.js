import {T,sm,mix,path,back,clamp} from './lib.js';
// 낮의 안방. 남편이 자개장롱을 머리에 이고 부들부들 떤다. 장롱 밑으로 굴러간 십 원짜리 하나
const PI=Math.PI,show=(g,k,s=1)=>{g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*s)};
const on=(a,b,t,w=.35)=>sm(a,a+w,t)*(1-sm(b-w,b,t)),pop=(a,b,t)=>back(a,a+.5,t)*(1-sm(b-.35,b,t));
// 부부: 아내 분홍(쪽머리), 남편 파랑에 모자. 말하는 쪽이 통통 뛴다. go = [시각, 아내 x,z, 남편 x,z, 걸리는 초]
const pair=(K,L,X,W,k=1)=>{const a=K.doll({color:0xe0567a,k}),b=K.doll({color:0x3f77c9,hat:0x274a86,k});K.add(new T.SphereGeometry(.17,12,10),K.std(0x3a2a26,.7),0,1.74,-.2,a);K.add(new T.SphereGeometry(.31,18,12,0,6.3,0,1.5),K.std(0x3a2a26,.7),0,1.54,-.02,a);
  const hop=(w,t)=>{for(let i=0;i<W.length;i++)if(W[i]==w&&t>L(i)&&t<X(i))return Math.abs(Math.sin((t-L(i))*6.5))*.15*sm(L(i),L(i)+.2,t)*(1-sm(X(i)-.25,X(i),t));return 0};
  const go=(P,t,y=0)=>{let i=0;while(i<P.length-1&&t>=P[i+1][0])i++;const A=P[Math.max(0,i-1)],B=P[i],u=i?sm(B[0],B[0]+(B[5]||.9),t):1,f=(x0,z0,x1,z1)=>{const d=Math.hypot(x1-x0,z1-z0);return d>.3&&u>0&&u<1?Math.abs(Math.sin(u*PI*Math.max(2,Math.round(d/2))))*.4:0};
    a.position.set(mix(A[1],B[1],u),y+f(A[1],A[2],B[1],B[2])+hop(1,t)*k,mix(A[2],B[2],u));b.position.set(mix(A[3],B[3],u),y+f(A[3],A[4],B[3],B[4])+hop(2,t)*k,mix(A[4],B[4],u));a.rotation.set(0,0,hop(1,t)*.5);b.rotation.set(0,0,-hop(2,t)*.5)};
  return{a,b,go,hop}};
// 십 원짜리(진짜 도안이 아니라 단순하게): old 누런 큰 것, new 붉은 작은 것, one 하얀 일 원, rust 녹슨 것. 앞은 숫자, 뒤는 탑. 세워 둔 채로 +z 를 본다
const CC={old:['#dba845','#7d5010',0xd6a13c],new:['#d3875c','#73351a',0xcb7a4d],one:['#e8ecf0','#7f8b95',0xdfe4e8],rust:['#9a8a4e','#4b3418',0x8d7d48]},FT={};
const pagoda=(x,c)=>{x.fillStyle=c;const q=(a,b,y,h)=>{x.beginPath();x.moveTo(160-a,y+h);x.lineTo(160+a,y+h);x.lineTo(160+b,y);x.lineTo(160-b,y);x.fill()};q(84,84,240,14);q(66,66,222,18);for(const i of[-54,-18,18,54])x.fillRect(160+i-7,172,14,50);q(80,70,156,16);q(44,40,132,24);q(58,46,118,14);q(28,26,98,20);q(42,28,84,14);x.fillRect(155,44,10,40);x.beginPath();x.arc(160,58,11,0,7);x.fill()};
const face=(K,kind,w,lion)=>FT[kind+w+(lion||'')]||(FT[kind+w+(lion||'')]=K.tex(320,320,(x)=>{const[a,b]=CC[kind];x.fillStyle=a;x.fillRect(0,0,320,320);if(kind=='rust')for(let i=0;i<60;i++){x.globalAlpha=.5;x.fillStyle=['#5f7a4a','#6b4a24','#b09a5a'][i%3];x.beginPath();x.arc((i*83)%320,(i*137)%320,6+i%17,0,7);x.fill()}x.globalAlpha=.6;x.strokeStyle=b;x.lineWidth=8;x.beginPath();x.arc(160,160,142,0,7);x.stroke();x.globalAlpha=1;if(w=='n'){x.fillStyle=b;x.font='800 178px P';x.textAlign='center';x.textBaseline='middle';x.fillText(kind=='one'?'1':'10',160,170)}else{pagoda(x,b);if(lion){x.fillStyle='#fff6d8';x.beginPath();x.arc(160,214,9,0,7);x.fill()}}}));
const coin=(K,kind='old',r=1,p,o={})=>{const g=K.grp(0,0,0,p||K.S),e=o.e??.18,b=K.add(new T.CylinderGeometry(r,r,r*.17,44),K.std(CC[kind][2],.38,{metalness:.35,emissive:CC[kind][2],emissiveIntensity:e}),0,0,0,g);b.rotation.x=PI/2;const rim=K.add(new T.TorusGeometry(r*.965,r*.045,8,44),b.material,0,0,r*.085,g);const r2=K.add(rim.geometry,b.material,0,0,-r*.085,g);
  g.f=[['n',1],['t',-1]].map(([w,s])=>{const tx=face(K,kind,w,o.lion),m=K.add(new T.CircleGeometry(r*.94,40),new T.MeshStandardMaterial({map:tx,roughness:.45,metalness:.2,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:e}),0,0,s*r*.092,g);m.castShadow=false;if(s<0)m.rotation.y=PI;return m});g.r=r;return g};
export default function(K,L,X,DUR){const {S,R}=K;const std=K.std;
  const st=K.stage('room',{sky:'day',w:17,d:11,h:7,wall:'#f6e3b0'});
  const rug=K.cyl(3.9,3.9,.05,std(0xc9563f,1),-.2,0,1.3,S,56);rug.scale.x=1.5;const r2=K.cyl(3.3,3.3,.02,std(0xe7a24e,1),-.2,.05,1.3,S,56);r2.scale.x=1.5;
  // 자개장롱: 오른쪽 아래 모서리를 축으로 기운다
  const PX=3.6,wd=K.grp(PX,0,-3.5),lac=std(0x3a1f1a,.35,{emissive:0x2a120c,emissiveIntensity:.5}),gold=std(0xe0b04a,.3,{metalness:.5,emissive:0x6a4a10,emissiveIntensity:.4});
  const pearl=K.tex(512,820,(x,w,h)=>{x.fillStyle='#3d211b';x.fillRect(0,0,w,h);x.strokeStyle='#d9a94a';x.lineWidth=9;x.strokeRect(22,22,w-44,h-44);const pc=['#f4fbff','#cfeee6','#f6d9ea','#d9e4ff','#fff0cf'];const fl=(a,b,r,n)=>{for(let i=0;i<n;i++){const q=i/n*6.283;x.fillStyle=pc[(i+n)%5];x.beginPath();x.ellipse(a+Math.cos(q)*r,b+Math.sin(q)*r,r*.62,r*.36,q,0,7);x.fill()}x.fillStyle='#ffd76a';x.beginPath();x.arc(a,b,r*.36,0,7);x.fill()};x.strokeStyle='#bfe0cf';x.lineWidth=8;x.beginPath();x.moveTo(110,760);x.bezierCurveTo(300,600,120,440,330,300);x.bezierCurveTo(420,220,300,140,380,90);x.stroke();fl(150,640,46,8);fl(300,500,54,8);fl(190,390,38,7);fl(350,280,50,8);fl(300,140,34,7);fl(390,650,34,7);for(let i=0;i<16;i++){x.fillStyle=pc[i%5];x.save();x.translate(90+(i*97)%340,120+(i*181)%620);x.rotate(i);x.beginPath();x.ellipse(0,0,20,8,0,0,7);x.fill();x.restore()}});
  K.box(6.4,5,2.1,lac,-3.2,.15,0,wd);for(const x of[-6.1,-.3])K.box(.5,.15,1.9,lac,x,0,0,wd);K.box(6.7,.24,2.35,gold,-3.2,5.12,0,wd);for(const s of[-1,1]){const d=K.add(new T.PlaneGeometry(3.0,4.7),new T.MeshStandardMaterial({map:pearl,roughness:.4,emissive:0xffffff,emissiveMap:pearl,emissiveIntensity:.28}),-3.2+s*1.55,2.65,1.07,wd);if(s>0)d.scale.x=-1,d.material.side=T.DoubleSide;const h=K.cyl(.2,.2,.14,gold,-3.2+s*.3,2.6,1.1,wd,20);h.rotation.x=PI/2}
  // 장롱 위의 상자와 보따리
  const bx=K.grp(0,0,0);K.box(1.7,1.0,1.4,std(0xd98a4a,.8),0,0,0,bx);K.box(1.76,.2,1.46,std(0xf2e2c0,.8),0,.8,0,bx);const bn=K.grp(0,0,0);{const s=K.add(new T.SphereGeometry(.85,20,14),std(0xe26aa0,.8),0,.6,0,bn);s.scale.set(1.25,.75,1);for(const i of[-1,1]){const q=K.add(new T.ConeGeometry(.2,.8,8),std(0xffc64a,.8),i*.34,1.35,0,bn);q.rotation.z=i*1.0}}
  // 낮은 서랍장과 화분, 달력
  K.box(2.6,1.7,1.5,std(0x9a6238,.7),-6.6,0,-4.3);for(const y of[.25,.95])K.box(2.3,.55,.1,std(0xb87a48,.6),-6.6,y,-3.52);K.cyl(.45,.34,.7,0x4f86c0,-6.6,1.7,-4.3,S,18);for(let i=0;i<8;i++){const q=K.add(new T.SphereGeometry(.4,10,8),std(0x3f9a56,.8),-6.6+Math.cos(i*2.4)*.38,2.8+i*.13,-4.3+Math.sin(i*2.4)*.38);q.scale.set(.6,1.4,.6);q.rotation.z=Math.cos(i*2.4)*.7}
  const c1=coin(K,'old',.42),gl=K.glow(0xffd76a,2.6,0,0,0,S,0),big=coin(K,'old',1.65),bgl=K.glow(0xffd76a,7.5,0,0,0,S,0);
  // 약봉지
  const md=K.grp(0,0,0);K.rbox(2.1,2.7,.9,.08,std(0xfdfbf4,.8),0,0,0,md);const ms=K.sign('약',1.6,1.5,'#fdfbf4','#1f63b8',220);ms.position.set(0,1.45,.47);md.add(ms);K.box(2.12,.4,.92,std(0x5aa9e6,.7),0,2.35,0,md);for(let i=0;i<5;i++){const q=K.add(new T.CapsuleGeometry(.13,.26,6,10),std(i%2?0xff6a5a:0xffd24a,.4),1.5+(i%3)*.42,.14,.3+i*.2,md);q.rotation.set(0,i*1.3,PI/2)}
  // 값표
  const tg=K.grp(0,0,0),ts=K.sign('10원?',2.3,1.05,'#fff4c8','#c5321c',220);ts.position.z=.05;tg.add(ts);K.box(2.5,1.25,.06,std(0xd8452f,.7),0,-.62,0,tg);
  // 옛날 버스와 찻길, 보도블록과 행인
  const road=K.box(15.6,.05,2.9,std(0x4a4f58,.95),0,.07,.9),ln=[...Array(8)].map((_,i)=>K.box(1,.02,.12,0xfff2c0,-6.6+i*1.9,.125,.9));const bus=K.bus({color:0xd8783a,old:true});const bs=K.sign('시내버스',2.6,.62,'#fff4d6','#7a3414',140);bs.position.set(0,1.5,1.3);bus.add(bs);
  const wk=K.grp(0,.1,1.9);K.box(15.6,.05,3.8,std(0xb9b4a6,.95),0,0,0,wk);for(let i=0;i<15;i++)K.box(.05,.02,3.8,0x8d8778,-7.2+i*1.05,.05,0,wk);for(let i=0;i<3;i++)K.box(15.6,.02,.05,0x8d8778,0,.05,-.95+i*.95,wk);
  const ppl=[...Array(9)].map((_,i)=>K.doll({color:[0x59636e,0x8a6f5a,0x4f7a66,0x7a5a8a,0x9a8a4a,0x46617f][i%6],k:1.1+.1*(i%3)}));
  const dust=K.smoke(14,{color:0xd9ccb4});
  const W=[2,1,2,1,2,1,2,1,2,1],pr=pair(K,L,X,W,1.15);const HX=PX-5.75;
  const POS=[[0,.1,-.7,HX,-2.75],[X(0)-.3,-3.6,.8,-5.2,.4,.75],[L(1)+1.5,-1.6,-.6,-3.6,-.9,1.3],[L(2)-.1,-1.9,1.1,.9,.9,.8],[L(3)-.1,-2.9,1.5,2.9,1.5,.8],[L(5)-.1,-1.0,2.6,1.0,2.6,.8],[X(5)-.5,HX+1.5,-1.75,HX,-2.7,1],[X(6)+.05,-3.4,-1.0,-5.0,-1.0,.9],[L(8)-.3,-4.6,-1.4,4.6,-.6,1],[L(9)-.15,-1.9,.5,2.6,.2,1]];
  const cam=[[0,-.4,1.9,6.9,-.1,1.95,-3],[2.2,-.9,2.0,7.7,.3,2.0,-3],[X(0),-.6,2.5,8.6,.4,1.7,-2.4],[L(1)+1.2,1.6,2.6,8.6,.2,1.1,-.6],[X(1),.9,1.7,5.4,.6,.15,-2.6],[L(2)+1,.4,2.6,8.4,.3,1.35,0],[X(2),.7,2.5,7.6,.5,1.35,0],[L(3)+1.2,.0,2.7,8.8,0,1.9,.6],[X(4),.3,2.5,8.2,0,1.9,.6],[L(5)+1,0,2.3,8.8,0,1.25,2],[X(5)-.6,0,2.5,8.6,-.4,1.6,1],[L(6)+.6,-1.0,2.0,6.4,-.4,1.8,-2.4],[X(6),-.6,2.2,7.2,-.2,1.3,-1],[L(7)+1.3,-3.0,3.2,9.4,-1.2,1.1,.4],[X(7),2.6,3.2,9.6,1.4,1.1,.4],[L(8)+.7,.2,1.7,7.8,0,.85,1.2],[X(8),-.4,1.5,7.2,0,.85,1.2],[L(9)+1.4,-.5,2.6,7.6,-.3,1.7,1.4],[X(9),-.2,2.8,7.0,-.2,2.2,1.4],[DUR,0,3.0,5.2,0,2.9,1.4]];
  const top=(u,o)=>{const a=wd.rotation.z,x=-6.4+u,y=5.36;return[PX+Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y]};
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),46);st.up(t);K.hud('','',0);K.note('',0);pr.go(POS,t,.05);
    // 들고, 내려놓고, 다시 든다
    const up1=1-sm(X(0)+.12,X(0)+.5,t),up2=back(L(6)-.05,L(6)+.6,t)*(1-sm(X(6)-.05,X(6)+.4,t));const a=-(.40*up1+.43*up2);wd.rotation.z=a+(up1+up2>.02?.012*Math.sin(t*31)+.018*Math.sin(t*7):0)*Math.min(1,up1+up2);
    // 아내는 엎드려 밑을 본다
    if(t<X(0)+.2){const q=1-sm(X(0)-.3,X(0)+.1,t);pr.a.rotation.x=-PI/2*.96*q;pr.a.position.y=.05+.42*q+pr.hop(1,t);pr.a.position.z+=1.3*q;pr.a.rotation.z=.12*Math.sin(t*5)*q;pr.b.position.x+=.03*Math.sin(t*33)*q;if(t<X(0)-.3)pr.b.position.y=.05;pr.b.rotation.z=.05*Math.sin(t*9)*q}
    if(up2>.3){pr.b.position.y=.05;pr.b.position.x+=.03*Math.sin(t*33)}
    // 상자와 보따리가 미끄러져 떨어진다
    const slide=(g,u0,s,f,rx,z)=>{const k=sm(s,f,t);const u=mix(u0,6.6,k*k);const[x,y]=top(u);const d=clamp((t-f)/.5);if(d<=0){g.position.set(x,y,-3.5+z);g.rotation.z=wd.rotation.z}else{const bn=d<1?mix(y,.02,d*d):.02+.35*Math.abs(Math.sin((t-f-.5)*9))*(1-sm(f+.5,f+1.1,t));g.position.set(mix(x,rx,d),bn,mix(-3.5+z,-2.0+z,d));g.rotation.z=mix(wd.rotation.z,-6.28,d)}g.visible=t<L(3)-.2||false;if(t>L(3)-.7&&t<L(3)-.2)g.scale.setScalar(Math.max(.01,1-sm(L(3)-.7,L(3)-.25,t)))};
    slide(bx,2.6,.15,1.15,6.7,.6);slide(bn,.9,1.3,2.6,6.4,2.4);
    // 굴러가는 십 원
    c1.visible=false;gl.material.opacity=0;const roll=(P,t0,t1,r)=>{const q=path(P.map((p,i)=>[t0+(t1-t0)*i/(P.length-1),...p]),t),q2=path(P.map((p,i)=>[t0+(t1-t0)*i/(P.length-1),...p]),t+.05);c1.visible=true;c1.position.set(q[0],.07+.42,q[1]);c1.rotation.set(0,Math.atan2(-(q2[1]-q[1]),q2[0]-q[0]+1e-4),0);c1.children.forEach(()=>{});c1.rotateZ(-(t-t0)*7);gl.position.copy(c1.position);gl.material.opacity=.4};
    if(t>L(1)-.1&&t<X(1)-.1)roll([[5.6,3.6],[3.2,2.7],[.2,2.2],[-1.6,.9],[-.6,-.9],[.7,-2.3],[1.5,-3.9]],L(1),X(1)-.2);
    else if(t>L(6)+.7&&t<L(7)+.4){roll([[.6,-3.4],[.9,-1.8],[.5,-.4],[.2,.8],[.2,1.2]],L(6)+.7,X(6)+.1);if(t>X(6)+.1){c1.position.set(.2,.49,1.2);c1.rotation.set(0,(t-X(6))*5,0)}}
    dust(t,.2,.2,-2.2,{rise:1.5,size:2.2,wind:0,spread:2.2,speed:.7,a:.3*on(L(6)+.3,X(6)+.5,t)+.4*on(X(0)+.35,X(0)+1.3,t)});
    // 약봉지
    const m=pop(L(2)+1.6,L(3)-.1,t);show(md,m);md.position.set(3.6,.05+3*(1-sm(L(2)+1.55,L(2)+1.9,t)),.7);md.rotation.y=-.3;
    if(t>L(2)&&t<L(3)){const q=on(L(2)+.7,L(3),t);pr.b.rotation.z=-.55*q+.05*Math.sin(t*9)*q}
    // 커다란 십 원과 값표
    const bk=back(L(3)-.1,L(3)+.7,t)*(1-sm(L(5)+.7,L(5)+1.2,t)),gk=sm(L(9)+.3,L(9)+2.2,t);big.visible=bk>.01||gk>0;
    if(gk>0){const s=mix(.26,1.05,back(L(9)+1.2,L(9)+2.6,t));big.scale.setScalar(s*(1+.5*sm(X(9),DUR,t)));big.position.set(mix(0,0,gk),mix(.2,3.2,gk),1.5);big.rotation.set(-PI/2*(1-gk),6.283*sm(L(9)+.3,L(9)+2.6,t)+.45*Math.sin((t-L(9)-2.6)*1.5)*sm(L(9)+2.4,L(9)+3,t),0)}else{big.scale.setScalar(Math.max(.01,bk));big.position.set(0,2.5+.1*Math.sin(t*2),.4);big.rotation.set(0,.7*Math.sin((t-L(3))*1.25),0)}
    bgl.position.copy(big.position);bgl.position.z-=.6;bgl.material.opacity=.4*Math.max(clamp(bk),gk);
    const tk=back(L(4)+.35,L(4)+.85,t),fall=sm(L(5)+.12,L(5)+.75,t);show(tg,tk*(fall<1?1:0));tg.position.set(2.05,3.55-3.6*fall*fall,1.5);tg.rotation.z=-.12+.08*Math.sin(t*4)-1.6*fall;
    // 버스
    const bk2=pop(L(7)+.3,X(7)+.22,t);road.visible=t>L(7)-.1&&t<L(8)-.25;ln.forEach(q=>q.visible=road.visible);show(bus,bk2,.62);const bx2=mix(-5.2,5.0,sm(L(7)+1.1,X(7)+.2,t));bus.position.set(bx2,.12+.03*Math.abs(Math.sin(t*11)),.9);
    if(bk2>.3){const y=.12+3.25*.62;[[pr.a,-.6,L(7)+.35],[pr.b,.8,L(7)+.6]].forEach(([d,x,s])=>{const v=sm(s,s+.6,t)*(1-sm(X(7)-.1,X(7)+.4,t));d.position.set(mix(d.position.x,bx2+x,v),d.position.y+(y)*v+Math.sin(v*PI)*.8,mix(d.position.z,.9,v))})}
    if(t>L(7)+.35&&t<L(7)+1.2){const v=sm(L(7)+.35,L(7)+1.1,t);c1.visible=v<.98;c1.position.set(mix(.2,-2.8,v),.49+Math.sin(v*PI)*2.2+1.0*v,mix(1.2,1.9,v));c1.rotation.set(0,t*9,0)}
    // 그냥 지나가는 사람들
    const wkk=t>L(8)-.25&&t<DUR;wk.visible=wkk;const ly=t>L(8)-.25&&t<L(9)+.3;if(ly){c1.visible=true;c1.scale.setScalar(1.25);c1.position.set(0,.2+2.5*Math.pow(1-sm(L(8)-.25,L(8)+.1,t),2),2.6);c1.rotation.set(-PI/2+.0,0,.4);gl.position.set(0,.4,2.6);gl.material.opacity=.45+.25*Math.sin(t*5)}else c1.scale.setScalar(1);
    ppl.forEach((d,i)=>{const s=i%2?-1:1,q=(t-L(8)+.5-i*.32)/3.0;d.visible=q>0&&q<1&&t<L(9)+.6;d.position.set(s*mix(-8,8,q),.12+.16*Math.abs(Math.sin(t*7+i)),[.8,1.45,-.1,.4,1.2][i%5]);d.rotation.y=s>0?0:PI;d.rotation.z=.06*Math.sin(t*7+i)})}}
export const cues=(L,X,DUR)=>[[.05,'clang',.16],[.3,'rise',.12,1,120,260],[1.62,'thud',.45,75,.4],[3.1,'thud',.3,110,.4],[X(0)+.42,'thud',.5,55,.6],...[...Array(9)].map((_,i)=>[L(1)+.2+i*.36,'coin',.12+.01*i]),[L(2)+1.9,'thud',.3,130,.3],[L(3),'rise',.12,.7,300,900],[L(3)+.6,'bell',.16,880,1.4],[L(4)+.4,'pop',.25,520],[L(5)+.05,'horn',.16,150,.6],[L(5)+.7,'clang',.12],[L(6),'rise',.14,.7,110,260],[L(6)+.9,'coin',.25],[X(6)+.3,'thud',.42,60,.5],[L(7)+.35,'pop',.25,360],[L(7)+1.05,'coin',.25],[L(7)+1.3,'horn',.12,330,.5],[L(7)+1.2,'wind',.05,5,180,.4,.8],...[...Array(8)].map((_,i)=>[L(8)-.1+i*.45,'tick',.16]),[L(8)+.05,'coin',.2],[L(9)+.4,'coin',.25],[L(9)+1.3,'rise',.12,1.2,300,1000],[L(9)+2.5,'bell',.16,988,2]];
