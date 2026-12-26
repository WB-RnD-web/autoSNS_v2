import {T,sm,mix,path,back,clamp} from './lib.js';
// 눈 덮인 저녁 마을. 왼쪽은 새로 지은 집, 오른쪽은 틈 벌어진 오래된 집. 텔레비전과 마을 스피커가 저마다 떠들고, 두 집은 보온병과 양은 냄비가 된다
const PI=Math.PI,show=(g,k,s=1)=>{g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*s)};
const on=(a,b,t,w=.35)=>sm(a,a+w,t)*(1-sm(b-w,b,t)),pop=(a,b,t)=>back(a,a+.5,t)*(1-sm(b-.35,b,t));
// 부부: 아내 분홍(쪽머리), 남편 파랑에 모자. 말하는 쪽이 통통 뛴다
const pair=(K,L,X,W,k=1)=>{const a=K.doll({color:0xe0567a,k}),b=K.doll({color:0x3f77c9,hat:0x274a86,k});K.add(new T.SphereGeometry(.17,12,10),K.std(0x3a2a26,.7),0,1.74,-.2,a);K.add(new T.SphereGeometry(.31,18,12,0,6.3,0,1.5),K.std(0x3a2a26,.7),0,1.54,-.02,a);
  const hop=(w,t)=>{for(let i=0;i<W.length;i++)if(W[i]==w&&t>L(i)&&t<X(i))return Math.abs(Math.sin((t-L(i))*6.5))*.15*sm(L(i),L(i)+.2,t)*(1-sm(X(i)-.25,X(i),t));return 0};
  // 자리: [시각, 아내 x,z, 남편 x,z, 걸리는 초]. 다음 자리로 콩콩 뛰어간다
  const go=(P,t,y=0)=>{let i=0;while(i<P.length-1&&t>=P[i+1][0])i++;const A=P[Math.max(0,i-1)],B=P[i],u=i?sm(B[0],B[0]+(B[5]||.9),t):1,f=(x0,z0,x1,z1)=>{const d=Math.hypot(x1-x0,z1-z0);return d>.3&&u>0&&u<1?Math.abs(Math.sin(u*PI*Math.max(2,Math.round(d/2))))*.45:0};
    a.position.set(mix(A[1],B[1],u),y+f(A[1],A[2],B[1],B[2])+hop(1,t)*k,mix(A[2],B[2],u));b.position.set(mix(A[3],B[3],u),y+f(A[3],A[4],B[3],B[4])+hop(2,t)*k,mix(A[4],B[4],u));a.rotation.set(0,0,hop(1,t)*.5);b.rotation.set(0,0,-hop(2,t)*.5)};
  return{a,b,go,hop}};
// 벽에 거는 커다란 온도조절기: 숫자, 위아래 단추, 둥근 '외출' 단추
const thermo=(K,p)=>{const g=K.grp(0,0,0,p||K.S);K.rbox(5.6,3.5,.36,.16,K.std(0xf6f5ee,.5),0,0,0,g);K.rbox(5.76,3.66,.2,.1,K.std(0xb9c4c8,.6),0,-.08,-.12,g);K.rbox(2.6,1.62,.1,.05,K.std(0x15262e,.35),-1.35,1.55,.16,g);g.n={};
  for(const v of[19,20,21,22]){const s=K.sign(v+'도',2.36,1.36,'#15262e','#9dffb8',240);s.position.set(-1.35,2.36,.225);g.add(s);g.n[v]=s}g.num=v=>{for(const k in g.n)g.n[k].visible=k==v};
  g.ar=[1,-1].map((s,i)=>{const m=K.std(i?0x4f9be0:0xf0653a,.5,{emissive:i?0x1c4f86:0x8a2a10,emissiveIntensity:.3}),q=K.add(new T.CylinderGeometry(.42,.42,.16,3),m,-1.95+i*1.2,.82,.24,g);q.rotation.set(PI/2,s>0?PI:0,0);q.m=m;return q});
  const b=g.btn=K.grp(1.45,1.75,.18,g),rm=K.std(0xaab6bb,.5);const r=K.add(new T.TorusGeometry(1.14,.1,10,44),rm,0,0,.02,b);g.cap=K.grp(0,0,0,b);g.bm=new T.MeshStandardMaterial({color:0xffffff,roughness:.45,emissive:0xff6a1a,emissiveIntensity:0});const c=K.add(new T.CylinderGeometry(1.04,1.08,.5,40),g.bm,0,0,.2,g.cap);c.rotation.x=PI/2;
  const tx=K.tex(512,512,(x,w,h)=>{x.fillStyle='#fffdf6';x.fillRect(0,0,w,h);x.strokeStyle='#d8452f';x.lineWidth=16;x.beginPath();x.arc(256,256,226,0,7);x.stroke();x.fillStyle='#c5321c';x.textAlign='center';x.textBaseline='middle';x.font='800 190px P';x.fillText('외출',256,272)});g.fm=new T.MeshStandardMaterial({map:tx,roughness:.5,emissiveMap:tx,emissive:0xff8a2a,emissiveIntensity:0});const f=K.add(new T.CircleGeometry(1.02,44),g.fm,0,0,.452,g.cap);f.castShadow=false;g.gl=K.glow(0xff8a2a,4.6,0,0,.6,b,0);
  g.on=(k,push=0)=>{g.cap.position.z=-.3*push;g.fm.emissiveIntensity=.75*k;g.bm.emissiveIntensity=.7*k;g.gl.material.opacity=.55*k};g.num(20);g.on(0);return g};
// 보일러: 하얀 통에 둥근 불 창, 밑으로 구리 관
const boiler=(K,p)=>{const g=K.grp(0,0,0,p||K.S);K.rbox(3.2,4.4,1.7,.2,K.std(0xf4f6f8,.4),0,0,0,g);K.rbox(3.3,.34,1.8,.1,K.std(0x9fb0ba,.5),0,3.5,0,g);const cu=K.std(0xc77a3f,.35,{metalness:.45,emissive:0x4a2208,emissiveIntensity:.4});for(const x of[-.8,.8])K.cyl(.2,.2,1.6,cu,x,-1.6,.1,g,14);K.cyl(.32,.32,1.8,K.std(0xc9d2d8,.4,{metalness:.4}),0,4.3,-.1,g,16);
  const w=K.add(new T.CylinderGeometry(1.02,1.02,.12,36),K.std(0x2a1a18,.6),0,1.95,.85,g);w.rotation.x=PI/2;const r=K.add(new T.TorusGeometry(1.02,.12,10,40),K.std(0x8d9aa3,.4,{metalness:.4}),0,1.95,.9,g);
  g.fl=[[0,1.5,.46,0xff7a22],[-.42,1.0,.32,0xff8f2a],[.42,1.05,.32,0xff8f2a],[0,.86,.26,0xffe07a],[-.2,.6,.18,0xffe07a],[.24,.62,.18,0xffe07a]].map(([x,h,rr,c],i)=>{const m=new T.Mesh(new T.ConeGeometry(rr,h,14),new T.MeshBasicMaterial({color:c}));m.geometry.translate(0,h/2,0);m.position.set(x,1.12,.95+(i>2?.06:0));g.add(m);return m});g.gl=K.glow(0xff7a2a,5,0,1.9,1.2,g,0);
  g.fire=(t,k)=>{g.fl.forEach((m,i)=>{m.visible=k>.02;m.scale.set(.6+.4*Math.min(1,k),Math.max(.01,k*(.82+.2*Math.sin(t*13+i*2.1))),.4)});g.gl.material.opacity=.6*Math.min(1,k)*(.9+.1*Math.sin(t*17))};return g};
// 금화 한 줄
const stack=(K,n,p)=>{const g=K.grp(0,0,0,p||K.S);g.c=[...Array(n)].map((_,i)=>{const m=K.add(new T.CylinderGeometry(.62,.62,.2,26),K.coinM,.05*Math.sin(i*2.3),.1+i*.22,.05*Math.cos(i*3.1),g);return m});return g};
export default function(K,L,X,DUR){const {S,R}=K;const std=K.std;
  K.ground(700,['#eaf1f8','#dbe6f0','#f6fafd'],50,'#e2ebf4');K.hills(20,170,330,26,70,0xc9d8e6);K.clouds(12,420,110,60,70,.8);
  K.pine(120,i=>{const a=i*2.4,d=34+R()*90,z=-Math.abs(Math.sin(a)*d)-12;return[Math.cos(a)*d*1.5,z,6+R()*7]},0x4f7f6a);const PC=[...Array(26)].map((_,i)=>[(i-13)*7+R()*4,-20-R()*16]);
  for(const [x,z] of[[-34,-16],[34,-18],[-48,-30],[20,-34],[-14,-36]]){const g=K.house({x,z,w:9,d:7,h:4.4,rh:2.8,roof:0xf2f7fb,wall:0xe9dcc4,ry:x*-.012});g.wm.emissiveIntensity=1}
  const HX=10,Q=K.fall(300,[90,36,60],new T.SphereGeometry(.13,8,6),new T.MeshBasicMaterial({color:0xffffff}));
  // 새집: 두툼한 벽, 꼭 닫힌 창
  const nw=K.house({x:-HX,z:-2,w:11,d:8,h:6,rh:3.4,wall:0xfaf6ec,roof:0x3f6fa8,door:0x2f5f8f});K.box(12.2,.3,9.2,std(0xffffff,.9),0,6.0,0,nw);
  // 오래된 집: 기운 벽, 널빤지로 때운 자리, 벌어진 틈으로 주황 온기
  const od=K.house({x:HX,z:-2,w:11,d:8,h:5.4,rh:3.0,wall:0xd6c29a,roof:0x6a5a4c,door:0x6b4a2c}),owm=od.children[0].material;
  const gapM=new T.MeshBasicMaterial({color:0xff7a22});const gp=[[-3.1,4.75,2.9,.16,.05],[3.2,4.7,2.6,.14,-.06],[-1.1,1.9,.12,2.6,.05],[1.05,1.6,.13,2.4,-.07],[4.7,2.2,.13,2.4,.1],[-4.9,2.0,.14,2.2,-.12]].map(([x,y,w,h,r])=>{const q=K.box(w,h,.1,gapM,x,y-h/2+.2,4.06,od);q.rotation.z=r;q.castShadow=false;return q});
  for(const [x,y,w,r] of[[-4.4,.9,2.0,.3],[4.3,3.9,1.8,-.35],[2.0,.5,1.6,.15]]){const q=K.box(w,.4,.14,std(0x9a7248,.9),x,y,4.12,od);q.rotation.z=r}const tl=[...Array(7)].map((_,i)=>{const q=K.box(1.2,.16,.9,std(0x7d6a58,.8),-4+i*1.3,0,0,od);return q});
  // 우리 집 창: 커튼이 춤춘다
  const wi=K.grp(-3.1,1.25,4.2,od);K.box(3.5,3.0,.16,std(0x6b4a2c,.8),0,-.15,0,wi);K.box(3.0,2.5,.18,new T.MeshBasicMaterial({color:0xffcf7a}),0,.1,.01,wi).castShadow=false;const sash=K.grp(0,.1,.16,wi);K.box(1.5,2.5,.06,std(0xbfe0ff,.2,{transparent:true,opacity:.45,emissive:0x9fc8ff,emissiveIntensity:.3}),0,0,0,sash);for(const s of[-1,1])K.box(.12,2.5,.1,0x6b4a2c,s*.72,0,.02,sash);for(const y of[0,2.4])K.box(1.5,.12,.1,0x6b4a2c,0,y,.02,sash);K.box(1.5,2.5,.06,std(0xbfe0ff,.2,{transparent:true,opacity:.35}),.75,.1,.1,wi);
  const cg=[-1,1].map(s=>{const g=new T.PlaneGeometry(1.6,2.7,14,12);g.translate(s*.8,-1.35,0);const m=new T.Mesh(g,std(0xe8566a,.9,{side:T.DoubleSide,emissive:0x7a1f2c,emissiveIntensity:.5}));m.position.set(-s*1.7,2.75,.32);wi.add(m);m.b=g.attributes.position.array.slice();m.s=s;return m});K.cyl(.06,.06,3.9,0x8a6238,0,2.75,.32,wi,8).rotation.z=PI/2;wi.children[wi.children.length-1].position.x=1.95;
  // 지붕 위 외출 단추
  const mk=(g,y)=>{const b=K.grp(0,y,4.75,g);const tx=K.tex(512,512,(x,w,h)=>{x.fillStyle='#fffdf6';x.fillRect(0,0,w,h);x.strokeStyle='#d8452f';x.lineWidth=18;x.beginPath();x.arc(256,256,224,0,7);x.stroke();x.fillStyle='#c5321c';x.textAlign='center';x.textBaseline='middle';x.font='800 190px P';x.fillText('외출',256,272)});const r=K.cyl(1.9,1.9,.5,std(0xaab6bb,.5),0,0,0,b,40);r.rotation.x=PI/2;b.m=new T.MeshStandardMaterial({map:tx,emissiveMap:tx,emissive:0xff8a2a,emissiveIntensity:0,roughness:.5});const c=K.add(new T.CircleGeometry(1.72,40),b.m,0,0,.52,b);b.gl=K.glow(0xff8a2a,8,0,0,.8,b,0);b.on=k=>{b.m.emissiveIntensity=.8*k;b.gl.material.opacity=.6*k};return b};
  const b1=mk(nw,7.5),b2=mk(od,6.9);
  // 떠드는 것들: 텔레비전 둘, 마을 스피커
  const tvs=[[-3.2,3.4,1.5,.15],[4.2,3.0,1.5,-.2]].map(([x,z,k,ry],i)=>{const g=K.tv({x,z,k,ry:ry});g.sg=(i?['필요 없다']:['22도','21도','20도']).map(s=>{const q=K.sign(s,1.9,1.5,i?'#7a2f8a':'#1f4f86','#ffffff',220);q.position.set(-.35,1.6,.965);g.add(q);return q});return g});
  const sp=K.grp(-3.4,0,-5.5);K.cyl(.2,.28,10.5,0x8f8a80,0,0,0,sp,10);const hn=[-1,1].map(s=>{const g=K.grp(s*.5,10.2,.4,sp);const h=K.add(new T.CylinderGeometry(1.35,.3,2.0,24,1,true),std(0xe8ecef,.5,{side:T.DoubleSide,metalness:.2}),0,0,1.0,g);h.rotation.x=PI/2;const c=K.add(new T.SphereGeometry(.42,14,10),std(0xd8452f,.5),0,0,.7,g);g.rotation.y=s*.45;g.rotation.x=.18;return g});
  const rg=[...Array(9)].map((_,i)=>{const m=new T.Mesh(new T.TorusGeometry(1,.07,8,40),new T.MeshBasicMaterial({color:[0xffe08a,0x9fe0ff,0xffa0d0][i/3|0],transparent:true,depthWrite:false}));S.add(m);return m});
  // 바람, 온기, 굴뚝
  const wn=[...Array(18)].map((_,i)=>{const m=new T.Mesh(new T.BoxGeometry(3+R()*3,.07,.07),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));m.q=[R(),1+R()*7,-1+R()*7,.7+R()*.6];S.add(m);return m});
  const ht=[[-3.1,4.9,1],[3.2,4.9,1],[-1.1,3,1],[4.9,3.2,1]].map(([x,y])=>{const f=K.smoke(9,{color:0xff9a4a,add:true});return(t,a)=>f(t,HX+x,y,2.6,{rise:3.4,size:2.6,wind:6,spread:.8,speed:.42,a:a*.42})});const s1=K.smoke(10,{color:0xf2f5f8}),s2=K.smoke(14,{color:0xffffff});
  // 보일러 둘과 금화 두 줄
  const st1=stack(K,24),st2=stack(K,18);st1.position.set(6.4,0,5.2);st2.position.set(13.2,0,5.2);for(const s of[st1,st2])s.scale.setScalar(1.25);const bb=boiler(K);bb.position.set(9.8,1.6,4.2);const bs=.95;
  const fs=[...Array(8)].map(()=>K.add(new T.CylinderGeometry(.5,.5,.16,20),K.coinM));
  // 보온병
  const tm=K.grp(-HX,0,-1);{const r=std(0xd8372c,.35,{metalness:.2,emissive:0x5a0f0a,emissiveIntensity:.3}),sv=std(0xd9dee3,.25,{metalness:.5});K.cyl(3.0,3.0,8.0,r,0,.5,0,tm,44);K.cyl(3.08,3.08,.5,sv,0,0,0,tm,44);K.cyl(3.08,3.08,.5,sv,0,8.3,0,tm,44);K.cyl(2.0,3.0,1.0,r,0,8.7,0,tm,44);K.cyl(1.7,2.0,2.2,sv,0,9.6,0,tm,40);for(const y of[2.4,5.6])K.cyl(3.04,3.04,.3,std(0xfff3dc,.6),0,y,0,tm,44);for(let i=0;i<9;i++){const a=i/9*2*PI;K.add(new T.SphereGeometry(.42,12,10),std(0xfff3dc,.6),Math.sin(a)*2.85,4.2,Math.cos(a)*2.85,tm)}const h=K.add(new T.TorusGeometry(1.8,.3,10,24,PI),sv,3.0,4.6,0,tm);h.rotation.z=-PI/2}const tg=K.glow(0xffa040,17,-HX,5,1,S,0);
  // 양은 냄비
  const pt=K.grp(HX,0,-1),ym=std(0xf2c23a,.28,{metalness:.55,emissive:0x7a5200,emissiveIntensity:.55});K.cyl(4.7,4.3,4.4,ym,0,.3,0,pt,48);const rm=K.add(new T.TorusGeometry(4.7,.17,10,48),ym,0,4.7,0,pt);rm.rotation.x=PI/2;for(const s of[-1,1]){const h=K.add(new T.TorusGeometry(.95,.2,10,20),ym,s*5.2,3.7,0,pt);h.rotation.x=PI/2}
  const lid=K.grp(0,0,0);{const d=K.add(new T.SphereGeometry(4.75,40,12,0,2*PI,0,PI/2),ym,0,0,0,lid);d.scale.y=.24;const e=K.add(new T.TorusGeometry(4.72,.16,8,48),ym,0,.02,0,lid);e.rotation.x=PI/2;K.cyl(.5,.35,.6,0x2b2e35,0,1.1,0,lid,18)}
  // 신혼 방 연탄 하나
  const ca=K.coal(0,0,0,S,.95);const cgw=K.glow(0xff6a1a,4,0,1.4,0,S,0),lt=new T.PointLight(0xffb060,0,34,1.3);lt.position.set(HX-2,5,8);S.add(lt);const pl=new T.PointLight(0xffd9a0,0,26,1.3);S.add(pl);
  const pr=pair(K,L,X,[2,1,2,1,1,2,1,2,1,2,1,2,1],1.45);
  const POS=[[0,-.9,7.4,1.0,7.4],[L(4)+.1,3.4,8.2,1.0,7.4,.9],[L(5)-.2,3.4,8.2,17.2,6.2,1.3],[L(7)-.3,3.6,7.2,-4.6,6.6,1.4],[L(9)+.2,1.2,7.2,-1.4,7.2,1.1],[L(10)-.4,10.0,5.4,12.6,5.4,1.3],[L(12)-.4,9.0,7.8,12.2,7.8,.8]];
  const cam=[[0,-2.0,4.2,15.5,-2.6,3.0,3],[X(0)-.8,.4,4.8,18.5,-1.6,2.5,2],[L(1)+1.4,-2.0,6.4,25,-5.6,5.6,-2],[X(1)-.3,-3.4,6.6,24,-6.6,5.4,-2],[L(2)+1.6,2.8,4.6,18.5,2.0,2.7,2],[X(2),3.4,5.6,20.5,1.0,3.0,1],[L(3)+1.6,.4,9.4,31,0,4.6,0],[X(3),-.6,9.0,29.5,0,4.6,0],[L(4)+1.6,8.0,5.4,18.6,HX-.4,3.6,0],[X(4),12.0,5.2,19.4,HX,3.8,0],[L(5)+1.4,13.4,5.8,20,HX+.4,3.7,0],[X(5),12.6,6.4,21,HX,3.6,0],[L(6)+1.6,10.2,5.4,17.6,9.8,2.7,4],[X(6),8.6,5.0,18.4,9.6,3.0,4],[L(7)+1.5,-4.6,6.4,25.5,-6.8,4.1,-1],[X(7)-.5,-3.2,6.4,26,-5.6,4.1,-1],[L(8)+2.0,5.8,7.4,25.5,6.8,3.7,-1],[X(8)+.2,5.0,7.4,26,6.0,3.7,-1],[L(9)+1.3,0,9.8,34,0,4.4,0],[X(9)+.3,1.0,9.2,32,.6,4.3,0],[L(10)+1.0,8.0,4.6,12.0,7.1,2.55,2],[X(10)+.3,8.6,4.2,11.2,7.2,2.5,2],[L(11)+1.0,11.8,7.6,21.5,HX,4.8,0],[X(11)+.3,12.2,7.6,22,HX,4.6,0],[L(12)+1.6,11.6,4.6,18.6,10.6,1.9,5],[DUR,10.9,3.6,14.6,10.6,1.05,7.4]];
  const cw=new T.Color(0xd6c29a),cc=new T.Color(0x86b4e8);
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.sched([[0,'day'],[L(4)-1.2,'dusk',2.6],[L(11)-.6,'night',3]],t,3,90,420,34,0,0,0);K.hud('','',0);K.note('',0);Q(t,.12,0,0,0,.9);
    pr.go(POS,t);
    // 셋이서 떠든다
    const all=on(L(3)-.1,X(3)+.5,t),tk=[on(L(0)-.6,X(0),t)+all,on(L(1),X(1),t)+all,on(L(2),X(2),t)+all].map(v=>Math.min(1,v)),gone=1-sm(L(4)-.1,L(4)+.6,t);
    tvs.forEach((g,i)=>{const k=(i?back(L(2)-.25,L(2)+.35,t):back(-.4,.35,t))*gone,s=tk[i?2:0];show(g,k,1.5*(1+.06*s*Math.abs(Math.sin(t*11))));g.position.y=.35*s*Math.abs(Math.sin(t*8+i));g.rotation.z=.07*s*Math.sin(t*15+i);g.sg.forEach((q,j)=>q.visible=i?true:j==(t<L(0)+3.6?0:t<L(0)+5?1:2))});
    show(sp,back(L(1)-.35,L(1)+.3,t)*(1-sm(L(4)-.1,L(4)+.6,t)));hn.forEach((h,i)=>{h.scale.setScalar(1+.12*tk[1]*Math.abs(Math.sin(t*12+i)));h.rotation.z=.1*tk[1]*Math.sin(t*17+i)});
    rg.forEach((m,i)=>{const w=i/3|0,s=tk[w]*gone,u=(t*.9+(i%3)/3)%1,o=[[-3.2,3.6,5.2],[-3.4,10.2,-2.6],[4.2,3.6,4.8]][w];m.visible=s>.02;m.position.set(o[0],o[1],o[2]+u*2.6);m.scale.setScalar(1.4+u*3.4);m.material.opacity=.75*s*(1-u)});
    if(all>0){pr.a.rotation.y=Math.sin(t*5)*.8*all;pr.b.rotation.y=-Math.sin(t*5+1)*.8*all}else{pr.a.rotation.y=pr.b.rotation.y=0}
    // 단추
    const o1=sm(L(1)+1.6,L(1)+2,t)*(1-sm(L(2)+1.2,L(2)+1.5,t));b1.on(o1);show(b1,back(L(1)+.9,L(1)+1.5,t)*(1-sm(L(4),L(4)+.5,t)));b1.rotation.z=.25*on(L(2)+1.2,L(2)+2.4,t,.2)*Math.sin(t*20);
    const o2=sm(X(4)-1.5,X(4)-1.1,t);b2.on(o2);show(b2,back(L(4)+2.4,L(4)+3,t)*(1-sm(L(5)-.2,L(5)+.3,t)));
    // 오래된 집의 새는 온기
    const lk=sm(L(4)+.4,L(4)+1.4,t)*(1-sm(X(4)-1.3,X(4)-.4,t))+sm(L(6)+.4,L(6)+1.2,t)*(1-sm(L(7)-.3,L(7)+.2,t))+sm(L(10)-.5,L(10)+.4,t)*(1-.6*sm(L(12),L(12)+1,t)),cold=sm(X(4)-1.2,L(5)+.2,t)*(1-sm(L(5)+1.6,X(5)+.3,t));
    ht.forEach((f,i)=>f(t+i*.7,.62*lk*(i<2||t<L(10)?1:.5)));gapM.color.setHex(0xff7a22).lerp(cc,cold);owm.color.copy(cw).lerp(cc,.85*cold);od.wm.emissiveIntensity=1.1*(1-cold)+.6*on(L(5)+1.6,L(6)+.5,t);nw.wm.emissiveIntensity=.9;od.rotation.z=.012*Math.sin(t*9)*lk;tl.forEach((q,i)=>{const s=-4+i*1.3,y=5.4+3.0*(1-Math.abs(s)/6);q.position.set(s,y+.08+.22*lk*Math.abs(Math.sin(t*10+i*1.7)),3.6);q.rotation.z=(s<0?1:-1)*.46});
    const w=Math.min(1,on(L(4)+.1,X(4),t)+on(L(10)-.6,X(10)+.8,t)+.25*on(L(5),X(6),t));wn.forEach((m,i)=>{const u=(t*m.q[3]*.75+m.q[0])%1;m.visible=w>.02;m.position.set(HX-15+u*30,m.q[1],m.q[2]);m.material.opacity=.7*w*Math.sin(u*PI)});
    s1(t,HX+2.7,8.6,-3.2,{rise:8,size:3.4,wind:6,a:.7*(1-cold)*gone+.7*sm(L(9)+1.4,L(9)+2.4,t)});
    // 다시 데우는 불과 금화
    const bk=back(L(5)-.1,L(5)+.5,t)*(1-sm(L(7)-.6,L(7)-.1,t)),pf=on(L(5)+.8,L(7),t);show(bb,bk,bs*(1+.05*pf*Math.sin(t*(t<L(6)?18:9))));bb.position.y=1.6*bs+.06*pf*Math.abs(Math.sin(t*9));bb.fire(t,.35+.85*pf);
    fs.forEach((m,i)=>{const a=L(5)+.9+i*.26,u=sm(a,a+.7,t);m.visible=u>0&&u<1;m.position.set(mix(17,9.8,u),mix(3,3.4,u)+Math.sin(u*PI)*2.4,mix(7,5.4,u));m.rotation.set(t*7+i,0,t*5)});
    const g1=sm(L(6)+.5,X(6)-.3,t),g2=sm(L(6)+.5,L(6)+2.6,t);[[st1,g1,0],[st2,g2,1]].forEach(([s,g,j])=>{s.visible=t>L(6)+.3&&t<L(7);const n=s.c.length,o=sm(L(7)-.6,L(7)-.1,t);s.scale.setScalar(1.25*Math.max(.01,1-o));s.c.forEach((m,i)=>{const v=clamp(g*n*1.02-i);m.visible=v>0;m.position.y=.1+i*.22+(1-v)*1.6})});
    K.lab('a','온종일 틀기',6.4,1.25*24*.22*g1+1.3,5.2,sm(L(6)+1.4,L(6)+1.8,t)*(1-sm(L(7)-.6,L(7)-.2,t)));K.lab('b','외출했다 데우기',13.2,1.25*18*.22*g2+1.3,5.2,sm(L(6)+2.2,L(6)+2.6,t)*(1-sm(L(7)-.6,L(7)-.2,t)));
    // 보온병과 냄비
    const k1=back(L(7)+.25,L(7)+.95,t)*(1-sm(L(9)+1.5,L(9)+2.1,t)),k2=back(L(8)+.15,L(8)+.85,t)*(1-sm(L(9)+1.7,L(9)+2.3,t)),h1=1-sm(L(7),L(7)+.4,t)+back(L(9)+1.9,L(9)+2.6,t),h2=1-sm(L(8)-.1,L(8)+.3,t)+back(L(9)+2.1,L(9)+2.8,t);show(tm,k1);tm.rotation.z=.05*Math.sin(t*3)*k1;tm.rotation.y=t*.5;tg.material.opacity=.5*k1;show(pt,k2);show(nw,h1);show(od,h2);
    const lt2=sm(L(11)+.15,L(11)+.75,t),bn=Math.abs(Math.sin((t-L(11)-.75)*7))*Math.exp(-Math.max(0,t-L(11)-.75)*2.4)*1.6*(t>L(11)+.75?1:0),lk2=lt2>0?1-sm(L(12)+.1,L(12)+.7,t):k2;show(lid,lk2);if(lt2>0){lid.position.set(HX,mix(17,7.9,lt2*lt2)+bn,-2);lid.rotation.set(0,0,.3*bn*Math.sin(t*14))}else{const r=on(L(8)+.7,L(9)+1.6,t);lid.position.set(HX,4.75*k2+.55*r*Math.abs(Math.sin(t*12)),-1);lid.rotation.set(.05*r*Math.sin(t*19),0,.09*r*Math.sin(t*15))}
    s2(t,HX,6,-1,{rise:8,size:5,wind:5,spread:2,speed:.4,a:.75*k2});
    // 창과 커튼
    const cl2=sm(L(10)-.1,L(10)+.5,t);sash.position.x=mix(.7,-.75,cl2);const dn=.35+.65*Math.min(1,on(L(9)+2.6,L(12),t));cg.forEach(m=>{const p=m.geometry.attributes.position,b=m.b;for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1],f=-y/2.7;p.array[i*3]=x*(1-.25*f)+m.s*0+f*.55*dn*Math.sin(t*4.2+f*3)+.04*Math.sin(x*14);p.array[i*3+1]=y+f*f*.5*dn*(1+Math.sin(t*5.1+x));p.array[i*3+2]=.1*Math.sin(x*12)+f*dn*(.95+.7*Math.sin(t*5.6+x*2.2+f*2))}p.needsUpdate=true;m.geometry.computeVertexNormals()});
    // 연탄 때던 방에 대면 대궐
    const e=back(L(12)+.5,L(12)+1.1,t);show(ca,e,.95);ca.position.set(10.6,.0,8.2);ca.rotation.y=t*.6;ca.hot(.9*e);cgw.position.set(10.6,1.5,8.2);cgw.material.opacity=.7*Math.max(0,e);lt.intensity=26*sm(L(9)+2,L(10),t);pl.position.set(c[0],c[1]+1,c[2]-3);pl.intensity=9*sm(L(4),L(4)+2,t)}}
export const cues=(L,X,DUR)=>[[.05,'pop',.35,360],[.5,'beep',.12,620],[L(0)+3.6,'beep',.12,560],[L(0)+5,'beep',.12,500],[L(1)-.2,'pop',.3,300],[L(1)+.2,'horn',.1,220,1.2],[L(1)+1.7,'thud',.25,120,.3],[L(2)-.1,'pop',.3,420],[L(2)+1.3,'clang',.12],[L(3)+.1,'horn',.09,200,1.4],[L(3)+.5,'beep',.1,700],[L(3)+1,'beep',.1,560],[L(4)+.1,'wind',.12,X(4)-L(4),520,.6,.8],[X(4)-1.4,'thud',.3,110,.3],[X(4)-1.0,'sad',.1],[L(5)+.8,'whoosh',.22,1.8,100,460],...[0,1,2,3,4].map(i=>[L(5)+1.2+i*.3,'coin',.12]),...[...Array(9)].map((_,i)=>[L(6)+.8+i*.46,'coin',.13]),[L(7)+.4,'pop',.35,240],[L(7)+.6,'whoosh',.12,.6,200,600],[L(8)+.3,'pop',.35,320],...[...Array(6)].map((_,i)=>[L(8)+.9+i*.42,'clang',.07]),[L(9)+2.1,'pop',.25,300],[L(10)-.4,'wind',.1,X(10)-L(10)+1,600,.4,.6],[L(10)+.5,'thud',.22,140,.25],[L(11)+.75,'clang',.4],[L(11)+1.2,'clang',.16],[L(12)+.6,'pop',.3,280],[L(12)+1.4,'bell',.1,523,1.6]];
