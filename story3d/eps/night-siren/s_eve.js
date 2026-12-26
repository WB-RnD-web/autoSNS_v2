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
  const st=street(K,{names:['양장점','다방','제과','음악감상실','레코드','구두','케이크','경양식','시계점','꽃집'],skip:x=>x>38,nopole:()=>true,pts:[-14,8]});starry(K);
  const CLR=[0xff5a4a,0xffd23c,0x5ad07a,0x5aa8ff,0xff8ad0];
  // 커다란 나무
  const tr=K.grp(0,0,-6.2),tm=K.std(0x2f7a4c,.9,{flatShading:true,emissive:0x123a22,emissiveIntensity:.8});K.cyl(.5,.6,1.6,0x5a3c24,0,0,0,tr,10);for(let i=0;i<5;i++)K.add(new T.ConeGeometry(3.6-i*.62,3.2,11),tm,0,2.6+i*1.75,0,tr);
  const bl=[...Array(90)].map((_,i)=>{const h=i/90,a=i*2.4,y=1.5+h*8.6,lv=Math.floor((y-1)/1.75),f=((y-1)/1.75)%1,r=Math.max(.25,(3.6-lv*.62)*(1-f*.62)*.98);return[Math.cos(a)*r,y,Math.sin(a)*r]}),
    bm=CLR.map((c,j)=>{const m=new T.MeshBasicMaterial({color:c,toneMapped:false}),L0=bl.filter((_,i)=>i%5==j),q=new T.InstancedMesh(new T.SphereGeometry(.17,8,6),m,L0.length);q.frustumCulled=false;tr.add(q);return{q,L0}});
  const sh=new T.Shape();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,r=i%2?.42:1;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const top=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color:0xffe27a,side:T.DoubleSide,toneMapped:false}));top.position.set(0,11.4,0);tr.add(top);const tg=K.glow(0xffd76a,6,0,11.4,.2,tr,1),tg2=K.glow(0xffc070,17,0,5,1,tr,.35);
  // 길 위 전구 줄
  const BP=[];for(let j=0;j<9;j++){const x=-44+j*11;for(let i=0;i<=22;i++){const u=i/22;BP.push([x+u*4,8.2-Math.sin(u*PI)*2.3,-11.8+u*20])}}const bs=CLR.map((c,j)=>K.inst(new T.SphereGeometry(.19,8,6),new T.MeshBasicMaterial({color:c,toneMapped:false}),BP.filter((_,i)=>i%5==j).length,(()=>{const Q=BP.filter((_,i)=>i%5==j);return(o,c2,i)=>o.position.set(...Q[i])})()));
  // 밤새 걷는 사람들
  const N=330,fk=folk(K,N,[0x5a78b4,0xc8533f,0xe0a83a,0x4a9d7a,0x9a6ab0,0xf0ead8,0xd87a9a]),P=[...Array(N)].map((_,i)=>({x:-46+R()*92,z:-3.6+(R()*15.5),s:R()<.5?1:-1,v:.55+R()*.5,a:R()*6.28}));
  const red=redhat(K),pal=K.doll({color:0xd87a9a,k:1.05});
  // 우리 집 대문
  const hm=K.grp(60,0,-9);K.box(22,2.9,.6,0xb9ab94,-13.4,0,0,hm);K.box(22,2.9,.6,0xb9ab94,13.4,0,0,hm);const rf=c=>K.std(c,.8);for(const s of[-1,1]){K.box(22.6,.35,1.3,rf(0x3c4654),s*13.4,2.9,0,hm);K.box(.5,3.9,.7,0x6b4a30,s*2.1,0,0,hm)}K.box(5.4,.5,1.9,rf(0x33404e),0,3.9,0,hm);const rr=K.add(new T.ConeGeometry(3.1,1.3,4),rf(0x33404e),0,5,0,hm);rr.rotation.y=PI/4;rr.scale.set(1.15,1,.5);
  const dr=[-1,1].map(s=>{const g=K.grp(s*1.85,0,0,hm);K.box(1.8,3.6,.16,0x8a5a34,-s*.9,.1,0,g);K.cyl(.13,.13,.1,0xd9b34a,-s*1.5,1.7,.12,g,12).rotation.x=PI/2;return g});const hs=K.house({x:60,z:-20,w:17,d:8,h:4.4,rh:3.2,roof:0x3c4a5c,wall:0xe4d6bc,chim:false});const hl=K.glow(0xffd28a,7,60,3.2,-12,S,.9),pl=new T.PointLight(0xffc878,46,24,1.5);pl.position.set(60,4.4,-5);S.add(pl);
  const dad=K.doll({color:0x5c6478,hat:0x3a3f4c,k:1.25}),dl=K.glow(0xffe2a0,3,0,0,0,S,.9);K.box(60,.3,30,K.std(0xc8d0dc,.95),70,.01,4);for(let i=0;i<9;i++){K.pine(1,()=>[44+i*4.4,-26-(i%3)*3,9+(i%4)*2],0x3a5f52)}
  // 종각
  const bg=K.grp(-90,0,-6);K.box(13,1.2,11,0xa8a196,0,0,0,bg);for(const a of[-5,5])for(const b of[-4,4])K.cyl(.42,.46,7,0xa83a2c,a,1.2,b,bg,14);K.box(12.4,.8,10.4,0x2f7a5c,0,8.2,0,bg);const rq=K.add(new T.ConeGeometry(11,4.2,4),K.std(0x3c4654,.85),0,11,0,bg);rq.rotation.y=PI/4;rq.scale.z=.86;
  const bell=K.grp(0,8.1,0,bg),bmz=K.std(0xb08a4a,.38,{metalness:.55,emissive:0x4a3410,emissiveIntensity:.7});K.add(new T.LatheGeometry([[0,-.4],[1.1,-.5],[1.6,-1],[1.85,-2.2],[1.95,-3.6],[2.05,-4.7],[2.0,-4.9]].map(p=>new T.Vector2(...p)),30),bmz,0,0,0,bell).material.side=T.DoubleSide;for(const y of[-1.2,-2.6,-4.2]){const q=K.add(new T.TorusGeometry(y<-3?2.02:y<-2?1.9:1.72,.09,8,36),bmz,0,y,0,bell);q.rotation.x=PI/2}
  const log=K.grp(0,4.9,0,bg);K.cyl(.34,.34,4.6,0x9a6a3c,0,-2.3,0,log,14).rotation.z=PI/2;log.children[0].position.set(0,0,0);const bw=[...Array(4)].map(()=>{const q=new T.Mesh(new T.TorusGeometry(1,.02,6,50),new T.MeshBasicMaterial({color:0xffe9a8,transparent:true,depthWrite:false,fog:false}));S.add(q);return q});
  const bp=new T.PointLight(0xffc070,70,34,1.4);bp.position.set(-84,7,5);S.add(bp);const cr=K.crowd(80,i=>{const a=-.35+R()*3.85,d=8+R()*8;return[-90+Math.cos(a)*d*1.25,-4+Math.sin(a)*d,1+R()*.15]},[0x5a78b4,0xc8533f,0xe0a83a,0x4a9d7a,0x9a6ab0,0xf0ead8]);K.box(70,.3,60,K.std(0xc8d0dc,.95),-96,.01,6);
  // 달력 종이
  const pgT=[1,2,3,4].map(k=>K.tex(128,150,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle=k==1?'#c8382c':'#2a3a5c';x.fillRect(0,0,w,26);x.font='800 84px P';x.textAlign='center';x.fillText([7,12,23,30][k-1],w/2,114)})),pg=pgT.map(t=>{const q=new T.InstancedMesh(new T.PlaneGeometry(1.5,1.8),new T.MeshBasicMaterial({map:t,side:T.DoubleSide,color:0xe8e2d4}),40);q.frustumCulled=false;S.add(q);return q}),PG=[...Array(160)].map(()=>[R(),R(),R(),R()*6.28,.7+R()*.6]),ob=new T.Object3D();
  // 성화대
  const tc=K.grp(0,0,0);K.cyl(2.2,3,1.2,0xd8d2c4,0,0,0,tc,8);for(let i=0;i<6;i++){const a=i/6*6.28;K.box(.35,8.4,.35,K.std(0xf0ece2,.6),Math.cos(a)*1.2,1.2,Math.sin(a)*1.2,tc)}K.cyl(3.1,1.2,1.7,K.std(0xd8a040,.35,{metalness:.4,emissive:0x5a3808,emissiveIntensity:.7}),0,9.4,0,tc,24);const fr=K.fire(),fl=new T.PointLight(0xff9a3a,0,60,1.3);S.add(fl);
  const snow=K.fall(520,[70,20,44],new T.SphereGeometry(.075,6,5),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.92}));
  const A=[[0,-2,3.4,13.5,0,6.6,-6],[L(0)+2.4,2,6.4,16.4,0,5.6,-6],[L(1)-.02,4.6,7.6,17,-1.6,4.5,-5]],A2=[[L(1)-.02,15.5,4.4,10,-8,2.8,1],[L(2),11,2.8,9.8,-10,2.5,2.2]],
    B=[[L(2)-.02,56.4,2.7,4.4,59.6,2.1,-9],[X(2)+.6,58.6,3.2,6.6,60,2.4,-9],[L(3),58.8,3.3,7,60,2.4,-9]],
    D=[[L(3)-.02,-99,4.2,14.5,-90.4,4.8,-6],[X(3)-1,-87.4,3.4,11.6,-90,5.2,-6],[L(4),-85,3.6,13,-90,5,-6]],
    E=[[L(4)-.02,-14,5.4,16,-2,3.6,-5],[X(4)+.6,-2,4.6,16.4,4,3.4,-6],[L(5)-.02,-1,4.6,16.4,4,3.4,-6]],
    F=[[L(5)-.02,-11,3,17,0,6.4,0],[L(5)+3,-5,3.4,17.4,0,7.4,0],[DUR,5,6.4,20,0,8.2,0]];
  return t=>{const c=path(t<L(1)-.02?A:t<L(2)-.02?A2:t<L(3)-.02?B:t<L(4)-.02?D:t<L(5)-.02?E:F,t);K.cam(c.slice(0,3),c.slice(3,6),46);K.env('night','dusk',.2,80,480,60,C.position.x,0,-2);K.hud('','',0);K.note('',0);
    const quiet=t>=L(4)-.02;K.film(quiet?.62:.26);const last=t>=L(5)-.02,fade=1-sm(L(4)+.3,L(4)+2,t),on=quiet?(last?0:fade):1;
    st.shops.forEach((s,i)=>s.on(quiet?clamp(on*1.6-(i*7%26)/43):1));st.light(quiet?on*.8:1,quiet?.8:1);
    // 나무 불은 아래서 위로 켜진다
    const lit=(quiet?1:sm(.2,L(0)+2.4,t));bm.forEach((b,j)=>{b.L0.forEach((p,i)=>{const h=(p[1]-1.5)/8.6,s=back(h*.8,h*.8+.16,lit)*(.8+.35*Math.sin(t*3+i*2+j))*(quiet?on:1);ob.position.set(...p);ob.rotation.set(0,0,0);ob.scale.setScalar(Math.max(.001,s));ob.updateMatrix();b.q.setMatrixAt(i,ob.matrix)});b.q.instanceMatrix.needsUpdate=true});
    const tp=sm(.85,1,lit)*(quiet?on:1);top.scale.setScalar(Math.max(.01,1.2*tp));top.rotation.y=.5*Math.sin(t);tg.material.opacity=tp*.9;tg2.material.opacity=.38*lit*(quiet?on:1);bs.forEach((q,j)=>{q.visible=!quiet||on>j*.18+.05});tr.visible=!last;
    for(let i=0;i<N;i++){const p=P[i],x=((p.x+p.s*p.v*t+46)%92+92)%92-46,k=quiet?(last?0:1-sm(L(4)+.2+(i%40)*.03,L(4)+.7+(i%40)*.03,t)):1,nr=Math.hypot(x-(-1.4),p.z-(5.6+0))<1.5||(Math.hypot(x,p.z+6.2)<4.2)||(p.z>7&&x>7.4&&t<L(2))?0:1;fk.set(i,x,p.z,p.s>0?0:PI,k*nr,Math.abs(Math.sin(t*4.2+p.a))*.09,.05)}fk.up();
    const rw=t*.5-3.2;red.visible=t<L(2);red.position.set(-1.2+rw*.35,.05+Math.abs(Math.sin(t*4))*.09,5.2);red.rotation.z=-.05;pal.visible=red.visible;pal.position.set(-2.5+rw*.35,.05+Math.abs(Math.sin(t*4+1))*.09,5.7);
    // 아버지: 기다리다가 돌아서서 들어간다
    const d1=sm(L(2)+1.6,X(2)-.5,t),d2=sm(X(2)-.6,X(2)+.3,t);dad.visible=t>=L(2)-.1&&t<L(3)&&d1<1;dad.position.set(60,.3+Math.abs(Math.sin(t*6))*.07*(d1>0&&d1<1?1:0),mix(-6.4,-13.4,d1));dad.rotation.z=(t<L(2)+1.6?.1*Math.sin(t*2.2):0);dr.forEach((g,i)=>g.rotation.y=(i?-1:1)*1.35*(1-d2));hs.wm.emissiveIntensity=1.7*(1-sm(X(2)+.2,X(2)+.5,t));hl.material.opacity=.9*(1-d2);pl.intensity=mix(46,12,d2);dl.visible=false;
    // 종
    const HT=[L(3)+1,L(3)+3.9,L(3)+6.8],near=HT.reduce((a,h)=>t>=h-1?h:a,HT[0]),q=t-near,sw=q<0?-1.6*sm(-1,-.25,q)*(1-sm(-.25,0,q)):-.9*sm(0,1.2,q)*(1-0);log.position.x=-4.4+Math.min(0,sw)+ (q>=0?0:0);bell.rotation.z=q>0?.05*Math.exp(-q*.9)*Math.sin(q*7):0;bw.forEach((m,i)=>{const k=q>0?q/2.4-i*.13:-1;m.visible=k>0&&k<1&&t>L(3)&&t<L(4);m.position.set(-90,5.3,-3.4);m.scale.setScalar(2.2+Math.max(0,k)*9);m.material.opacity=.8*(1-clamp(k))});cr.hop(t,.12);
    // 달력 종이가 날린다
    const pa=sm(L(4)+.1,L(4)+.8,t)*(1-sm(L(5)+1.6,L(5)+2.8,t));pg.forEach(q=>q.visible=pa>.01);if(pa>.01){PG.forEach((p,i)=>{const u=(p[1]+t*.07*p[4])%1;ob.position.set(-30+((p[0]*60+t*2)%60),13*(1-u),-9+p[2]*20);ob.rotation.set(t*.8*p[4]+p[3],p[3]+t*.5,t*.4+p[3]);ob.scale.setScalar(pa*(ob.position.z>6?.75:1));ob.updateMatrix();pg[i%4].setMatrixAt(i/4|0,ob.matrix)});pg.forEach(q=>q.instanceMatrix.needsUpdate=true)}
    // 성화대에 불이 붙는다
    tc.visible=last;st.shops.forEach(s=>{if(s.s>0)s.g.visible=!last});const f=sm(L(5)+2.8,L(5)+4,t);fr(t,0,10.8,0,1.35*Math.max(.3,f),last?f*.42:0);fl.position.set(0,13,3);bg.visible=t>=L(3)-.1&&!quiet;cr.m.forEach(m=>m.visible=bg.visible);fl.intensity=last?170*f*(1+.1*Math.sin(t*15)):0;
    snow(t,.12,C.position.x-3,0,0,quiet?0:1);
  }}
export const cues=(L,X,DUR)=>[[0,'wind',.05,L(4),420,1,1],...[...Array(10)].map((_,i)=>[.3+i*.28,'bell',.09,780+i*90,.7]),[L(0)+2.5,'bell',.2,1568,1.8],...[...Array(12)].map((_,i)=>[L(1)+.2+i*.45,'flap',.07]),[L(2)+1.7,'pop',.1,220],[X(2)-.1,'thud',.24,95,.4],[L(3)+1,'bell',.5,220,3],[L(3)+1,'thud',.3,58,1.2],[L(3)+3.9,'bell',.5,220,3],[L(3)+3.9,'thud',.3,58,1.2],[L(4)-.05,'siren',.14,3.4],...[...Array(12)].map((_,i)=>[L(4)+.6+i*.4,'flap',.12]),[L(5)+2.7,'whoosh',.3,1.4,160,2200],[L(5)+3,'thud',.2,60,.9]];
