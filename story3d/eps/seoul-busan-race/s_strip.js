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
 // x 1이 철길 1킬로미터. 서울 0, 부산 441
 const sea=K.water(760,300,70,0x2f8ac8);sea.position.set(220,-1.6,0);
 K.rbox(498,3,38,.6,0x8a5c3a,216,-3.2,-1);K.box(497,.3,37.4,em(0x86b85c,.1,.95),216,-.3,-1);
 const RV=[[10,5],[160,3.4],[292,5]];RV.forEach(([x,w])=>K.box(w,.06,37.6,std(0x3a96d8,.2,{emissive:0x1a5a94,emissiveIntensity:.35}),x,-.02,-1));
 const Z=[-6,-3,0,3,6.4];for(let i=0;i<4;i++){K.box(447,.1,1.9,0x9a9284,220,0,Z[i]);K.inst(new T.BoxGeometry(.24,.1,1.45),std(0x5f4632,1),420,(o,c,k)=>o.position.set(-3+k*1.066,.13,Z[i]));for(const q of[-.38,.38])K.box(447,.12,.09,std(0xc6ccd3,.3,{metalness:.7}),220,.16,Z[i]+q)}K.box(436,.06,1.5,0xd8b27a,226,.0,Z[4]);K.box(12,.06,1.5,0xd8b27a,1,.0,Z[4]);
 // 산: 추풍령 앞뒤가 높다
 K.inst(new T.ConeGeometry(1,1,7),std(0x5f9a58,1,{flatShading:true}),190,(o,c,i)=>{const x=20+i*2.2+R()*1.6;const top=Math.exp(-(((x-232)/26)**2)),h=(2.4+R()*3.6)*(1+1.5*top)*(abs(x-166)<13||abs(x-326)<14||abs(x-97)<8?.45:1);o.position.set(x,h/2-.2,-12-R()*5);o.scale.set(1.6+h*.5,h,1.6+h*.35);const v=.8+R()*.35;c.setRGB(v,v,v*.95)});
 K.round(150,i=>[18+i*2.8+R(),i%3?9.5+R()*7:-9.2-R(),.7+R()*.5,0],[0x6aa84f,0x5a9850,0x86b85c]);
 K.inst(new T.BoxGeometry(1,.03,1),std(0xffffff,.95),110,(o,c,i)=>{o.position.set(24+i*3.7,.03,13+(i%3)*1.9-1.6);o.scale.set(3.3,1,1.7);c.setHex([0xb8cf6a,0xd6c86a,0x9cc060,0xc8b060][i*7%4])});
 const town=(x,n,h0,big)=>K.inst(new T.BoxGeometry(1,1,1),std(0xefe6d4,.8),n,(o,c,i)=>{const h=h0+R()*big;o.position.set(x+(i%7-3)*2.1+R(),h/2-.1,-10-(i/7|0)*1.9);o.scale.set(1.5,h,1.4);c.setHex([0xf4ead6,0xcfdbe4,0xe8cdb0,0xd9c3b0,0xb8cbd8][i%5])});town(-9,28,2,7);town(40,7,1,2);town(97,14,1,2.4);town(75,7,1,2);town(166,21,1.4,4);town(326,21,1.6,5);town(436,21,1.6,5);
 G.gate({x:-7.5,y:0,z:9,k:.5});K.tower('namsan',{x:-14,z:-13,k:.05}).position.y=1;
 [['오산',56],['평택',75],['천안',97],['대전',166],['추풍령',234],['대구',326],['부산',436]].forEach(([n,x])=>{for(const q of[-1.7,1.7])K.cyl(.1,.1,2.6,0x5a4030,x+q,0,-8.4,S,8);const s=K.sign(n,5.2,2.1,'#1f5fa8','#fff');s.position.set(x,3.3,-8.3);S.add(s)});
 // 부산 국밥집
 const SX=455,SZ=-6,SK=.62,W=(x,y,z)=>[SX+x*SK,y*SK,SZ+z*SK],sh=G.shop();sh.position.set(SX,0,SZ);sh.scale.setScalar(SK);const bw=[0,1,2,3,4].map(i=>G.bowl(sh.tb,4-i*2,1.31,.1,.6)),st=bw.map(()=>K.smoke(5,{color:0xfff6e6})),ps=K.smoke(8,{color:0xffffff});const kg=G.guest('ktx',sh);{const l=new T.PointLight(0xffd49a,34,16,1.4);l.position.set(SX-.5,3.1,SZ+1.4);S.add(l)}
 // 다섯 손님
 const kt=K.train({kind:'ktx',n:2,color:0x1f4f9a}),sa=G.sae(1),wa=G.wan(3),se=G.steam(3),ng=G.nag(S,1.5);const OF=[7,4.45,3.65,2.7,0],TR=[kt,sa,wa,se];TR.forEach(g=>g.scale.setScalar(.5));
 // 새마을호 식당칸(옆이 트임)
 const di=K.grp(-17.4,0,0,sa),iv=em(0xf6f0de,.14,.4),gr=em(0x1f8a6a,.2,.5);K.rbox(16.6,.9,2.9,.15,iv,0,.9,0,di);K.box(16.62,.4,2.94,gr,0,1.05,0,di);K.box(16.62,.12,2.96,em(0xf2b52a,.3),0,1.6,0,di);K.rbox(16.8,.45,3.05,.2,0xcfd3d2,0,4.4,0,di);K.box(16.4,2.7,.12,em(0xf3e2c0,.25),0,1.75,-1.38,di);for(const x of[-8.2,-2.8,2.8,8.2])K.box(.3,2.7,.2,iv,x,1.75,1.3,di);K.inst(new T.BoxGeometry(1.7,1.2,.1),em(0xbfe4ff,.5),6,(o,c,i)=>o.position.set(-6.7+i*2.7,3.3,-1.3),di);for(const X of[-5.4,5.4])K.box(3.2,.6,2.1,0x2a2d32,X,.3,0,di);
 for(let i=0;i<4;i++){K.box(1.5,.1,1.5,std(0xffffff,.8,{emissive:0xffffff,emissiveIntensity:.25}),-5.6+i*3.7,2.75,-.1,di);K.box(1.52,.45,1.52,std(0xf6f0e6,.9,{emissive:0xffffff,emissiveIntensity:.15}),-5.6+i*3.7,2.32,-.1,di);K.cyl(.42,.36,.06,0xffffff,-5.6+i*3.7,2.85,0,di,20);K.cyl(.16,.12,.36,em(0xd23a2c,.3),-5.1+i*3.7,2.85,-.4,di,12);K.rbox(.35,1.5,1.2,.1,0xb8452c,-7+i*3.7,1.8,-.1,di);K.add(new T.SphereGeometry(.22,12,8),em(0x8a4a24,.3),-5.6+i*3.7,2.95,0,di).scale.y=.5}
 const sg=G.guest('sae',di,1.18);sg.position.set(-6.65+3.7*1,1.8,-.1);sg.sit();const s2=G.man({color:0xe8b0c0,hat:'bun',hc:0x2a2420,k:1.12},di);s2.position.set(-6.65+3.7*2,1.8,-.1);s2.sit();
 // 나루터
 const bt=K.grp(10,0,8.4),wd=std(0x8a5a34,.8);{const s=new T.Shape();s.moveTo(-3,.9);s.quadraticCurveTo(-2.4,0,-1.4,0);s.lineTo(1.4,0);s.quadraticCurveTo(2.4,0,3,.9);s.lineTo(-3,.9);const g=new T.ExtrudeGeometry(s,{depth:1.7,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:2});g.translate(0,0,-.85);K.add(g,wd,0,-.2,0,bt);K.box(4.4,.05,1.4,0x5a3a20,0,.72,0,bt)}bt.scale.setScalar(.72);const bm=G.man({color:0xe9e0c8,hat:'cap',hc:0xd0a45a,k:1.7},bt);bm.position.set(-1.6,.7,0);const pole=K.cyl(.06,.06,6,0x7a5230,-1,-1,.9,bt,8);pole.rotation.z=.25;
 K.box(2.4,.24,1.8,wd,7.4,0,8.6);const jp=K.grp(3.4,0,9.6);K.cyl(.13,.16,3.4,0x6a4024,0,0,0,jp,10);const jb=K.box(.6,2.2,.3,0x8a5a34,0,1.1,.12,jp);const js=K.sign('한강 나루',3.6,1.3,'#7a4a2c','#fff6df');js.position.set(0,3.7,.1);jp.add(js);
 const wt=[[2.3,8.2,0xe8c0b0,'bun'],[1.2,7.4,0xcfd9e8,'gat']].map(([x,z,c,h])=>{const m=G.man({color:c,hat:h,hc:0x2a2420,robe:h=='gat',k:1.35},S);m.position.set(x,0,z);return m});
 const cl=K.clouds(26,300,34,30,70,.9);cl.forEach((m,i)=>{m.position.x+=220;m.position.z=-150-60*(i%4)});const bd=K.birds(8,0xffffff);const stm=K.smoke(14,{color:0xf4f4f4}),wst=K.smoke(8,{color:0x9aa0a8});
 const c1=6.35,c2=L(2)-.15,at={k:434,s:242,w:84,e:59};
 const P1=[[0,7.5,3.6,12,12.5,1.4,-3],[2.4,26,4.6,13.5,28.5,1,-3],[c1,51,6,15.5,54,.6,-3.4]];
 const P2=[[c1-.1,...W(-6.4,5.6,17),...W(-3.6,3.1,-3)],[L(1)+3,...W(-1,4.8,14),...W(-.6,2.6,-1.4)],[c2,...W(1.6,4.2,10.5),...W(1.2,2.4,-1)]];
 const P3=[[c2-.1,470,12,22,446,2,-5],[L(2)+1.6,436,14,24,416,1,-5],[X(2)-.5,276,11,21,254,1.6,-4],[L(3)+.4,250,5.6,14,241,1,-3.4],[L(3)+2.3,239,3.6,8.6,236.5,1.5,-3],[X(3)+.1,240.5,3.4,8.2,238,1.5,-3],[L(4)+.9,190,12,20,168,1.6,-5],[L(4)+2.6,122,10,20,102,1.2,-5],[L(4)+4,95,5,14,85,1,-1],[X(4)+.1,94,4.4,13,85,1.1,-1],[L(5)+1.2,69,4,13.5,59.5,1.2,1.6],[X(5)+.1,67,3.6,12,60,1.4,1.6],[L(6)+1,44,9,22,24,1,2],[X(6)+.3,24,7,20,12,.6,5],[L(7)+.6,16.5,3.8,16,6.6,1.6,7.6],[DUR,14.4,3,14.6,6.4,1.7,7.6]];
 const Q=[[0,P1],[c1,P2],[c2,P3]];
 return t=>{const c=G.shots(Q,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('day','day',0,110,420,34,c[3],0,0);K.note('',0);sea.up(t,.5);bd(t,8,9,-4,9,.6);
  const m=t<c1?12+Math.round(t/c1*24):137;K.hud(t<c1?`아침 6시 ${m}분`:'아침 8시 17분','',1);
  const f=t<c1?t/c1:1,a=t<c1;const xs=a?[38.6+78*f,21.2+42.4*f,7.4+15*f,5.2+10.4*f,.8+1.6*f]:[at.k,at.s+(t-L(3))*1.1,at.w+(t-L(4)-3.6)*.9,at.e+(t-L(5)-1)*.8,6.6];
  TR.forEach((g,i)=>{g.position.set(xs[i]-OF[i]+(i?0:0),.2+.015*sin(t*17+i),Z[i])});se.roll((a?xs[3]:t*.8+20)*2.2);
  stm(t,se.position.x+2,3,Z[3],{rise:4.5,size:3,wind:-3.4,spread:.4,a:.85});wst(t,wa.position.x-.4,2.6,0,{rise:2.4,size:1.4,wind:-2.6,spread:.2,a:.45});
  if(a){ng.position.set(xs[4]-1,0,Z[4]);ng.walk(t*8,1)}else{ng.position.set(6.7,.24,8.4);ng.walk(0,0);ng.rotation.y=0;ng.b.rotation.z=-.05+.05*sin(t*1.6);const w=sm(L(7)+1.4,L(7)+1.8,t);ng.arm(0,.2+w*(1.9+.35*sin(t*7)),-.3*w);ng.lg[0].rotation.z=.18*Math.max(0,sin(t*6))}
  bt.visible=!a;bt.position.set(mix(13.2,11.1,sm(L(6),DUR,t)),.02+.05*sin(t*1.8),8.4);bt.rotation.x=.03*sin(t*1.5);bm.arm(1,.9+.35*sin(t*2.2));bm.arm(0,.9+.3*sin(t*2.2));bm.b.rotation.z=.1*sin(t*2.2);wt.forEach((g,i)=>{g.b.rotation.z=.05*sin(t*1.7+i*2);g.arm(0,.3+.25*sin(t*2+i))});
  const o=sm(L(1)-.1,L(1)+.35,t)*(1-sm(L(1)+2.2,L(1)+2.8,t));sh.door.rotation.y=1.5*o;sh.bell.ring(t,[L(1)+.05,L(1)+.5]);G.come(kg,0,(t-L(1)-.1)/4.6);if(t>L(1)+4.8)kg.am[1].rotation.z=1.1+.55*sin((t-L(1))*3.4);
  if(t>c1&&t<c2+4){bw.forEach((b,i)=>st[i](t+i*1.3,...W(3.4-i*2,2.35,1.1),{rise:1.7,size:.9,wind:.1,spread:.12,a:.6}));ps(t,...W(6.6,2.6,-2.6),{rise:2.6,size:2,wind:.2,spread:.5,a:.7})}else{st.forEach(q=>q(t,0,-50,0,{a:0}));ps(t,0,-50,0,{a:0})}
  sg.arm(1,.9+.5*sin(t*3));sg.arm(0,.9);s2.arm(1,.9+.4*sin(t*2.6+1));s2.arm(0,.8);s2.b.rotation.z=.04*sin(t*2);
  const lb=(id,n,x,y,z,s,e)=>K.lab(id,n,x,y,z,sm(s,s+.3,t)*(1-sm(e-.3,e,t)));lb('a','새마을호 1980년대',xs[1]-4.6,3.4,-3,L(3)+1.95,X(3)+.1);lb('b','완행열차 1980년대',xs[2]+3,3.1,0,L(4)+4.3,X(4)+.3);lb('c','증기기관차 1905년',xs[3]-5,3.4,3,L(5)+1.2,X(5)+.3);lb('d','나그네 조선 시대',ng.position.x,3.9,8.4,L(7)+.7,DUR+1)}}
export const cues=(L,X,DUR)=>[[.2,'whoosh',.26,1.6,300,1500],[.6,'horn',.12,330,.7],[L(0)+2.6,'whoosh',.16,1.4,240,900],[L(1)+.05,'bell',.3,1250,.9],[L(1)+.5,'bell',.24,1420,.9],[L(1)+4.7,'thud',.12,170,.16],[L(2)+.3,'whoosh',.2,2.6,200,900],[L(3)+.5,'whoosh',.16,1.2,260,900],[L(3)+2.4,'pop',.12,900],[L(4)+.2,'whoosh',.2,2.8,220,900],[L(4)+3.9,'horn',.14,250,.6],[L(5)+1.1,'horn',.2,360,1.1],...[0,1,2,3,4,5].map(i=>[L(5)+2+i*.42,'thud',.12,190,.12]),[L(6)+.2,'whoosh',.14,2,200,700],[L(7)+.3,'drip',.2],[L(7)+1.6,'drip',.16],[L(7)+1.5,'pop',.2,420]];
