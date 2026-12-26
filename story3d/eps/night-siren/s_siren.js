import {sm,mix,path,back,clamp} from './lib.js';
const PI=Math.PI;
// 걷고 뛰는 나무 인형 무리
const folk=(K,n,cols)=>{const {T}=K,a=new T.CapsuleGeometry(.36,.62,5,10);a.translate(0,.68,0);const b=new T.SphereGeometry(.31,12,9);b.translate(0,1.56,0);
  const A=K.inst(a,K.std(0xffffff,.8),n,(o,c,i)=>c.setHex(cols[i%cols.length])),B=K.inst(b,K.std(0xffffff,.7,{emissive:0x6b543c,emissiveIntensity:.35}),n,(o,c,i)=>c.setHex([0xf0d0a8,0xf6dcc0,0xe2bd92][i%3])),o=new T.Object3D();
  return{set(i,x,z,ry=0,k=1,y=0,lean=0){o.position.set(x,y,z);o.rotation.set(0,ry,-lean,'YXZ');o.scale.setScalar(Math.max(.0001,k));o.updateMatrix();A.setMatrixAt(i,o.matrix);B.setMatrixAt(i,o.matrix)},up(){A.instanceMatrix.needsUpdate=B.instanceMatrix.needsUpdate=true}}};
// 빨간 모자
const redhat=K=>{const g=K.doll({color:0xe9dcc0,hat:0xf0281e,k:1.12});g.traverse(o=>{if(o.isMesh&&o.material.color.getHex()==0xf0281e){o.material.emissive.set(0xc01810);o.material.emissiveIntensity=.55;o.scale.setScalar(1.18)}});return g};
// 옛날 밤거리: 길은 x를 따라 뻗는다. 뒤쪽 가게 앞면은 z -12, 앞쪽 가게는 z 18.5
const street=(K,o={})=>{const {T,R,S}=K,NM=o.names||['대폿집','다방','양복점','약국','맥주','전파사','국밥','철물점','이발관','빵집','사진관','문구점'],CL=[0xb8433a,0x2f6fa8,0x3f7d5a,0xc48a2a,0x7a4a8c,0xa8543a];
  K.ground(900,['#2c3440','#343d4a','#28303b'],60,'#3a424e');
  const seg=(w,h,d,m,y,z)=>{const q=K.add(new T.BoxGeometry(w,h,d,60,1,4),m,0,y+h/2,z);q.castShadow=false;return q};
  seg(420,.06,14.6,K.std(0x4a505b,.7),0,0);for(const z of[-9.7,12.9])seg(420,.26,z<0?4.8:11,K.std(0x8b8e94,.95),0,z);
  K.inst(new T.BoxGeometry(3,.04,.24),K.std(0xf2e6b0,.8,{emissive:0x8a7a40,emissiveIntensity:.4}),46,(q,c,i)=>q.position.set(-200+i*9,.09,0));
  const W=[0,1,2].map(k=>K.tex(256,96,(x,w,h)=>{x.fillStyle=['#ffd890','#ffe6b4','#ffcf80'][k];x.fillRect(0,0,w,h);for(let i=0;i<22;i++){x.fillStyle=['#8a5a34','#c9803a','#6b4a34','#e8b060','#a8483a'][(R()*5)|0];const q=8+R()*26;x.fillRect(6+i*11.4,h-q-8,8,q)}x.fillStyle='#3a2a20';for(let i=0;i<=4;i++)x.fillRect(i*63.2-1,0,5,h);x.fillRect(0,0,w,5);x.fillRect(0,h-7,w,7)})),
    U=K.tex(256,96,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){x.fillStyle=i%3==1?'#5a4020':'#ffdc9a';x.fillRect(16+i*60,22,44,52);x.fillStyle='#201810';x.fillRect(36+i*60,22,3,52)}});
  const shops=[];for(let i=0;i<18;i++)for(const s of[-1,1]){const w=9.4,h=6.6+R()*2.2,x=-86+i*10,z=s<0?-16.5:23;if(o.skip&&s<0&&o.skip(x))continue;const g=K.grp(x,0,z);const wall=K.std([0x8d7d70,0x9a8f86,0x7d8088,0xa08a74][(R()*4)|0],.95);
    K.box(w,h,9,wall,0,0,0,g);K.box(w+.3,.4,9.4,0x55504a,0,h,0,g);const f=-s*4.56;
    const wm=new T.MeshStandardMaterial({color:0x1c1814,emissive:0xffffff,emissiveMap:W[(i+(s>0?1:0))%3],emissiveIntensity:1}),um=new T.MeshStandardMaterial({color:0x15181e,emissive:0xffffff,emissiveMap:U,emissiveIntensity:.8});
    K.box(w-.8,2.7,.12,wm,0,.35,f,g);K.box(w-.8,2,.12,um,0,h-2.6,f,g);const aw=K.box(w-.5,.12,1.3,CL[(i*2+(s>0))%6],0,3.05,f-s*.6,g);aw.rotation.x=-s*.28;
    const q=K.sign(NM[(i*(s<0?1:5)+(s>0?4:0))%NM.length],w-3.4,1.15,['#a83428','#1f5a94','#2f6e4c','#b87a1c','#6a3c80','#8c4428'][(i+(s>0?3:0))%6],'#fff6e0',128);q.position.set(-1,h-3.35,f-s*.12);q.position.y=3.85;if(s>0)q.rotation.y=PI;g.add(q);
    const gl=K.glow(0xffc070,9,0,1.6,f-s*1.6,g,.4);shops.push({x,s,g,on(k){wm.emissiveIntensity=.03+1.05*k;um.emissiveIntensity=.02+.85*k;q.material.color.setScalar(.22+.78*k);gl.material.opacity=.42*k;gl.visible=k>.02}})}
  // 뒤쪽 큰 건물과 불 켜진 언덕 동네
  const E2=K.tex(128,128,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<6;i++)if(R()<.34){x.fillStyle='#ffd998';x.fillRect(i*21+5,j*16+4,11,8)}});const bk=new T.MeshStandardMaterial({color:0x4e5666,roughness:.95,emissive:0xffffff,emissiveMap:E2,emissiveIntensity:.8});
  K.inst(new T.BoxGeometry(1,1,1),bk,26,(q,c,i)=>{const h=12+R()*20;q.position.set(-150+i*12+R()*5,h/2,(i%2?-40:-54)-R()*8);q.scale.set(11,h,11)});
  K.hills(16,190,330,40,95,0x3a4660);const hl=[];for(let i=0;i<260;i++){const a=-PI*.95+R()*PI*.9,d=150+R()*60;hl.push([Math.cos(a)*d,8+R()*34,Math.sin(a)*d])}
  const hm=new T.MeshBasicMaterial({color:0xffd08a,fog:false});K.inst(new T.BoxGeometry(1.5,1.1,.6),hm,hl.length,(q,c,i)=>q.position.set(...hl[i])).castShadow=false;
  // 전봇대와 줄, 가로등
  const pm=K.std(0x8a8580,.95),wire=K.std(0x20242c,.8);for(let i=0;i<9;i++){const x=-80+i*22;if(o.nopole&&o.nopole(x))continue;K.cyl(.14,.2,9.2,pm,x,0,-8.2,S,8);K.box(.14,.14,2,pm,x,8.4,-8.2)}for(const z of[-9,-7.4]){const q=K.box(200,.05,.05,wire,0,8.5,z);q.castShadow=false}
  const lamps=[];for(let i=0;i<7;i++){const x=-69+i*22;if(o.nopole&&o.nopole(x))continue;K.cyl(.09,.13,5.6,0x59606c,x,0,-7.9,S,8);K.box(.1,.1,1.5,0x59606c,x,5.5,-7.2);lamps.push(K.glow(0xffd08a,5,x,5.3,-6.5,S,.9))}
  const PT=(o.pts||[-20,4,28]).map(x=>{const l=new T.PointLight(0xffc27a,60,46,1.5);l.position.set(x,6,2);S.add(l);return l});
  return{shops,lamps,hm,light(k,l=1){PT.forEach(p=>p.intensity=(14+62*k)*l);hm.color.setRGB(.35+.65*k,.28+.55*k,.18+.36*k);bk.emissiveIntensity=.12+.7*k}}};
// 별과 달
const starry=K=>{const {T,R,S}=K;const q=K.inst(new T.SphereGeometry(2.6,6,5),new T.MeshBasicMaterial({color:0xe8f0ff,fog:false}),170,(o)=>{const a=R()*6.28,b=.12+R()*1.2;o.position.set(Math.cos(a)*Math.cos(b)*1500,Math.sin(b)*1500,Math.sin(a)*Math.cos(b)*1500);o.scale.setScalar(.5+R()*1.1)});q.castShadow=false;return q};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=street(K,{skip:x=>x>28&&x<72,nopole:x=>x>33&&x<70,pts:[-18,8,34]});starry(K);const moon=K.glow(0xfff2cc,150,-560,420,-900,S,.9);
  const BC=[0x5a6f94,0xa8573f,0xc79a4a,0x4a7d6a,0x7a6088,0xd8d0c0,0x6a6f78];
  // 전봇대 위 사이렌
  const sr=K.grp(-14,8.9,-8.2),sm0=K.std(0xd9d3c4,.45,{metalness:.2,emissive:0x4a4438,emissiveIntensity:.5});K.cyl(.16,.16,1.2,0x8a8580,0,-.6,0,sr,8);K.cyl(.62,.62,.5,0xb0382c,0,.95,0,sr,20);
  const horns=[0,1,2,3].map(i=>{const g=K.grp(0,.5,0,sr);g.rotation.y=i*PI/2+.5;const c=K.add(new T.CylinderGeometry(.95,.2,1.7,24,1,true),sm0,.95,0,0,g);c.rotation.z=-PI/2;c.material.side=T.DoubleSide;K.add(new T.SphereGeometry(.3,12,10),K.std(0x3a3430,.7),.5,0,0,g);return g});
  const RG=[...Array(6)].map(()=>{const m=new T.MeshBasicMaterial({color:0xffe9a8,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false});const q=new T.Mesh(new T.TorusGeometry(1,.016,6,56),m);S.add(q);return q});
  // 달아나는 사람들
  const N=150,fk=folk(K,N,BC),P=[...Array(N)].map((_,i)=>{const x=-10+(R()-.42)*62,z=-6.5+R()*15,s=R()<.62;return{x,z,ex:s?x+(R()-.5)*8:x+(x>8?46:-46),ez:s?-12.6:z,d:.35+R()*1.5,v:6.2+R()*2.6,a:R()*6.28,w:.4+R()*.5}});P.forEach(p=>{p.l=Math.hypot(p.ex-p.x,p.ez-p.z);p.h=Math.atan2(-(p.ez-p.z),p.ex-p.x)});
  // 택시 셋
  const cabs=[0,1,2].map(i=>{const g=K.car({color:[0xe8c23a,0x3f7fb8,0xe8c23a][i],taxi:true,ry:i%2?0:PI});g.hl.emissiveIntensity=3;g.tl.emissiveIntensity=2.2;return g});
  // 가로막이와 단속하는 이
  const bar=K.grp(0,0,0);for(const q of[0,1]){const g=K.grp(q*5.2-2.6,0,q*.6,bar);for(const s of[-1.7,1.7]){const l=K.box(.16,1.7,.16,0x6b5642,s,0,.25,g);l.rotation.x=.28;const m=K.box(.16,1.7,.16,0x6b5642,s,0,-.25,g);m.rotation.x=-.28}for(let i=0;i<9;i++)for(const y of[1.05,1.55])K.box(.5,.32,.12,i%2?K.std(0x262626,.7):K.std(0xf0c028,.6,{emissive:0x7a5a08,emissiveIntensity:.5}),-2+i*.5,y,0,g)}
  const beam=(p)=>{const m=new T.Mesh(new T.ConeGeometry(1.1,7,20,1,true),new T.MeshBasicMaterial({color:0xfff0b8,transparent:true,opacity:.09,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.rotation.z=PI/2;m.position.set(3.6,0,0);const g=K.grp(.3,1.1,.2,p);g.add(m);K.glow(0xfff2c0,1.6,.2,0,0,g,1);return g};
  const cop=[0,1].map(()=>{const g=K.doll({color:0x4a6494,hat:0x34466a,k:1.1});g.b=beam(g);return g});
  // 길거리 시계
  const ck=K.grp(6,0,-7.6),cg=K.grp(0,5.6,0,ck);K.cyl(.16,.24,4.4,0x3f4a44,0,0,0,ck,10);K.cyl(1.75,1.75,.5,K.std(0x2f4a40,.5),0,-.25,0,cg,36).rotation.x=PI/2;cg.children[0].position.set(0,0,0);const face=new T.Mesh(new T.CircleGeometry(1.52,40),new T.MeshBasicMaterial({map:K.tex(256,256,(x)=>{x.fillStyle='#fff6dc';x.fillRect(0,0,256,256);x.fillStyle='#2a2420';x.textAlign='center';x.textBaseline='middle';x.font='800 34px P';for(let i=1;i<=12;i++){const a=i/12*PI*2;x.fillText(i,128+Math.sin(a)*98,130-Math.cos(a)*98)}}),toneMapped:false}));face.position.z=.27;cg.add(face);
  const hand=(l,w)=>{const g=K.grp(0,0,.3,cg);K.box(w,l,.05,new T.MeshBasicMaterial({color:0x1c1816}),0,-.12,0,g);return g},hM=hand(1.25,.11),hH=hand(.85,.17);
  // 막차
  const bus=K.grp(0,0,0),bb=K.bus({old:true,color:0x3d8a62},bus);bb.scale.setScalar(1.25);const hd=K.std(0xf0d0a8,.7,{emissive:0x6b543c,emissiveIntensity:.5});for(let i=0;i<9;i++)K.add(new T.SphereGeometry(.31,12,9),hd,-3.9+i*.84,2.72+.1*(i%2),1.56,bus);for(let i=0;i<3;i++){const g=K.doll({color:BC[i],k:1},bus);g.position.set(4.35-i*.42,.9-i*.1,1.75+i*.3);g.rotation.z=.22;g.rotation.x=.25}K.glow(0xfff0c0,3,5,1.3,.9,bus,.9);K.glow(0xfff0c0,3,5,1.3,-.9,bus,.9);const bl=K.glow(0xff4a30,2.4,-5.1,1.5,.9,bus,.9);
  const bs=K.sign('막차',2,.9,'#fff3c8','#a02018',128);bs.position.set(-.2,4.55,1.3);bus.add(bs);K.cyl(.07,.07,3,0x8a8f98,1.6,0,9.4,S,8);const stp=K.sign('정류장',1.7,.8,'#2f6fa8','#fff',128);stp.position.set(1.6,3.2,9.45);S.add(stp);
  const M=54,fb=folk(K,M,BC),B=[...Array(M)].map((_,i)=>({sx:4+(i%3)*10-6+R()*2,dl:R()*2.6,qx:7.2+R()*8.5,qz:5.7+R()*R()*3.6,ph:R()*6.28,rx:R()*9,rz:4+R()*4.4}));
  const coins=K.pile(90,{what:'coin',rad:1.7,h:2.6});
  const red=redhat(K);
  // 회사 숙직실
  const of=K.grp(40,0,-16.5),owal=K.std(0x8a8f98,.95);K.box(17,10,9,owal,0,4,0,of);K.box(17,4,.6,owal,0,0,-4,of);for(const s of[-1,1])K.box(1.2,4,9,owal,s*7.9,0,0,of);K.box(17.4,.5,9.4,0x5c6068,0,14,0,of);for(let j=0;j<3;j++)for(let i=0;i<6;i++)K.box(1.8,1.7,.1,K.std(0x1c222c,.4),-6.3+i*2.5,5+j*3,4.55,of);
  K.box(14.6,.5,8,K.std(0xd9b06a,.7,{emissive:0x5a4018,emissiveIntensity:.6}),0,0,0,of);K.box(14.6,3.6,.1,K.std(0xe8d8b4,.9,{emissive:0x6a5a38,emissiveIntensity:.6}),0,.5,-3.6,of);const obg=K.glow(0xffd28a,3,0,3.5,1,of,.9),ol=new T.PointLight(0xffc878,26,18,1.4);ol.position.set(40,3.4,-13.5);S.add(ol);
  const osg=K.sign('숙직실',3.6,1.1,'#fff4d6','#3a2a20',128);osg.position.set(0,4.55,4.66);of.add(osg);K.rbox(4.6,.4,2.3,.18,0xf4efe4,.4,.5,1.6,of);const quilt=K.rbox(3.4,.55,2.6,.25,K.std(0xc23b52,.8,{emissive:0x4a1018,emissiveIntensity:.6}),1.1,.72,1.6,of);K.box(1.6,.8,1.1,0x7a5230,-5.2,.5,-1,of);const ph=K.phone(.35,of);ph.position.set(-5.2,1.3,-1);K.rbox(1.2,.35,.9,.15,0xffffff,-1.5,.9,1.6,of);
  // 파출소
  const pb=K.grp(60,0,-16.5),pw=K.std(0xe9ece8,.9,{emissive:0x3a3d3c,emissiveIntensity:.4});K.box(15,4.4,.4,pw,0,0,-4,pb);for(const s of[-1,1])K.box(.5,4.4,8.4,pw,s*7.3,0,0,pb);K.box(15.4,1.6,9,K.std(0x2f5fa0,.7,{emissive:0x10284a,emissiveIntensity:.6}),0,4.4,0,pb);const psg=K.sign('파출소',5,1.3,'#2f5fa0','#fff',128);psg.position.set(0,5.2,4.56);pb.add(psg);K.box(14.4,.3,8.4,0x9aa0a4,0,0,0,pb);K.box(10,.22,1.1,0x8a5a34,.6,1.05,-1.2,pb);for(const s of[-1,1])K.box(.3,.8,1,0x6b4426,s*4.4+.6,.3,-1.2,pb);const pl=new T.PointLight(0xfff0cc,16,18,1.4);pl.position.set(60,3.8,-13.4);S.add(pl);const pr=K.glow(0xff5a40,4,6.4,6.6,4.4,pb,.9);K.glow(0xfff0d0,2.6,0,4,.6,pb,.9);
  const sit=[0,1,2,3,4,5].map(i=>{const g=K.doll({color:BC[i],k:1.15},pb);g.position.set(-3.6+i*1.68,.75,-1);return g}),caught=K.doll({color:0xc79a4a,k:1.12}),guard=K.doll({color:0x4a6494,hat:0x34466a,k:1.15});
  // 비행기
  const pn=K.plane({len:46,color:0xd8452f});pn.traverse(o=>{if(o.isMesh&&o.material.emissive){o.material=o.material.clone();o.material.emissive.copy(o.material.color);o.material.emissiveIntensity=.35}});const pf=[K.glow(0xff5a40,9,-3,0,20,pn,1),K.glow(0x60ff90,9,-3,0,-20,pn,1),K.glow(0xffffff,12,22,-1,0,pn,1)];
  const star=K.glow(0xffd23a,3.4,3,8.4,-6.9,S,0);
  const cam=[[0,-26.5,11,-3.4,0,3.4,-2.4],[2.2,-25,10.6,-2.6,0,3,-2.4],[X(0)+.4,-8,7.6,14,0,1.6,-6],[L(1)+1.4,2,3,13.5,-6,2.6,-7],[X(1),16,2.4,10,-8,2.4,-6],[L(2)+.8,9,2.6,12.6,-1,1.4,-1],[X(2)+.2,4,2.8,12.4,0,2,-2],[L(3)+.5,5.2,5.2,5,5.8,5.3,-7.6],[X(3),6.3,5.5,3.4,5.9,5.4,-7.6],[L(4)+1,-5,5.4,15.5,2,1.6,-7],[X(4),6,4.8,15.8,8,1.4,0],[L(5)+.7,9,3.4,17,11.4,1.9,4],[L(6),14.4,3.3,16.4,11,1.8,4]],camT=[[L(6)-.02,-1.6,3,8.4,-5.6,1.7,-3.4],[L(7),-3.8,3.5,8.8,-6.2,2.5,-3.4]],camR=[[L(7)-.02,12,3.2,16.6,17,1.5,4],[X(7)+.4,13.6,3,15.6,21,1.5,5],[L(8)+1.2,12.6,2.9,12.8,26,1.7,5.6],[L(9)-.02,15.2,2.7,11.4,30,1.7,5]],cam2=[[L(9)-.02,36,3.4,1,39.6,1.7,-14.5],[X(9),39.6,3.3,-3.2,40.3,1.5,-15.5],[L(10)-.02,40.2,3.3,-3.6,40.4,1.5,-15.5]],cam3=[[L(10)-.02,53.5,3.6,1,58,1.8,-14],[X(10)+.4,60.6,3.3,-2.4,60.2,1.8,-16.5],[L(11)+.6,58,3.6,6,58.6,7,-16],[X(11)-1.2,54,4,13,56,38,-60],[DUR,53,4.4,14,53,43,-60]];
  return t=>{const c=path(t<L(6)-.02?cam:t<L(7)-.02?camT:t<L(9)-.02?camR:t<L(10)-.02?cam2:cam3,t);K.cam(c.slice(0,3),c.slice(3,6),46);const up=sm(L(11),X(11)-1.4,t);K.env('night','dusk',.16*(1-up),90,520,60,C.position.x,0,-2);K.hud('','',0);K.note('',0);K.film(.55);
    const u=t<L(3)+.4?t:mix(L(3)+.4,-.4,sm(L(3)+.5,X(3)+.9,t)),off=i=>1-sm(L(1)+.2+i*.13,L(1)+.5+i*.13,u);          // 되돌리면 불도 사람도 거꾸로
    const late=sm(L(9)-1,L(9)+.6,t);
    st.shops.forEach((s,i)=>s.on(off((i*7)%26)*(1-late*.92)));const al=.5+.5*off(18);st.light(off(12)*(1-.8*late),1);st.lamps.forEach(g=>g.material.opacity=.9);moon.material.opacity=.9;
    // 소리 고리
    const ring=t<L(3)?1:0;RG.forEach((q,i)=>{const k=((t*.75+i/6)%1);q.visible=ring>0;q.position.set(-14,9.4,-8.2);q.quaternion.copy(C.quaternion);q.scale.setScalar(1.6+k*6.5);q.material.opacity=.9*(1-k)*(1-k)*(1-sm(L(1)+2,L(2),t))});sr.rotation.y=.12*Math.sin(t*9)*(t<L(1)?1:0);sr.scale.setScalar(1+.025*Math.sin(t*40)*(t<L(1)?1:0));
    for(let i=0;i<N;i++){const p=P[i],f=Math.max(0,u-p.d),k=clamp(f*p.v/p.l),run=f>0&&k<1,gone=sm(.97,1,k)*(p.ez<-12?1:0),w=u<p.d?1:0,wx=Math.sin(t*p.w+p.a)*1.1*(1-k),x=mix(p.x,p.ex,k)+wx,hide=(t>L(4)&&(p.z>-1.2||x>-9.6&&x<-3.2)||t>L(7)&&x>-2)?0:1;
      fk.set(i,x,mix(p.z,p.ez,k),run?p.h:p.a,(1-gone)*hide*(k>=1&&p.ez>-12?0:1),run?Math.abs(Math.sin(t*11+i))*.24:Math.abs(Math.sin(t*3+i))*.04,run?.34:0)}fk.up();
    // 택시: 달아났다가 되돌아온다. 가운데 하나는 값을 부른다
    cabs.forEach((g,i)=>{const s=i%2?1:-1,x0=[-6.4,-26,24][i],go=Math.max(0,u-.8-i*.7-(i==0?L(1)-1.2:0));g.visible=!(t>L(4)&&i==1);g.position.set(x0+s*(go*go*3),.06,s*3.5);g.wh.forEach(w=>w.rotation.y=-go*go*7)});
    const cv=sm(L(6)+.5,X(6),t)*(1-sm(L(7),L(7)+.5,t));coins.set(cv,-6.4,1.62,-3.5,5);coins.visible=cv>0;
    // 가로막이
    const br=sm(L(2)-.3,L(2)+.7,t)*(1-sm(L(3)+.3,L(3)+1,t));bar.visible=br>.01;bar.position.set(mix(-16,0,br),0,1.6);cop.forEach((g,i)=>{g.visible=br>.01;g.position.set(mix(-20,[-5.8,6][i],br),.05,2.8+i*.4);g.rotation.y=(i?PI+.5:-.3)+.6*Math.sin(t*1.7+i*2)});
    // 시계
    const ho=t<L(3)?12+t/900:12-sm(L(3)+.5,X(3)+.6,t)+Math.max(0,t-X(3))/600;hH.rotation.z=-ho/12*PI*2;hM.rotation.z=-(ho%1)*PI*2;const sk=back(L(3)+.1,L(3)+.8,t)*(1-sm(X(3)+.8,X(3)+1.4,t));star.material.opacity=sk;star.scale.setScalar(3.6*Math.max(.01,sk)*(1+.06*Math.sin(t*5)));
    // 막차와 매달리는 사람들
    const on=t>L(3)+1.2,v0=L(7)+.5,dt=Math.max(0,t-v0),bx=on?mix(-52,10.4,sm(L(4)+1.2,L(5)-.2,t))+(dt<4?1.25*dt*dt:20+10*(dt-4)):-80;bus.visible=on;bus.position.set(bx,.05+Math.abs(Math.sin(t*7))*.05,3.9);const load=sm(L(5),L(5)+1.2,t);bus.rotation.x=.075*load+.018*Math.sin(t*6)*load;
    for(let i=0;i<M;i++){const b=B[i],a=L(4)+.7+b.dl,k=sm(a,a+2.4,t),q=sm(L(5)-.8+b.ph*.12,L(5)+.7+b.ph*.12,t),r=Math.max(0,t-v0-.1-b.ph*.08),mx=mix(b.sx,mix(b.sx+3,b.qx,q),k),mz=mix(-12.4,mix(5+b.rz*.5,b.qz,q),k),jump=q>.95&&r<=0?Math.abs(Math.sin(t*6+i))*.22:Math.abs(Math.sin(t*(r>0?12:7)+i))*(r>0?.26:.1)*(k<1||r>0?1:.3),rr=Math.min(r,3.6);const go=sm(v0+.7+i*.045,v0+1.5+i*.045,t),x=mix(mx+rr*3.2,bx+3.6-(i%3)*.5,go),z=mix(mz,5.5,go);
      fb.set(i,x,z,r>0?0:k<1?.9:PI/2,t<a-.1?0:1-sm(.86,1,go),jump+go*.7,r>0?.34*(1-sm(3.2,3.6,r)):q>.95?-.12:.1)}fb.up();
    // 빨간 모자
    const rr=Math.max(0,t-v0-.5),rx=mix(9,22,1-Math.exp(-rr*.6));if(t<L(9)+.2){red.visible=t>L(5);red.position.set(t<v0+.5?9:rx,.26+Math.abs(Math.sin(t*(rr>0?11:5)))*(rr>0&&t<L(8)+.7?.3:.03),9);red.rotation.set(0,0,rr>0?-.34*(1-sm(L(8)-.2,L(8)+.9,t))+.0:0)}
    else{const w=sm(L(9)+.2,L(9)+1.7,t),ly=sm(L(9)+1.7,L(9)+2.4,t);red.visible=true;red.position.set(mix(33,mix(38.8,41.1,ly),w),mix(.2,mix(.55,1.3,ly),w)+Math.abs(Math.sin(t*8))*.12*(1-w),mix(-9,-14.9,w));red.rotation.set(0,0,mix(0,PI/2,ly))}
    quilt.visible=true;quilt.position.y=1.0+.5*sm(L(9)+2,L(9)+2.7,t)+.03*Math.sin(t*2);
    // 붙들린 사람
    const g0=sm(L(10)+.2,L(10)+2.6,t);guard.visible=caught.visible=t>L(9)+1;guard.position.set(mix(50.6,56.4,g0),.25+Math.abs(Math.sin(t*7))*.08*(g0<1?1:0),mix(-7.8,-11,g0));caught.position.set(mix(52.4,58.2,g0),.25+Math.abs(Math.sin(t*7+1))*.08*(g0<1?1:0),mix(-7.8,-11.4,g0));
    sit.forEach((g,i)=>{g.rotation.z=.1*Math.sin(t*.9+i*1.3);g.rotation.x=.12+.1*Math.sin(t*.7+i)});pr.material.opacity=.5+.4*Math.sin(t*5);
    // 하늘의 비행기
    const pt=t-L(11);pn.visible=pt>-.5;pn.position.set(20+pt*7.5,66,-104);pn.rotation.set(-.1,0,-.04);pf.forEach((g,i)=>g.material.opacity=i<2?.5+.5*Math.sin(t*6+i*3):1);
  }}
export const cues=(L,X,DUR)=>[[.05,'siren',.34,X(0)+1.2],[L(1)-.1,'siren',.1,2.6],...[...Array(12)].map((_,i)=>[.7+i*.23,'flap',.12]),...[...Array(8)].map((_,i)=>[L(1)+.4+i*.36,'pop',.12,300-i*18]),[L(2)+.1,'thud',.3,80,.4],[L(2)+.6,'thud',.24,70,.4],...[...Array(9)].map((_,i)=>[L(3)+.6+i*.24,'tick',.3]),[L(3)+.3,'bell',.16,1050,1.4],[L(3)+.9,'rise',.12,2,700,240],[L(4)+.4,'wind',.05,X(5)-L(4),900,.6,.6],[L(5)-.4,'horn',.18,210,.6],[L(5)+.6,'thud',.2,60,.4],...[...Array(12)].map((_,i)=>[L(6)+.8+i*.2,'coin',.13]),[L(7)+.4,'horn',.2,190,.7],...[...Array(12)].map((_,i)=>[L(7)+.8+i*.2,'flap',.12]),[X(8)+.2,'sad',.2],[L(9)+2.2,'thud',.14,90,.3],[L(10)+.2,'beep',.16,1980],[L(10)+.55,'beep',.2,1980],[L(10)+1.1,'beep',.16,1980],[L(11)+.4,'whoosh',.24,3,120,900]];
