import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const O=new T.Object3D(),PI=Math.PI;
  const em=(c,e,i=.35,r=.85)=>K.std(c,r,{emissive:e,emissiveIntensity:i});
  // 땅: 앞면이 잘린 흙과 뒤쪽 들판
  const slab=(pts,z0,z1,mat,par=S)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));const g=new T.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false});return K.add(g,mat,0,0,z0,par)};
  const soil=em(0x8a6244,0x3a2618,.35),turf=K.std(0x8bb35a,.95);
  slab([[-90,2.4],[-14,2.4],[-10.5,0],[12.4,0],[12.4,2.4],[90,2.4],[90,-30],[-90,-30]],-6,-.02,soil);
  slab([[-90,2.4],[90,2.4],[90,-30],[-90,-30]],-220,-6,soil);
  K.box(76,.12,6,turf,-52,2.38,-3);K.box(78,.12,6,turf,51.4,2.38,-3);K.box(180,.12,214,turf,0,2.37,-113);
  K.inst(new T.DodecahedronGeometry(.3),K.std(0xb59a7a,.9),160,(o,c)=>{const x=-40+R()*80;o.position.set(x,-.8-R()*9,0);o.scale.set(.5+R(),.4+R()*.6,.25);c.setRGB(.8+R()*.2,.8,.7)});
  K.hills(16,130,230,14,34,0x7f9f78);K.clouds(12,150,45,20,14,.9);
  K.pine(60,i=>[-70+R()*140,-28-R()*60,4+R()*4,2.4],0x3f7a4a);
  K.round(14,i=>[(i%2?1:-1)*(27+R()*25),-10-R()*16,1.6+R(),2.4],[0x6c9c4c,0x86ad52]);

  // 문, 통로, 돌계단
  const stone=em(0xb9b4a8,0x4a453c,.3),stone2=em(0x9d998f,0x3a362f,.3);
  K.box(3.6,1.8,2.6,stone2,-12.2,2.4,-3.7);
  K.box(3.5,2.4,3.6,stone2,-12.25,0,-4.2);
  K.box(.7,1.8,.5,stone,-14,2.4,-2.35);K.box(.7,1.8,.4,stone,-14,2.4,-.2);
  const door=K.box(.1,1.8,1.65,em(0x35261c,0x1a100a,.3),-13.75,2.4,-1.23);
  K.box(.9,.55,3.1,stone,-14,4.2,-1.4);K.box(3.6,.4,5,stone2,-12.2,4.25,-2.5);
  for(let i=0;i<6;i++)K.box(.6,2.4-i*.4,2.4,i%2?stone:stone2,-13.72+i*.585,0,-1.2);
  K.glow(0xffc778,3.5,-11.6,3.2,-1.4,S,.55);

  // 돌방
  const front=K.grp(0,0,0);
  K.box(21,.3,4.2,stone2,0,-.29,-2.1);K.box(21,.3,4.2,stone2,0,-.29,2.1,front);
  const wall=(par,z)=>K.inst(new T.BoxGeometry(1.45,.72,.5),em(0xc4bdae,0x594f3f,.35),28,(o,c,i)=>{o.position.set(-9.75+(i%14)*1.5,.38+(i/14|0)*.76,z);const v=.82+R()*.18;c.setRGB(v,v,v*.97)},par);
  wall(S,-4.2);wall(front,4.2);
  K.inst(new T.BoxGeometry(.6,.88,.98),em(0xbcb5a6,0x544a3a,.35),54,(o,c,i)=>{const z=-4+(i%9),y=.45+(i/9|0)*.92;o.position.set(10.75,y,z);const inside=y<1.6||Math.hypot(z,y-1.5)<4.4;o.scale.setScalar(inside&&z<=0?1:.001);const v=.8+R()*.2;c.setRGB(v,v,v)});
  const endF=K.inst(new T.BoxGeometry(.6,.88,.98),em(0xbcb5a6,0x544a3a,.35),54,(o,c,i)=>{const z=-4+(i%9),y=.45+(i/9|0)*.92;o.position.set(10.75,y,z);const inside=y<1.6||Math.hypot(z,y-1.5)<4.4;o.scale.setScalar(inside&&z>0?1:.001);const v=.8+R()*.2;c.setRGB(v,v,v)},front);
  // 무지개 아치 다섯 줄
  const AX=[-6,-3,0,3,6],arches=AX.map((x,a)=>{const m=em(0xe6dcc4,0xffb648,.15);
    for(let i=0;i<13;i++){const th=(i+.5)*PI/13,p=th>PI/2-.01?S:front;const b=K.add(new T.BoxGeometry(.75,.55,.87),m,x,1.5+3.72*Math.sin(th),3.72*Math.cos(th),p);b.rotation.x=PI/2-th}
    for(const s of[-1,1])K.box(.75,1.55,.55,m,x,0,s*3.72,s<0?S:front);
    return{m,g:K.glow(0xffc562,4,x,4.9,-.3,S,0)}});
  // 아치 사이 길쭉한 돌
  const edge=[-10.5,-6,-3,0,3,6,10.5],VS=[1,3,5],VX=VS.map(s=>(edge[s]+edge[s+1])/2),stones=[];
  const sm1=[0x8f8c85,0xc4bdae,0x6f6c66].map(c=>em(c,0x2c2820,.3)),dim=new T.Color(0x77736b),lit=new T.Color(0xf6dfa6);
  for(let s=0;s<6;s++)for(let i=0;i<11;i++){const th=(i+.5)*PI/11,w=edge[s+1]-edge[s];const b=K.add(new T.BoxGeometry(w-.12,.4,1.15),sm1[(s+i)%3],(edge[s]+edge[s+1])/2,0,0,th>PI/2-.01?S:front);b.rotation.x=PI/2-th;stones.push({b,th,s,i,n:s*11+(i<6?i*2:(10-i)*2+1)})}

  // 지붕 세 겹
  const O1=[[-14,4.6],[-12.5,6.3],[-10.5,7.2],[-6,7.4],[0,7.5],[6,7.4],[10.5,7.2],[12,6.2],[12.4,2.4]];
  const O2=[[-14.6,4.6],[-13.2,7],[-10.5,8.4],[-5,9],[0,9.2],[5,9],[10.5,8.4],[13,6.8],[13.7,2.4]];
  const O3=[[-15,4.6],[-13.9,7.6],[-10.5,9.4],[-5,10.1],[0,10.3],[5,10.1],[10.5,9.4],[13.9,7.5],[14.8,2.4]];
  const surf=(o,x)=>{if(x<=o[0][0]||x>=o[o.length-1][0])return 2.4;let i=1;while(o[i][0]<x)i++;return mix(o[i-1][1],o[i][1],(x-o[i-1][0])/(o[i][0]-o[i-1][0]))};
  const rev=o=>o.slice().reverse();
  const gran=K.grp(0,0,0),clay=K.grp(0,0,0),grass=K.grp(0,0,0);
  const gm=em(0xaaa9ad,0x45444a,.35),cm=em(0xd9a44e,0x6a4614,.4),tm=em(0x5fae3f,0x6fd03a,.12);
  slab([...O1,[12.4,0],[10.5,0],[10.5,6.2],[-10.5,6.2],[-10.5,4.6]],-6,0,gm,gran);
  slab([...O2,...rev(O1)],-6,0,cm,clay);slab([...O3,...rev(O2)],-6,0,tm,grass);
  const speck=(par,o0,o1,cols,sz)=>K.inst(new T.DodecahedronGeometry(sz),K.std(0xffffff,.9),130,(o,c)=>{const x=-13+R()*25,a=o0?surf(o0,x):6.2,b=surf(o1,x);o.position.set(x,mix(Math.max(a,6.3)+.1,b-.1,R()),.02);o.scale.set(1,.7,.2);c.set(cols[R()*cols.length|0])},par);
  speck(gran,null,O1,[0x55545c,0xe8e6e2,0x77757c,0xd8b8b0],.13);speck(clay,O1,O2,[0xb57c30,0xeec374,0x9a6a2c],.14);
  K.inst(new T.ConeGeometry(.1,.7,4),em(0x7cc84a,0x3f7a1e,.35),700,(o,c)=>{const x=-14.6+R()*29;o.position.set(x,surf(O3,x)+.2,-R()*5.8);o.rotation.z=(R()-.5)*.6;o.scale.setScalar(.6+R()*.7);c.setRGB(.8+R()*.3,1,.7+R()*.3)},grass);

  // 구멍 셋: 굴뚝길, 덮개돌, 빛
  const vents=VX.map(x=>{const g=K.grp(x,0,0),top=surf(O3,x);
    const sh=K.box(1.2,top-5.9,.12,new T.MeshBasicMaterial({color:0x4a3c34}),0,5.9,.05,g);sh.castShadow=false;
    for(const s of[-1,1])K.box(.28,top-5.7,.3,stone,s*.75,5.8,.08,g);
    const ring=K.add(new T.TorusGeometry(.75,.2,8,24),stone,0,5.6,0,g);ring.rotation.x=PI/2;
    const hole=K.add(new T.CircleGeometry(.68,24),new T.MeshBasicMaterial({color:0xfff4cc,side:T.DoubleSide}),0,5.62,0,g);hole.rotation.x=PI/2;
    const beam=K.add(new T.CylinderGeometry(.6,1.5,5.6,20,1,true),new T.MeshBasicMaterial({color:0xfff0b0,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),0,2.8,0,g);beam.castShadow=false;
    const cap=K.grp(0,0,0,g);for(const s of[-1,1])K.box(.35,.8,1.3,stone2,s*.95,top,-.3,cap);K.rbox(3,.55,2,.15,stone,0,top+.8,-.3,cap);
    return{g,sh,ring,hole,beam,cap,top}});
  const lamps=[-6,0,6].map(x=>{const p=new T.PointLight(0xffc880,22,15,1.5);p.position.set(x,3.4,.5);S.add(p);return p});

  // 사람, 비석, 창고
  const man=K.doll({color:0x3f77c9,hat:0x2a3550,k:1.02});man.position.set(-14.7,2.4,-3.5);
  const mark=K.box(.12,.1,2.2,new T.MeshBasicMaterial({color:0xffd23c}),-14.42,4.18,-1.2);
  const stele=K.grp(-17.2,2.4,-4);stele.rotation.y=-.95;stele.scale.setScalar(1.25);K.rbox(1.9,.45,1.1,.12,stone2,0,0,0,stele);K.rbox(1.35,2.5,.45,.12,em(0x8d9096,0x3a3d44,.4),0,.45,0,stele);K.rbox(1.8,.55,.75,.2,stone2,0,2.95,0,stele);
  const sg=K.sign('1738년',1.25,.65,'#4a4d55','#fff6d0',160);sg.position.set(0,2.15,.25);stele.add(sg);
  const wood=K.grp(-20.2,2.4,-9),rock=K.grp(-20.2,2.4,-9);
  const wm=em(0xa8703c,0x4a2c12,.4);K.box(4.6,2.6,3.6,wm,0,0,0,wood);for(let i=0;i<9;i++)K.box(.12,2.6,.1,0x6e4522,-2.1+i*.52,0,1.82,wood);
  for(const s of[-1,1]){const r=K.box(3.1,.3,4.3,0x7a4a26,s*1.3,3.05,0,wood);r.rotation.z=-s*.42}
  K.inst(new T.BoxGeometry(.9,.62,3.7),stone,24,(o,c,i)=>{o.position.set(-2.1+(i%5)*1.0+((i/5|0)%2)*.2,.34+(i/5|0)*.66,0);o.scale.setScalar(i<20?1:.001);const v=.8+R()*.2;c.setRGB(v,v,v)},rock);
  const dome=K.add(new T.SphereGeometry(2.9,24,12,0,PI*2,0,PI/2),em(0x75b04c,0x2c5a18,.3),0,2.9,0,rock);dome.scale.set(1,.5,.75);

  // 볕, 공기, 비
  const sun=K.grp(13,16,-3);K.add(new T.SphereGeometry(1.7,24,16),new T.MeshBasicMaterial({color:0xffd531}),0,0,0,sun);K.glow(0xffc830,10,0,0,0,sun,.8);
  const ym=new T.MeshBasicMaterial({color:0xffd42a,transparent:true,opacity:.85});
  const rays=[...Array(7)].map((_,i)=>{const x=-10+i*3.3,a=new T.Vector3(13-(6-i)*1.2,15.5,.3),b=new T.Vector3(x,surf(O3,x)+.4,.3);const m=K.add(new T.CylinderGeometry(.17,.17,1,8),ym,0,0,0);m.castShadow=false;m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),a.clone().sub(b).normalize());return{m,a,b,hit:K.glow(0xffe060,2.6,b.x,b.y,.5,S,0)}});
  const ball=(col,n,r,op)=>{const q=K.inst(new T.SphereGeometry(r,8,6),new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false}),n,(o)=>{});q.castShadow=false;q.frustumCulled=false;return q};
  const hot=ball(0xff4a30,90,.3,.9),cold=ball(0x3fa4ff,110,.3,.8),rain=ball(0x4f9be6,260,.08,.85),splash=ball(0x8fcaff,60,.16,.95);
  const rnd=[...Array(260)].map(()=>[R(),R(),R()]);
  const put=(q,i,x,y,z,s=1,sy=s)=>{O.position.set(x,y,z);O.scale.set(s,sy,s);O.updateMatrix();q.setMatrixAt(i,O.matrix)};

  const A=[[0,-23,5,4,-14,3.5,-2],[L(1)-.4,-20,4.1,1.6,-14,3.3,-1.8],[L(1)+1,-25,5.6,3.8,-16.5,4.3,-3.2],[L(2)+1,-28,6.5,4,-19.5,3.8,-7],[X(2),-27,6.5,5.5,-19,3.8,-7],
    [L(3)+1.4,-3,10,31,0,6,0],[X(3),-10,14,18,-4,9,-2],[L(4)+1.8,2,11,33,1,8,0],[X(4),3,11,31,0,8,0],[L(5)+1.8,14,12,29,1,9,-1],[L(6)+1,-8,10,30,-1,7,0],[L(6)+3,-21,4.8,1,-11,2.8,-1.2],[L(6)+4.6,-13.4,3.7,-1.1,-4,2.4,-.6],
    [L(7)+.3,-10.2,2.1,.2,2,3.4,0],[X(7),-9.3,1.8,.8,3,4,0],[L(8)+2,-10,1.4,1.2,0,4.3,-.4],[X(8)-2,-7.5,.9,3,0,4.8,-2],[L(9)+1,-10,1.3,.8,0,4.6,0],[L(10)-.8,-8.8,1.2,.2,2,4.8,0]];
  const cut=L(9)+2.8,B=[[cut,-8,9,32,-1,5.2,0],[L(10)+1,0,8.5,29,0,5.4,0],[X(10),3,9,28,0,5.8,0],[L(11)+2,1,9,28,0,5,0],[L(11)+4,-4,13,22,0,8.5,0],[DUR,-9,15,27,0,8,0]];
  return t=>{
    const c=t<cut?path(A,t):path(B,t);const fov=t<cut?mix(44,70,sm(L(6)+2,L(7),t)):44;
    K.cam(c.slice(0,3),c.slice(3,6),fov);K.env('day','day',0,120,520,30,-4,3,0);K.note('',0);
    const inside=t>L(6)+2.6&&t<cut,back2=t>=cut;
    // 문 앞 사람
    const go=sm(L(0)+2.4,L(0)+3.6,t),bow=sm(L(0)+3.8,L(0)+4.6,t);
    man.position.set(-14.75,2.4+Math.abs(Math.sin(t*9))*.08*go*(1-sm(L(0)+3.4,L(0)+3.6,t)),mix(-3.5,-1.2,go));man.rotation.z=-.38*bow;man.visible=t<L(3)+1;
    mark.visible=t>L(0)+.6&&t<L(1);mark.scale.z=Math.max(.01,sm(L(0)+.6,L(0)+1.4,t));
    K.lab('h','문 = 어른 키',-14.2,4.9,-1.2,sm(L(0)+1,L(0)+1.4,t)*(1-sm(X(0),X(0)+.4,t)));
    const st=back(L(1)+.8,L(1)+1.8,t);stele.visible=st>.01&&t<L(6)+2;stele.position.y=mix(-1.2,2.4,st);
    K.lab('y','조선 영조 때',-17.2,6.6,-4,sm(L(1)+3.8,L(1)+4.2,t)*(1-sm(X(1),X(1)+.4,t)));
    const w=back(L(2)+.1,L(2)+.8,t)*(1-sm(L(2)+2.1,L(2)+2.4,t)),r=back(L(2)+2.3,L(2)+3.1,t);
    wood.visible=w>.01&&t<L(6);wood.scale.setScalar(Math.max(.01,w));rock.visible=r>.01&&t<L(6);rock.scale.setScalar(Math.max(.01,r));
    K.lab('s',t<L(2)+2.3?'나무 창고':'돌 창고',-20.2,7,-9,sm(L(2)+.5,L(2)+.9,t)*(1-sm(X(2),X(2)+.4,t)));
    // 지붕 겹
    const gu=back2?0:sm(L(5)+.6,L(5)+2.2,t),cu=back2?0:sm(L(6)+.3,L(6)+1.5,t);
    grass.position.y=gu*7.5;clay.position.y=cu*4;
    grass.visible=clay.visible=gran.visible=!inside;
    tm.emissiveIntensity=.12+.55*sm(L(3)+2.6,L(3)+3.4,t)*(1-sm(X(3),L(4)+.5,t))+(t>L(3)+3&&t<X(3)?.12*Math.sin(t*7):0);
    cm.emissiveIntensity=.4+.3*sm(L(5)+2,L(5)+2.6,t)*(1-sm(X(5),L(6),t));
    gm.emissiveIntensity=.35+.5*sm(L(6)+1,L(6)+1.5,t)*(1-sm(L(6)+2.6,L(6)+3,t));door.visible=t<L(6);
    // 볕
    const sk=sm(L(4)-.2,L(4)+1.4,t),son=t>L(4)-.4&&t<L(5)+.4;sun.visible=son;sun.scale.setScalar(Math.max(.01,back(L(4)-.4,L(4)+.3,t)));
    rays.forEach((q,i)=>{const k=clamp(sk*1.3-i*.04,0,1);q.m.visible=son&&k>.02;const e=q.a.clone().lerp(q.b,k);q.m.position.copy(q.a).add(e).multiplyScalar(.5);q.m.scale.set(1,Math.max(.01,q.a.distanceTo(e)),1);q.hit.material.opacity=son&&k>.98?.6+.4*Math.sin(t*8+i):0});
    // 방
    front.visible=inside;endF.visible=inside;
    arches.forEach((a,i)=>{const on=sm(L(7)+1+i*.8,L(7)+1.4+i*.8,t)*(1-.7*sm(L(8),L(8)+1,t));const pop=Math.max(0,1-Math.abs(t-L(7)-1.4-i*.8)*2);a.m.color.copy(dim).lerp(lit,inside?on:1);a.m.emissiveIntensity=.1+.5*on+.8*pop;a.g.material.opacity=.45*on+.5*pop});
    stones.forEach(q=>{let k=1;if(t>L(6)+2.6){const a=L(8)+.2+q.n*.09;k=sm(a,a+.3,t)}const r=4.22+(1-k)*2.2;q.b.visible=k>.01&&!(t>L(6)+2.6&&q.i==5&&VS.includes(q.s));q.b.position.y=1.5+r*Math.sin(q.th);q.b.position.z=r*Math.cos(q.th)});
    lamps.forEach(p=>p.intensity=inside?14:back2?24:16);
    K.lab('n','돌 1,000개 남짓',0,3,-3,sm(L(8)+5,L(8)+5.4,t)*(1-sm(X(8),X(8)+.4,t)));
    // 구멍
    vents.forEach((v,i)=>{const on=t>L(6)+2.6;v.g.visible=on;v.sh.visible=back2;v.g.children[2].visible=v.g.children[1].visible=back2;
      const li=sm(L(9)+.5+i*.7,L(9)+1.1+i*.7,t);v.ring.visible=v.hole.visible=t>L(8)+3;v.hole.material.color.setRGB(mix(.25,1,li),mix(.3,.95,li),mix(.4,.75,li));
      v.beam.material.opacity=li*(back2?.16:.09);v.sh.material.color.setRGB(mix(.07,1,li),mix(.05,.82,li),mix(.04,.42,li));
      const d=sm(L(11)+2.2+i*.3,L(11)+2.8+i*.3,t);v.cap.visible=back2&&t>L(11)+2.1+i*.3;v.cap.position.y=(1-d)*4});
    [0,1,2].forEach(i=>K.lab('q'+i,'?',VX[i],4.6,0,sm(L(9)+3.6+i*.3,L(9)+3.9+i*.3,t)*(1-sm(L(10)-.7,L(10)-.3,t))));
    // 더운 공기
    const hk=sm(L(10)-.2,L(10)+1,t)*(1-.7*sm(L(11),L(11)+2,t));hot.visible=back2&&hk>.01;
    for(let i=0;i<90;i++){const [a,b,d]=rnd[i],j=i%3,p=((t-L(10))*.2+a)%1,x0=VX[j]+(b-.5)*6,y0=.8+d*2.6;let x,y;
      if(p<.55){const k=p/.55;x=mix(x0,VX[j]+(b-.5)*.6,sm(0,1,k));y=mix(y0,5.6,k*k)}else{const k=(p-.55)/.45;x=VX[j]+(b-.5)*.6+Math.sin(t*2+i)*k*1.2;y=5.6+k*9}
      put(hot,i,x,y,.45,Math.max(.01,hk*(1-sm(.85,1,p))*sm(0,.1,p)))}
    hot.instanceMatrix.needsUpdate=true;
    const ck=sm(L(11)-.2,L(11)+1.2,t);cold.visible=back2&&ck>.01;
    for(let i=0;i<110;i++){const [a,b,d]=rnd[i+90];put(cold,i,-9.2+((a*19+t*(.3+b*.3))%19),mix(3+d*2,.35+d*1.1,ck)+Math.sin(t*1.5+i)*.12,.3+b*.3,Math.max(.01,ck))}
    cold.instanceMatrix.needsUpdate=true;
    K.lab('c','찬 공기',-1,2.4,.5,sm(L(11)+.8,L(11)+1.2,t)*(1-sm(L(11)+3,L(11)+3.4,t)));
    K.lab('w','더운 공기',VX[1],13,.5,sm(L(10)+1.5,L(10)+2,t)*(1-sm(X(10),L(11),t)));
    // 비
    const rk=sm(L(11)+2.6,L(11)+3.6,t);rain.visible=splash.visible=t>L(11)+2.6;
    for(let i=0;i<260;i++){const [a,b,d]=rnd[i],x=i<60?VX[i%3]+(a-.5)*2.8:-18+a*36;const near=VX.some(v=>Math.abs(x-v)<1.5);const bot=near?surf(O3,VX.reduce((p,v)=>Math.abs(v-x)<Math.abs(p-x)?v:p))+1.4:surf(O3,x);
      const p=(t*(.9+d*.3)+b)%1;put(rain,i,x,mix(17,bot,p),.6-(i%5)*.6*(i<60?0:1),rk>d?1:.01,rk>d?4:.01)}
    rain.instanceMatrix.needsUpdate=true;
    for(let i=0;i<60;i++){const [a,b,d]=rnd[i+180],v=i%3,p=(t*2.2+a)%1,s=b<.5?-1:1;put(splash,i,VX[v]+(d-.5)*2+s*p*1.4,vents[v].top+1.4+Math.sin(p*PI)*.8-p*p*.6,.75,Math.max(.01,rk*(1-p)))}
    splash.instanceMatrix.needsUpdate=true;
    K.lab('d','덮개돌',VX[1],vents[1].top+2.6,0,sm(L(11)+3.6,L(11)+4,t));
    const name=t<L(3)+2.4?'':t<L(5)+1.4?'잔디':t<L(6)+.6?'진흙':t<L(6)+4?'화강암':'돌방';
    K.hud(name,name?'한 겹씩 속으로':'',name?1:0);
  }}
export const cues=(L,X,DUR)=>[[L(0)+.6,'pop',.2,520],[L(0)+4,'thud',.15,140,.2],[L(1)+.8,'rise',.12,1,120,300],[L(1)+1.8,'thud',.3,80,.4],[L(2)+.2,'pop',.25,330],[L(2)+2.3,'clang',.18],
  [L(3)+2.8,'bell',.14,660,1.2],[L(4),'rise',.1,1.4,300,800],[L(4)+1.4,'pop',.2,700],[L(5)+.6,'whoosh',.25,1,200,900],[L(6)+.3,'whoosh',.25,1,180,700],
  ...[0,1,2,3].map(i=>[L(6)+3+i*.45,'thud',.14,110,.15]),...[0,1,2,3,4].map(i=>[L(7)+1+i*.8,'bell',.18,440+i*70,.8]),
  ...[...Array(16)].map((_,i)=>[L(8)+.4+i*.37,'thud',.16,100+(i%3)*20,.15]),...[0,1,2].map(i=>[L(9)+.5+i*.7,'bell',.16,700+i*90,1]),
  [L(10)+.2,'wind',.08,5,700,1,1],[L(11)+.3,'wind',.06,3,300,.8,.8],[L(11)+2.6,'wind',.12,4,2400,.6,1],...[0,1,2].map(i=>[L(11)+2.8+i*.3,'thud',.25,90,.3]),...[...Array(8)].map((_,i)=>[L(11)+3.6+i*.4,'drip',.14,900+(i%3)*150])];
