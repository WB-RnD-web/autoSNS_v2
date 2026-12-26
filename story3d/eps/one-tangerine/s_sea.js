import {sm,mix,path,back,clamp} from './lib.js';
// ── 요 녀석(모든 장면에서 같은 코드) ── 반지름 1짜리 귤. 주인공만 진한 주황에 잎사귀 하나
const kitG=K=>{const {T,R}=K;const G={};
 const geo=new T.SphereGeometry(1,36,24),P=geo.attributes.position;
 for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const r=Math.hypot(x,z);y=y*.82-Math.sign(y)*.13*Math.exp(-((r/.3)**2));P.setXYZ(i,x,y,z)}
 geo.computeVertexNormals();G.geo=geo;
 const skin=K.tex(512,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=i%3?'rgba(190,90,10,.22)':'rgba(255,255,220,.5)';x.beginPath();x.arc(R()*w,R()*h,.8+R()*1.3,0,7);x.fill()}});
 G.hm=K.std(0xff5c06,.36,{map:skin,emissive:0xff3c00,emissiveIntensity:.2});G.om=K.std(0xff9d2c,.5,{map:skin,emissive:0xff7a10,emissiveIntensity:.08});
 const gr=K.std(0x3f8f34,.7),gd=K.std(0x6f8a3c,.8);G.gr=gr;G.gd=gd;
 const lg=(l=1.9,w=.5,b=.55)=>{const g=new T.PlaneGeometry(1,1,6,12),q=g.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)*2,v=q.getY(i)+.5;const ww=w*Math.pow(Math.sin(Math.PI*Math.min(1,.04+v*.96)),.8);q.setXYZ(i,u*ww,b*Math.sin(v*2)*.9+Math.abs(u)*ww*.35,v*l)}g.computeVertexNormals();return g};G.leafG=lg;
 const lt=K.tex(64,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='rgba(235,255,190,.95)';x.lineWidth=3;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.lineWidth=1.4;x.globalAlpha=.6;for(let i=0;i<8;i++)for(const s of[-1,1]){x.beginPath();x.moveTo(w/2,h-i*15);x.lineTo(w/2+s*30,h-i*15-16);x.stroke()}});
 G.lm=K.std(0x37a02e,.45,{side:T.DoubleSide,map:lt,emissive:0x1f7a18,emissiveIntensity:.22});
 const star=(p,k=1)=>{K.cyl(.17*k,.2*k,.07,gr,0,.64,0,p,10);for(let i=0;i<5;i++){const a=i/5*6.28;const q=K.add(new T.ConeGeometry(.08*k,.26*k,5),gr,Math.cos(a)*.2*k,.69,Math.sin(a)*.2*k,p);q.rotation.set(Math.sin(a)*1.5,0,-Math.cos(a)*1.5)}};
 // hero=true 면 주인공
 G.one=(k,p,hero=false)=>{const g=K.grp(0,0,0,p);g.scale.setScalar(k);g.b=K.add(geo,hero?G.hm:G.om,0,0,0,g);star(g);if(hero){g.leaf=K.grp(0,.72,0,g);const q=K.add(lg(),G.lm,0,0,0,g.leaf);q.rotation.y=.9;g.leaf.q=q}return g};
 // 뭉치
 G.many=(n,f,p)=>K.inst(geo,G.om,n,(o,c,i)=>{f(o,c,i);const v=.9+R()*.16;c.setRGB(v,v*(.93+R()*.1),v)},p);
 return G};
// 귤 상자, 귤 실은 초록 트럭, 귤나무(세 장면이 같이 쓴다)
const kitC=(K,G)=>{const {T,R}=K;const card=K.std(0xd9a766,.9),card2=K.std(0xc28d4c,.9);
 G.box=(w,h,d,col,p)=>{const g=K.grp(0,0,0,p);K.box(w,.12,d,card2,0,0,0,g);for(const s of[-1,1]){K.box(w,h,.12,card,0,0,s*d/2,g);K.box(.12,h,d,card,s*w/2,0,0,g)}K.box(w*.7,h*.42,.04,col,0,h*.3,d/2+.08,g);const t=G.one(h*.17,g,true);t.position.set(0,h*.5,d/2+.12);t.scale.z*=.25;return g};
 G.fill=(b,hole)=>{K.box(2.4,.5,1.8,0xe0851c,0,1.0,0,b);G.many(12,(o,c,k)=>{o.position.set(-.95+(k%4)*.62,1.62,-.6+((k/4)|0)*.6);o.scale.setScalar(hole&&(k==5||k==6)?.01:.33)},b)};
 G.truck=(p,o={})=>{const g=K.truck({kind:'dump',color:0x2d8f5a,load:0xf0ede4},p);for(let i=0;i<8;i++){const b=G.box(2.6,1.7,2,0xffc62e,g);b.scale.setScalar(.68);b.position.set(-3.4+(i%4)*1.55,1.36+(i>3?1.16:0),i>3?-.5:.42);G.fill(b)}
  const hb=G.box(2.6,1.7,2,0xffc62e,g);hb.scale.setScalar(.72);hb.position.set(-1.9,2.52,.42);G.fill(hb,true);const h=G.one(.62,hb,true);h.position.set(0,1.95,.1);h.rotation.set(.2,-.4,0);g.hb=hb;g.hero=h;return g};
 const dk=K.std(0x2f6b33,1,{flatShading:true,emissive:0x16401a,emissiveIntensity:.5}),lm=K.std(0x3f8f38,.6,{side:T.DoubleSide,emissive:0x1f5a1c,emissiveIntensity:.4}),bark=K.std(0x6b5138,1),lf=G.leafG(.62,.17,.14);
 G.tree=(p,x,y,z,s,n=300,fr=30)=>{const g=K.grp(x,y,z,p);g.scale.setScalar(s);K.cyl(.22,.42,2.2,bark,0,0,0,g,9);for(const[a,b,c,k]of[[0,0,0,1],[-1.1,.4,.2,.72],[1.1,.3,.2,.74],[.1,1,0,.7]])K.add(new T.IcosahedronGeometry(1.7*k,2),dk,a,3.3+b,c,g);const on=()=>{const a=R()*6.28,u=R()*1.6-.75,q=Math.sqrt(Math.max(0,1-u*u));return[Math.cos(a)*q*2.35,3.45+u*1.85,Math.sin(a)*q*2.0]};K.inst(lf,lm,n,(o,c)=>{o.position.set(...on());o.rotation.set(R()*1.4-.4,R()*6.28,R()-.5);o.scale.setScalar(.8+R()*.6);const v=.75+R()*.5;c.setRGB(v,v,v*.9)},g);G.many(fr,o=>{o.position.set(...on());o.scale.setScalar(.3)},g);return g};
 // 학사모
 G.cap=(p,k=1)=>{const g=K.grp(0,0,0,p);g.scale.setScalar(k);const m=K.std(0x22262f,.6,{emissive:0x10131a,emissiveIntensity:.6}),y=K.std(0xffc62e,.5,{emissive:0xa87400,emissiveIntensity:.4});K.cyl(.62,.66,.5,m,0,0,0,g,24);const b=K.box(2.1,.1,2.1,m,0,.5,0,g);b.rotation.y=.6;K.cyl(.09,.09,.1,y,0,.6,0,g,12);const s=K.cyl(.035,.035,1.0,y,.5,.61,.2,g,6);s.rotation.z=Math.PI/2;s.position.set(.52,.63,.12);K.cyl(.05,.13,.55,y,1.0,.08,.12,g,8);return g};
 return G};
// 한라산: 바다에서 보면 아주 넓고 완만한 방패 모양. 꼭대기만 작고 뭉툭하게 솟고(한쪽이 더 가파름), 눈은 꼭대기 언저리에만, 비탈에는 둥근 오름 몇 개
const halla=(K,x,z,w,h,p=K.S)=>{const {T}=K,PI=Math.PI,NX=230,NZ=30,P=[],c=[],I=[],q=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)},vn=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)},OR=[[-.62,.3,.034,.075],[-.43,.42,.042,.085],[-.3,.5,.03,.06],[.3,.44,.036,.075],[.47,.36,.046,.09],[.66,.28,.034,.08],[.8,.2,.03,.06],[-.8,.2,.032,.06]],low=new T.Color(0x5d8794),mid=new T.Color(0x2f5866),sn=new T.Color(0xf3f8fc),d=new T.Color();
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const s=i/NX*2-1,u=Math.sign(s)*Math.pow(Math.abs(s),1.45),v=j/NZ*2-1,r=Math.min(1,Math.hypot(u,v)),du=u-.03,e=Math.hypot(du/(du<0?.125:.07),v/.3);let y=.64*Math.pow(Math.cos(r*PI/2),1.1)+.36*Math.exp(-Math.pow(e,2.5))*(1-.12*vn(u*70+9,v*9));for(const m of OR)for(const k of[1,-1]){const b=Math.hypot((u-m[0])/m[2],(v-k*m[1])/.12);if(b<1)y+=m[3]*(1-b*b)}y+=.016*(vn(u*34+50,v*12+5)-.5)*(1-r);P.push(u*w,y*h,v*w*.45);const n=.6*vn(u*46+7,v*16)+.4*vn(u*120+3,v*40),f=clamp((y-.69-.2*(n-.5))*11);d.copy(low).lerp(mid,clamp(y*1.7-.1+.25*(n-.5))).lerp(sn,f*(.82+.18*n));c.push(d.r,d.g,d.b)}
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide,fog:false}));m.position.set(x,-4,z);p.add(m);return m};
export default function(K,L,X,DUR){const {T,R,S,C}=K;const G=kitC(K,kitG(K));
 const st=K.stage('sea',{sky:[[0,'day'],[L(2)-.3,'gray',.25],[L(3)-.3,'gold',.25],[L(5)+.6,'dusk',6]],wave:.6,coast:false,color:0x2b86c0});
 K.hills(9,1500,2100,60,150,0x7f9fae);
 const sh=K.ship({kind:'ferry',len:90,color:0x2463a8});const DK=7.35,RF=15.8;{const g0=sh.children[0],c=g0.children.find(o=>o.isGroup&&Math.abs(o.position.x+24.6)<.5);if(c){c.position.set(14.2,10.45,0);c.scale.set(.62,.62,.86)}}
 // 뒤 갑판의 트럭
 const tk=G.truck(sh);tk.scale.setScalar(1.55);
 const fence=K.std(0xffffff,.6);for(const z of[-6.6,6.6]){K.box(20,.22,.22,fence,-34,DK+1.3,z,sh);for(let i=0;i<6;i++)K.box(.2,1.4,.2,fence,-43.5+i*3.8,DK,z,sh)}
 const wl=[...Array(8)].map((_,i)=>K.glow(0xffe2a0,5,-22+i*7,DK+2.4,6.8,sh,0));
 // 제주 부두와 한라산
 const pr=K.grp(0,0,0);K.box(120,9,46,0xb9b4a8,-107,-3,-6,pr);K.box(1,.35,46,0xe6b23a,-47.8,6,-6,pr);K.box(118,.08,7,0x565c64,-107,6.02,0,pr);const rp=K.box(9,.35,5.6,0x8a939c,-45,6.35,0,pr);rp.rotation.z=.12;
 for(let i=0;i<5;i++)K.cyl(.7,.9,1.3,0x33383f,-52-i*9,6,14,pr,12);K.inst(new T.IcosahedronGeometry(1,0),K.std(0x4b4e54,1,{flatShading:true}),120,(o,c,i)=>{o.position.set(-60-(i%60)*1.7,6.6+(i/60|0)*1.1,-24);o.scale.set(1.1,.8,.9);o.rotation.set(R(),R()*6,R())},pr);
 for(let i=0;i<6;i++)G.tree(pr,-64-i*13,6,-31-(i%2)*7,2.1,130,22);for(const[x,c]of[[-78,0xd9702a],[-104,0x3f6fa8]]){const h=K.house({x,z:-17,ry:.1,w:9,d:7,h:3.6,rh:2,roof:c,chim:false},pr);h.position.y=6}
 const hal=halla(K,-420,-1150,1150,185);
 // 값이 두 배: 부두 위 동전 탑
 const ct=K.grp(-61,6,9,pr);const cn=[...Array(16)].map((_,i)=>{const m=K.add(K.coinG,K.coinM,0,0,0,ct);m.scale.set(5,5,5);return m});const bigO=G.one(2.3,ct);bigO.position.set(7,1.9,0);
 const snow=K.fall(560,[150,60,56],new T.SphereGeometry(.2,5,4),new T.MeshBasicMaterial({color:0xffffff}));
 const ropes=[-1,1].map(s=>{const c=new T.CatmullRomCurve3([[-52,7,14],[-46,5.6,10.5],[-40,8,7]].map(a=>new T.Vector3(...a)));return K.add(new T.TubeGeometry(c,16,.16,6),K.std(0xe9dcc4,.9),s>0?0:-9,0,0,pr)});
 // 배 지붕에서 자라는 대학나무 두 그루
 const t1=G.tree(sh,-15,RF,0,3.3,480,44),t2=G.tree(sh,4,RF,0,3.3,480,44);const c1=G.cap(sh,5.2),c2=G.cap(sh,5.2);const gl=[K.glow(0xffd98a,34,-15,RF+12,-5,sh,0),K.glow(0xffd98a,34,4,RF+12,-5,sh,0)];
 const conf=[0xffd23c,0xff7a4a,0xffffff].map(c=>K.fall(26,[60,34,18],new T.BoxGeometry(.7,.05,.45),new T.MeshBasicMaterial({color:c,side:T.DoubleSide})));
 // 너도나도 심은 귤밭
 const IS=[[-62,-34,1],[-30,-52,1.15],[6,-40,1],[40,-54,1.2],[70,-36,1],[-14,-78,1.3],[56,-84,1.4]].map(([x,z,k])=>{const g=K.grp(x,0,z);K.cyl(12*k,14*k,3.4,0x86b05a,0,-2.2,0,g,26);K.cyl(13.4*k,15*k,2.6,0x6b5a4a,0,-2.6,0,g,26);const tr=[];for(let j=0;j<5;j++){const a=j/5*6.28+x;tr.push(G.tree(g,Math.cos(a)*7*k,1.1,Math.sin(a)*6*k,1.55*k,90,18))}return{g,tr,x}});
 // 뒤따라오는 아들딸
 const kb=K.ship({kind:'fishing',len:36,color:0xf4f1e8});if(kb.lamps)[].concat(kb.lamps).forEach(m=>{if(m.material)m.material.opacity=1});
 const kids=[[0x3f77c9,2.4,1.8],[0xe0567a,7.0,-1.2]].map(([c,x,z])=>{const g=K.doll({color:c,x,z,k:5.4},kb);const cc=G.cap(g,.5);cc.position.y=1.72;const b=K.rbox(.5,.62,.3,.08,0x8a5a34,-.52,.05,.25,g);return g});
 // 완도
 const wd=K.grp(0,0,0);K.box(210,5,60,0x8d9a86,0,-3,-14,wd);const lh=K.lighthouse({x:-86,z:24,h:22},wd);K.cyl(9,11,4.4,0x7d8478,-86,-3,24,wd,18);const hs=[...Array(17)].map((_,i)=>{const h=K.house({x:-74+(i%9)*18+R()*5,z:-6-((i/9)|0)*20,ry:R()*.5-.25,w:10,d:8,h:4.4,rh:2.6,roof:[0x3f5f8a,0xa8493a,0x4a6a4a,0xc4622a][i%4],chim:false},wd);h.position.y=2;h.wm.emissiveIntensity=2.2;K.glow(0xffc56a,17,0,4,6,h,.75);return h});for(const[x,z,h]of[[-60,-90,34],[10,-120,52],[80,-95,38],[130,-120,46]]){const m=K.add(new T.ConeGeometry(h*2,h,9,2),K.std(0x64838a,1,{flatShading:true}),x,h/2-3,z,wd);m.castShadow=false}
 const dist=t=>{const a=X(0)+.6;return t<a?0:t<L(2)-.25?5.5*(t-a)*(t-a)/(1+.18*(t-a)):900};
 const A=[[0,-76,14.5,31,-55,8.2,0],[X(0),-52,15,33,-37,8.6,0],[L(1)+1.2,-20,22,62,-14,9,0],[X(1)+.6,46,34,78,-4,7,0]];
 const B=[[L(2)-.25,-66,15,44,-48,9,3],[L(2)+3.6,-62,17,48,-44,9.5,2],[X(2)+.4,-78,16,40,-57,10,6]];
 const D=[[L(3)-.25,-48,14.6,17,-37,10.6,0],[X(3),-27,16.5,20,-34,10.4,0],[L(4)+1.6,-2,30,64,1,21,0],[X(4),14,26,58,1,25,0],[X(4)+1.7,4,31,66,1,23,0],[L(5)+1.6,-24,44,88,2,12,-18],[X(5)+.5,-6,50,96,4,10,-22]];
 const E=[[L(6)-.3,-34,17,50,-14,9,0],[L(6)+2.2,-52,18,56,-38,8.5,0],[L(6)+3.6,-74,19,46,-62,8,2],[X(6),-46,30,92,-20,8,-6],[DUR,-34,36,112,-6,8,-14]];
 return t=>{const q=t<L(2)-.25?A:t<L(3)-.25?B:t<L(6)-.3?D:E;const c=path(q,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.amp=q==B?2.6:q==A?.6:.42;st.up(t,{ext:90,far:3800,at:[c[3],6,c[5]]});K.hud('','',0);K.note('',0);K.hemi.intensity*=1.12;
  const ro=q==B?2.4:1;sh.position.set(0,st.h(0,0,t)*.35*ro+(q==B?.5*Math.sin(t*1.5):0),0);sh.rotation.set(.012*ro*Math.sin(t*1.1),0,.010*ro*Math.sin(t*.9+1));
  const go=q==A?sm(X(0)+.4,X(0)+2.4,t):q==B?0:1;sh.wake.material.opacity=.8*go;sh.wake.visible=go>.01;
  const d=dist(t);pr.visible=q==A||q==B;pr.position.x=q==B?0:-d;hal.position.x=-420-d*.2;hal.visible=q==A||q==B;
  const dr=sm(.1,X(0)-.3,t),tx=mix(-74,-34.5,dr);tk.position.set(tx,mix(6.05,DK,sm(-50,-41,tx))+.05*Math.sin(t*16)*(dr<1?1:.15),0);tk.wh.forEach(w=>w.rotation.y=-tx/.85);tk.hero.leaf.rotation.z=.25*Math.sin(t*(q==B?9:3.4));tk.hero.rotation.z=.08*Math.sin(t*2.2);
  // 사나운 날
  snow(t,.32,-46,-2,-8,q==B?1:0);ropes.forEach(r=>r.visible=q==B);ct.visible=q==B;const tw=L(2)+6.3;cn.forEach((m,i)=>{const a=i<8?L(2)+3.4+i*.12:tw+(i-8)*.17,k=sm(a,a+.22,t);m.visible=t>a;m.position.set(.25*Math.sin(i*2.1),.35+i*.68+2.2*(1-k),.2*Math.cos(i*1.7))});const ob=back(L(2)+2.9,L(2)+3.5,t);bigO.visible=ob>.01;bigO.scale.setScalar(2.3*Math.max(.01,ob));K.lab('w','한 주 만에 2배',-61,18.6,9,q==B?sm(tw+1.3,tw+1.7,t):0);
  // 대학나무
  const g1=back(L(4)+2.3,L(4)+3.3,t),g2=back(L(4)+3.0,L(4)+4.0,t),of=q==E?0:1;[[t1,g1],[t2,g2]].forEach(([m,k],i)=>{const v=k*of;m.visible=v>.01&&q!=A&&q!=B;m.scale.setScalar(3.3*Math.max(.01,v));m.rotation.y=.12*Math.sin(t*.7+i)});
  const cp=L(4)+6.2;[c1,c2].forEach((m,i)=>{const a=cp+i*.25,k=clamp((t-a)/.6),b=t>a+.6?1.4*Math.abs(Math.sin((t-a-.6)*7))*Math.exp(-(t-a-.6)*4):0;m.visible=t>a&&of>.01&&q==D;m.position.set(i?4:-15,mix(RF+34,RF+17.6,k*k)+b,0);m.rotation.y=.5*Math.sin(t*.9+i)});gl.forEach(m=>m.material.opacity=q==D?.4*sm(cp+.4,cp+1,t)*of:0);const cf=q==D?sm(cp+.5,cp+.9,t)*(1-sm(L(5)+1.2,L(5)+2,t)):0;conf.forEach((f,i)=>f(t+i*3,.2,1,RF+4,3,cf));
  // 귤밭
  IS.forEach((e,i)=>{const a=L(5)-.3+i*.3,k=back(a,a+.9,t);e.g.visible=q==D&&t>a;e.g.position.y=mix(-9,0,Math.min(1.04,k));e.tr.forEach((m,j)=>{const b=back(a+.5+j*.1,a+1.1+j*.1,t);m.visible=b>.01;m.scale.setScalar(1.55*[1,1.15,1,1.2,1,1.3,1.4][i]*Math.max(.01,b))})});
  // 뒤따라오는 배와 완도
  kb.visible=q==E;const kx=-80+7*sm(L(6),DUR,t);kb.position.set(kx,st.h(kx,4,t)*.7+.2,6);kb.rotation.z=.035*Math.sin(t*1.7);kids.forEach((g,i)=>{const h=.5*Math.abs(Math.sin(t*3.4+i*1.4));g.position.y=7.0+h;g.rotation.y=.3*Math.sin(t*1.3+i)});
  wd.visible=q==E;wd.position.set(mix(178,126,sm(L(6),DUR,t)),0,-150);if(lh.up)lh.up(t);
  const ng=sm(L(6)-1,L(6)+1.5,t);wl.forEach((m,i)=>m.material.opacity=.85*ng*(.85+.15*Math.sin(t*3+i)))}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,L(2),420,.6,1],[X(0)+.4,'horn',.28,104,2.2],[L(2)-.2,'wind',.24,L(3)-L(2),260,.4,.5],[L(2)+3.4,'coin',.2],...[...Array(7)].map((_,i)=>[L(2)+3.6+i*.12,'coin',.1]),...[...Array(8)].map((_,i)=>[L(2)+6.35+i*.17,'coin',.16]),[L(3),'wind',.05,DUR-L(3),480,.6,1],[L(4)+2.3,'pop',.3,330],[L(4)+3,'pop',.3,420],[L(4)+6.8,'thud',.22,90,.4],[L(4)+7,'bell',.24,1046,1.6],[L(4)+7.3,'bell',.18,1318,1.6],...[...Array(7)].map((_,i)=>[L(5)-.1+i*.3,'pop',.18,280+i*45]),[L(6)+.8,'horn',.14,240,.7],[X(6)+.3,'horn',.2,98,2]];
