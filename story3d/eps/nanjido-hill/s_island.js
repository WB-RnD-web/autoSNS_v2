import {sm,mix,path,back,clamp} from './lib.js';
const mesa=(T,a,b,a2,b2,h,n=72,p=4)=>{const P=[],I=[],r=(A,B,y)=>{for(let i=0;i<n;i++){const q=i/n*Math.PI*2,c=Math.cos(q),s=Math.sin(q);P.push(Math.sign(c)*Math.abs(c)**(2/p)*A,y,Math.sign(s)*Math.abs(s)**(2/p)*B)}};r(a,b,0);r(a2,b2,h);r(a2,b2,h);P.push(0,h,0);for(let i=0;i<n;i++){const j=(i+1)%n;I.push(i,n+i,j,j,n+i,n+j,3*n,2*n+j,2*n+i)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
// 짐칸이 들리는 트럭(+x가 앞, 짐칸은 뒤로 기운다)
const dump=(K,color)=>{const {T}=K,g=K.grp(0,0,0);K.box(8.4,.5,2.2,0x33383f,0,.8,0,g);K.rbox(2.1,2.4,2.4,.25,color,3.1,1.1,0,g);K.box(.2,.95,2.1,K.std(0x22364a,.2,{metalness:.4}),4.1,2.1,0,g);const b=g.bed=K.grp(-4.1,1.35,0,g),m=K.std(color,.7);K.box(5.9,.2,2.6,m,2.95,0,0,b);for(const s of[-1,1])K.box(5.9,1.5,.15,m,2.95,0,s*1.25,b);K.box(.15,1.5,2.5,m,5.85,0,0,b);g.ld=K.grp(0,0,0,b);for(let i=0;i<14;i++){const q=K.add(i%3?new T.DodecahedronGeometry(.62,0):new T.BoxGeometry(1,.8,.9),K.std([0xcdbfae,0x8a7f76,0xe9e2d2,0x6f7f9a,0xb9694a][i%5],.9),.6+(i%7)*.78,1.2+(i>6?.5:0),(i%3-1)*.7,g.ld);q.rotation.set(i,i*2,i*.7)}
 g.wh=[];for(const x of[3,-1.9,-3.3])for(const z of[-1.05,1.05]){const w=K.add(new T.CylinderGeometry(.58,.58,.4,18),K.std(0x17181c,.8),x,.58,z,g);w.rotation.x=Math.PI/2;g.wh.push(w)}return g};
// 먼 길 온 새(끝 장면에도 같은 새가 나온다)
const goose=(K,k=1)=>{const {T}=K,g=K.grp(0,0,0),w=K.std(0xfdfaf2,.7,{emissive:0x5a564c,emissiveIntensity:.35}),d=K.std(0x3b3f46,.8),b=K.add(new T.SphereGeometry(1,18,12),w,0,.75,0,g);b.scale.set(1.25,.62,.62);const nk=K.cyl(.14,.2,1.25,w,1.02,.9,0,g,10);nk.rotation.z=-.28;K.add(new T.SphereGeometry(.27,14,10),w,1.3,2.15,0,g);const bk=K.add(new T.ConeGeometry(.13,.5,8),K.std(0xf0961e,.6),1.72,2.1,0,g);bk.rotation.z=-Math.PI/2;const tl=K.add(new T.ConeGeometry(.3,.8,6),d,-1.35,.95,0,g);tl.rotation.z=1.35;
 const s=new T.Shape();s.moveTo(-.55,0);s.lineTo(.6,0);s.lineTo(.25,1.7);s.lineTo(-.35,2.5);s.lineTo(-.75,1.4);const gg=new T.ShapeGeometry(s);gg.rotateX(Math.PI/2);const wm=K.std(0xf2eee2,.8,{side:T.DoubleSide,emissive:0x5a564c,emissiveIntensity:.3});g.w=[1,-1].map(q=>{const a=K.grp(0,.95,q*.3,g),m=K.add(gg,wm,0,0,0,a);m.scale.z=q;return a});g.scale.setScalar(k);
 g.fly=(t,a)=>{const f=a*(.75*Math.sin(t*8));g.w[0].rotation.x=mix(1.25,-f,a);g.w[1].rotation.x=-mix(1.25,-f,a);g.w.forEach(q=>q.scale.setScalar(mix(.55,1,a)))};return g};
export default function(K,L,X,DUR){const {T,R,S}=K,PI=Math.PI;
  const st=K.stage('sea',{sky:'gold',wave:.25,coast:false,color:0x4a93c4});K.hills(18,900,1500,70,190,0x7f9f86);
  // 섬과 이쪽 강가
  const land=K.std(0xa9c07a,1,{flatShading:true}),sand=K.std(0xdcc896,1);
  K.add(mesa(T,236,66,232,63,1.7),sand,0,-.6,-55);K.add(mesa(T,226,60,223,58,1),land,0,.5,-55);K.add(mesa(T,300,50,296,47,2.4),land,0,-.6,98);
  const bar=K.add(mesa(T,9,17,7,16,.5),sand,-17,-1.4,25);
  // 포플러 길
  K.box(7,.12,112,0xe3d2a2,0,1.5,-54);
  const pg=new T.IcosahedronGeometry(1,1),pp=[];for(let i=0;i<13;i++)for(const s of[-1,1])pp.push([s*6.6,-4-i*8.4,15+R()*5]);
  K.inst(pg,K.std(0x6fa24a,1,{flatShading:true}),pp.length,(o,c,i)=>{const [x,z,h]=pp[i];o.position.set(x,1.5+h*.56,z);o.scale.set(h*.115,h*.46,h*.115);o.rotation.y=i;const v=.85+.3*R();c.setRGB(v,v,v)});
  K.inst(new T.CylinderGeometry(.22,.34,1,7),K.std(0xc9b99a,1),pp.length,(o,c,i)=>{o.position.set(pp[i][0],2.8,pp[i][1]);o.scale.y=3.4});
  K.round(46,i=>[-215+i*9.6,-98-R()*12,3+R()*3,1.5],[0x86a85c,0x769a52]);
  // 땅콩밭
  K.box(76,.16,84,0x9a7448,56,1.46,-56);const pn=[];for(let j=0;j<13;j++)for(let i=0;i<30;i++)pn.push([20+i*2.45+R()*.4,-19-j*6.1]);
  K.inst(new T.IcosahedronGeometry(1,0),K.std(0x7fb04e,1,{flatShading:true}),pn.length*3,(o,c,i)=>{const p=pn[i/3|0],a=i%3*2.1+i;o.position.set(p[0]+Math.cos(a)*.5,2.05+(i%3)*.12,p[1]+Math.sin(a)*.5);o.scale.set(.72,.62,.72);const v=.8+.4*R();c.setRGB(v,v,v)});
  // 쑥 뽑혀 올라오는 땅콩 포기
  const pea=K.grp(22,1.6,-10),lf=K.std(0x86bd52,.9,{flatShading:true});for(let i=0;i<9;i++){const a=i*.7,q=K.add(new T.IcosahedronGeometry(1,1),lf,Math.cos(a)*1.5,4.3+(i%3)*.7,Math.sin(a)*1.3,pea);q.scale.set(1.1,.6,.9)}K.cyl(.13,.2,3.4,0x9a8a52,0,1,0,pea,8);
  const pm=K.std(0xe2bd7c,.95,{emissive:0x3a2a12,emissiveIntensity:.5});for(let i=0;i<6;i++){const a=i/6*6.28,g=K.grp(Math.cos(a)*1.75,.5-(i%2)*1.1,Math.sin(a)*1.3,pea);for(const s of[-1,1]){const q=K.add(new T.SphereGeometry(.46,14,10),pm,0,s*.5,0,g);q.scale.set(1,1.22,1)}K.cyl(.05,.05,1.1,0xb9a070,0,.7,0,g,5);g.rotation.z=.3*Math.cos(a)}
  // 꽃밭
  const FC=[0xff6f8a,0xffd23f,0xffffff,0xf08a3a,0xc98af0];K.inst(new T.SphereGeometry(1,8,6),K.std(0xffffff,.8,{emissive:0x4a4038,emissiveIntensity:.5}),1100,(o,c,i)=>{const x=-14-R()*84,z=-12-R()*86;o.position.set(x,2.1+R()*.8,z);o.scale.setScalar(.34+R()*.34);c.setHex(FC[(x/17+z/21+R()*1.4+40|0)%5])});
  K.inst(new T.ConeGeometry(.5,1.2,4),K.std(0x79a552,1),900,(o,c,i)=>{o.position.set(-13-R()*86,1.9,-11-R()*88);const v=.8+.4*R();c.setRGB(v,v,v)});
  // 나룻배
  const boat=K.grp(0,0,0),wd=K.std(0x8a5a34,.85,{side:T.DoubleSide});const hu=K.add(new T.SphereGeometry(1,20,10,0,PI*2,PI/2,PI/2),wd,0,1.1,0,boat);hu.scale.set(5.6,1.4,1.7);K.box(1.1,.16,2.9,0xb98a54,-1.6,.85,0,boat);K.box(1.1,.16,2.9,0xb98a54,1.6,.85,0,boat);
  [[-1.6,.6,0xd8452f,null],[1.4,-.5,0xf4efe2,0xd8b878],[1.7,.6,0x3f77c9,null]].forEach(([x,z,c,h])=>K.doll({color:c,hat:h,x,y:.75,z,k:.95},boat));K.doll({color:0x6b6f5a,hat:0xd8b878,x:-3.7,y:1,z:0,k:1.1},boat);const pole=K.cyl(.07,.07,7.5,0xc9a468,-4.3,-1.2,.6,boat,6);pole.rotation.z=.2;
  // 소풍, 데이트, 맨발
  const kids=K.crowd(12,i=>[-20-(i%6)*2.6,-7-(i/6|0)*2.8,.72,1.5],[0xffd23f,0xd8452f,0xf4efe2,0x3f77c9]);K.box(9,.06,5,0xe8e2cf,-26,1.5,-3.6);for(let i=0;i<4;i++)K.rbox(1,.5,.7,.1,[0xd8452f,0xf0c23a][i%2],-29+i*2,1.55,-3.4);
  const cou=K.grp(0,1.6,0);K.doll({color:0xf6f1e6,x:-.75},cou);K.doll({color:0x35507c,x:.75,k:1.1},cou);const um=K.add(new T.ConeGeometry(1.5,.7,14,1,true),K.std(0xf6d2d8,.8,{side:T.DoubleSide}),-.4,2.75,0,cou);K.cyl(.04,.04,1.5,0x5a4030,-.4,1.2,0,cou,5);
  const wade=[[0xd8452f,.72],[0x3f77c9,.8],[0xf0c23a,.66]].map(([c,k])=>K.doll({color:c,k}));
  const rip=[...Array(6)].map(()=>{const m=new T.Mesh(new T.RingGeometry(.8,1,24),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;S.add(m);return m});
  // 새
  const NB=9,gs=[...Array(NB)].map(()=>goose(K,1.25)),gp=gs.map((_,i)=>[-16+(i%5)*6.4+(i>4?3:0),i>4?17:22.5]);
  // 트럭과 쏟아지는 쓰레기
  const tr=[0x8fb0d0,0xa8b88a,0xd08a70].map(c=>dump(K,c)),dust=K.smoke(18,{color:0xe6d6b8}),NJ=150,JC=[0xcdbfae,0xd9ccb8,0x8a7f76,0xb9694a,0x6f7f9a,0xe9e2d2],dm=new T.Object3D(),jp=[...Array(NJ)].map((_,i)=>{const r=Math.sqrt(R())*5.6,a=R()*6.28;return[Math.cos(a)*r*1.15,Math.max(.2,(5.6-r)*.52*R()+.2),Math.sin(a)*r*.75,R()*6,.5+R()*.55,R()]});
  const jm=[new T.CylinderGeometry(.55,.55,.9,12),new T.BoxGeometry(1.1,.8,.9),new T.DodecahedronGeometry(.62,0)].map((g,k)=>K.inst(g,K.std(0xffffff,.9),50,(o,c,i)=>c.setHex(k?JC[(i*5+k)%6]:JC[i%2])));
  const CAM=[[0,62,34,82,-4,2,-30],[X(0)+.4,46,24,78,0,3,-20],[L(1)+1.8,20,9,46,2,1.6,24],[X(1),-6,8,42,-9,1,20],[L(2)+1.6,1.5,8.5,20,0,7,-40],[L(2)+3.6,8,7.5,10,15,4.6,-20],[X(2)+.5,15,7.8,3.5,21.6,4.6,-11],[L(3)+2,-10,7.5,14,-24,2.8,-14],[X(3)+.4,-6,6,10,-20,3,-14],[X(4)+.5,16,17,40,-6,3,-20],[L(5)+2.4,6,8,42,-2,3.5,16],[X(5)+.5,2,7,40,-2,3,14],[L(6)+2.2,34,9,34,10,4,-4],[X(6)+1,26,8,30,4,4.5,-4],[X(7),14,9,30,-1,4.2,-4],[DUR,4,15,40,-4,4,-6]];
  return t=>{const c=path(CAM,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t,{ext:62,at:[0,0,-6],near:260,far:2400});K.hud('','',0);K.film(.78);
    K.note(t<L(6)-.2?'난지도, 그 옛날':'1978년 3월',sm(.4,1,t)*(1-sm(L(6)-.7,L(6)-.3,t))+sm(L(6)+.1,L(6)+.6,t));
    // 배
    const bk=sm(.2,X(1)-.6,t),back2=sm(L(5)-1,L(6)+2,t);boat.position.set(mix(15,4,bk)+back2*40,st.h(6,24,t)*.8-.1,mix(43,15,bk)+back2*12);boat.rotation.y=.9+bk*.5-back2*1.2;boat.rotation.z=.03*Math.sin(t*1.7);pole.rotation.z=.2+.18*Math.sin(t*1.5);
    bar.position.y=mix(-1.4,-.05,sm(L(1)+1.4,L(1)+3,t));
    wade.forEach((g,i)=>{const u=sm(L(1)+2+i*.5,X(1)+1.6+i*.5,t);g.visible=t>L(1)+1.2&&t<L(2)+2;g.position.set(-17+(i-1)*2.6+.5*Math.sin(u*9+i),-.15+Math.abs(Math.sin(t*4.2+i))*.4+mix(0,1.6,sm(.9,1,u)),mix(36,7,u))});
    rip.forEach((m,i)=>{const u=(t*.9+i/6)%1,g=wade[i%3];m.visible=g.visible&&g.position.z>11&&u>0;m.position.set(g.position.x,.32,g.position.z);m.scale.setScalar(.4+u*2.2);m.material.opacity=.8*(1-u)});
    // 땅콩
    const pk=back(X(2)-1.7,X(2)-.8,t)*(1-sm(L(3)+.6,L(3)+1.4,t));pea.visible=pk>.01;pea.scale.setScalar(Math.max(.01,pk)*.8);pea.position.y=mix(-1,5.2,clamp(pk));pea.rotation.y=t*.7;
    kids.hop(t,.42);const w=((t-L(2))*.9);cou.position.set(0,1.6+.06*Math.abs(Math.sin(t*4)),mix(-34,-6,sm(L(2)-1,L(4),t)));cou.position.x=mix(0,-11,sm(L(3)-.5,L(4)-.5,t));cou.rotation.y=.2*Math.sin(t);um.position.y=2.75+.05*Math.sin(t*2);
    // 새가 내려앉고, 트럭이 오면 날아오른다
    gs.forEach((g,i)=>{const a=sm(L(4)+.6+i*.22,L(5)+2.4+i*.16,t),b=sm(L(6)+1.4+i*.07,L(6)+4.4+i*.1,t),f=clamp(1-a+b*4),q=gp[i];g.visible=t>L(4)+.4&&b<.999;const y=st.h(q[0],q[1],t)*.7-.25;g.position.set(mix(mix(-70-i*5,q[0],a),-90-i*6,b),mix(mix(34+i*2,y,a),44+i*2,b),mix(mix(-60+i*4,q[1],a),-40,b));g.rotation.y=mix(mix(-.5,(i%2?.5:2.8),sm(.9,1,a)),PI-.3,sm(0,.12,b));g.rotation.z=.18*(b>0&&b<1?1:0)*(1-b)-.12*(a<1?1:0)*a;g.fly(t+i*.4,a<1||b>0?clamp(f):0)});
    // 트럭
    tr.forEach((g,i)=>{const a=sm(L(6)+.2+i*.7,L(6)+3.6+i*.9,t);g.visible=t>L(6);g.position.set(mix(170,3+i*15,a),1.55,-4-i*.4);g.rotation.y=PI;g.wh.forEach(q=>q.rotation.y=a*60)});
    const up=sm(L(7)-.5,L(7)+1,t);tr[0].rotation.y=PI*(1-0);tr[0].bed.rotation.z=.85*up;tr[0].ld.visible=up<.75;
    dust(t,tr[0].position.x+5,2.2,-3,{rise:5,size:7,wind:9,spread:2.4,a:.5*sm(L(6)+.4,L(6)+1.2,t)*(1-.5*sm(L(7)+3,DUR,t))});
    jm.forEach((m,k)=>{for(let i=0;i<50;i++){const p=jp[i*3+k],a=L(7)-.1+p[5]*2.4,u=clamp((t-a)/.75),v=u>0?1:0;dm.position.set(mix(6.4,11.8+p[0],u),mix(3.4,1.5+p[1],u*u)+Math.sin(u*PI)*.7,mix(-4,-4+p[2],u));dm.rotation.set(p[3]+u*3,p[3]*2,u*4);dm.scale.setScalar(Math.max(.001,v*p[4]*1.25));dm.updateMatrix();m.setMatrixAt(i,dm.matrix)}m.instanceMatrix.needsUpdate=true;m.visible=t>L(7)-.2})}}
export const cues=(L,X,DUR)=>[[0,'wind',.06,DUR,380,.8,1],...[...Array(5)].map((_,i)=>[.8+i*1.5,'drip',.12,420+i%2*90]),...[...Array(7)].map((_,i)=>[L(1)+2.2+i*.55,'drip',.17,560+i%3*70]),[X(2)-1.7,'pop',.28,360],[X(2)-1.2,'bell',.1,784,.8],...[...Array(4)].map((_,i)=>[L(3)+.6+i*.7,'pop',.13,520+i*50]),...[...Array(8)].map((_,i)=>[L(5)+.2+i*.4,'flap',.16]),[L(6)+.2,'whoosh',.2,3,70,240],[L(6)+1.2,'horn',.18,210,.6],...[...Array(6)].map((_,i)=>[L(6)+1.6+i*.2,'flap',.2]),[L(7)-.4,'clang',.2],[L(7)+.1,'whoosh',.3,2.2,700,120],...[...Array(6)].map((_,i)=>[L(7)+.6+i*.35,'thud',.17,90-i*4,.25])];
