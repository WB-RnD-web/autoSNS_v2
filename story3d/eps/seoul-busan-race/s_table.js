import {T,sm,mix,path,back,clamp} from './lib.js';
// ── 장면마다 같이 쓰는 것: 국밥, 다섯 손님과 탈것, 별 종, 국밥집, 문루. 앞은 +x, 바닥은 y 0 ──
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs;
const kit=K=>{const {T,S}=K,G={},std=K.std,em=(c,k=.25,r=.7)=>std(c,r,{emissive:c,emissiveIntensity:k});
 const V=a=>a.map(q=>new T.Vector2(...q));
 // 카메라 자르기: [[시작초, 길],…]
 G.shots=(Q,t)=>{let i=0;while(i<Q.length-1&&t>=Q[i+1][0])i++;return path(Q[i][1],t)};
 G.pop=(g,k,s=1)=>{g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*s)};
 // 뚝배기 국밥
 G.bowl=(p=S,x=0,y=0,z=0,k=1)=>{const g=K.grp(x,y,z,p);g.scale.setScalar(k);K.cyl(1.3,1.3,.14,0x9a6a3c,0,0,0,g,28);
  K.add(new T.LatheGeometry(V([[0,0],[.74,0],[1,.28],[1.1,.62],[1.08,.88],[1.0,.92],[.94,.84],[.94,.6]]),36),std(0x33261f,.32,{side:T.DoubleSide,emissive:0x2a1c14,emissiveIntensity:.4}),0,.14,0,g);
  K.cyl(.96,.96,.04,em(0xf3e6c8,.3,.35),0,.86,0,g,32);const mt=em(0xc08468,.22,.6),ft=em(0xf4dcc6,.25,.6);
  for(let i=0;i<5;i++){const a=i*1.257+.3,m=K.grp(cos(a)*.42,.9+i*.012,sin(a)*.42,g);m.rotation.set(.12,-a,.16);K.rbox(.6,.07,.4,.03,mt,0,0,0,m);K.rbox(.6,.075,.11,.03,ft,0,0,.17,m)}
  K.inst(new T.TorusGeometry(.075,.026,6,12),em(0x6fbf45,.3),15,(o,c,i)=>{const a=i*2.4,r=.1+(i%5)*.13;o.position.set(cos(a)*r,1.0,sin(a)*r);o.rotation.set(PI/2+(i%3-1)*.3,0,0)},g);
  const rd=K.add(new T.SphereGeometry(.2,16,10),em(0xd23a1c,.35),.02,.97,.02,g);rd.scale.y=.5;return g};
 // 사람(얼굴 없는 나무 인형, 팔다리). hat: gat fedora cap scarf none
 G.man=(o={},p=S)=>{const c=o.color??0x4a7ab0,g=K.grp(o.x||0,o.y||0,o.z||0,p),b=g.b=K.grp(0,0,0,g),m=em(c,.16,.8),pt=std(o.pants??0x3a4458,.85),sh=std(o.shoe??0x2a2420,.8),sk=em(o.skin??0xe9c9a4,.2,.7);g.scale.setScalar(o.k||1);
  g.lg=[-1,1].map(s=>{const l=K.grp(0,.66,s*.17,g);K.cyl(.115,.1,.58,pt,0,-.58,0,l,10);K.rbox(.38,.14,.21,.06,sh,.07,-.66,0,l);return l});
  if(o.robe){K.add(new T.LatheGeometry(V([[.5,.28],[.47,.34],[.36,.85],[.33,1.15],[.27,1.36],[.1,1.42]]),24),m,0,0,0,b).material.side=T.DoubleSide;const w=K.add(new T.TorusGeometry(.345,.028,6,24),std(o.belt??0x5a3a2a),0,1.0,0,b);w.rotation.x=PI/2}
  else{const q=K.add(new T.CapsuleGeometry(.33,.46,8,18),m,0,.96,0,b);q.scale.z=1.02}
  K.add(new T.SphereGeometry(.29,20,16),sk,0,1.66,0,b);
  g.am=[-1,1].map(s=>{const a=K.grp(0,1.24,s*.37,b);K.cyl(.1,.105,.5,m,0,-.5,0,a,10);K.add(new T.SphereGeometry(.11,12,10),sk,0,-.55,0,a);return a});
  const hm=std(o.hc??0x2a2420,.7),h=o.hat||'hair';
  if(h=='gat'){K.cyl(.72,.74,.035,std(0x16130f,.5),0,1.82,0,b,30);K.cyl(.2,.27,.34,std(0x16130f,.5),0,1.84,0,b,24);K.add(new T.SphereGeometry(.13,12,10),hm,0,1.97,0,b)}
  else if(h=='fedora'){K.cyl(.46,.48,.05,hm,0,1.78,0,b,26);K.cyl(.24,.3,.26,hm,0,1.8,0,b,22);K.cyl(.306,.31,.07,std(0xe9dcc0),0,1.81,0,b,22)}
  else if(h=='cap'){K.add(new T.SphereGeometry(.315,20,12,0,6.3,0,1.45),hm,0,1.68,0,b);const v=K.cyl(.22,.22,.04,hm,.26,1.72,0,b,16);v.scale.x=1.1}
  else if(h=='scarf'){const a=K.add(new T.SphereGeometry(.335,20,14,0,6.3,0,1.95),hm,-.02,1.66,0,b);a.rotation.z=.42}
  else if(h!='none'){const a=K.add(new T.SphereGeometry(.315,20,14,0,6.3,0,1.75),hm,-.02,1.67,0,b);a.rotation.z=.36;if(h=='bun')K.add(new T.SphereGeometry(.13,12,10),hm,-.3,1.8,0,b)}
  g.walk=(ph,a=1)=>{g.lg.forEach((l,i)=>l.rotation.z=.6*a*sin(ph+i*PI));g.am.forEach((l,i)=>l.rotation.z=-.5*a*sin(ph+i*PI)+(l.f||0));b.position.y=.05*a*abs(cos(ph));b.rotation.x=.04*a*sin(ph)};
  g.arm=(i,z,x=0)=>g.am[i].rotation.set(x,0,z);g.sit=()=>{g.lg.forEach(l=>{l.rotation.z=1.45;l.position.y=.62});return g};return g};
 // 다섯 손님
 G.who={ktx:{color:0x2f74e0,hat:'cap',hc:0xffffff,pants:0x28344e,shoe:0xffffff},sae:{color:0x2f9a62,hat:'fedora',hc:0x4a3626,pants:0x3a3a40},wan:{color:0xe88a2a,hat:'scarf',hc:0xd84a5a,pants:0x6a5a7a},steam:{color:0x6a4a8e,robe:true,hat:'fedora',hc:0x1e1a1e,pants:0xe9e2d0,belt:0x2a2030}};
 G.guest=(n,p=S,k=1)=>G.man({...G.who[n],k},p);
 // 나그네: 갓, 흰 도포, 빨간 봇짐, 지팡이, 짚신
 G.nag=(p=S,k=1)=>{const g=G.man({color:0xf7f1e2,robe:true,hat:'gat',pants:0xefe6d2,shoe:0xd0a45a,belt:0x3f6fb0,k},p);const r=em(0xd23a2c,.3,.8),q=K.add(new T.SphereGeometry(.3,18,14),r,-.42,1.12,0,g.b);q.scale.set(.8,.75,1.25);for(const s of[-1,1]){const e=K.add(new T.ConeGeometry(.09,.24,8),r,-.5,1.36,s*.08,g.b);e.rotation.x=s*.7}
  const b=K.add(new T.TorusGeometry(.4,.035,6,26),r,-.03,1.13,0,g.b);b.rotation.set(.5,PI/2,0);b.scale.set(1.05,.82,1);g.st=K.grp(.02,-.52,0,g.am[1]);K.cyl(.03,.035,1.75,std(0x7a5230,.8),0,-.75,0,g.st,8);g.st.rotation.z=0;
  const w0=g.walk;g.walk=(ph,a=1)=>{w0(ph,a);g.am[1].rotation.z=.75+.18*a*sin(ph);g.st.rotation.z=-g.am[1].rotation.z-.08*a*sin(ph)};g.walk(0,0);return g};
 // 기차들(한 칸 17)
 const car=(p,x,c,band,o={})=>{const g=K.grp(x,0,0,p);K.rbox(16.6,3,2.9,.25,c,0,.9,0,g);K.box(16.62,.5,2.94,band,0,1.25,0,g);K.rbox(16.8,.5,3.05,.2,o.roof??0x6a727a,0,3.8,0,g);K.inst(new T.BoxGeometry(1.25,.95,2.96),o.win||std(0x24384a,.2,{metalness:.4,emissive:0xffd890,emissiveIntensity:.18}),9,(q,z,i)=>q.position.set(-6.6+i*1.65,2.75,0),g);for(const X of[-5.4,5.4])K.box(3.2,.6,2.1,0x2a2d32,X,.3,0,g);for(const X of[-6.4,-4.4,4.4,6.4])for(const s of[-1,1]){const w=K.add(new T.CylinderGeometry(.46,.46,.2,14),std(0x33373d,.5),X,.46,s*.95,g);w.rotation.x=PI/2}return g};G.car=car;
 G.sae=(n=3,p=S)=>{const g=K.grp(0,0,0,p),iv=em(0xf6f0de,.14,.4),gr=em(0x1f8a6a,.2,.5),ye=em(0xf2b52a,.3,.5);g.cars=[];const s=new T.Shape();[[-8.3,.9],[8.6,.9],[8.9,1.5],[7.6,2.5],[6.2,3.95],[5.2,4.15],[-8.3,4.15]].forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));const ge=new T.ExtrudeGeometry(s,{depth:2.5,bevelEnabled:true,bevelSize:.18,bevelThickness:.2,bevelSegments:3});ge.translate(0,0,-1.25);const h=K.grp(0,0,0,g);K.add(ge,iv,0,0,0,h);K.box(16.9,.5,2.98,gr,.1,1.3,0,h);K.box(16.4,.16,2.99,ye,-.1,1.95,0,h);const wd=K.box(2.1,.9,2.5,std(0x1a2a3a,.15,{metalness:.5}),7.05,2.62,0,h);wd.rotation.z=-.83;K.inst(new T.BoxGeometry(1.5,.8,2.98),std(0x24384a,.2),4,(q,c,i)=>q.position.set(-6.4+i*2.6,2.9,0),h);for(const z of[-.8,.8])K.add(new T.SphereGeometry(.2,12,10),em(0xfff2c0,1.4),8.85,1.75,z,h);for(const X of[-5.4,5])K.box(3.6,.7,2.1,0x2a2d32,X,.2,0,h);g.cars.push(h);
  for(let i=1;i<n;i++){const c=car(g,-i*17.4,iv,gr,{roof:0xcfd3d2});K.box(16.64,.14,2.96,ye,0,1.85,0,c);g.cars.push(c)}return g};
 G.wan=(n=3,p=S)=>{const g=K.grp(0,0,0,p);g.cars=[];const h=K.grp(0,0,0,g),o=em(0xe0622a,.18,.55),nv=em(0x24406e,.2,.6);K.box(14.6,.7,2.7,0x2a2d32,0,.55,0,h);K.rbox(14.4,2.9,2.8,.3,o,0,1.2,0,h);K.box(14.45,.9,2.84,nv,0,1.2,0,h);K.box(14.46,.14,2.86,0xf4ead2,0,2.12,0,h);K.rbox(12.8,.5,2.3,.2,0x4a4f56,-.4,4,0,h);K.box(.14,.95,2.2,std(0x1a2a3a,.15,{metalness:.5}),7.22,2.7,0,h);K.box(1.5,.8,2.86,std(0x1a2a3a,.15),5.8,2.75,0,h);K.inst(new T.BoxGeometry(.5,1,2.86),std(0x3a3f46),6,(q,c,i)=>q.position.set(-5.6+i*1.5,2.9,0),h);for(const z of[-.7,.7])K.add(new T.SphereGeometry(.26,12,10),em(0xfff2c0,1.4),7.25,3.65,z,h);for(const X of[-4.6,4.6])K.box(3.6,.7,2.1,0x1e2024,X,.1,0,h);g.cars.push(h);g.stack=[-1,4.6];
  for(let i=1;i<n;i++)g.cars.push(car(g,-i*17.2+1.2,em(0x3f6f96,.16,.6),em(0xf0e6cc,.15),{roof:0x54606a}));return g};
 G.steam=(n=3,p=S)=>{const g=K.train({kind:'steam',n,color:0x7a4a30},p);g.traverse(m=>{if(m.isMesh&&m.material.color&&m.material.color.getHex()==0x23262b){m.material.emissive.setHex(0x3a4048);m.material.emissiveIntensity=.35}});g.roll=a=>g.cars[0].wh.forEach(w=>w.rotation.z=-a);return g};
 // 별 달린 종. ring(t,시각들)
 G.bell=(p,x,y,z,k=1)=>{const g=K.grp(x,y,z,p);g.scale.setScalar(k);const q=K.grp(0,0,0,g),au=em(0xf2b52a,.35,.3);K.cyl(.03,.03,.4,0x5a3a20,0,-.4,0,q,6);K.add(new T.LatheGeometry(V([[.02,0],[.16,-.02],[.24,-.2],[.3,-.5],[.44,-.66],[.42,-.7],[0,-.66]]),24),au,0,-.38,0,q);K.add(new T.SphereGeometry(.1,12,10),std(0x7a4a14,.4),0,-1.14,0,q);
  const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.17:.4;i?s.lineTo(cos(a)*r,sin(a)*r):s.moveTo(cos(a)*r,sin(a)*r)}s.closePath();K.add(new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2}),em(0xffd23c,.7,.4),0,.12,-.05,q);
  g.ring=(t,ts)=>{let a=0;for(const u of ts)if(t>u&&t<u+4)a+=.75*Math.exp(-1.3*(t-u))*sin(13*(t-u));q.rotation.z=a};return g};
 // 기와지붕(사방으로 기운 것)과 문루
 G.roof=(w,d,h,col,p,y)=>{const g=K.grp(0,y,0,p),m=em(col,.14,.8),q=new T.CylinderGeometry(.707*.34,.707,1,4,1);q.rotateY(PI/4);const e=K.add(q,m,0,h/2,0,g);e.scale.set(w,h,d);K.rbox(w*.4,.34,.5,.14,std(0xe9e4d8,.8),0,h-.05,0,g);K.box(w*1.01,.22,d*1.01,std(0x5a3a2c,.9),0,-.12,0,g);return g};
 G.gate=(o={},p=S)=>{const {two=true,k=1,roof=true}=o,g=K.grp(o.x||0,o.y||0,o.z||0,p);g.scale.setScalar(k);const st=K.tex(256,128,(x,w,h)=>{x.fillStyle='#b9b0a0';x.fillRect(0,0,w,h);for(let j=0;j<5;j++)for(let i=0;i<7;i++){const v=165+((i*37+j*53)%34);x.fillStyle=`rgb(${v+8},${v},${v-14})`;x.fillRect(i*40-(j%2)*20+2,j*26+2,36,22)}});K.box(15,5.4,6.4,std(0xffffff,.95,{map:st}),0,0,0,g);for(const s of[-1,1]){const a=K.add(new T.CylinderGeometry(1.5,1.5,.12,24,1,false,0,PI),std(0x2a221c),0,2.3,s*3.22,g);a.rotation.set(PI/2,PI/2*(s>0?1:1),0);a.rotation.set(-PI/2,0,PI/2);a.visible=false;K.box(3,2.5,.12,0x2a221c,0,0,s*3.21,g);const c=K.add(new T.CircleGeometry(1.5,24),std(0x2a221c),0,2.5,s*3.28,g);c.rotation.y=s>0?0:PI}
  const red=em(0xb8452c,.2,.7),gn=em(0x2f7a5e,.2,.7);const tier=(y,w,d,rw,rd)=>{for(let i=0;i<5;i++)for(const s of[-1,1])K.cyl(.22,.24,2.3,red,-w/2+i*w/4,y,s*d/2,g,10);K.box(w,.5,d,gn,0,y+2,0,g);K.box(w*.9,1.5,d*.7,0xe9dcc0,0,y,0,g);roof&&G.roof(rw,rd,two?1.9:2.8,0x46525c,g,y+2.5)};tier(5.4,11.6,4.2,16.4,8.4);if(two)tier(9.4,8.6,3.2,12.6,6.6);return g};
 // 국밥집(앞이 트인 인형 집). 안 바닥 y .3, 문은 뒷벽 왼쪽(-5.4), 솥은 오른쪽
 G.shop=(o={},p=S)=>{const g=K.grp(o.x||0,o.y||0,o.z||0,p),wd=std(0x9a6238,.7),wl=em(0xecd9b4,.04,.95);K.box(18.6,.3,11,std(0xb98350,.6),0,0,0,g);for(let i=0;i<9;i++)K.box(18.4,.02,.06,0x7a5230,0,.3,-4.4+i*1.15,g);
  K.box(2.4,6,.4,wl,-8,.3,-5,g);K.box(12.4,6,.4,wl,3.1,.3,-5,g);K.box(3.7,1.6,.4,wl,-4.95,4.7,-5,g);K.box(.4,6,10.4,wl,-9.1,.3,0,g);K.box(.4,6,10.4,wl,9.1,.3,0,g);K.box(12.4,1.4,.46,wd,3.1,.3,-4.98,g);K.box(2.4,1.4,.46,wd,-8,.3,-4.98,g);
  const dr=g.door=K.grp(-6.8,.3,-5,g);K.box(3.6,4.3,.16,std(0x7a4a2c,.7),1.85,0,0,dr);for(const X of[.95,2.75])K.box(1.3,1.9,.2,em(0xfff0cc,.3),X,1.95,0,dr);K.box(3.6,.12,.24,wd,1.85,1.6,0,dr);
  for(const X of[-9.1,9.1])K.box(.5,6.3,.5,wd,X,0,5.2,g);for(const X of[-8.75,8.75])K.box(.36,6,.36,wd,X,.3,-4.7,g);K.box(19,.6,.5,wd,0,6.2,5.2,g);
  const s=new T.Shape();s.moveTo(-6.4,0);s.lineTo(0,2.7);s.lineTo(6.4,0);s.lineTo(-6.4,0);const rg=new T.ExtrudeGeometry(s,{depth:20.4,bevelEnabled:false});rg.rotateY(PI/2);rg.translate(-10.2,0,0);K.add(rg,em(0x4a5a68,.12,.8),0,6.7,0,g);
  const b=K.rbox(9,1.7,.3,.1,0xd23a2c,0,6.5,6.5,g);const sg=K.sign('돼지국밥',8.4,1.4,'#d23a2c','#fff6df');sg.position.set(0,7.36,6.68);g.add(sg);
  g.bell=G.bell(g,-4.95,4.95,-4.3,.95);
  const ck=g.cook=K.grp(6.6,.3,-2.6,g);K.rbox(3.6,1.7,3.2,.3,0xb06a48,0,0,0,ck);K.box(1.1,.8,.1,emm(0xff8a2a,1.3),0,.35,1.6,ck);const pot=K.add(new T.SphereGeometry(1.45,28,14,0,6.3,PI/2,PI/2),std(0x24262a,.35,{metalness:.4,side:T.DoubleSide,emissive:0x2a2c32,emissiveIntensity:.4}),0,2.2,0,ck);const rm=K.add(new T.TorusGeometry(1.45,.12,8,30),std(0x3a3d44,.35,{metalness:.4}),0,2.2,0,ck);rm.rotation.x=PI/2;K.cyl(1.38,1.38,.05,em(0xf3e6c8,.35,.3),0,1.98,0,ck,28);
  g.tb=K.grp(-.6,.3,1,g);K.rbox(10.4,.26,2.7,.08,std(0xc48a54,.5),0,1.05,0,g.tb);for(const X of[-4.6,4.6])for(const z of[-1,1])K.box(.26,1.05,.26,wd,X,0,z,g.tb);for(let i=0;i<5;i++)K.cyl(.45,.4,1.1,std(0x8a5a34,.7),-4+i*2,0,-2.1,g.tb,18);
  K.box(5,.14,.7,wd,3,4.2,-4.5,g);for(let i=0;i<6;i++){const q=K.cyl(.36,.24,.34,[0xf4ead6,0x3a2a22][i%2],1.1+i*.78,4.34,-4.5,g,16)}
  g.lp=[-3.4,2.6].map(X=>{K.cyl(.03,.03,1.1,0x2a2420,X,5.4,1,g,6);K.cyl(.12,.62,.42,0x2f7a5e,X,5.05,1,g,20);K.add(new T.SphereGeometry(.2,14,10),emm(0xfff0c0,1.8),X,5,1,g);return K.glow(0xffc672,3.4,X,4.9,1,g,.7)});return g};
 // 문으로 들어와 i번 자리(오른쪽부터 0)에 앉기. u 0에서 1
 G.come=(g,i,u,k=1.25)=>{const x=3.4-i*2,P=[[-4.95,-8],[-4.95,-2.9],[x,-2.9],[x,-1.25]],d=[0];for(let j=1;j<4;j++)d[j]=d[j-1]+Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);const s=clamp(u)*d[3];let j=1;while(j<3&&s>d[j])j++;const q=(s-d[j-1])/Math.max(.001,d[j]-d[j-1]);g.scale.setScalar(k);g.visible=u>0;g.position.set(mix(P[j-1][0],P[j][0],q),.3,mix(P[j-1][1],P[j][1],q));g.rotation.y=Math.atan2(-(P[j][1]-P[j-1][1]),P[j][0]-P[j-1][0]);
  if(u>=1){g.rotation.y=-PI/2;g.position.y=.68;g.lg.forEach(l=>l.rotation.z=1.45);g.am.forEach(l=>l.rotation.z=.75)}else g.walk(s*2.6,1)};
 function emm(c,i){return new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.6})}
 G.emm=emm;G.em=em;return G};
export default function(K,L,X,DUR){const {R,S,C}=K,G=kit(K),std=K.std,em=G.em;
 // 방(1이 10센티쯤): 상 위가 y 0, 바닥 -7.5
 K.box(110,.4,60,std(0x8a5a36,.8),0,-7.9,0);const wt=K.tex(256,256,(x,w,h)=>{x.fillStyle='#f0dcb4';x.fillRect(0,0,w,h);x.globalAlpha=.16;for(let i=0;i<60;i++){x.fillStyle=i%2?'#c99a5a':'#fff';x.fillRect(R()*w,R()*h,20+R()*50,3+R()*8)}},6,2),wm=std(0xffffff,1,{map:wt,emissive:0x5a4426,emissiveIntensity:.25});
 K.box(110,34,.6,wm,0,-7.5,-15.5);K.box(.6,34,60,wm,-40,-7.5,0);K.box(.6,34,60,wm,40,-7.5,0);K.box(110,8.5,.8,std(0x7a4a2c,.8),0,-7.5,-15.3);K.box(.8,8.5,60,std(0x7a4a2c,.8),-39.8,-7.5,0);
 const sk=K.tex(64,256,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#3f5f9c');q.addColorStop(.55,'#d98a66');q.addColorStop(1,'#e8b070');x.fillStyle=q;x.fillRect(0,0,w,h)}),sm2=new T.MeshBasicMaterial({map:sk});
 const win=(x,y,z,ry,w,h)=>{const g=K.grp(x,y,z);g.rotation.y=ry;const p=new T.Mesh(new T.PlaneGeometry(w,h),sm2);g.add(p);for(const q of[-w/2,0,w/2])K.box(.5,h+.6,.5,0x6a4024,q,-h/2-.3,.1,g);for(const q of[-h/2,0,h/2])K.box(w+.5,.5,.5,0x6a4024,0,q-.25,.1,g);return g};win(-39.4,9,-1,PI/2,20,11);win(4,9.5,-15,0,13,9);
 // 벽시계, 차림표, 문과 종, 솥
 const ck=K.grp(-13,9.5,-14.8),f=K.cyl(3.4,3.4,.7,0x7a4a2c,0,-.35,0,ck,40);f.rotation.x=PI/2;f.position.y=0;const ft=K.tex(256,256,x=>{x.fillStyle='#fffaf0';x.fillRect(0,0,256,256);x.fillStyle='#2a2420';x.font='800 34px P';x.textAlign='center';x.textBaseline='middle';for(let i=1;i<=12;i++)x.fillText(i,128+98*Math.sin(i*PI/6),130-98*Math.cos(i*PI/6))});const fc=new T.Mesh(new T.CircleGeometry(2.95,40),std(0xffffff,.6,{map:ft,emissive:0xffffff,emissiveMap:ft,emissiveIntensity:.3}));fc.position.z=.4;ck.add(fc);
 const hand=(l,w,c)=>{const g=K.grp(0,0,.55,ck);K.box(w,l,.12,c,0,-.2,0,g);return g},hh=hand(1.5,.26,0x2a2420),mh=hand(2.3,.18,0xd23a2c);
 const mn=K.sign('돼지국밥',9,2.6,'#d23a2c','#fff6df');mn.position.set(13.5,11.5,-15);S.add(mn);
 K.box(8.6,19,.8,std(0x9a5f36,.7),25,-7.5,-15);for(const q of[-2,2])K.box(3,7.5,1,em(0xffe6b0,.45),25+q,1.6,-14.9);K.box(9.8,1,1.2,0x5a3a24,25,11.5,-14.9);const bell=G.bell(S,21.4,12.4,-12.6,3.2);K.box(.4,.4,2,0x5a3a24,21.4,12.2,-14.2);
 const pt=K.grp(33,-7.5,-7);K.rbox(11,5.6,10,.8,0xb06a48,0,0,0,pt);const po=K.add(new T.SphereGeometry(4.6,30,14,0,6.3,PI/2,PI/2),std(0x2a2d33,.35,{metalness:.4,emissive:0x3a3c44,emissiveIntensity:.4}),0,8.2,0,pt);K.cyl(4.4,4.4,.1,em(0xf3e6c8,.4),0,7.6,0,pt,30);const pr=K.add(new T.TorusGeometry(4.6,.35,8,34),std(0x3a3d44,.35,{metalness:.4}),0,8.2,0,pt);pr.rotation.x=PI/2;
 // 상과 우리나라
 K.rbox(47,.9,11.4,.25,std(0xb87a46,.5),-4,-.9,0);for(let i=0;i<4;i++)K.box(46.8,.02,.06,0x8a5530,-4,0,-3.9+i*2.6);for(const x of[-25,17])for(const z of[-4.6,4.6])K.box(1,6.8,1,0x8a5530,x,-7.5,z);
 K.rbox(35.6,.5,8.4,.12,0x8a5c3a,-7.2,0,0);K.box(35.4,.12,8.2,em(0x86b85c,.12,.95),-7.2,.5,0);K.rbox(2.6,.34,8.4,.1,std(0x2f86c4,.2,{metalness:.25,emissive:0x1a5a94,emissiveIntensity:.4}),11.7,0,0);for(const x of[-11.2,5.6])K.box(.9,.03,8.2,std(0x3a96d8,.2,{emissive:0x1a5a94,emissiveIntensity:.4}),x,.61,0);
 const Z=[-2.3,-1.15,0,1.15,2.3];for(let i=0;i<4;i++){K.box(35.2,.05,.72,0x9a9284,-7.2,.62,Z[i]);K.inst(new T.BoxGeometry(.09,.05,.56),std(0x5f4632,1),88,(o,c,k)=>o.position.set(-24.6+k*.4,.68,Z[i]));for(const q of[-.15,.15])K.box(35.2,.05,.035,std(0xc6ccd3,.3,{metalness:.7}),-7.2,.7,Z[i]+q)}K.box(35.2,.04,.6,0xd8b27a,-7.2,.62,Z[4]);
 K.inst(new T.ConeGeometry(1,1,7),std(0x5f9a58,1,{flatShading:true}),30,(o,c,i)=>{const h=.7+R()*1.1;o.position.set(-10+i*.52+R()*.3,.6+h/2,-3.5-R()*.35);o.scale.set(.5+h*.35,h,.45);const v=.85+R()*.3;c.setRGB(v,v,v)});K.round(34,i=>[-24+i*1.0,i%2?3.65:-3.1,.34+R()*.14,.6],[0x6aa84f,0x5a9850,0x86b85c]);
 K.inst(new T.BoxGeometry(1,1,1),std(0xefe6d4,.8),26,(o,c,i)=>{const h=.6+R()*1.5;o.position.set(-24.4+(i%4)*.75,.6+h/2,-3.7+(i>>2)*.9+(i%4>1?(i>>2)*.2:0));o.scale.set(.5,h,.5);c.setHex([0xf4ead6,0xcfdbe4,0xe8cdb0,0xd9c3b0][i%4])});K.tower('namsan',{x:-21.6,z:-3.4,k:.013}).position.y=.9;G.gate({x:-21.2,y:.62,z:3.0,k:.12});
 [['서울',-19],['대전',-5.2],['대구',2.2],['부산',9.2]].forEach(([n,x])=>{K.cyl(.05,.05,1,0x6a4024,x,.6,-2.95,S,8);const s=K.sign(n,1.5,.72,'#1f5fa8','#fff');s.position.set(x,1.85,-2.9);S.add(s)});
 // 다섯 국밥과 뚜껑, 수저, 깍두기
 const bw=[0,1,2,3,4].map(i=>G.bowl(S,15.2,0,(i-2)*1.95,.72)),st=bw.map(()=>K.smoke(6,{color:0xfff6e6})),pst=K.smoke(9,{color:0xfff0dc});
 const lid=K.grp(15.2,0,3.9);K.add(new T.SphereGeometry(.84,28,12,0,6.3,0,PI/2),std(0xe2b04a,.28,{metalness:.5,emissive:0x8a5a10,emissiveIntensity:.35}),0,0,0,lid).scale.y=.42;K.add(new T.SphereGeometry(.13,12,10),std(0xe2b04a,.3,{metalness:.5}),0,.42,0,lid);
 for(let i=0;i<5;i++){const s=K.grp(16.9,0,(i-2)*1.95);const a=K.add(new T.SphereGeometry(.2,14,8),std(0xd9dde2,.25,{metalness:.7}),-.5,.06,.2,s);a.scale.set(1.4,.3,1);K.box(1.2,.06,.09,std(0xd9dde2,.25,{metalness:.7}),.2,.02,.2,s);for(const q of[-.08,.04])K.box(1.7,.06,.06,std(0xd9dde2,.25,{metalness:.7}),0,.02,q,s)}
 for(const z of[-2.95,.98]){K.cyl(.5,.36,.26,0xfaf6ea,13.6,0,z,S,22);K.inst(new T.BoxGeometry(.17,.17,.17),em(0xe0552e,.3),14,(o,c,i)=>{const a=i*2.4,r=.09*(i%4);o.position.set(13.6+cos(a)*r,.3+(i%3)*.08,z+sin(a)*r);o.rotation.set(i,i*2,0)})}
 // 손님들
 const N0=[-13.4,-13.4,-13.4,-13.4,-12.4],mkr=[K.train({kind:'ktx',n:2,color:0x1f4f9a}),G.sae(2),G.wan(2),G.steam(2),G.nag(S,.62)],off=[8.6+3.4,8.9,7.3,5.4,0];mkr.forEach((g,i)=>{if(i<4)g.scale.setScalar(.2)});const HL=[0,1,2,3].map(i=>K.glow(0xffe9b0,1.5,0,0,0,S,.8));const stm=K.smoke(10,{color:0xf2f2f2});
 const lp=[[14,9,4,150],[-8,8,6,120]].map(q=>{const l=new T.PointLight(0xffd49a,q[3],60,1.7);l.position.set(q[0],q[1],q[2]);S.add(l);return l});
 const go=L(8)+1.0;const dx=(i,t)=>{const u=Math.max(0,t-go);return[u*u*7.5,u*u*1.5,u*u*.62,u*u*.42,u*.42][i]};
 const names=['KTX 2024년','새마을호 1980년대','완행열차 1980년대','증기기관차 1905년','나그네 조선 시대'];
 const P0=[[0,20.6,2.9,5.6,14.4,.7,.3],[2.6,19.9,2.7,6.6,14.6,.6,1.4],[L(1)-.2,18.2,3.4,8,11.5,.4,0],[L(1)+2.4,6,4.2,9.2,2,.3,-.6],[X(1)-.8,-8,4.2,9.2,-13,.3,-.6],[L(2),-6.4,2.7,-1.6,-14.4,.5,-2.4]];
 const P1=[[L(2)-.1,-6.9,2.5,-1.4,-14.4,.55,-2.3],[X(2),-7.6,2.0,-1.1,-14.4,.6,-2.2],[L(3)+.8,-7.0,2.3,.2,-14.4,.55,-1.1],[L(4)+.7,-7.0,2.1,1.2,-14.4,.55,.1],[L(5)+.7,-6.9,2.2,1.3,-14.4,.55,.7],[X(5)-.3,-6.9,2.1,1.9,-14.4,.55,.9],[L(6)+1,-7.6,1.9,3.8,-13.2,.7,2.2],[X(6)+.3,-8.4,1.7,3.7,-13,.8,2.2]];
 const P2=[[L(7)-.1,14,6.5,4,21.8,6.6,-13],[X(7)+.4,17.5,8.6,0,21.6,8.6,-13]];const P3=[[L(8)-.1,-10.5,7.6,1,-13,8.6,-14.8],[go-.1,-11.2,8.2,-1.5,-13,8.7,-14.8]];
 const P4=[[go-.1,-5.6,1.7,5.2,-13.4,.55,-.1],[DUR,-3.2,2.5,7.4,-11.4,.3,0]];
 const Q=[[0,P0],[L(2)-.1,P1],[L(7)-.1,P2],[L(8)-.1,P3],[go-.1,P4]];
 return t=>{const c=G.shots(Q,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('gold','dusk',.25,90,320,24,c[3],0,0);K.note('',0);K.hud('아침 6시','',sm(go-.1,go+.3,t));
  bw.forEach((g,i)=>{const a=.02+(4-i)*.22,k=sm(a,a+.22,t),q=t>a+.22?.22*Math.exp(-6*(t-a-.22))*abs(sin(14*(t-a-.22))):0;g.position.y=mix(4.5,0,k*k)+q;g.rotation.z=q*.3;const w=i==4?1-sm(2.9,3.3,t):1;st[i](t+i*1.7,15.2,g.position.y+.75,(i-2)*1.95,{rise:2.4,size:1.5,wind:.3,spread:.25,a:.62*w*sm(a+.2,a+.7,t)*(c[3]>4?1:0)})});
  const lk=sm(2.75,3.2,t);lid.visible=t>2.7;lid.position.y=mix(4.2,.78,lk*lk)+(t>3.2?.12*Math.exp(-6*(t-3.2))*abs(sin(16*(t-3.2))):0);pst(t,33,1.2,-7,{rise:9,size:7,wind:-2,spread:2,a:.5});
  mkr.forEach((g,i)=>{const on=sm(L(2+i)-.1,L(2+i)+.3,t)*(1-sm(X(2+i),X(2+i)+.3,t)),hp=on*(i<4?.16:.2)*abs(sin((t-L(2+i))*6.5)),x=N0[i]+dx(i,t);if(i<4){g.position.set(x-off[i]*.2,.7+hp,Z[i]);HL[i].position.set(x+.05,1.05+hp,Z[i]);HL[i].material.opacity=.25+.6*on;HL[i].visible=x<20}else{g.position.set(x,.66+hp*.5,Z[4]);g.walk(t>go?(t-go)*9:0,t>go?1:0);if(on>0)g.arm(0,1.9+.5*sin(t*8),-.4)}
   K.lab('n'+i,names[i],x-.4,i<4?2.35:2.3,Z[i],t<L(7)?on:i<4?0:sm(go+.6,go+1,t))});
  mkr[3].roll((t>go?dx(3,t):0)*6);stm(t,N0[3]+dx(3,t)-.75,1.8,Z[3],{rise:1.9,size:1.1,wind:-1.4,spread:.2,a:t<L(7)||t>go?.8:0});
  const u=clamp((t-(L(8)-.1))/.5);mh.rotation.z=.12*(1-back(0,1,u))+(t<L(8)?.12:0)*0;hh.rotation.z=PI;ck.rotation.z=t>L(8)?.04*Math.exp(-4*(t-L(8)))*sin(40*(t-L(8))):0;bell.ring(t,[L(7)+3.2]);
  K.lab('w','열나흘 뒤',15.2,2.2,3.9,sm(3.3,3.7,t)*(1-sm(4.8,5.2,t)))}}
export const cues=(L,X,DUR)=>[...[0,1,2,3,4].map(i=>[.22+i*.22,'thud',.3,150+i*14,.18]),[3.2,'clang',.14],[L(1)+.4,'whoosh',.08,2.4,200,500],...[0,1,2,3,4].map(i=>[L(2+i)+.05,'pop',.24,380+i*50]),[L(5)+1.2,'horn',.08,320,.7],[L(7)+3.2,'bell',.24,1250,.9],[L(7)+3.5,'bell',.18,1420,.9],[L(8),'bell',.34,440,2.2],[L(8)+1.0,'whoosh',.22,1.2,300,1200],[L(8)+1.7,'horn',.1,300,.6]];
