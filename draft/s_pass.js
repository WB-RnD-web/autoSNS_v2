import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const bump=(x,m,w)=>Math.exp(-(((x-m)/w)**2));
  const rz=x=>x<-8?2+4*Math.sin((x+8)*.13):2;
  const H=(x,z)=>bump(x,-38,12)*(13+9*sm(7,24,Math.abs(z-rz(x))));
  // 눈밭과 고갯길
  const pg=new T.PlaneGeometry(640,400,200,64);pg.rotateX(-Math.PI/2);const pa=pg.attributes.position;
  for(let i=0;i<pa.count;i++)pa.setY(i,H(pa.getX(i),pa.getZ(i))-.05);pg.computeVertexNormals();
  K.add(pg,K.std(0xe9eef8,.95),0,0,0,S);
  const strip=(x0,x1,zf,w,col)=>{const v=[],ix=[],n=110;for(let i=0;i<=n;i++){const x=mix(x0,x1,i/n),z=zf(x);v.push(x,H(x,z-w)+.12,z-w,x,H(x,z+w)+.12,z+w);if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();K.add(g,K.std(col,.9),0,0,0,S)};
  strip(-120,6,rz,2,0xb9a28c);strip(-9,200,()=>16.3,2.6,0xab9684);
  K.hills(12,220,300,30,70,0xc4cde4);
  const tp=[];while(tp.length<100){const x=-140+R()*220,z=-90+R()*180,d=Math.abs(z-rz(x));if(x<-26&&x>-55?d>15:(z<-24||z>36||x<-75&&d>12))tp.push([x,z])}
  K.pine(tp.length,i=>[tp[i][0],tp[i][1],3+R()*4,H(...tp[i])],0x46606e);
  const np=[...Array(14)].map((_,i)=>{const x=-52+i*1.8;return [x,rz(x)+(i%2?1:-1)*(6.5+R()*3)]});
  K.pine(14,i=>[np[i][0],np[i][1],2.6+R()*2,H(...np[i])-.2],0x46606e);
  [[-26,-7.5],[-27,5.5],[-66,-10],[-68,12],[-78,-9],[-84,9]].forEach(([x,z],i)=>{const h=K.house({w:i<2?4:6,d:i<2?3.5:5,h:i<2?2.2:2.8,rh:i<2?1.5:2,wall:0xd9bf94,roof:i%2?0xe6ecf6:0xc9a25e,x,z,ry:z<0?-.3:.3});h.position.y=H(x,z)-.2;h.wm.emissiveIntensity=1.4});
  const snow=K.fall(120,[60,28,60],new T.SphereGeometry(.07,5,4),new T.MeshBasicMaterial({color:0xffffff}));

  // 주인공: 새빨간 댕기를 묶은 까만 머리 타래
  const braid=K.grp(0,0,0);
  const hm=K.std(0x17120f,.38,{emissive:0x0c0807}),red=K.std(0xe5141c,.45,{emissive:0x9a0008,emissiveIntensity:.6});
  const sg=new T.SphereGeometry(.34,14,10);
  for(let i=0;i<16;i++){const s=i%2?1:-1,q=K.add(sg,hm,1.6-i*.19,0,s*.11,braid),k=1.05-i*.032;q.scale.set(1.35*k,.85*k,.95*k);q.rotation.y=s*.55}
  const tuft=K.add(new T.ConeGeometry(.3,.8,12),hm,-1.98,0,0,braid);tuft.rotation.z=-Math.PI/2;
  const ring=K.add(new T.TorusGeometry(.23,.12,10,20),red,-1.48,0,0,braid);ring.rotation.y=Math.PI/2;
  for(const s of[-1,1]){const l=K.add(new T.SphereGeometry(.3,14,10),red,-1.48,.28,s*.34,braid);l.scale.set(.75,.42,1.2);l.rotation.x=-s*.5}
  const tails=[-1,1].map(s=>{const g=K.grp(-1.5,.05,s*.18,braid);const b=K.box(1.05,.07,.28,red,-.5,-.04,s*.08,g);b.rotation.y=s*.25;return g});

  // 지게를 진 엿장수
  const J=K.grp(0,0,0);const sell=K.doll({color:0xb07a3c,hat:0x8a6a3c,k:1.4});sell.position.set(0,0,0);J.add(sell);
  const wood=K.std(0x9a6a3a,.8,{emissive:0x3a2410,emissiveIntensity:.4});
  for(const z of[-.62,.62]){const p=K.cyl(.09,.12,3.2,wood,-.8,.6,z,J,8);p.rotation.z=.04}
  for(const y of[1.3,2.3,3.2])K.box(.14,.14,1.4,wood,-.82,y,0,J);
  K.box(1.2,.25,2,wood,-.95,3.55,0,J);
  const ym=K.std(0xfff4d8,.6,{emissive:0x6a5a38,emissiveIntensity:.4});
  for(let i=0;i<6;i++){const y=K.cyl(.11,.11,.9,ym,-1.25,3.82,-.75+i*.3,J,8);y.rotation.z=Math.PI/2;y.position.y=3.9}

  // 창고
  const wall=K.std(0x8a5f45,.9),inner=K.std(0xe0b06a,.9,{emissive:0x8a5a25,emissiveIntensity:.55});
  K.box(.5,9,18.6,inner,18,0,0);for(const z of[-9,9])K.box(12,8.4,.5,wall,12,0,z);
  for(const s of[-1,1]){const r=K.box(13.6,.5,10.6,0x5a4a52,12,0,s*4.8);r.position.y=9.7;r.rotation.x=s*.27;const sn=K.box(13.8,.3,10.7,0xeef2fa,12,0,s*4.8);sn.position.y=10.1;sn.rotation.x=s*.27}
  K.box(.5,1,18.8,wall,6,8,0);
  const doors=[-1,1].map(s=>{const g=K.grp(5.6,0,s*4.5);K.box(.4,8,9,0x7a4a30,0,0,0,g);for(const y of[.8,4,6.8])K.box(.15,.4,8.6,0x4a2c1c,-.25,y,0,g);for(const z of[-3,0,3])K.box(.14,8,.15,0x4a2c1c,-.23,0,z,g);return g});
  const black=new T.MeshStandardMaterial({color:0x0d0b10,roughness:.32});
  K.add(new T.ConeGeometry(5.5,6,24),black,12,3,0,S);
  const lock=[...Array(48)].map((_,j)=>({a:j*2.4+R()*.4,r:j<15?R()*1.2:1+R()*2.8,v:.004+R()*.014}));
  K.inst(new T.SphereGeometry(.32,7,5),K.std(0xffffff,.45),48*14,(o,c,i)=>{const q=lock[(i/14)|0],k=i%14,r=q.r+k*.2,a=q.a+Math.sin(k*.35)*.08+(k%2?1:-1)*.09/Math.max(1,r);o.position.set(12+r*Math.cos(a),Math.max(.25,6.4*(1-r/6)+.25),r*Math.sin(a)*1.1);o.scale.setScalar(1.1-k*.03);c.setRGB(q.v,q.v*.9,q.v*1.25)},S);
  const wl=K.glow(0xffc27a,7,15,5.5,0,S,0);

  // 저울
  const Sc=K.grp(-1,0,7);Sc.rotation.y=-2.41;const brass=K.std(0xd9a441,.35,{metalness:.5,emissive:0x5a3a08,emissiveIntensity:.4});
  K.box(2.4,.5,2.6,brass,0,0,0,Sc);K.cyl(.35,.5,2,brass,0,.5,0,Sc,14);
  const pan=K.grp(0,2.4,0,Sc);K.cyl(2.1,1.7,.25,brass,0,0,0,pan,32);
  const dial=K.add(new T.CircleGeometry(1.15,40),new T.MeshBasicMaterial({map:K.tex(256,256,(x,w,h)=>{x.fillStyle='#fff8e4';x.fillRect(0,0,w,h);x.strokeStyle='#5a3a10';x.lineWidth=12;x.beginPath();x.arc(128,128,118,0,7);x.stroke();for(let i=0;i<32;i++){const a=i/32*6.283;x.lineWidth=i%4?3:8;x.beginPath();x.moveTo(128+Math.cos(a)*(i%4?96:82),128+Math.sin(a)*(i%4?96:82));x.lineTo(128+Math.cos(a)*108,128+Math.sin(a)*108);x.stroke()}})}),1.35,1.25,0,Sc);dial.rotation.y=Math.PI/2;
  const needle=K.grp(1.42,1.25,0,Sc);K.box(.06,.98,.11,0x222222,0,0,0,needle);K.add(new T.SphereGeometry(.14,10,8),brass,0,0,0,needle);

  // 용수철 돈다발 (한 덩어리)
  const M=K.grp(1.9,0,10.4);M.rotation.y=-.84;
  class Helix extends T.Curve{getPoint(u,v=new T.Vector3()){return v.set(Math.cos(u*44)*.8,u,Math.sin(u*44)*.8)}}
  const spring=K.add(new T.TubeGeometry(new Helix(),140,.09,5),K.std(0xcfd6de,.3,{metalness:.7}),0,0,0,M);
  const cash=K.grp(0,0,0,M);K.cash(0,0,0,cash,2.4);const cg=K.glow(0xffd76a,6,0,.6,-.5,cash,0);

  // 마을 쪽 인형과 엿가락
  const dx=-22,dz=rz(dx),dy=H(dx,dz);
  const D=K.grp(dx,dy,dz);const d4=K.doll({color:0xb98ac0,k:1.8});d4.position.set(0,0,0);D.add(d4);
  // 손에 든 짧고 흰 가락엿 두 개 (얼굴 옆, 가슴 아래)
  const taffy=K.std(0xffffff,.55,{emissive:0xe4ecff,emissiveIntensity:.55}),skin=K.std(0xb98ac0,.7,{emissive:0x3a2444,emissiveIntensity:.4});
  const arm=K.add(new T.CapsuleGeometry(.14,.8,4,8),skin,.5,1.55,.85,D);arm.rotation.z=-Math.PI/2+.2;
  K.add(new T.SphereGeometry(.22,12,10),K.std(0xd9a877,.7),1.05,1.45,.88,D);
  for(const s of[0,1]){const q=K.add(new T.CapsuleGeometry(.11,.65,4,10),taffy,1.15,1.72-s*.04,.9+s*.24,D);q.rotation.x=.4+s*.35}
  const sigh=K.smoke(6,{color:0xffffff});

  // 옆에 떠오르는 작은 배
  const V=K.grp(-5,8.2,1);V.rotation.y=-.56;const Vi=K.grp(0,0,0,V);Vi.rotation.x=.75;
  K.rbox(10.4,.5,6,.2,K.std(0xfff3dc,.7,{emissive:0x6a5a38}),0,-.95,0,Vi);K.box(10,.5,5.6,K.std(0x3d86c6,.6,{emissive:0x0e2e55,emissiveIntensity:.5}),0,-.5,0,Vi);
  // 일본 지도 (네 섬)
  const land=K.std(0x8fd06a,.8,{emissive:0x2f5a20,emissiveIntensity:.5});
  [[[131,34],[132.5,35.4],[136,35.7],[137,37.4],[139,38],[140,40],[140.3,41.4],[141.5,41.4],[142,39.5],[141,38],[140.8,35.7],[139.8,35],[138,34.6],[136.8,34.3],[135.8,33.5],[135,34.6],[133,34.3]],[[140,41.7],[140,43.2],[141.6,43.3],[142,45.5],[145.5,43.3],[143.3,42],[141,42.4]],[[130,33.5],[131.7,33.6],[131.9,32],[130.8,31],[130.2,31.3],[129.5,33]],[[132.3,33.4],[134.6,34.3],[134.7,33.6],[133,32.8]]].forEach(pts=>{const s=new T.Shape(pts.map(([lo,la])=>new T.Vector2((lo-137.5)*.31,(la-37.5)*.31)));const q=K.add(new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}),land,2.6,0,0,Vi);q.rotation.x=-Math.PI/2});
  K.box(2,.4,2,wood,-3.5,0,.4,Vi);
  const boat=K.grp(-1.4,0,.4,Vi);K.box(3.4,.7,1.8,0x8a4a2a,0,0,0,boat);const prow=K.add(new T.ConeGeometry(.9,1.3,4),K.std(0x8a4a2a,.8),2.3,.35,0,boat);prow.rotation.z=-Math.PI/2;
  K.cyl(.08,.08,2.8,wood,1,.7,0,boat,8);K.box(1.7,1.6,.08,0xfff3dc,1,1.7,0,boat);
  const cloth=K.std(0xe8d3a4,.85,{emissive:0x5a4a28,emissiveIntensity:.4});
  // 가지런히 묶은 머리채 다발
  const pk=[...Array(5)].map(()=>{const g=K.grp(0,0,0,Vi);for(let i=0;i<7;i++){const a=i/6*6.283,r=i<6?.17:0,h=K.add(new T.CapsuleGeometry(.1,1.05,3,8),hm,0,Math.sin(a)*r,Math.cos(a)*r,g);h.rotation.z=Math.PI/2}const b=K.add(new T.TorusGeometry(.28,.08,8,16),cloth,0,0,0,g);b.rotation.y=Math.PI/2;return g});
  // 우리 손으로 만든 가발
  const W=K.grp(-5,7.8,1);
  const streak=K.tex(256,256,(x,w,h)=>{x.fillStyle='#74461f';x.fillRect(0,0,w,h);for(let i=0;i<150;i++){x.strokeStyle=['#3f220e','#55301a','#a8703a','#c89255'][(R()*4)|0];x.lineWidth=1+R()*2.5;const u=R()*w;x.beginPath();x.moveTo(u,0);x.quadraticCurveTo(u+14,h*.5,u-4,h);x.stroke()}},2,1);
  const brown=new T.MeshStandardMaterial({map:streak,roughness:.4,emissive:0xffffff,emissiveMap:streak,emissiveIntensity:.25,side:T.DoubleSide});
  const pale=K.std(0xf1ddb8,.5,{emissive:0x6a5434,emissiveIntensity:.4});
  K.cyl(1.2,1.45,.35,wood,0,-2.7,0,W,28);K.cyl(.18,.18,1.7,wood,0,-2.4,0,W,10);
  K.add(new T.SphereGeometry(.95,24,18),pale,0,-.1,0,W).scale.set(1,1.2,1);
  const prof=[[1.3,-1.25],[1.62,-1.05],[1.7,-.6],[1.5,.2],[1.32,.65],[.95,1.05],[.5,1.3],[.01,1.38]].map(([r,y])=>new T.Vector2(r,y));
  K.add(new T.LatheGeometry(prof,40,.8,6.283-1.6),brown,0,0,0,W);
  K.add(new T.SphereGeometry(1.2,32,12,0,6.283,0,1.15),brown,0,.22,0,W);
  for(let i=0;i<7;i++){const a=-.72+i*.24,h=K.add(new T.SphereGeometry(.3,12,10),brown,Math.sin(a)*1.02,.68-i*.035,Math.cos(a)*1.02,W);h.scale.set(.75,1.15,.6);h.rotation.set(0,a,.5)}
  for(let i=0;i<26;i++){const a=.85+i/25*(6.283-1.7);K.add(new T.SphereGeometry(.25,10,8),brown,Math.sin(a)*1.38,-1.17,Math.cos(a)*1.38,W)}

  // 트럭
  const Tk=K.grp(6,0,16.3);const tc=K.std(0x2f8f86,.5,{emissive:0x0e3a36,emissiveIntensity:.5});
  K.box(5.4,.4,3.2,wood,-1,1.1,0,Tk);for(const z of[-1.55,1.55])K.box(5.4,.55,.18,tc,-1,1.5,z,Tk);K.box(.18,.55,3.2,tc,-3.65,1.5,0,Tk);
  K.rbox(2.4,2.4,3.1,.35,tc,2.9,1.1,0,Tk);K.box(.1,.9,2.6,new T.MeshStandardMaterial({color:0xbfe6ff,roughness:.2,emissive:0x35556a}),4.13,2.3,0,Tk);
  const wh=[];for(const x of[-2.5,2.8])for(const z of[-1.6,1.6]){const g=K.grp(x,.8,z,Tk);const c=K.add(new T.CylinderGeometry(.8,.8,.5,20),K.std(0x23232a,.8),0,0,0,g);c.rotation.x=Math.PI/2;K.box(.9,.18,.55,0xcfd6de,0,-.09,0,g);wh.push(g)}
  for(let i=0;i<7;i++){const q=K.add(new T.SphereGeometry(.55,10,8),cloth,-3+(i%4)*.9,1.8,(i<4?-.7:.7),Tk);q.scale.y=.6}
  for(const z of[-1.1,1.1]){K.glow(0xff4a30,1.4,-3.8,1.4,z,Tk,.9);K.glow(0xfff0c0,2.4,4.3,1.5,z,Tk,.9)}
  // 서울 불빛
  const win=K.tex(128,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<14;j++)for(let i=0;i<6;i++)if(R()<.5){x.fillStyle=['#ffd98a','#ffe9b8','#ffc86a'][(R()*3)|0];x.fillRect(i*21+5,j*18+5,12,10)}});
  const bm=new T.MeshStandardMaterial({color:0x4a5478,roughness:.9,emissive:0xffffff,emissiveMap:win,emissiveIntensity:1.2});
  for(let i=0;i<36;i++){const z=15+(i%2?1:-1)*(8+R()*60);K.box(6+R()*6,8+R()*26,6+R()*6,bm,105+R()*100,0,z)}
  for(let i=0;i<6;i++)K.glow(0xffc672,5,30+i*18,3,i%2?20:10,S,.8);

  const jk=[[0,-51],[L(0),-48.5],[X(0),-37],[L(1),-31],[L(1)+3,-18],[L(2)-.4,-6]];
  const ck=[[L(1)-1,-43,21,5,4,3,0],[L(1)+1,-32,17,7,8,3,0],[L(1)+3.2,-19,9,9,9,3.5,0],[X(1),-14,8,8,10,3.8,0],[L(2)+1.6,-7.5,5.8,14.5,-1,2.4,7],[X(2),-6.5,5.2,13,-1,2.4,7],[L(3)+1.4,-12,8,21,1.2,4,9],[X(3)+.2,-11,8.5,21,1.2,4.8,9],[L(4)+.9,-14.6,5.8,2.6,-22,3.7,-1.8],[X(4)-.1,-15.6,5.4,1.9,-22,3.6,-1.8],[L(5)+1.6,-13,8.6,13.5,-5,6.6,1],[X(5),-12,8.8,12.5,-5,6.8,1],[L(6)+.6,-11,8.5,30,3,2.8,13],[L(6)+2,-9,7.5,25,6,2.8,15]];
  const jump=(a,b,h,p0,p1,t)=>{const u=clamp((t-a)/(b-a),0,1);return [mix(p0[0],p1[0],u),mix(p0[1],p1[1],u)+Math.sin(u*Math.PI)*h,mix(p0[2],p1[2],u),u]};

  return t=>{
    // 지게
    const jx=path(jk,t)[0],jz=rz(jx),walk=1-sm(L(2)-1,L(2)-.4,t),ang=-Math.atan(rz(jx+.5)-rz(jx-.5));
    const bob=Math.abs(Math.sin(t*5))*.16*walk;J.position.set(jx,H(jx,jz)+bob,jz);J.rotation.set(Math.sin(t*5)*.04*walk,ang,0);
    // 트럭
    const go=L(6)+1.8,u=Math.max(0,t-go),run=u<2?u*u*3.5:14+(u-2)*14;const tx=6+run;Tk.position.set(tx,u>0?Math.abs(Math.sin(t*11))*.06:0,16.3);wh.forEach(w=>w.rotation.z=-run/.8);
    // 카메라
    const fy=H(jx,jz);const fc=[jx-9,Math.max(fy+5.6,H(jx-9,jz+2)+4),jz+2,jx+2,fy+3.2,jz];
    const kc=path(ck,t),b1=sm(L(1)-1.2,L(1)+.8,t);let c=fc.map((v,i)=>mix(v,kc[i],b1));
    const b2=sm(go,go+2,t),tc2=[tx-12,7.5,23.5,tx+8,2.4,14.8];c=c.map((v,i)=>mix(v,tc2[i],b2));
    K.cam(c.slice(0,3),c.slice(3,6),44);
    K.sched([[0,'gold'],[L(1),'dusk',8]],t,3,110,560,45,c[3],0,c[5]);
    K.hud('','',0);K.note('',0);
    snow(t,.07,c[3],0,c[5],1);
    // 타래: 지게 → 저울 → 트럭
    const onJ=[jx-Math.cos(ang)*.95,J.position.y+4.3,jz+Math.sin(ang)*.95],land=L(2)+1.3,dip=t>land?-.22*Math.exp(-(t-land)*3)*Math.cos((t-land)*12):0;
    pan.position.y=2.4+dip;const onS=[-1,2.95+dip,7],onT=[tx-2.6,2.55+Tk.position.y,16.3];
    let p=onJ,ry=ang+Math.PI/2;
    if(t>L(2)+.4){p=jump(L(2)+.4,land,3.5,onJ,onS,t);ry=mix(ang+Math.PI/2,2.3,sm(L(2)+.4,land,t))}
    if(t>L(6)+.4){p=jump(L(6)+.4,L(6)+1.4,3.8,onS,onT,t);ry=mix(2.3,Math.PI/2,sm(L(6)+.4,L(6)+1.4,t))}
    braid.position.set(p[0],p[1],p[2]);const sw=t<L(2)+.4?1:.15;braid.rotation.set(Math.sin(t*4.6)*.09*sw,ry,Math.sin(t*3.1)*.05*sw,'YXZ');braid.scale.setScalar(1.12);
    tails.forEach((g,i)=>{g.rotation.z=.35+Math.sin(t*6+i*2)*.28;g.rotation.y=Math.sin(t*4+i)*.15});
    // 창고 문
    const op=sm(L(1)+.9,L(1)+2.8,t);doors.forEach((g,i)=>g.position.z=(i?1:-1)*(4.5+op*5.5));wl.material.opacity=.35*op;
    // 바늘
    needle.rotation.x=t<land?2.2:mix(2.2,-.9,sm(land,land+.35,t))+.9*Math.exp(-(t-land)*.8)*Math.sin((t-land)*8)*sm(land,land+.3,t);
    // 돈다발
    const mk=back(L(3),L(3)+.5,t)*(1-sm(L(4)-.5,L(4),t));M.visible=mk>.01;M.scale.setScalar(Math.max(.01,mk));
    const a=L(3)+2.3,press=.35*sm(a-.6,a-.1,t),hh=t<a?1-press:.65+4.8*back(a,a+.45,t)+.7*Math.exp(-(t-a)*.7)*Math.sin((t-a)*9);
    spring.scale.y=hh;cash.position.y=hh+.1;cash.rotation.y=Math.sin(t*1.5)*.25;cg.material.opacity=.6*sm(a,a+.4,t);
    // 마을 쪽 인형
    D.visible=t>L(3)+3&&t<L(5)+.5;const sad=sm(L(4)+1.6,L(4)+2.4,t);D.rotation.z=-.1*sad+Math.sin(t*3)*.02;D.rotation.y=-.5+Math.sin(t*2.2)*.12*sad;
    sigh(t,dx-.5,dy+4,dz-.6,{rise:1.2,size:.5,wind:-.8,a:.5*sad*(D.visible?1:0)});
    // 작은 배
    const v=back(L(5)+.8,L(5)+1.4,t)*(1-sm(L(5)+4,L(5)+4.5,t));V.visible=v>.01;V.scale.setScalar(1.2*Math.max(.01,v));V.position.y=8.2+Math.sin(t*1.5)*.15;
    const sail=sm(L(5)+2.6,L(5)+4.2,t);boat.scale.setScalar(.65);boat.position.set(-1.4+sail*.95,Math.sin(t*3)*.05,.4);
    const slot=[[-.75,.65,.2],[.05,.65,.2],[-.75,.65,-.22],[.05,.65,-.22],[-.35,.98,0]];
    pk.forEach((g,i)=>{const s=L(5)+1+i*.28,o=slot[i],q=jump(s,s+.45,1.6,[-3.5+(i%2)*.15,.65+(i%3)*.32,.4+((i%2)-.5)*.5],[boat.position.x+o[0],o[1]+boat.position.y,.4+o[2]],t);g.position.set(q[0],q[1],q[2]);g.scale.setScalar(.65)});
    const w=back(L(5)+4.3,L(5)+5,t)*(1-sm(L(6),L(6)+.5,t));W.visible=w>.01;W.scale.setScalar(1.3*Math.max(.01,w));W.rotation.y=-.55+6.283*(1-sm(L(5)+4.3,L(5)+5.8,t))+Math.sin((t-L(5)-5.8)*1.4)*.45*sm(L(5)+5.8,L(5)+6.4,t);
    K.lab('jp','일본으로',-5,12,1,sm(L(5)+1,L(5)+1.4,t)*(1-sm(L(5)+3.7,L(5)+4,t)));
    K.lab('wg','우리 손으로 가발',-5,10.6,1,sm(L(5)+5,L(5)+5.4,t)*(1-sm(L(6)-.2,L(6)+.2,t)));
    K.lab('se','서울',120,30,15,sm(L(6)+2.6,L(6)+3,t));
  }}
export const cues=(L,X,DUR)=>[[0,'wind',.07,DUR,300,1,1],...[...Array(12)].map((_,i)=>[.3+i*.63,'thud',.07,110,.15]),[L(1)+.9,'rise',.08,1.8,120,300],[L(1)+2.6,'clang',.14],[L(2)+.4,'whoosh',.5,300,1400],[L(2)+1.3,'thud',.3,90,.4],[L(2)+1.6,'tick',.2],[L(2)+2,'tick',.15],[L(3),'pop',.25,420],[L(3)+2.3,'rise',.2,.5,300,1100],[L(3)+2.8,'coin',.25],[L(4)+1.8,'sad',.18],...[0,1,2,3,4].map(i=>[L(5)+1.25+i*.42,'pop',.14,380+i*40]),[L(5)+3.2,'horn',.1,180,.8],[L(5)+4.3,'bell',.16,700,1.2],[L(6)+.4,'whoosh',.5,300,1400],[L(6)+1.4,'thud',.25,100,.3],[L(6)+1.8,'horn',.16,330,.5],[L(6)+2,'rise',.1,3,80,200]];
