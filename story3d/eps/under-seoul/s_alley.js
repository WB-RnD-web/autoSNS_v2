import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;const PI=Math.PI;
  // 유리구슬(이 편의 주인공. 다섯 장면이 똑같다)
  const marble=(r,p=S)=>{const g=K.grp(0,0,0,p),q=g.r=K.grp(0,0,0,g);[0xff7a1a,0xffdc3a,0xffffff].forEach((c,i)=>{const G=new T.PlaneGeometry(2,2,6,22),P=G.attributes.position;for(let j=0;j<P.count;j++){const u=P.getX(j),v=P.getY(j)*.93,w=.72*r*Math.sqrt(1-v*v)*u,a=v*1.5+i*PI/3;P.setXYZ(j,Math.cos(a)*w,v*r*.9,Math.sin(a)*w)}G.computeVertexNormals();q.add(new T.Mesh(G,K.std(c,.5,{side:T.DoubleSide,emissive:c,emissiveIntensity:.55})))});
    q.add(new T.Mesh(new T.SphereGeometry(r*.98,30,20),new T.MeshBasicMaterial({color:0x0b87a8,side:T.BackSide})));const s=new T.Mesh(new T.SphereGeometry(r,36,24),K.std(0x8ff2ff,.06,{transparent:true,opacity:.3,metalness:.2,emissive:0x1fb8dc,emissiveIntensity:.5,depthWrite:false}));s.castShadow=true;g.add(s);K.glow(0xffffff,r*.8,-r*.36,r*.44,r*.82,g,.95);g.h=K.glow(0x5fe9ff,r*4.6,0,0,-r*.3,g,.42);return g};
  const std=(c,r=.9,o)=>K.std(c,r,o);
  // ── 땅 위: 눈 온 저녁 길, 가게, 붕어빵 수레 ──
  const snow=std(0xe9f0fa,.95),road=std(0x7f8aa6,.9);
  for(const [w,d,x,z]of[[90,76,-46.2,-32],[90,76,46.2,-32],[2.4,69.2,0,-35.4],[2.4,5.2,0,3.4]])K.box(w,1.2,d,road,x,-1.2,z);
  K.box(170,.16,16,snow,0,0,-15);K.box(40,.1,1.1,snow,-23,0,1.2);K.box(40,.1,1.1,snow,24,0,1.4);K.box(170,.14,1.4,snow,0,0,5.2);
  for(let i=0;i<20;i++)K.box(3.4,.03,.2,std(0xffe39a,.8,{emissive:0xffd36a,emissiveIntensity:.3}),-76+i*8,.005,-4.6);
  const grate=std(0x9aa4b4,.35,{metalness:.7});for(const s of[-1,1]){K.box(.16,.14,1.9,grate,s*1.28,0,0);K.box(2.7,.14,.16,grate,0,0,s*.88)}for(let i=0;i<4;i++)K.box(.11,.12,1.7,grate,-1.02+i*.27,0,0);
  const pt=new T.Mesh(new T.BoxGeometry(2.4,7,1.6),std(0x4a5668,.95,{side:T.BackSide,emissive:0x14303c,emissiveIntensity:.5}));pt.position.set(0,-4.7,0);S.add(pt);
  const SG=['국밥','약국','분식','철물','다방','꽃집','미용실','빵집'],SC=['#d8452f','#1f8a5b','#e08a1c','#2d6fc4','#7a4a2c','#d9568a','#6a4fc0','#c98a1c'];
  for(let i=0;i<12;i++){const x=-60+i*11,h=9+(i*7%5)*3,z=-17-(i%3);const wt=K.tex(96,96,(c,w,hh)=>{c.fillStyle='#000';c.fillRect(0,0,w,hh);for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(R()<.6){c.fillStyle=['#ffd98a','#ffe9b8','#ffc97a'][(R()*3)|0];c.fillRect(8+a*30,10+b*30,20,17)}});
    const m=std([0x6b5f7a,0x4f6480,0x7a6260,0x5a6a72][i%4],.9,{emissive:0xffffff,emissiveMap:wt,emissiveIntensity:.95});K.box(10.4,h,8,m,x,0,z);K.box(10.8,.5,8.4,snow,x,h,z);K.box(9,2.7,.3,std(0xffe0a8,.7,{emissive:0xffc878,emissiveIntensity:.85}),x,.2,z+4.05);const s=K.sign(SG[i%8],6.5,1.5,SC[i%8],'#fff',120);s.position.set(x,4,z+4.3);S.add(s)}
  for(let i=0;i<5;i++)K.apt({w:20,d:11,floors:14+(i*5%7),x:-62+i*31,z:-52-(i%2)*8,lit:.5}).light(1);
  for(const x of[-13,13]){K.cyl(.12,.16,7,0x2f3850,x,0,-6.4,S,10);K.box(1.5,.2,.4,0x2f3850,x+(x<0?.6:-.6),6.9,-6.4);K.glow(0xffce7a,8,x+(x<0?1.1:-1.1),6.6,-6.3,S,.85)}
  // 수레
  const cart=K.grp(-4.6,0,-4.3);{K.rbox(4.2,1.5,2,.12,0xe2552d,0,.55,0,cart);K.box(4.5,.14,2.4,0xf6ead2,0,2.05,0,cart);for(const s of[-1,1])for(const q of[-1,1])K.cyl(.05,.05,2,0xf0e4cc,s*2,2.1,q*.95,cart,8);for(let i=0;i<8;i++)K.box(.56,.16,2.9,i%2?0xfff6e4:0xe2552d,-1.96+i*.56,4.1,0,cart);K.box(4.7,.14,3,snow,0,4.26,0,cart);for(const s of[-1,1]){const w=K.cyl(.5,.5,.16,0x2f3850,s*1.4,.05,1.05,cart,20);w.rotation.x=PI/2;w.position.y=.5}
    const sg=K.sign('붕어빵',2.9,.9,'#fff2c8','#c4391c',160);sg.position.set(0,1.3,1.04);cart.add(sg);const f=new T.Shape();f.moveTo(.5,0);f.quadraticCurveTo(.15,.3,-.28,.07);f.lineTo(-.52,.24);f.lineTo(-.52,-.24);f.lineTo(-.28,-.07);f.quadraticCurveTo(.15,-.3,.5,0);const G=new T.ExtrudeGeometry(f,{depth:.12,bevelEnabled:true,bevelSize:.03,bevelThickness:.04,bevelSegments:2}),M=std(0xd98a34,.6,{emissive:0x7a3f0c,emissiveIntensity:.4});for(let i=0;i<5;i++){const q=K.add(G,M,-1.5+i*.75,2.55,.55,cart);q.rotation.x=-.25}
    K.glow(0xffc860,6.5,0,3.5,.9,cart,.7)}
  const pl=new T.PointLight(0xffc070,46,15,1.5);pl.position.set(-3.4,3.2,-1.8);S.add(pl);const steam=K.smoke(10,{color:0xf2f6ff});const seller=K.doll({color:0x2f7a5a,hat:0xf0ede4,x:-4.6,z:-5.9,y:.5});
  const kid=K.doll({color:0xe0432f,k:.72,x:1.9,z:-1.5}),mom=K.doll({color:0x3558a8,x:-1.8,z:-1.6});K.add(new T.SphereGeometry(.34,18,12,0,6.3,0,1.5),std(0xffd23c,.8),0,1.56,0,kid);K.add(new T.SphereGeometry(.13,12,8),std(0xffffff,.9),0,1.94,0,kid);
  // 구멍에 넣은 손: 파란 소매와 빨간 벙어리장갑
  const arm=K.grp(-.35,0,.1);{const s=K.add(new T.CapsuleGeometry(.2,1.5,6,14),std(0x3558a8,.8),-.52,1.02,-.5,arm);s.rotation.set(-.42,0,-.52);const m=std(0xe8452f,.75);const h=K.add(new T.SphereGeometry(.29,16,12),m,0,.05,0,arm);h.scale.set(.85,1.25,.7);K.add(new T.SphereGeometry(.13,10,8),m,.27,.18,0,arm)}
  const flakes=K.fall(260,[60,22,34],new T.SphereGeometry(.09,6,5),new T.MeshBasicMaterial({color:0xffffff}));
  const far=K.fall(200,[110,30,30],new T.SphereGeometry(.14,5,4),new T.MeshBasicMaterial({color:0xdfe8ff}));
  // ── 땅 밑: 색색으로 불 켜지는 칸들 [위, 아래, 빛, 어두운 색, 흙 색] ──
  const F=6,W=78,LV=[[-1.2,-8,0x2f9ae8,0x16406e,0x2a4a78],[-9.6,-18,0xffb63a,0x7a4410,0x6e4a34],[-19.6,-27,0x2fe0a0,0x0c5a48,0x2f5f58],[-28.6,-37,0xfff0b8,0x6e6a58,0x5a6076],[-38.6,-47,0xb07aff,0x3a2078,0x4a3f7c]],E=LV.map(()=>[]),hz=LV.map(()=>[]);
  const em=(i,c,k,o={},r=.7)=>{const m=std(o.dark||c,r,{emissive:c,emissiveIntensity:k,...o.m});E[i].push([m,k]);return m};const gl=(i,c,s,x,y,z,o)=>{const g=K.glow(c,s,x,y,z,S,0);hz[i].push([g,o]);return g};
  const speck=(b,cs)=>K.tex(512,256,(c,w,h)=>{c.fillStyle=b;c.fillRect(0,0,w,h);for(let i=0;i<150;i++){c.globalAlpha=.3;c.fillStyle=cs[i%cs.length];c.beginPath();c.ellipse(R()*w,R()*h,6+R()*20,4+R()*10,R()*3,0,7);c.fill()}},5,1);
  const lt=(c,k)=>'#'+new T.Color(c).lerp(new T.Color(k>0?0xffffff:0x000000),Math.abs(k)).getHexString();
  LV.forEach(([a,b,c,d,e],i)=>{const h=a-b,m=em(i,c,.42,{dark:d,m:{emissiveMap:K.tex(8,128,(x,w,hh)=>{const q=x.createLinearGradient(0,0,0,hh);q.addColorStop(0,'#fff');q.addColorStop(1,'#555');x.fillStyle=q;x.fillRect(0,0,w,hh)})}});K.box(W,h,.6,m,0,b,-10.6);
    const so=std(0xffffff,1,{map:speck(lt(e,.01),[lt(e,.25),lt(e,-.3),lt(e,.12)])});for(const s of[-1,1])K.box(90,h+1.6,16.6,so,s*(W/2+45),b-1.6,-2.3);K.box(W,1.6,16.6,so,0,b-1.6,-2.3);K.box(W,.14,16,em(i,c,.16,{dark:lt(e,.35)}),0,b,-2.4);K.box(W,.18,.3,em(i,c,.9),0,b-.05,F+.05);for(const q of[-1,0,1])gl(i,c,28,q*24,(a+b)/2,-6,.3)});
  // 1 물관과 하수도
  const P1=K.grp();const pipeM=em(0,0x35b4ff,.4,{dark:0x2a7fd0},.3);const tube=(r,l,m,x,y,z)=>{const q=K.add(new T.CylinderGeometry(r,r,l,24),m,x,y,z,P1);q.rotation.z=PI/2;return q};tube(.85,W,pipeM,0,-3.2,2.6);for(let i=0;i<11;i++)tube(1.1,.4,std(0x1f5fa8,.4,{emissive:0x1f5fa8,emissiveIntensity:.4}),-35+i*7,-3.2,2.6);
  const wet=K.inst(new T.SphereGeometry(.3,10,8),new T.MeshBasicMaterial({color:0xd6f6ff}),50,()=>{},P1),ob=new T.Object3D();
  const bt=K.tex(256,256,(c,w,h)=>{c.fillStyle='#7d5a48';c.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=['#d08a62','#c47a56','#dc9c74','#b8704e'][(i*3+j*5)%4];c.fillRect(i*32+2,j*32+2+((i%2)*16),28,28)}},4,34);const sp=new T.Mesh(new T.CylinderGeometry(1.75,1.75,W,28,1,true,PI*.42,PI*1.2),std(0xffffff,.9,{side:T.DoubleSide,map:bt,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:.22}));sp.rotation.z=PI/2;sp.position.set(0,-6.1,-1.6);P1.add(sp);
  K.box(W,.5,2.6,std(0x7fb8a8,.2,{emissive:0x3f8f80,emissiveIntensity:.4}),0,-7.35,-1.4,P1);const foam=K.inst(new T.SphereGeometry(.24,8,6),new T.MeshBasicMaterial({color:0xffffff}),78,()=>{},P1);
  const DX=[-7.6,-11.6],dr=[0xf4f2ea,0xcfe6f2].map((c,i)=>{K.cyl(.45,.45,3.4,std(0xe0793a,.6,{emissive:0xe0793a,emissiveIntensity:.3}),DX[i],-4.6,-.9,P1,18);K.cyl(.62,.62,.35,std(0xe0793a,.6,{emissive:0xe0793a,emissiveIntensity:.3}),DX[i],-4.7,-.9,P1,18);return K.inst(new T.SphereGeometry(.3,10,8),new T.MeshBasicMaterial({color:c}),16,()=>{},P1)});
  // 2 조선 골목
  const roofG=(w,h,d)=>{const s=new T.Shape();s.moveTo(-w/2,.25);s.quadraticCurveTo(-w*.2,.15,0,h);s.quadraticCurveTo(w*.2,.15,w/2,.25);s.lineTo(w/2,0);s.lineTo(-w/2,0);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g};
  for(let i=0;i<14;i++){const x=-35+i*5.4,z=-4.5+(i%2)*1.3,g=K.grp(x,-18,z),tile=i%3!=1;K.box(3.9,2.3,3.4,std(0xf0dcb8,.9),0,0,0,g);for(const q of[-1.1,1.1])K.box(1,1.1,.1,em(1,0xffc85a,1.2),q,.7,1.72,g);K.box(.9,1.7,.12,0x6b4426,0,0,1.72,g);K.add(roofG(5.4,1.9,4.8),std(tile?0x54606e:0xd9a441,.9),0,2.2,0,g)}
  for(let i=0;i<13;i++){const x=-32.4+i*5.4;K.cyl(.05,.05,2.6,0x5a3a20,x,-18,1.2,S,6);K.add(new T.SphereGeometry(.36,14,10),em(1,0xffa83a,1.5),x,-15.3,1.2).scale.y=1.2;gl(1,0xffb347,4,x,-15.3,1.4,.6)}
  const folk=K.crowd(16,i=>[-34+i*4.3+(i%2),2.6+(i%3)*.7,.95,-18],[0xf6f2e6,0xf0a8b8,0x8fd0b8,0xf6f2e6,0x9ab8e8]);
  // 3 돌고드름 방
  K.inst(new T.ConeGeometry(.5,1,8),em(2,0xaaffe0,.5,{dark:0xcfeee2}),100,(o,c,i)=>{const h=.8+R()*2.4;o.position.set(-38+R()*76,-19.6-h/2,-9+R()*12);o.rotation.x=PI;o.scale.set(.6+R()*.5,h,.6+R()*.5)});K.box(W,.2,14,std(0x4fae94,.2,{metalness:.3}),0,-27,-3.4);
  // 4, 5 지하철과 더 깊은 열차
  const tr=K.train({n:2,color:0x2f9a5a}),gx=K.train({n:2,color:0x7a4ae0});for(const [i,y]of[[3,-37],[4,-47]]){K.box(W,.5,5,0x5a6478,0,y,0);for(const z of[-1.1,1.1])K.box(W,.16,.18,std(0xd0d6de,.3,{metalness:.7}),0,y+.5,z);for(let k=0;k<15;k++)K.box(3,.16,.4,em(i,i==3?0xfff6d8:0xe0c8ff,1.6),-35+k*5,y+7.7,-2)}K.box(W,1.4,.3,em(3,0x5ad08a,.5),0,-34.5,-9);
  // 6 바위
  const gran=K.tex(1024,512,(c,w,h)=>{c.fillStyle='#d99a92';c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){c.globalAlpha=.75;c.fillStyle=['#f6d9d0','#b9736e','#fff4ee','#6a4a58','#e8b0a4','#f2c6b8'][i%6];const x=R()*w,y=R()*h,s=3+R()*9;c.beginPath();for(let k=0;k<6;k++){const a=k/6*6.28;c.lineTo(x+Math.cos(a)*s*(.6+R()*.6),y+Math.sin(a)*s*(.6+R()*.6))}c.fill()}},4,1);
  const rk=K.std(0xffffff,.8,{map:gran,emissive:0xffffff,emissiveMap:gran,emissiveIntensity:.05});K.box(224,36,16.6,rk,0,-84.6,-2.3);const cry=K.inst(new T.OctahedronGeometry(.5,0),new T.MeshBasicMaterial({color:0xffe2ee}),60,(o,c,i)=>{o.position.set(-50+R()*100,-50-R()*20,F+.1);o.scale.setScalar(.3+R()*.7);o.rotation.set(R()*3,R()*3,0)});
  const rg=K.glow(0xff9ab0,46,0,-54,F+1,S,0);
  const wh=new T.Color(0xffffff);const trail=new T.Mesh(new T.CylinderGeometry(.16,.16,1,8),new T.MeshBasicMaterial({color:0x9ff4ff,transparent:true,opacity:.8}));S.add(trail);const mb=marble(.5);
  // 지구: 수도관을 다 이으면
  const G=K.globe(5,{hl:{'South Korea':'#ff5a3c','United States of America':'#f2c84a'}});G.position.set(33,-9,16);G.face(58,-152);const v3=a=>new T.Vector3(...a).normalize(),A=v3(G.at(37.5,127)),B=v3(G.at(40.7,-74)),O=B.clone().addScaledVector(A,-A.dot(B)).normalize();const pts=[];for(let i=0;i<=40;i++){const a=2.12*i/40;pts.push(A.clone().multiplyScalar(Math.cos(a)).addScaledVector(O,Math.sin(a)).multiplyScalar(5.22+.35*Math.sin(Math.min(1,i/33)*PI)).toArray())}const rt=K.route(pts,{color:0x35b4ff,w:.17},G),w3=new T.Vector3();
  // ── 시간 ──
  const t0=3.25,f0=L(2)+1.6,f1=X(2)+1.0,pass=LV.map(([a])=>mix(f0,f1,Math.sqrt((1-a)/57))),up0=X(3)-.9,up1=X(3)+.5,dn=L(7)+.5;
  const roll=t=>{const e=1-Math.pow(1-clamp(t/t0),1.5);return[mix(11.5,.32,e),.5,mix(3.1,.05,e*e)]};
  const mp=t=>{if(t<t0)return roll(t);if(t<f0-.4){const u=t-t0;return[.32,.5-7*u*u-.4*u,.05]}if(t<f1){const k=clamp((t-f0)/(f1-f0));return[0,1-54.6*k*k,6.9]}
    if(t<up0)return[0,-53.6+.9*Math.abs(Math.sin(t*4))*Math.exp(-(t-f1)*1.5),7.4];if(t<up1){const k=sm(up0,up1,t);return[mix(0,-4,k),mix(-53.6,-2.1,k),mix(7.4,4.6,k)]}return[-4,-2.1+.35*Math.abs(Math.sin((t-up1)*2.6))*Math.exp(-(t-up1)*.3),2.8]};
  const c1=[[0,12.7,1.05,5.7,11.1,.62,3],[1.3,6.9,1.3,5.3,4.6,.55,1.7],[2.6,2.3,2.4,5,.6,.3,.3],[3.7,.9,3.6,4.2,.1,-.1,0],[L(1)-.4,1.6,5.4,6.2,-.1,.3,-.3],[X(1)-.6,-2.4,4.6,5.6,-.1,.2,-.3],[L(2)+.2,-5,5.2,12.5,-1,1.4,-2],[f0+.2,-3,2.2,30,0,-1,0],[mix(f0,f1,.62),2,-14,42,0,-18,0],[f1-.1,5,-44,44,0,-48,0],[L(3)+.8,3,-41,50,0,-45,0],[L(3)+5,-4,-25,86,0,-29,0],[X(3)-.6,-6,-23,85,0,-28,0],[L(4)+.7,-6.5,-3,17.5,-3.6,-3.6,2],[X(4),-3,-3.6,16,-2.6,-4.1,2],[L(5)+1.1,25,-5.4,33,27.8,-10.2,10],[X(5)-.2,29,-6.4,33,28.8,-10.4,10],[L(6)+.8,-4.6,-3.4,15,-7.4,-5.7,-1],[X(6),-8.4,-4,13.6,-8,-6,-1],[L(7)+1.8,-4,-8.6,19,-3.4,-10.2,0],[L(7)+3.3,-3,-12.4,20,-1.4,-15.2,0],[DUR,2,-14.4,13.5,1.4,-16.2,0]];
  return t=>{const c=path(c1,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('dusk','night',.5,60,420,t<f0?26:72,c[3],c[4]>-2?0:c[4],0);const uk=sm(f0-.2,f0+.8,t);K.hemi.intensity=mix(K.hemi.intensity*1.25,1.25,uk);K.hemi.color.lerp(wh,.75*uk);K.hemi.groundColor.lerp(wh,.45*uk);K.sun.intensity=mix(K.sun.intensity,1.9,uk);K.sun.color.lerp(wh,.8*uk);if(uk>0){const q=K.sun.target.position;K.sun.position.set(q.x+40*uk,q.y+90,q.z+mix(60,190,uk))}P1.visible=t>f0-.1;pt.visible=!P1.visible;
    const m=mp(t);mb.position.set(...m);let sc=t<f0-.3?1:t<up1-.6?mix(1.7,6,sm(f0,f1,t)):mix(6,1.2,sm(up1-.6,up1+.3,t));if(t>dn)sc=1.6;mb.scale.setScalar(sc);mb.r.rotation.set(.35,0,t<t0?(11.5-m[0])/.5:t*1.1);
    if(t>L(7)){const k=sm(dn,L(7)+3.5,t);mb.position.set(mix(-4,.4,k),mix(-2.1,-15.4,k)+.25*Math.sin(t*2.4)*k,mix(4.6,4.4,k))}
    trail.visible=t>f0&&t<up1+.2;const y=Math.min(-.2,m[1]);trail.scale.set(sc*.45,Math.max(.02,-y),sc*.45);trail.position.set(m[0]*.5,y/2,m[2]);trail.material.opacity=.75*(1-sm(up1-.3,up1+.2,t));
    // 손
    const h=sm(L(1)-.2,L(1)+.6,t)*(1-sm(X(1)+.1,X(1)+.6,t));arm.visible=h>.01;arm.position.set(-.3+.12*Math.sin(t*5),mix(1.6,-.5,h)+.12*Math.sin(t*3.1),.1);
    mom.rotation.set(.55*h,0,-.3*h);kid.position.y=.12*Math.abs(Math.sin(t*5))*(t<L(1)?1:.35);kid.rotation.z=.12*h;seller.position.y=.5+.05*Math.sin(t*4);
    steam(t,-4.4,2.9,-3.9,{rise:3.4,size:1.5,wind:1,spread:1.2,a:.55});flakes(t,.16,c[3]*.5,0,-6,1);far(t,.1,0,0,-26,1);
    // 칸마다 불
    LV.forEach((_,i)=>{const a=sm(pass[i]-.15,pass[i]+.5,t);let k=.05+a;if(i>0)k*=1-.86*sm(L(4)-.2,L(4)+.8,t);if(i==1)k=Math.max(k,1.05*sm(L(7)+2.3,L(7)+3.6,t));E[i].forEach(([q,b])=>q.emissiveIntensity=b*k);hz[i].forEach(([g,o])=>g.material.opacity=o*Math.min(1,k))});
    const rb=sm(f1-.6,f1+.2,t);rk.emissiveIntensity=.06+.42*rb;rg.material.opacity=.4*rb;cry.visible=rb>.02;cry.material.color.setRGB(1,.78+.2*Math.sin(t*3),.9);
    tr.position.set(-44+((t*13)%104),-36.4,.2);gx.position.set(58-((t*26+20)%132),-46.4,.2);gx.rotation.y=PI;folk.hop(t,.12);
    for(let i=0;i<50;i++){ob.position.set(-39+((i*1.55+t*3.2)%77.5),-3.2+.4*Math.sin(i*2.1+t*2),3.52);ob.scale.set(1.5,.55,.3);ob.updateMatrix();wet.setMatrixAt(i,ob.matrix)}wet.instanceMatrix.needsUpdate=true;
    for(let i=0;i<78;i++){ob.position.set(39-((i+t*2.4)%78),-6.84+.07*Math.sin(i+t*4),-1.9+(i*7%5)*.32);ob.scale.set(1.3,.4,.8);ob.updateMatrix();foam.setMatrixAt(i,ob.matrix)}foam.instanceMatrix.needsUpdate=true;
    const pour=sm(L(6)-.4,L(6)+.6,t);dr.forEach((q,j)=>{for(let i=0;i<16;i++){const k=(i/16+t*(1.05+j*.15))%1;ob.position.set(DX[j]+.12*Math.sin(i*4),-4.6-2.3*k*k,-.9);ob.scale.setScalar(.95*pour*(.7+.4*((i*3)%4)/3)+.01);ob.updateMatrix();q.setMatrixAt(i,ob.matrix)}q.instanceMatrix.needsUpdate=true;q.visible=pour>.02});
    const gk=back(L(5)-.1,L(5)+.8,t)*(1-sm(L(6)-.3,L(6)+.3,t));G.visible=gk>.01;G.scale.setScalar(Math.max(.01,gk));rt.set(sm(L(5)+.9,X(5)-.5,t));const lab=(id,s,la,lo,a)=>{w3.set(...G.at(la,lo)).multiplyScalar(1.02).applyEuler(G.rotation).add(G.position);K.lab(id,s,w3.x,w3.y,w3.z,gk>.5?a*(1-sm(X(5)-.45,X(5)-.15,t)):0)};
    lab('se','서울',37.5,127,sm(L(5)+.9,L(5)+1.3,t));lab('ny','뉴욕',40.7,-74,sm(L(5)+4,L(5)+4.5,t));
    K.hud('1m 남짓','땅 밑',sm(L(4)+.4,L(4)+.9,t)*(1-sm(L(5)-.1,L(5)+.3,t)));K.note('',0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,L(2)+2,420,.4,1.5],...[...Array(13)].map((_,i)=>[.05+i*.24+i*i*.002,'tick',.16]),[3.2,'pop',.34,620],[3.5,'drip',.3,900],[4.3,'drip',.18,620],[L(1)+.4,'flap',.1],[L(2)+1.6,'whoosh',.24,2.6,200,900],...[0,1,2,3,4].map(i=>[L(2)+2.9+i*1.05,'bell',.13,420+i*90,1.2]),[X(2)+1.05,'thud',.3,110,.4],[X(3)-.9,'whoosh',.18,1.2,300,1200],[L(4)+.5,'pop',.2,700],[L(5)+.1,'pop',.24,420],[L(5)+1,'rise',.12,3.6,300,800],...[...Array(8)].map((_,i)=>[L(6)+.3+i*.55,'drip',.13,500+(i*97%300)]),[L(7)+.6,'whoosh',.16,1.6,160,500],[L(7)+3.1,'bell',.16,520,2]];
