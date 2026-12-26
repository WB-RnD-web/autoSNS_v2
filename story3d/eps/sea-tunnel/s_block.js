import {sm,mix,path,back,clamp} from './lib.js';
// 바다에 가라앉히는 콘크리트 통(앞 장면과 같은 모양). 길이는 x, 두 찻길 구멍은 주황 문으로 막는다
function seg(K,len,p){const g=K.grp(0,0,0,p),c=K.std(0xb9bcb8,.85),d=K.std(0x9a9d99,.9),o=K.std(0xe07a2a,.6),k=K.std(0x3a4048,.8),b=K.std(0x15171b,1);g.doors=[];
  K.box(len,5,13,c,0,0,0,g);for(let i=0;i<9;i++)K.box(.35,5.1,13.2,d,-len/2+len*(i+.5)/9,-.02,0,g);
  for(const s of[-1,1]){K.box(.5,5.3,13.4,d,s*len/2,-.1,0,g);for(const z of[-3.2,3.2]){K.box(.2,3.4,5,b,s*(len/2+.18),.8,z,g);const w=K.grp(0,0,0,g);K.box(.3,3.4,5,o,s*(len/2+.35),.8,z,w);K.box(.4,3.4,.3,k,s*(len/2+.4),.8,z,w);K.box(.4,.3,5,k,s*(len/2+.4),2.3,z,w);w.s=s;g.doors.push(w)}}
  for(const x of[-.36,.36]){K.box(2.2,1.2,2.2,k,len*x,5,0,g);K.cyl(.5,.5,1.4,0xe6b23a,len*x,5.6,0,g,12)}return g}
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const GO=K.grp(),GA=K.grp(),GB=K.grp(),GC=K.grp();const Q=(w,d,n,c,p)=>{const m=K.water(w,d,n,c,p);return m};
  // 다 같이 쓰는 것: 먼 바다, 산, 구름
  const far=new T.Mesh(new T.PlaneGeometry(6000,6000,40,40),K.std(0x5fb4ba,.35,{metalness:.1}));far.rotation.x=-Math.PI/2;far.position.y=-1.4;GO.add(far);K.hills(13,1000,1500,90,240,0x7f9a86,GO);K.clouds(14,900,170,120,330,.8);
  const W=Q(300,240,60,0x6cc6c8,GO);
  // 처음: 부산 쪽 섬과 거제, 그 사이 물 밑 길
  const G0=K.grp(0,0,0);const land=(x,c,n,s)=>{for(let i=0;i<n;i++){const h=22+R()*26,m=K.add(new T.ConeGeometry(h*(1.1+R()*.5),h,8,2),K.std(c,1,{flatShading:true}),x+(R()-.5)*62,h/2-4,-20-R()*70,G0);m.rotation.y=R()*6}for(let i=0;i<6;i++)K.house({x:x+s*(-6-(i%3)*12),z:6+(i/3|0)*11,w:8,d:7,h:4,roof:[0xa8493a,0x3f5f8a,0xc4622a][i%3]},G0).position.y=1.6;K.box(66,3,48,K.std(0xb9b08a,1),x+s*-14,-1.4,4,G0)};
  land(-118,0x7f9a62,7,-1);land(118,0x86a068,7,1);
  const rt=K.route([[-96,3,8],[-70,1.6,10],[-34,1.4,14],[0,1.4,16],[34,1.4,14],[70,1.6,10],[96,3,8]],{color:0xffe14a,w:1.1},G0);const fer=K.ship({kind:'ferry',len:34,x:0,z:-30},G0);
  // 만드는 터: 축구장 둘과 콘크리트 통
  K.ground;const yard=K.box(420,2,260,K.std(0xc9b48c,1),0,-2,-20,GA);const grass=K.tex(512,330,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#5fae4e':'#6cbc58';x.fillRect(i*w/8,0,w/8+1,h)}x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(10,10,w-20,h-20);x.beginPath();x.moveTo(w/2,10);x.lineTo(w/2,h-10);x.stroke();x.beginPath();x.arc(w/2,h/2,46,0,7);x.stroke();for(const s of[0,1])x.strokeRect(s?w-92:10,h/2-88,82,176)});
  for(const s of[-1,1]){const f=K.add(new T.BoxGeometry(51.5,.3,33),new T.MeshStandardMaterial({map:grass,roughness:1}),s*26.2,.15,24,GA);f.castShadow=false;for(const q of[-1,1]){const gx=s*26.2+q*24.6;for(const z of[-2,2])K.cyl(.13,.13,2.4,0xffffff,gx,.2,24+z,GA,8);const b=K.cyl(.13,.13,4,0xffffff,gx,.6,24,GA,8);b.rotation.x=Math.PI/2}}
  const chunk=[...Array(9)].map((_,i)=>{const g=K.grp(-40+i*10,0,-6,GA);K.box(9.9,5,13,0xb9bcb8,0,0,0,g);K.box(.35,5.1,13.2,0x9a9d99,0,0,0,g);return g});const sa=seg(K,90,GA);sa.position.set(0,0,-6);
  const kr=[K.crane({h:34,x:-52,z:-26},GA),K.crane({h:34,x:54,z:-24,color:0xe06a2a},GA)];const team=K.crowd(26,i=>[-44+i*3.5,3.4+(i%3)*1.3,1.15],[0xf2b52a,0xe07a2a,0x3f7fc4],GA);K.inst(new T.SphereGeometry(.36,10,6,0,6.3,0,1.6),K.std(0xffd23c,.5),26,(o,c,i)=>o.position.set(-44+i*3.5,1.86,3.4+(i%3)*1.3),GA);
  for(let i=0;i<9;i++)K.box(5+i%3*2,2+i%2*2,4,[0x8f6a4a,0x6d737b,0xb05a3a][i%3],-90+i*22,0,-38-(i%2)*10,GA);
  // 물에 띄운 통과 끌배 넷
  const sb=seg(K,90,GB);const tug=[[62,11],[62,-11],[-58,12],[-58,-12]].map(([x,z],i)=>{const g=K.grp(x,0,z,GB);K.rbox(14,2.6,5.6,1.1,0x2d4f7a,0,-1,0,g);K.box(14.3,.6,5.9,0x1b1d22,0,1.1,0,g);K.rbox(4.6,3,4,.4,0xfaf6ea,1.2,1.5,0,g);K.box(4.8,.9,4.1,K.std(0x20364a,.2,{metalness:.5}),1.2,3,0,g);K.cyl(.7,.8,2.4,0xd8452f,-1.9,1.6,0,g,14);K.cyl(.1,.1,3.6,0xe8e8e8,1.4,4.5,0,g,6);for(const q of[-4,0,4]){const f=K.add(new T.TorusGeometry(.6,.26,8,14),K.std(0x1a1b1f,.9),q,.5,2.95,g)}g.w=new T.Mesh(new T.PlaneGeometry(15,8),new T.MeshBasicMaterial({map:K.glowT,color:0xffffff,transparent:true,opacity:.6,depthWrite:false}));g.w.rotation.x=-Math.PI/2;g.w.position.set(-10,.75,0);g.add(g.w);g.sm=K.smoke(6,{color:0xd9d2c8},GB);return g});
  const rope=tug.map(()=>K.cyl(.13,.13,1,0xf0e6c8,0,0,0,GB,6));const helm=m=>{const [,,br,cp]=m.children;br.scale.set(.76,1,.76);cp.visible=false;K.add(new T.SphereGeometry(.36,16,10,0,6.3,0,1.6),br.material,0,1.6,0,m);return m};const men=[...Array(5)].map((_,i)=>helm(K.doll({color:[0xf2b52a,0xe07a2a,0x3f7fc4][i%3],hat:0xffd23c,k:1.5,x:-26+i*13,z:3},sb)));men.forEach(m=>m.position.y=5);const gull=K.birds(8);
  const spl=K.inst(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:0xffffff}),90,()=>{},GB),sq=[...Array(90)].map(()=>[R(),R(),R()]),ob=new T.Object3D();
  // 물속을 자른 모습
  const mud=K.std(0xb29a72,1),bed=-25;const tb=K.tex(16,256,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#f2e2a8');q.addColorStop(.18,'#7fd0bc');q.addColorStop(.55,'#2f9a98');q.addColorStop(1,'#14595f');x.fillStyle=q;x.fillRect(0,0,w,h)});const bk=new T.Mesh(new T.PlaneGeometry(1500,28,20,4),new T.MeshBasicMaterial({map:tb,fog:false}));bk.position.set(-300,-13.3,-72);GC.add(bk);
  const Wc=Q(260,72,40,0x4aa6a4,GC);Wc.position.set(0,0,-36);K.box(1500,5,86,mud,-300,bed-5,-37,GC);const rk=K.tex(512,512,(x,w,h)=>{x.fillStyle='#5a4a58';x.fillRect(0,0,w,h);for(let i=0;i<240;i++){x.globalAlpha=.35;x.fillStyle=['#46394a','#74606c','#8a7468','#3b3040'][i%4];const X=R()*w,Y=R()*h,s=10+R()*34,q=[...Array(6)].map((_,k)=>[Math.cos(k*1.05)*s*(.7+R()*.5),Math.sin(k*1.05)*s*(.5+R()*.4)]);for(const a of[0,-w])for(const b of[0,-h]){x.beginPath();q.forEach(e=>x.lineTo(X+a+(X<w/2&&a?2*w:0)+e[0],Y+b+(Y<h/2&&b?2*h:0)+e[1]));x.fill()}}},24,1.6);const rock=K.add(new T.BoxGeometry(1500,100,84),new T.MeshStandardMaterial({map:rk,roughness:1}),-300,bed-55,-38,GC);
  K.inst(new T.DodecahedronGeometry(1,0),K.std(0xd6cbb4,1,{flatShading:true}),240,(o,c,i)=>{o.position.set(-130+R()*260,bed+.1,-24+R()*22);o.scale.setScalar(.35+R()*.5);const v=.75+R()*.35;c.setRGB(v,v,v)},GC);
  const gl=new T.Mesh(new T.PlaneGeometry(1500,25,8,2),new T.MeshBasicMaterial({color:0x2f9a98,transparent:true,opacity:.2,depthWrite:false}));gl.position.set(-300,-12.6,7.2);GC.add(gl);
  const sg=K.tex(64,128,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#fff');q.addColorStop(.5,'#777');q.addColorStop(1,'#000');x.fillStyle=q;x.fillRect(0,0,w,h)});const shaft=[...Array(6)].map((_,i)=>{const m=new T.Mesh(new T.CylinderGeometry(2,7,34,12,1,true),new T.MeshBasicMaterial({color:0xffe9a8,map:sg,transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.position.set(-60+i*26,-10,-44);m.rotation.z=.3;GC.add(m);return m});
  const LN=50,sc=seg(K,LN,GC);sc.traverse(o=>{if(o.isMesh)o.castShadow=true});const row=[...Array(4)].map((_,i)=>{const g=seg(K,LN,GC);g.position.set(-LN*(i+1)-.6*(i+1),bed,-9);g.doors.forEach(d=>d.visible=d.s<0||i>0);return g});
  K.inst(new T.BoxGeometry(LN,5,13),K.std(0xb9bcb8,.85),13,(o,c,i)=>{o.position.set(-LN*(i+5)-.6*(i+5),bed+2.5,-9)},GC);
  // 통 속에 켜지는 불(열여덟 칸)
  const lit=[...Array(18)].map((_,i)=>{const x=-(LN+.6)*i;const m=new T.Mesh(new T.BoxGeometry(LN-2,3.4,.25),new T.MeshBasicMaterial({color:0xffedbc,transparent:true,opacity:0,toneMapped:false}));m.position.set(x,bed+2.6,-2.3);GC.add(m);const r=K.box(LN-2,.3,1.6,K.std(0x50565e,.9),x,bed+.9,-1.6,GC);r.visible=false;m.r=r;return m});
  const cars=[...Array(12)].map((_,i)=>{const g=i%4==1?K.bus({color:0xf2a51e},GC):K.car({color:[0xd33c33,0x2d5fa8,0xf2f2ee,0x3a8a5a][i%4]},GC);g.scale.setScalar(i%4==1?.78:1.05);return g});
  const pon=[-16,16].map(x=>{const g=K.grp(x,0,-9,GC);for(const z of[-8,8])K.box(9,2.4,4,0xd8452f,0,-.6,z,g);K.box(2,1,20,0xf2b52a,0,3.4,0,g);for(const z of[-8,8])K.box(1.4,2.4,1.4,0xf2b52a,0,1.4,z,g);g.c=[-3,3].map(z=>K.cyl(.16,.16,1,0x22262b,0,0,z,g,6));return g});
  const fish=K.fish(50,{color:0xffc25a,size:.9},GC);const puff=[-18,0,18].map(()=>K.smoke(8,{color:0xd6c49a},GC));const flash=K.glow(0xfff2b0,22,-LN/2-.3,bed+3,-1,GC,0);
  // 바위 속 다음 장면 맛보기
  const hx=8,hy=-62;const bit=K.grp(hx,hy,4.4,GC);{const q=new T.Shape();q.moveTo(-5.4,-4.4);q.lineTo(-5.4,0);q.absarc(0,0,5.4,Math.PI,0,true);q.lineTo(5.4,-4.4);q.closePath();const f=new T.Mesh(new T.ShapeGeometry(q,24),new T.MeshBasicMaterial({map:K.tex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,70,4,64,64,80);g.addColorStop(0,'#ffd98a');g.addColorStop(.45,'#b8652a');g.addColorStop(1,'#2a140c');x.fillStyle=g;x.fillRect(0,0,w,h)},1/11,1/11)}));f.material.map.offset.set(.5,.44);bit.add(f);
    K.inst(new T.DodecahedronGeometry(1,0),K.std(0x8a6f74,1,{flatShading:true}),26,(o,c,i)=>{const a=-.35+i/25*(Math.PI+.7);o.position.set(Math.cos(a)*5.7,Math.max(-4.6,Math.sin(a)*5.7),.2);o.scale.setScalar(.7+R()*.4);o.rotation.set(R()*6,R()*6,0);const v=.8+R()*.4;c.setRGB(v,v,v)},bit);K.box(10.8,.5,2.4,K.std(0x5a4038,1),0,-4.9,.6,bit)}
  const dig=[-2.2,0,2.4].map((x,i)=>{const m=helm(K.doll({color:[0xe07a2a,0x3f7fc4,0x3a8a5a][i],hat:0xffd23c,k:1.9,x,z:1.1},bit));m.position.y=-4.4;return m});const lamp=K.glow(0xff9a3a,20,hx,hy,5.6,GC,0);const pl=new T.PointLight(0xffa04a,0,60,1.5);pl.position.set(hx,hy+4,13);GC.add(pl);
  const c0=L(1)-.3,c1=L(2)-.3,c2=L(4)-.35;
  const A0=[[0,-30,64,162,-6,0,-6],[c0,24,54,150,4,0,-4]],A1=[[c0,-64,17,48,-26,1,8],[L(1)+2.2,-34,30,66,-8,0,10],[c1,30,42,74,4,-2,8]];
  const A2=[[c1,80,8,27,44,1.5,1],[L(2)+2.6,72,9,28,38,0,0],[X(2)+.3,60,15,46,18,0,0],[L(3)+1.2,74,20,62,26,-3,0],[c2,96,26,70,40,-3,0]];
  const A3=[[c2,16,3,66,2,-8,-8],[L(4)+2.2,10,-8,64,0,-13,-8],[X(4)+.4,-4,-15,50,-6,-19,-8],[L(5)-.1,-16,-18,34,-25,-22,-6],[L(5)+1.2,-20,-18,31,-26,-22,-6],[L(5)+2.8,40,-9,56,-26,-21,-8],[X(5)+.5,6,-10,60,-64,-21,-8],[L(6)-.1,0,-11,56,-46,-24,-8],[L(6)+1.6,10,-40,60,8,-46,0],[X(6)-.2,10,-60,36,8,-63.5,4],[DUR,8.6,-61.5,24,8,-63,4]];
  return t=>{const a=t<c0,b=t>=c0&&t<c1,d=t>=c1&&t<c2,e=t>=c2;const c=a?path(A0,t):b?path(A1,t):d?path(A2,t):path(A3,t);
    K.cam(c.slice(0,3),c.slice(3,6),44);K.env('gold','gold',0,e?500:260,e?3600:2800,e?70:110,c[3],e?-14:0,-8);
    G0.visible=a;GA.visible=b;GB.visible=d;GC.visible=e;GO.visible=a||d;K.hud('','',0);K.note('',0);const lb=(id,s,x,y,z,p,q)=>K.lab(id,s,x,y,z,sm(p,p+.4,t)*(1-sm(q,q+.3,t)));
    if(a||d)W.up(t,d?.45:.7);gull(t,d?20:0,20,-34,30,1.5);
    // 물 밑 길이 그려진다
    rt.set(sm(.8,X(0)-.3,t));fer.position.set(-14+t*3.4,.2,-34);
    lb('a','부산 가덕도',-88,16,4,.4,X(0)-.1);lb('b','거제',90,16,4,1.6,X(0)-.1);
    // 통이 한 토막씩 자란다
    chunk.forEach((g,i)=>{const p=back(L(1)+.1+i*.28,L(1)+.65+i*.28,t);g.visible=p>.01&&t<L(1)+3.2;g.scale.y=Math.max(.01,p)});sa.visible=t>=L(1)+3.2;sa.doors.forEach(w=>w.visible=false);kr.forEach((g,i)=>g.top.rotation.y=(i?2.5:.6)+.5*Math.sin(t*.5+i));if(b)team.hop(t,.12);
    lb('c','180m',0,8,-4,L(1)+3.3,c1-.4);
    // 문이 닫히고 물에 뜬다
    const dr=sm(L(2)+.8,L(2)+1.7,t),fl=sm(L(2)+1.9,L(2)+2.7,t),mv=Math.max(0,t-L(3)+.6),go=2.2*mv*mv/(mv+1.6);sb.doors.forEach((w,i)=>{w.position.y=(1-sm(L(2)+.7+(i%2)*.35,L(2)+1.3+(i%2)*.35,t))*5.6;w.visible=w.position.y<5.5});
    const by=mix(1.4,-3.3,fl)+.38*Math.sin((t-L(2)-2.7)*2.1)*fl*(1+1.6*Math.exp(-(t-L(2)-2.6)*1.1)*(t>L(2)+2.6?1:0));sb.position.set(go,by,0);sb.rotation.z=.006*Math.sin(t*1.3)*fl;sb.rotation.x=.012*Math.sin(t*1.7)*fl;men.forEach((m,i)=>{m.position.y=5+.12*Math.abs(Math.sin(t*3+i));m.visible=fl>.9});
    const u=clamp((t-L(2)-2.35)/1.3);spl.visible=d&&u>0&&u<1;for(let i=0;i<90;i++){const q=sq[i],x=-46+92*q[0],s=i%2?1:-1;ob.position.set(x,Math.max(-1,4*u*(1-u)*(1.6+2.6*q[1])),s*(7+u*6*q[2]));ob.scale.setScalar(.25+.5*q[2]);ob.updateMatrix();spl.setMatrixAt(i,ob.matrix)}spl.instanceMatrix.needsUpdate=true;
    const tk=sm(X(2)-.8,X(2)+.5,t);tug.forEach((g,i)=>{const f=i<2,x=(f?64:-60)+go+(f?1:-1)*(1-tk)*34,z=[12,-12,13,-13][i];g.position.set(x,W.h(x,z,t,.45)*.6+.2,z);g.rotation.y=(f?1:-.6)*(i%2?1:-1)*.12;g.rotation.z=.02*Math.sin(t*2+i);g.w.material.opacity=.6*Math.min(1,mv);g.sm(t+i,x-1.9,4.6,z,{rise:7,size:3,wind:-7,a:.7*tk});
      const p0=new T.Vector3(x+(f?-7:7),1.7,z),p1=new T.Vector3((f?45:-45)+go,by+5,i%2?-5:5),r=rope[i];r.visible=tk>.95;const v=p1.clone().sub(p0);r.position.copy(p0).addScaledVector(v,.5);r.scale.y=v.length();r.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())});
    // 가라앉아 딱 붙는다
    if(e){Wc.up(t,.4);fish(t,20,-11,-44,26,10);shaft.forEach((m,i)=>m.material.opacity=.13+.05*Math.sin(t*.8+i));
      const dn=sm(L(4)+.4,X(4)+.5,t),jn=sm(L(5)+.2,L(5)+1.1,t),y=mix(-4.6,bed,dn);sc.position.set(mix(4,0,jn),y,-9);sc.rotation.z=.008*Math.sin(t*1.6)*(1-dn);sc.doors.forEach(w=>w.visible=w.s>0);
      pon.forEach((g,i)=>{const up=1-sm(L(5)+1.5,L(5)+2.2,t);g.position.set((i?16:-16)+mix(4,0,jn),Wc.h(0,0,t,.4)*.5,-9);g.c.forEach(q=>{const l=4-(y+5);q.position.y=4-l/2;q.scale.y=l*Math.max(.02,up);q.visible=up>.05})});
      puff.forEach((f,i)=>f(t+i,-18+i*18+mix(4,0,jn),bed,-1,{rise:4,size:6,wind:3*(i-1),spread:3,speed:.32,a:.6*sm(X(4)+.1,X(4)+.6,t)*(1-sm(L(5)+1.4,L(5)+2,t))}));
      const fx=t-L(5)-1.05;flash.material.opacity=fx>0?Math.exp(-fx*2.4):0;
      lit.forEach((m,i)=>{const p=sm(L(5)+1.8+i*.1,L(5)+2.1+i*.1,t);m.material.opacity=p;m.visible=p>.01;m.r.visible=p>.5});
      cars.forEach((g,i)=>{const s=1,q=24-(((i*31+t*14)%372+372)%372);g.position.set(q,bed+1.25,-1.5);g.rotation.y=Math.PI;g.visible=t>L(5)+3.4});
      const h=sm(L(4)+.7,L(4)+1.2,t)*(1-sm(X(4)+1.1,X(4)+1.5,t));const h5=sm(L(5)+1.8,L(5)+2.2,t)*(1-sm(X(5)+.3,X(5)+.7,t));if(h5>.01)K.hud(lit.filter((m,i)=>t>L(5)+1.95+i*.1).length+'개','바다 밑에 이은 통',h5);else K.hud(Math.round(48*dn)+'m','가덕 앞바다 속',h);
      const l6=sm(L(6)+.9,X(6)-.6,t);lamp.material.opacity=l6*(.3+.06*Math.sin(t*7));pl.intensity=l6*600;bit.scale.setScalar(Math.max(.02,.12+.88*back(L(6)+1,X(6)-1.2,t)));bit.visible=l6>0;dig.forEach((m,i)=>m.position.y=-4.4+.2*Math.abs(Math.sin(t*4+i)))}}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,360,.6,1.2],[.8,'rise',.08,2.4,300,620],[1.2,'horn',.12,140,1.4],...[...Array(9)].map((_,i)=>[L(1)+.2+i*.28,'thud',.16,95-i*3,.3]),[L(2)+1.2,'clang',.22],[L(2)+1.55,'clang',.2],[L(2)+2.4,'thud',.32,48,1],[L(2)+2.45,'whoosh',.3,1.4,300,2600],[X(2)+.2,'horn',.2,120,1.2],[L(3)+.6,'horn',.14,150,.9],[L(4)+.4,'whoosh',.18,3,90,500],...[0,1,2,3,4].map(i=>[L(4)+1+i*.7,'drip',.1,480+i*40]),[X(4)+.4,'thud',.34,46,1],[L(5)+1.05,'clang',.3],[L(5)+1.1,'thud',.25,70,.5],...[...Array(12)].map((_,i)=>[L(5)+1.9+i*.13,'pop',.1,360+i*36]),[L(6)+.8,'whoosh',.16,1.8,80,500],[L(6)+1.6,'thud',.2,55,1.2]];
