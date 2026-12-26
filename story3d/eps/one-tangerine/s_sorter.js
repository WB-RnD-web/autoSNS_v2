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
export default function(K,L,X,DUR){const {T,R,S,C}=K;const G=kitG(K);
 // 환한 선과장. 귤 반지름 .5 로 크게. 굴림대는 +x 로 흐른다
 K.box(150,.3,46,K.std(0xffffff,.45,{map:K.tex(256,256,(x,w,h)=>{x.fillStyle='#b9c6cc';x.fillRect(0,0,w,h);x.strokeStyle='#a4b3ba';x.lineWidth=5;x.strokeRect(0,0,w,h);x.fillStyle='#c4d0d5';for(let i=0;i<60;i++)x.fillRect(R()*w,R()*h,18,3)},30,10)}),10,-.3,0);
 const wall=K.std(0xe8efe9,.9);K.box(150,13,.5,wall,10,0,-15);K.box(150,2.6,.6,0x2f8f7a,10,0,-14.9);
 for(let i=0;i<13;i++){K.box(6,3.6,.2,K.std(0xd6efff,.3,{emissive:0xbfe4ff,emissiveIntensity:.75}),-60+i*11.5,6,-14.7);K.box(.2,3.6,.3,0xffffff,-60+i*11.5,6,-14.65);K.box(.6,13,1,0xcfd9d4,-65.7+i*11.5,0,-14.5)}
 for(let i=0;i<13;i++){K.box(.5,.6,34,0x8fa0a6,-60+i*11.5,13,0);const l=K.box(7,.2,.7,new T.MeshBasicMaterial({color:0xffffff}),-60+i*11.5,12.6,-3);l.castShadow=false}
 K.hills(8,300,420,40,80,0x7fa86c);
 // 굴림대 길 (x -50..34)
 const Y=3.2;const steel=K.std(0xb9c2c8,.35,{metalness:.35}),frame=K.std(0x2f8f7a,.55);K.box(86,.7,.35,frame,-8,Y-.75,3.05);K.box(86,.7,.35,frame,-8,Y-.75,-3.05);K.box(86,.18,.36,0xffd23c,-8,Y-.05,3.06);
 for(let i=0;i<15;i++)for(const z of[-2.8,2.8])K.box(.35,Y-.7,.35,frame,-49+i*6,0,z);
 const RN=140,rq=K.inst(new T.CylinderGeometry(.27,.27,5.8,10),steel,RN,(o,c,i)=>{o.rotation.x=Math.PI/2;o.position.set(-50.6+i*.61,Y-.35,0)});const stripe=K.inst(new T.BoxGeometry(.05,.12,5.6),K.std(0x7d8a92,.5),RN,o=>{});const ob=new T.Object3D();
 // 굴러가는 귤
 const V=3.0,N=170,W0=78,P=[...Array(N)].map((_,i)=>[(i/N)*W0+R()*.2,-2.1+(i*2.399%1)*4.2,R()*6]);
 for(let k=0;k<3;k++)for(let i=0;i<N;i++)for(let j=Math.max(0,i-14);j<i;j++){const a=P[i],b=P[j],dx=a[0]-b[0],dz=a[1]-b[1],d=Math.hypot(dx,dz);if(d<1.02&&d>.001){a[1]=Math.max(-2.3,Math.min(2.3,a[1]+dz/d*(1.02-d)*.8));a[0]+=Math.max(0,dx)/d*(1.02-d)*.5}}
 const q=G.many(N,(o,c,i)=>{});const hero=G.one(.62,S,true);
 // 빛 굴
 const TX=-6,tun=K.grp(TX,0,0);const tm=K.std(0xf4f7f8,.4),tg=K.std(0x2f6fc4,.5);K.box(5,4.6,.5,tm,0,Y-1,-3.6,tun);for(const s of[-1,1])K.box(.45,4.6,.45,tm,s*2.3,Y-1,3.6,tun);K.box(5,.8,.5,tm,0,Y-1.2,3.6,tun);K.box(5.2,.9,8,tm,0,Y+3.4,0,tun);K.box(5.3,.5,8.1,tg,0,Y+4.25,0,tun);for(const s of[-1,1])K.box(.25,.5,7.8,tg,s*2.55,Y+3.1,0,tun);
 const ray=new T.MeshBasicMaterial({color:0x9dffb0,transparent:true,opacity:.4,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});const rays=[-1.4,0,1.4].map(x=>{const m=new T.Mesh(new T.PlaneGeometry(6.4,3.6),ray.clone());m.rotation.y=Math.PI/2;m.position.set(x,Y+1.6,0);tun.add(m);return m});const tl=new T.PointLight(0x9dffb0,0,12,1.6);tl.position.set(TX,Y+2.6,0);S.add(tl);
 const hg=K.glow(0xffb040,3.4,0,0,0,S,0);
 // 손에 쥐는 작은 기계
 const gn=K.grp(0,0,0);K.rbox(1.5,.8,.95,.22,0xffffff,0,0,0,gn);K.rbox(.55,1.5,.6,.2,0x2f6fc4,1.0,.25,0,gn).rotation.z=-.7;K.box(.8,.3,.06,K.std(0x9dffb0,.4,{emissive:0x5fff8a,emissiveIntensity:.9}),-.1,.3,.49,gn);const gb=new T.Mesh(new T.CylinderGeometry(.22,.7,1.7,20,1,true),ray.clone());gb.position.y=-.85;gn.add(gb);
 // 크기대로 갈리는 다섯 칸
 const SX=46,sg=K.grp(SX,0,0);const card=K.std(0xd9a766,.9),card2=K.std(0xc28d4c,.9);const sz=[.42,.54,.66,.79,.93],cs=[0x5fb7e0,0x4fb06a,0xffc62e,0xf08a3c,0xd8508c];
 const box=(w,h,d,col,p)=>{const g=K.grp(0,0,0,p);K.box(w,.12,d,card2,0,0,0,g);for(const s of[-1,1]){K.box(w,h,.12,card,0,0,s*d/2,g);K.box(.12,h,d,card,s*w/2,0,0,g)}K.box(w*.7,h*.42,.04,col,0,h*.3,d/2+.08,g);const t=G.one(h*.17,g,true);t.position.set(0,h*.5,d/2+.12);t.scale.z*=.25;return g};
 const CH=sz.map((s,i)=>{const g=K.grp(-13+i*6.5,0,0,sg);const b=box(5.2,2.6,4.2,cs[i],g);b.position.z=3.4;const sl=K.box(4,.16,6.4,steel,0,0,0,g);sl.position.set(0,4.1,-2.2);sl.rotation.x=.42;for(const e of[-1,1]){const w=K.box(.2,.6,6.4,K.std(cs[i],.5),0,0,0,g);w.position.set(e*2.1,4.35,-2.2);w.rotation.x=.42}K.box(.35,4.6,.35,frame,-1.9,0,-4.6,g);K.box(.35,4.6,.35,frame,1.9,0,-4.6,g);K.box(4.6,.5,.4,K.std(cs[i],.5),0,6.1,-4.9,g);return g});
 K.box(36,1.2,2.6,frame,SX,4.9,-6.2);
 const F=[];for(let i=0;i<5;i++)for(let j=0;j<13;j++)F.push({i,j,x:-13+i*6.5+((j*1.7)%3.2-1.6)*(1.2-sz[i]*.45),z:3.4+((j*2.3)%2.4-1.2)*.95});
 const fq=G.many(F.length,()=>{});for(let i=0;i<5;i++){K.box(4.8,1.0,3.8,0xe0851c,SX-13+i*6.5,.2,3.4)}
 // 상자, 트럭, 문
 const TKX=92;K.ground(900,['#7fa561','#a9c98a','#8ab36a','#b4d196'],60,'#93b873').position.y=-.5;K.box(120,.3,24,0x7b838a,TKX+50,-.42,-3);K.round(26,i=>[TKX+2+(i%13)*7+R()*2,-22-(i/13|0)*9-R()*3,5+R()*1.5,-1.6],[0x3a7a3a,0x448643]);G.many(110,(o,c,i)=>{o.position.set(TKX+2+(i%13)*7+R()*6-2.5,2+R()*3.6,-17.6-(i/13%2|0)*9);o.scale.setScalar(.42)});K.inst(new T.IcosahedronGeometry(1,0),K.std(0x4b4e54,1,{flatShading:true}),110,(o,c,i)=>{o.position.set(TKX-2+(i%55)*1.75,.4+(i/55|0)*1.0,-16);o.scale.set(1.05,.72,.8);o.rotation.set(R(),R()*6,R())});
 const tk=K.truck({kind:'dump',color:0x2d8f5a,load:0xf0ede4,x:TKX,z:-4});tk.scale.setScalar(1.7);
 const bxs=[];for(let i=0;i<8;i++){const b=box(2.6,1.7,2,i%2?0xffc62e:0xffc62e,tk);b.scale.setScalar(.68);b.position.set(-3.3+(i%4)*1.55-.1,1.36+(i>3?1.16:0),i>3?-.45:.42);if(i>3)b.position.z=-.5;bxs.push(b);K.box(2.4,.5,1.8,0xe0851c,0,1.0,0,b);G.many(12,(o,c,k)=>{o.position.set(-.95+(k%4)*.62,1.62,-.6+((k/4)|0)*.6);o.scale.setScalar(.33)},b)}
 const hb=box(2.6,1.7,2,0xffc62e,S);K.box(2.4,.5,1.8,0xe0851c,0,1.0,0,hb);G.many(12,(o,c,k)=>{o.position.set(-.95+(k%4)*.62,1.62,-.6+((k/4)|0)*.6);o.scale.setScalar(k==5||k==6?.01:.33)},hb);
 // 일하는 사람들
 const D=[[-24,-6.2,0x3f77c9],[-13,-6.4,0x2a8f7a],[8,-6.2,0xe0567a],[20,-6.4,0x3f77c9],[33,8.6,0x2a8f7a],[59,8.4,0xe0567a],[TKX-9.5,-10.5,0x3f77c9]].map(([x,z,c])=>{const g=K.doll({color:c,hat:0xffffff,x,z,k:3});return g});
 const x0=-39,hx=t=>x0+V*(t-0)+0;       // 요 녀석 자리(굴림대 위)
 const tT=L(2)+1.6;                      // 빛 굴 가운데에 들어가는 시각
 const hX=t=>TX+V*(t-tT);
 const hz=t=>1.25+.3*Math.sin(t*.7);
 const A=[[0,hX(0)-6,11,15,hX(0)+4,3.6,-1],[L(1),hX(L(1))-3,8.6,10.5,hX(L(1))+1.2,3.2,0],[X(1)+1.2,hX(X(1)+1.2)+1.5,6.6,7.6,hX(X(1)+1.2)+.6,3.3,0],[tT,TX+5.5,6.2,8.4,TX+.4,3.9,0],[X(2)+.4,hX(X(2))+4.4,6.4,7.4,hX(X(2))+.2,3.5,.2],[L(4)-.2,hX(L(4))+3,7,8.8,hX(L(4))-1.5,3.3,0]];
 const B=[[L(4)-.2,SX-10,8.6,16.5,SX-6,2.7,0],[L(4)+2.6,SX,10.4,22.5,SX,2.6,0],[X(4)+.3,SX+3,10,22,SX+.5,2.6,0],[X(5),SX+1.5,7.4,10.5,SX,2.3,2.6],[L(6)-.1,SX-1,6.8,9.6,SX,2.1,3]];
 const E=[[L(6)-.2,TKX-9,8,12,TKX-1,3.4,-3],[DUR,TKX+7,6.4,13.5,TKX+.5,3.6,-3]];
 return t=>{const m=t<L(4)-.15?A:t<L(6)-.15?B:E;const c=path(m,t);K.cam(c.slice(0,3),c.slice(3,6),46);K.env('day','day',0,120,700,30,c[3],0,0);K.hemi.intensity=1.15;K.sun.intensity=2.1;K.hud('','',0);K.note('',0);
  const sh=V*t;for(let i=0;i<RN;i++){ob.rotation.set(0,0,-sh/.27);ob.scale.set(1,1,1);const a=-sh/.27+i;ob.position.set(-50.6+i*.61+Math.cos(a)*.26,Y-.35+Math.sin(a)*.26,0);ob.rotation.set(0,0,a);ob.updateMatrix();stripe.setMatrixAt(i,ob.matrix)}stripe.instanceMatrix.needsUpdate=true;
  const hh=hX(t),hZ=hz(t);
  for(let i=0;i<N;i++){const p=P[i],x=-46+((p[0]+sh)%W0);let z=p[1],dx=x-hh,dz=z-hZ,d=Math.hypot(dx,dz);let xx=x;if(d<1.2&&m==A){const k=(1.2-d)/Math.max(.05,d);z+=dz*k*.9;xx+=dx*k*.5;z=clamp(z,-2.5,2.5)}ob.position.set(xx,Y+.32+.03*Math.sin(t*9+i),z);ob.rotation.set(p[2],p[2]*2,-(p[0]+sh)/.5);const e=sm(-46,-45,x)*(1-sm(31,32,x));ob.scale.setScalar(Math.max(.01,.5*e));ob.updateMatrix();q.setMatrixAt(i,ob.matrix)}q.instanceMatrix.needsUpdate=true;
  // 빛
  const inT=Math.exp(-(((hh-TX)/2.2)**2)),bl=.5+.5*Math.sin(t*6);rays.forEach((r,i)=>r.material.opacity=.16+.2*(.5+.5*Math.sin(t*5+i*2))+.25*inT);tl.intensity=30+130*inT;hg.position.set(hh,Y+.55,hZ+.4);hg.material.opacity=m==A?.95*sm(tT-.7,tT,t)*(1-sm(tT+2.2,tT+3,t)):0;hg.scale.setScalar(3.6+.5*bl);
  K.lab('s','달다!',hh,Y+2.0,hZ,m==A?sm(tT+1.3,tT+1.6,t)*(1-sm(X(3)+.2,X(3)+.5,t)):0);
  const gk=m==A?back(L(3)-.1,L(3)+.5,t)*(1-sm(X(3)+.35,X(3)+.65,t)):0,gx=hh+1.5+1.7*sm(L(3)+1.5,L(3)+2.1,t);gn.visible=gk>.01;gn.scale.setScalar(Math.max(.01,gk));gn.position.set(gx,Y+2.55+.12*Math.sin(t*3),hZ+.1);gn.rotation.z=.08*Math.sin(t*2);gb.material.opacity=.3+.25*Math.sin(t*14);const sc=t<L(3)+1.8;K.lab('n',sc?'새콤':'달다!',gx,Y+4.0,hZ,gk*(sc?sm(L(3)+.9,L(3)+1.1,t)*(1-sm(L(3)+1.5,L(3)+1.7,t)):sm(L(3)+2.4,L(3)+2.6,t)));
  // 다섯 칸으로 떨어지는 귤
  F.forEach((e,k)=>{const s=sz[e.i],a=L(4)+.2+e.i*.34+e.j*.2,u=clamp((t-a)/.95),v=clamp((t-a-.95)/.4);const lay=e.j>7?1:0;const y=u<1?mix(6.2,4.0-.5,u):mix(3.6,1.35+s*.8+lay*s*.85,v*v),z=u<1?mix(-6,.9,u):mix(.9,e.z,v);ob.position.set(SX+e.x,y+(u<1?s*.8:0),z);ob.rotation.set(u*7,k,0);ob.scale.setScalar(t>a?s:.01);if(e.i==2&&e.j==12)ob.scale.setScalar(.01);ob.updateMatrix();fq.setMatrixAt(k,ob.matrix)});fq.instanceMatrix.needsUpdate=true;
  // 요 녀석
  hero.visible=true;hero.leaf.rotation.z=.18*Math.sin(t*5);
  if(m==A){hero.position.set(hh,Y+.42+.05*Math.sin(t*9),hZ);hero.rotation.set(.2*Math.sin(t*2.3),-.5+.3*Math.sin(t*1.1),.16*Math.sin(t*3.6));hero.scale.setScalar(.66)}
  else if(m==B){const a=L(5)-.9,u=clamp((t-a)/1.1),v=clamp((t-a-1.1)/.45);hero.visible=t>a-.1;const bo=t>a+1.55?.7*Math.abs(Math.sin((t-a-1.55)*6))*Math.exp(-(t-a-1.55)*3):0;hero.position.set(SX,u<1?mix(6.6,4.2,u)+.3:mix(4.4,3.05,v*v)+bo,u<1?mix(-6,.9,u):mix(.9,3.7,v));hero.rotation.set(u<1?u*6.28:.25,-.4,.08*Math.sin(t*2));hero.scale.setScalar(.74);K.lab('s','딱 가운데',SX,4.9,3.7,sm(a+1.7,a+2,t)*(1-sm(X(5)+.5,X(5)+.8,t)))}
  // 트럭에 타기
  const k=sm(L(6)+.5,L(6)+2.4,t),by=mix(1.0,6.5,Math.sin(Math.PI*Math.min(1,k))*.5+k*.8);hb.visible=m==E;hb.scale.setScalar(1.16);const jig=.04*Math.sin(t*22)*sm(L(6)+2.6,L(6)+3,t);tk.position.x=TKX+3.2*Math.pow(sm(X(6)-.3,DUR+1,t),1.5)*2;tk.position.y=jig;tk.wh.forEach(w=>w.rotation.y=-(tk.position.x-TKX)/.9);
  const ex=tk.position.x-3.6,hy=mix(1.2,4.3,k)+3.2*Math.sin(Math.PI*k);hb.position.set(mix(TKX-9,ex,k),hy+(k>=1?jig:0),mix(3,-3.3,k));if(m==E){hero.position.set(hb.position.x,hb.position.y+2.15,hb.position.z+.1);hero.rotation.set(.2,-.4,.1*Math.sin(t*4));hero.scale.setScalar(.56)}
  D.forEach((g,i)=>{g.position.y=.16*Math.abs(Math.sin(t*2.4+i*1.3));g.rotation.y=.2*Math.sin(t+i)})}}
export const cues=(L,X,DUR)=>[[0,'wind',.07,L(4),180,1,1],...[...Array(16)].map((_,i)=>[.6+i*.85,'tick',.12]),[L(2)+.4,'rise',.12,1.6,300,900],[L(2)+2.9,'bell',.2,1318,1],[L(3)+.9,'beep',.14,700],[L(3)+2.4,'beep',.14,1100],...[...Array(14)].map((_,i)=>[L(4)+1.4+i*.28,'pop',.12,300+(i%5)*70]),[L(5)+.65,'bell',.2,1046,1.1],[L(6)+.5,'whoosh',.14,1.6,300,1600],[L(6)+2.4,'thud',.24,80,.4],[X(6)-.2,'horn',.1,220,.6]];
