import {sm,mix,path,back,clamp} from './lib.js';
// 윗면이 평평한 산 덩어리(둥근 네모)
const mesa=(T,a,b,a2,b2,h,n=72,p=4)=>{const P=[],I=[],r=(A,B,y)=>{for(let i=0;i<n;i++){const q=i/n*Math.PI*2,c=Math.cos(q),s=Math.sin(q);P.push(Math.sign(c)*Math.abs(c)**(2/p)*A,y,Math.sign(s)*Math.abs(s)**(2/p)*B)}};r(a,b,0);r(a2,b2,h);r(a2,b2,h);P.push(0,h,0);for(let i=0;i<n;i++){const j=(i+1)%n;I.push(i,n+i,j,j,n+i,n+j,3*n,2*n+j,2*n+i)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
// 바람에 흔들리는 억새
const reeds=(K,n,f,U,p)=>{const {T}=K,P=[...Array(n)].map((_,i)=>f(i)),wave=m=>{m.onBeforeCompile=s=>{s.uniforms.tt=U;s.vertexShader='uniform float tt;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;\n#ifdef USE_INSTANCING\ntransformed.x+=sin(tt*1.7+instanceMatrix[3].x*.06+instanceMatrix[3].z*.08)*position.y*.16;\n#endif\n')};return m};
 const a=new T.ConeGeometry(.055,1,4,1,true);a.translate(0,.5,0);const b=new T.BufferGeometry(),bp=[],bn=[],bi=[];[[.08,.4],[-.2,0],[-.48,.7],[-.72,-.5]].forEach(([r,y])=>{const q=new T.ConeGeometry(.085,.8,4,1,true),n=bp.length/3;q.translate(0,.34,0);q.rotateZ(r);q.rotateY(y);q.translate(0,.9,0);bp.push(...q.attributes.position.array);bn.push(...q.attributes.normal.array);bi.push(...[...q.index.array].map(i=>i+n))});b.setAttribute('position',new T.Float32BufferAttribute(bp,3));b.setAttribute('normal',new T.Float32BufferAttribute(bn,3));b.setIndex(bi);const M=(g,m)=>K.inst(g,m,n,(o,c,i)=>{const [x,z,h,y]=P[i];o.position.set(x,y,z);o.rotation.y=(i%7-3)*.14;o.scale.set(h*1.1,h,h*1.1);const v=.82+.3*((i*37%17)/17);c.setRGB(v,v,v)},p);
 return[M(a,wave(K.std(0xa9a254,1))),M(b,wave(K.std(0xf7efe0,.9,{emissive:0x6a6254,emissiveIntensity:.4})))]};
export default function(K,L,X,DUR){const {T,R,S}=K,H=98;
  K.ground(2600,['#7fa561','#a9c98a','#8ab36a','#b4d196'],60,'#93b873');
  const riv=K.water(1100,150,56,0x3f96d8);riv.position.set(0,.7,330);
  for(const z of[250,410])K.box(1100,1.6,8,0xd9c79a,0,0,z);
  K.hills(18,1000,1700,110,300,0x86ad86);const cl=K.clouds(14,900,240,150,380,.9),cx=cl.map(m=>m.position.x);
  K.round(110,i=>{const s=i%2?1:-1,x=s*(300+R()*420),z=-260+R()*470;return[x,x>0&&x<430&&z>20?z-230:z,9+R()*9]},[0x6aa84f,0x5a9850,0x86b85c]);
  const AP=[];for(let i=0;i<13;i++)AP.push(K.apt({w:34,d:16,floors:14+(i*7%9),x:-640+i*104,z:-420-(i%3)*70}));
  for(let i=0;i<9;i++)K.house({x:-520+i*36,z:120+(i%2)*34,w:12,h:6,roof:[0xa8493a,0x3f5f8a,0x4a6a4a][i%3]});
  // 산
  const hill=K.grp(0,0,20),U={value:0},cs=[0xa58158,0xb8946a,0x94724e].map(c=>new T.Color(c)),gs=[0x6fa653,0x7db45c,0x8cbf66].map(c=>new T.Color(c));
  const tm=[0,1,2].map(i=>{const m=K.std(0xffffff,1,{flatShading:true});const a=190-i*22,b=118-i*20;const q=K.add(mesa(T,a,b,a-13,b-10,H/3),m,0,i*H/3,0,hill);return m});
  const veg=K.grp(0,0,0,hill);
  K.round(150,i=>{const k=i%3,q=R()*6.28,a=[196,172.5,150][k],b=[124,102.5,82][k],c=Math.cos(q),s=Math.sin(q);return[Math.sign(c)*Math.abs(c)**.5*a,Math.sign(s)*Math.abs(s)**.5*b,6+R()*5,H/3*k-.5]},[0x4f8f45,0x5f9f4c,0x77ad52],veg);
  reeds(K,1500,i=>{const q=R()*6.28,d=Math.sqrt(R()),c=Math.cos(q),s=Math.sin(q);return[Math.sign(c)*Math.abs(c)**.5*128*d,Math.sign(s)*Math.abs(s)**.5*64*d,7+R()*5,H]},U,veg);
  // 견줄 것: 아파트 30층, 자, 커다란 인형
  const ap=K.apt({w:44,d:20,floors:32,x:-262,z:70}),ap2=K.apt({w:44,d:20,floors:32,x:-318,z:40});AP.push(ap,ap2);
  const rul=K.ruler(H+11,10,236,80),dollG=K.grp(300,0,96),dl=K.doll({color:0x3f77c9,hat:0xd8b878,k:50},dollG);
  const cap=K.box(210,1.7,1.7,new T.MeshBasicMaterial({color:0xff3b2a}),130,H+10,104);cap.castShadow=false;
  // 새싹
  const spr=K.grp(0,0,20);K.cyl(1.2,1.6,16,0x5aa040,0,0,0,spr,8);for(const s of[-1,1]){const q=K.add(new T.SphereGeometry(1,16,10),K.std(0x7ccf52,.6,{emissive:0x2a5a18,emissiveIntensity:.4}),s*7,18,0,spr);q.scale.set(8,1.6,4.4);q.rotation.z=s*.45}
  const puff=K.smoke(22,{color:0xe9d9bd}),sigh=K.smoke(12,{color:0xffffff}),bird=K.birds(12,0x3a3f46);
  const CAM=[[0,50,30,372,-6,34,30],[1.6,70,46,404,0,44,20],[L(1)-.2,96,60,430,0,44,20],[L(1)+1.5,24,20,236,0,16,30],[X(1)+.3,-10,22,228,0,17,30],[L(2)+2.2,-120,64,470,-66,44,30],[X(2)+.4,-90,80,520,-54,50,20],[L(3)+1.4,210,112,372,128,84,40],[X(3)+.8,224,118,352,132,86,40],[L(4)+1.6,214,72,452,196,50,50],[X(4),204,76,440,190,50,50],[L(5)+2,-60,164,330,0,84,-10],[X(5),-90,176,300,0,84,-10],[L(6)+2.4,0,96,470,0,32,10],[DUR,0,44,480,0,24,0]];
  const c1=new T.Color();
  return t=>{const c=path(CAM,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.sched([[0,'day'],[L(6)+1.4,'gold',3]],t,3,500,2700,360,0,30,40);K.note('',0);
    U.value=t;riv.up(t,.8);cl.forEach((m,i)=>m.position.x=cx[i]+t*2);
    const baby=sm(L(1)-.5,L(1)+.5,t),grow=sm(L(2)+.1,X(2)-.5,t),shr=sm(L(3)+1,X(3)+.5,t),gone=sm(L(6)+.6,L(6)+2.8,t);
    let k=back(.1,1.3,t);k=mix(k,.05,baby);if(t>L(2))k=mix(.05,1,grow)+.012*Math.sin(t*9)*Math.sin(grow*Math.PI);k*=1-.12*shr;k=mix(k,.004,gone);
    hill.scale.set(mix(1,mix(.3,1,t>L(2)?grow:0),baby),Math.max(.004,k),mix(1,mix(.3,1,t>L(2)?grow:0),baby));
    const g=t<L(2)?1-baby:sm(X(2)-.6,L(3)+.6,t);tm.forEach((m,i)=>m.color.copy(c1.copy(cs[i]).lerp(gs[i],g)));const vg=g*(1-sm(L(6)+.4,L(6)+1.6,t));veg.visible=vg>.18;cap.position.y=H+1.5+9.5*sm(L(3)-.3,L(3)+.6,t);veg.scale.set(1,Math.max(.02,vg),1);
    const sp=back(L(1)+.3,L(1)+1.1,t)*(1-sm(L(2)+.2,L(2)+.9,t));spr.visible=sp>.01;spr.scale.setScalar(Math.max(.01,sp)*1.25);spr.position.y=4;spr.rotation.z=.08*Math.sin(t*3);
    const rk=sm(L(2)+.2,L(2)+1.4,t)*(1-sm(L(6),L(6)+1,t));rul.visible=rk>.01;rul.set(rk);
    const ck=back(X(2)-.4,X(2)+.3,t)*(1-sm(L(5)-.4,L(5)+.3,t));cap.visible=ck>.01;cap.scale.x=Math.max(.01,ck);
    const dk=back(L(4)-.1,L(4)+.7,t)*(1-sm(L(5)-.3,L(5)+.3,t)),ds=1-.075*sm(L(4)+1.4,X(4)-.6,t);dollG.visible=dk>.01;dl.scale.set(50*Math.max(.01,dk),52*Math.max(.01,dk)*ds,50*Math.max(.01,dk));
    const sink=sm(L(6)+1.6,L(6)+4.6,t);AP.forEach((a,i)=>a.position.y=-118*sink);puff(t,0,2,140,{rise:34,size:46,wind:8,spread:60,a:.7*Math.max(sm(0,.3,t)*(1-sm(1.4,2.6,t)),sm(L(2),L(2)+.6,t)*(1-sm(X(2)-.6,X(2)+.2,t)),.8*gone*(1-sm(L(6)+3,L(6)+4,t)))});
    sigh(t,70,H*k+2,60,{rise:30,size:24,wind:20,spread:14,a:.8*sm(L(3)+.8,L(3)+1.4,t)*(1-sm(X(3)+.6,L(4)+.6,t))});
    bird(t,-40,120,40,mix(60,120,sm(0,2,t)),4);
    const yr=1978+Math.round(15*grow);K.hud(yr+'년',t<L(2)?'산이 자라기 시작한 해':'산이 자라는 중',sm(L(1)+.4,L(1)+.8,t)*(1-sm(L(3)-.4,L(3),t)));
    K.lab('ap','아파트 30층',-262,112,80,sm(X(2)-1.2,X(2)-.8,t)*(1-sm(L(3)-.3,L(3)+.1,t)));
    K.lab('was','예전 키',188,H+20,104,sm(L(3)+1,L(3)+1.4,t)*(1-sm(L(4)-.2,L(4)+.2,t)));
    K.lab('nj','난지도',0,H*k+34,20,sm(X(5)-1.2,X(5)-.8,t)*(1-sm(L(6)+.4,L(6)+.8,t)))}}
export const cues=(L,X,DUR)=>[[.12,'whoosh',.3,1.1,90,500],[.5,'thud',.34,60,.7],[1.2,'pop',.24,320],[0,'wind',.05,DUR,420,.6,1],[L(1)+.4,'pop',.26,620],...[...Array(8)].map((_,i)=>[L(2)+.4+i*(X(2)-L(2)-1)/8,'thud',.16,70+i*7,.3]),[L(2)+.2,'rise',.12,2.6,120,420],[X(2)-.2,'bell',.14,660,1],[L(3)+1,'whoosh',.24,1.6,500,110],[L(3)+1.2,'sad',.12],[L(4)+.1,'pop',.26,300],[L(4)+1.6,'whoosh',.14,1.2,420,160],[X(5)-1,'bell',.16,523,1.6],[L(6)+.7,'whoosh',.26,2,600,90],[L(6)+2.8,'thud',.16,55,.6]];
