import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;const st=K.stage('room',{sky:'day',w:17,d:11,h:6.4});
  // 교자상
  const TY=1.2,wood=K.std(0x9a5a2c,.35);K.rbox(12.4,.32,5.4,.12,wood,0,TY-.32,.6);K.box(12,.3,5,0x7a431e,0,TY-.6,.6);for(const x of[-5.6,5.6])for(const z of[-1.6,2.8])K.cyl(.2,.13,.9,0x7a431e,x,0,z,S,10);
  // 창가 장독 대신 화분 둘과 방석
  for(const [x,z,c] of[[-6.6,-3.6,0xd8452f],[-4.9,-4,0xe0a21c]]){K.cyl(.7,.5,1,0xb5673f,x,0,z,S,16);K.add(new T.IcosahedronGeometry(.95,1),K.std(0x4f9a4f,1,{flatShading:true}),x,1.8,z);for(let i=0;i<6;i++)K.add(new T.SphereGeometry(.17,8,6),K.std(c,.6),x+Math.cos(i)*.8,1.8+Math.sin(i*2.1)*.6,z+.45+Math.sin(i)*.4)}
  // 유리컵
  const CX=-1.5,RR=1.62,HH=3.5,BR=TY+3.36;const cup=K.grp(CX,TY,.6);
  const tm=(c,o,x={})=>new T.MeshStandardMaterial({color:c,transparent:true,opacity:o,depthWrite:false,roughness:.08,metalness:.1,...x});
  const gl=new T.Mesh(new T.CylinderGeometry(RR+.1,RR-.12,HH,48,1,true),tm(0xe4f6ff,.2,{side:T.DoubleSide,emissive:0xbfe6ff,emissiveIntensity:.25}));gl.position.y=HH/2;gl.renderOrder=6;cup.add(gl);
  K.cyl(RR-.12,RR-.16,.2,tm(0xdff4ff,.5),0,0,0,cup,48);const rg=new T.TorusGeometry(RR+.1,.05,10,60);rg.rotateX(Math.PI/2);const rim=new T.Mesh(rg,K.std(0xffffff,.1,{emissive:0xcfeaff,emissiveIntensity:.5}));rim.position.y=HH;cup.add(rim);
  for(const a of[.55,2.5]){const h=new T.Mesh(new T.PlaneGeometry(.16,HH*.8),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}));h.position.set(Math.cos(a)*(RR+.08),HH*.5,Math.sin(a)*(RR+.08));h.rotation.y=Math.PI/2-a;h.renderOrder=8;cup.add(h)}
  const WH=BR-TY-.18;const wat=new T.Mesh(new T.CylinderGeometry(RR+.05,RR-.16,WH,48),tm(0x3f9fe0,.5,{emissive:0x1f6fb8,emissiveIntensity:.3}));wat.position.y=.18+WH/2;wat.renderOrder=4;cup.add(wat);
  const top=new T.Mesh(new T.CircleGeometry(RR+.04,48),tm(0x8fd2ff,.62,{emissive:0x5fb0ea,emissiveIntensity:.35}));top.rotation.x=-Math.PI/2;top.position.y=.19+WH;top.renderOrder=5;cup.add(top);
  // 물 높이 빨간 금
  const mg=new T.TorusGeometry(RR+.16,.045,8,60);mg.rotateX(Math.PI/2);const mark=new T.Mesh(mg,new T.MeshBasicMaterial({color:0xff3b2a,toneMapped:false}));mark.position.y=.19+WH;cup.add(mark);
  // 얼음 셋 — 모서리를 위로 하고 떠서 조금만 솟는다
  const iceM=new T.MeshStandardMaterial({color:0xeaf8ff,roughness:.12,transparent:true,opacity:.9,emissive:0xa8dcff,emissiveIntensity:.35,flatShading:true});
  const cube=(s,p=S)=>{const g=K.grp(0,0,0,p);const m=K.rbox(s,s,s,s*.09,iceM,0,-s/2,0,g);m.position.y=0;g.m=m;return g};
  const IC=[[-.55,.35,1.12,.2],[.62,.4,1.05,1.3],[.05,-.62,1.18,2.4]].map(([x,z,s,r])=>{const g=cube(s,cup);g.m.rotation.set(.7,r,.62);g.o=[x,z,s];return g});
  // 밥상 위 얼음 한 덩이: 녹으면 9푼쯤 줄어 잠겼던 만큼의 물이 된다
  const one=K.grp(3.6,TY,.9);const bs=2.1,ib=K.rbox(bs,bs,bs,.12,iceM.clone(),0,0,0,one),wb=K.box(bs*.99,bs*.915,bs*.99,tm(0x3f9fe0,.72,{emissive:0x1f6fb8,emissiveIntensity:.35}),0,0,0,one);
  const ln=K.box(bs+.12,.05,bs+.12,new T.MeshBasicMaterial({color:0xff3b2a,toneMapped:false,transparent:true,opacity:.5}),0,bs*.915,0,one);
  // 북극 바다: 작은 얼음들과 조각배
  const fl=[...Array(7)].map((_,i)=>{const a=i*.92+.3,r=i==0?0:1.02+(i%2)*.1;const g=K.grp(Math.cos(a)*r,0,Math.sin(a)*r,cup);const q=K.add(new T.DodecahedronGeometry(.3+(i%3)*.07,0),iceM,0,0,0,g);q.scale.set(1.1,.9,1);g.i=i;return g});
  const boat=K.ship({kind:'fishing',len:1.35,wake:false,color:0x1f6fd0},cup);
  // 땅에 얹힌 얼음(남극): 갈색 땅, 하얀 지붕, 펭귄 둘
  const ld=K.grp(3.7,TY,.5);K.cyl(1.95,2.15,3.55,K.std(0x8a6a4a,1,{flatShading:true}),0,0,0,ld,14);K.cyl(2.0,1.98,.22,K.std(0xb08a5e,1,{flatShading:true}),0,3.5,0,ld,14);
  const lip=K.box(1.9,.16,.9,K.std(0xb08a5e,1),-2.45,3.5,.05,ld);lip.rotation.z=.1;
  const domeM=K.std(0xf4fbff,.5,{flatShading:true,emissive:0xa8dcff,emissiveIntensity:.25});const dome=K.add(new T.SphereGeometry(1.75,18,9,0,6.2832,0,Math.PI/2),domeM,.15,3.7,0,ld);dome.scale.y=.95;
  const pg=[-1,1].map(s=>{const g=K.grp(.3+s*.8,3.7,1.42,ld);const b=K.add(new T.CapsuleGeometry(.17,.26,6,14),K.std(0x23303c,.6),0,.32,0,g);const w=K.add(new T.SphereGeometry(.15,12,10),K.std(0xffffff,.7),0,.28,.08,g);w.scale.y=1.3;K.add(new T.ConeGeometry(.05,.14,8),K.std(0xf2a03a,.6),0,.56,.2,g).rotation.x=Math.PI/2;for(const q of[-1,1])K.box(.12,.05,.18,0xf2a03a,q*.09,0,.07,g);return g});
  // 흘러드는 물줄기, 넘치는 물
  const cu=new T.CatmullRomCurve3([[2.6,TY+3.95,.62],[1.6,TY+3.86,.62],[.75,TY+3.8,.6],[.1,TY+3.62,.6],[-.25,TY+3.3,.6]].map(a=>new T.Vector3(...a)));
  const flowT=K.tex(64,64,(x,w,h)=>{x.fillStyle='#6fc0f4';x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<7;i++)x.fillRect(i*17%64,i*9,22,3)},8,2);
  const flM=new T.MeshStandardMaterial({map:flowT,transparent:true,opacity:.92,roughness:.1,emissive:0x2f86cc,emissiveIntensity:.35});const flow=K.add(new T.TubeGeometry(cu,60,.24,10),flM);flow.scale.z=1;
  const shT=flowT.clone();shT.repeat.set(10,3);shT.needsUpdate=true;const shell=new T.Mesh(new T.CylinderGeometry(RR+.2,RR+.02,HH,48,1,true),new T.MeshStandardMaterial({map:shT,transparent:true,opacity:0,depthWrite:false,roughness:.1,emissive:0x2f86cc,emissiveIntensity:.3}));shell.position.y=HH/2;shell.renderOrder=9;cup.add(shell);
  const pud=new T.Mesh(new T.CircleGeometry(1,48),tm(0x5fb6f0,.7,{emissive:0x2f86cc,emissiveIntensity:.3}));pud.rotation.x=-Math.PI/2;pud.position.set(CX,TY+.03,.6);pud.renderOrder=3;S.add(pud);
  const dp=K.inst(new T.SphereGeometry(.09,8,6),new T.MeshStandardMaterial({color:0x8fd2ff,roughness:.05,emissive:0x3f9fe0,emissiveIntensity:.4}),40,()=>{}),ob=new T.Object3D();
  const cam=[[0,-3.3,6.6,7.6,-1.5,3.7,.6],[X(0),-.2,6.4,7.4,-1.4,3.6,.6],[L(1)+1.2,.6,5.4,6.6,-1.4,4.0,.6],[X(1)+1.6,-2.6,5.2,6.4,-1.5,3.8,.6],[L(2)+1.2,-3.4,5.4,6.0,-1.5,4.0,.6],[L(3)+.8,1.0,5.2,10.2,1.0,2.7,.6],[X(3),1.8,5.0,10,1.2,2.7,.6],[L(4)+1,-1,6.4,5.9,-1.5,4.1,.6],[X(4),.2,6.2,6.2,-1.5,3.9,.6],[L(5)+1,1.2,6.2,11.4,1.1,3.4,.5],[X(5)+1,.6,6.0,10.6,.6,3.4,.5],[L(6)+1,-2.8,5.4,11.2,.3,2.9,.5],[DUR,2.4,5.8,12,1,3.0,.5]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),46);st.up(t);K.hud('','',0);K.note('',0);
    const sf=.19+WH;                                                    // 물 높이는 녹아도 그대로다
    const m=sm(L(1)+1.4,X(1)+2.3,t),k=Math.cbrt(1-m*.9995),on=t<L(2)+.6;
    IC.forEach((g,i)=>{const [x,z,s]=g.o,dr=i<3?back(-.6+i*.05,.3+i*.05,t+.6):1;g.visible=on&&k>.09;g.scale.setScalar(Math.max(.01,k));g.position.set(x*mix(.5,1,k),sf-s*k*.4+.05*Math.sin(t*1.7+i*2)*k+(1-dr)*1.2,z*mix(.5,1,k));g.rotation.y=.12*Math.sin(t*.6+i)+t*.05});
    top.position.y=sf+.012*Math.sin(t*3);const mk=back(L(1)+.3,L(1)+1,t);mark.visible=mk>.01;mark.scale.setScalar(Math.max(.01,mk*(1+.05*Math.sin(t*6)*sm(L(2),L(2)+.3,t)*(1-sm(L(2)+1.6,L(2)+2,t)))));
    // 한 덩이
    const o1=back(L(3)-.3,L(3)+.5,t)*(1-sm(L(4)-.1,L(4)+.4,t)),ml=sm(L(3)+1.2,L(3)+3.4,t);one.visible=o1>.01;one.scale.setScalar(Math.max(.01,o1));ib.material.opacity=.92*(1-ml);ib.visible=ml<.99;ib.scale.y=mix(1,.915,ml);ib.position.y=bs/2*mix(1,.915,ml);wb.visible=ml>.02;wb.material.opacity=.75*ml;ln.visible=t>L(3)+.6;one.rotation.y=.35+.1*Math.sin(t*.7);
    // 북극 바다
    const n=back(L(4)-.2,L(4)+.6,t)*(1-sm(L(5)-.4,L(5)+.2,t)),mf=sm(L(4)+2,X(4)-.2,t);fl.forEach((g,i)=>{const q=n*Math.cbrt(1-mf*.999);g.visible=q>.09&&i>0;g.scale.setScalar(Math.max(.01,q));g.position.y=sf-.06*q+.03*Math.sin(t*2+i);g.rotation.y=t*.2+i});
    boat.visible=n>.01;boat.scale.setScalar(Math.max(.01,n));boat.position.set(.35*Math.cos(t*.5),sf+.02+.02*Math.sin(t*2.2),.35*Math.sin(t*.5));boat.rotation.set(0,-t*.5-1.57,.05*Math.sin(t*2));
    // 땅 위의 얼음
    const e=back(L(5)-.4,L(5)+.5,t);ld.visible=e>.01;ld.position.x=mix(9.5,3.7,clamp(e,0,1.1));ld.position.y=TY;const mt=sm(L(5)+1.5,X(6)+1,t),ds=Math.cbrt(1-mt*.8);dome.scale.set(ds,.95*ds,ds);pg.forEach((g,i)=>{g.position.y=3.7+.16*Math.abs(Math.sin(t*4+i*1.3))});
    const fo=sm(L(5)+1.5,L(5)+2.1,t);flow.visible=fo>.01;flM.opacity=.92*fo;flowT.offset.x=-t*1.6;
    const ov=sm(X(5)+.5,X(5)+1.4,t);shell.visible=ov>.01;shell.material.opacity=.62*ov;shT.offset.y=t*1.3;const pr=mix(1.4,4.2,sm(X(5)+.8,DUR,t));pud.visible=ov>.01;pud.scale.set(pr,Math.min(pr,2.45),1);pud.material.opacity=.7*ov;
    for(let i=0;i<40;i++){const u=(t*(1.1+(i%5)*.13)+i*.618)%1,a=i*2.399;ob.position.set(CX+Math.cos(a)*(RR+.28+u*.25),TY+HH*(1-u*u),.6+Math.sin(a)*(RR+.28+u*.25));ob.scale.setScalar(ov>.05?.6+(i%3)*.35:.0001);ob.updateMatrix();dp.setMatrixAt(i,ob.matrix)}dp.instanceMatrix.needsUpdate=true;
    K.lab('a','북극 바다',CX,TY+HH+1.1,.6,sm(L(4)+.4,L(4)+.8,t)*(1-sm(X(4)-.1,X(4)+.3,t)));K.lab('b','남극',3.85,TY+5.9,.5,sm(L(6)+1.4,L(6)+1.8,t)*(1-sm(DUR-.6,DUR-.2,t)));}}
export const cues=(L,X,DUR)=>[[.1,'drip',.3,620],[.35,'drip',.25,760],[.5,'pop',.2,420],[L(1)+.4,'tick',.25],...[...Array(5)].map((_,i)=>[L(1)+1.8+i*.8,'drip',.16,560+i*70]),[L(2)+.1,'bell',.22,880,1.4],[L(3),'pop',.2,480],[L(3)+1.3,'drip',.2,500],[L(3)+2.6,'drip',.2,640],[L(4),'pop',.18,620],[L(4)+1,'horn',.08,260,.6],[L(5)-.2,'thud',.2,120,.3],[L(5)+1.5,'whoosh',.2,2.4,240,900],[X(5)+.6,'whoosh',.24,2.6,180,760],...[...Array(8)].map((_,i)=>[X(5)+1+i*.55,'drip',.2,520+(i%4)*90])];
