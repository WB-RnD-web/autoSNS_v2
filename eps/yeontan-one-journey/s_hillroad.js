import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const st=K.stage('city',{sky:'dusk',open:85,road:false,cars:false});
  const fill=new T.DirectionalLight(0xffc9c0,.8);fill.position.set(20,30,50);S.add(fill);
  const em=(c,i=.22)=>K.std(c,.8,{emissive:c,emissiveIntensity:i});

  // 길과 아파트
  K.box(10,.06,150,0x4d4654,0,0,81);for(let i=0;i<24;i++)K.box(.25,.02,2.6,em(0xffe6a8,.4),0,.07,12+i*6);
  [[27,26],[27,50],[27,76],[-29,52],[-29,78],[-29,102],[29,102]].forEach(([x,z],i)=>K.apt({x,z,w:12,d:9,floors:6+i%3*2}).light(1));
  K.round(18,i=>[(i%2?-1:1)*(10+R()*3),18+i*6+(i%2?22:0),1.2,0],[0xe58aa0,0x7fa76a,0xd9a24a]);

  // 문 닫은 서울 공장
  const fac=K.grp(-17,0,26);K.box(11,7,7,em(0x9b8d8a),0,0,0,fac);K.box(11.6,.6,7.6,0x5d4f58,0,7,0,fac);K.box(6,4.6,.2,0x1d1a20,0,0,3.55,fac);
  const shut=K.grp(0,4.6,3.75,fac);for(let i=0;i<9;i++)K.box(6,.47,.12,em(i%2?0xb9bec6:0x989da8),0,-(i+1)*.51,0,shut);
  K.cyl(.8,1,8,em(0xa8604c),3.5,7,-1,fac,14);const fsm=K.smoke(9,{color:0xc8c2c8});
  const sign=K.grp(13,0,12);K.cyl(.15,.15,3.6,0x555a66,0,0,0,sign,8);const sg=K.sign('동두천 → 서울',7,1.8,'#1f6b52','#fff',128);sg.position.set(0,4.4,0);sign.add(sg);

  // 언덕: 층층이 땅과 꼬불꼬불 계단
  for(let i=0;i<6;i++){const zf=-i*7,back_=-56-i*.3,w=54-i*4,d=zf-back_,y=3*(i+1);
    K.box(w,y-.12,d,em([0x8d6f6c,0x9a7a72][i%2],.18),0,0,zf-d/2);K.box(w+.3,.12,d+.15,em(0xb7a295,.16),0,y-.12,zf-d/2)}
  const sx=[0,5,-3,4,-4,1],P=[[0,0,5.5]];
  for(let i=0;i<6;i++){const z=-i*7,x=sx[i];P.push([x,3*i,z+3.6],[x,3*i+3,z]);
    for(let k=0;k<8;k++)K.box(2.5,(k+1)*.375,.46,em(k%2?0xe6d9c8:0xd3c4b4,.2),x,3*i,z+3.6-(k+.5)*.45);
    for(const s of[-1.55,1.55])for(let k=0;k<4;k++)K.box(.3,(k+1)*.75+.6,.9,em(0x74606a),x+s,3*i,z+3.15-k*.9)}
  P.push([2.6,18,-37.2]);
  const len=P.slice(1).map((p,i)=>Math.hypot(p[0]-P[i][0],p[1]-P[i][1],p[2]-P[i][2])),sum=len.reduce((a,b)=>a+b,0);
  const along=u=>{let d=clamp(u,0,1)*sum,i=0;while(i<len.length-1&&d>len[i])d-=len[i++];const k=clamp(d/len[i],0,1);return [0,1,2].map(j=>mix(P[i][j],P[i+1][j],k))};
  K.round(12,i=>{const lv=i%5;return [(i%2?-1:1)*(19-lv*.8+R()*2),-lv*7-3-R()*2,1,3*(lv+1)]},[0xd98a9c,0x6f9a68]);

  // 집 열 채 (마지막이 꼭대기 작은 집)
  const hp=[[-12,0],[13,0],[-13,1],[13,1],[-10,2],[12,2],[-12,3],[11,3],[11,4]];
  const houses=hp.map(([x,lv],i)=>{const y=3*(lv+1),z=-lv*7-3.6,g=K.house({w:6,d:4.5,h:3.2,rh:1.8,x,z,wall:[0xf1e3cc,0xe9c9b4,0xd8e0d4][i%3],roof:[0xb5523f,0x3f6f8f,0x7d5a86][i%3]});g.position.y=y;
    K.cyl(.38,.42,2.6,em(0x8a4a3c),x+1.8,y+3.2,z,S,10);return {g,c:[x+1.8,y+5.9,z]}});
  const top=K.grp(0,18,-41);K.box(7,4.2,4.5,em(0xf6e6c8,.28),0,0,0,top);
  const rf=K.add(new T.ConeGeometry(5.4,2.4,4),em(0xc4563f,.25),0,5.4,0,top);rf.rotation.y=Math.PI/4;rf.scale.z=.75;
  K.cyl(.38,.42,2.8,em(0x8a4a3c),2,4.2,0,top,10);
  const inside=new T.MeshBasicMaterial({color:0xffd58a});K.box(2,3.2,.04,inside,0,0,2.27,top);
  const door=K.grp(-1,0,2.36,top);K.box(2,3.2,.14,em(0x8a5a36),1,0,0,door);K.box(.2,.2,.2,em(0xffd76a,.8),1.7,1.5,.12,door);
  K.box(1.4,1.2,.05,inside,2.4,1.7,2.28,top);
  const dg=K.glow(0xffc778,8,0,1.8,2.8,top,0);
  houses.push({g:null,c:[2,25.4,-41]});
  const smk=houses.map(()=>K.smoke(9,{color:0xf2e8ee}));
  const hg=houses.map(h=>K.glow(0xffc46a,6,h.c[0]-1.8,h.c[1]-4,h.c[2]+2.8,S,0));

  // 주황 띠 연탄 (구멍 22개)
  const side=K.std(0x25232a,.85,{emissive:0x16141a,emissiveIntensity:.5});
  const holeT=K.tex(256,256,(x,w)=>{x.fillStyle='#4a464f';x.fillRect(0,0,w,w);x.fillStyle='#08070a';[[3,22],[7,56],[12,96]].forEach(([n,r])=>{for(let i=0;i<n;i++){const a=i/n*6.283;x.beginPath();x.arc(128+Math.cos(a)*r,128+Math.sin(a)*r,12,0,6.283);x.fill()}})});
  const mats=[side,K.std(0xffffff,.8,{map:holeT}),side];
  const cg=new T.CylinderGeometry(.75,.75,1.35,28);
  const brq=(p)=>{const g=K.grp(0,0,0,p),m=new T.Mesh(cg,mats);m.position.y=.675;m.castShadow=true;g.add(m);return g};
  const hero=brq(S);K.cyl(.775,.775,.34,K.std(0xff8a14,.5,{emissive:0xff7a00,emissiveIntensity:.9}),0,.5,0,hero,28);K.glow(0xff9a2a,3.2,0,.7,0,hero,.45);

  // 트럭 (+x가 앞)
  const tr=K.grp(0,0,10);tr.rotation.y=Math.PI/2;const blue=em(0x2f7fd0,.25);
  K.box(8,.5,3,0x2b2d36,0,.8,0,tr);K.box(2.4,2.5,3.2,blue,2.8,1.2,0,tr);K.box(.06,1,2.6,em(0xcfe6ff,.4),4.01,2.4,0,tr);K.box(1.5,.9,3.24,em(0xcfe6ff,.3),3,2.5,0,tr);
  K.box(5.6,.2,3.5,blue,-1.4,1.3,0,tr);for(const z of[-1.75,1.75])K.box(5.6,.6,.12,blue,-1.4,1.5,z,tr);K.box(.12,.6,3.5,blue,-4.2,1.5,0,tr);
  const wheels=[];for(const x of[-2.7,2.7])for(const z of[-1.6,1.6]){const w=K.grp(x,.7,z,tr),m=K.add(new T.CylinderGeometry(.7,.7,.5,18),K.std(0x18181c,.9),0,0,0,w);m.rotation.x=Math.PI/2;K.box(.9,.18,.54,0xc8ccd4,0,-.09,0,w);wheels.push(w)}
  for(const z of[-1.2,1.2]){K.box(.1,.35,.55,em(0xff3b2a,1.4),-4.28,1.55,z,tr)}
  const spots=[];for(let l=0;l<2;l++)for(let i=0;i<5;i++)for(let j=0;j<3;j++)spots.push([-3.6+i*1.08,1.5+l, (j-1)*1.1]);
  K.inst(cg,mats,spots.length,(o,c,i)=>{const p=spots[i];o.position.set(p[0],p[1]+.5,p[2]);o.scale.setScalar(.72);o.scale.y=.74;c.setRGB(1,1,1)},tr);
  const dust=[...Array(10)].map(()=>K.glow(0xe8cfc4,2,0,0,0,S,0));

  // 손에서 손으로
  const CH=[[-1.9,2.3,11.6],[-3.7,1.8,11],[-3.9,1.8,8.8],[-3.9,1.8,6.6],[-3.9,1.8,4.4],[-3.6,.3,2.2]];
  const hands=[11,8.8,6.6,4.4].map((z,i)=>K.doll({color:[0xd9574a,0x4f9a6a,0xe2a32c,0x7a62b8][i],hat:i%2==0,k:1.45}));
  const pass=[0,1,2,3,4].map(()=>{const g=brq(S);g.scale.setScalar(.72);return g});
  const pile=[...Array(9)].map((_,i)=>{const g=brq(S);g.scale.setScalar(.72);g.position.set(-3.8+(i%3)*-.95,(i/3|0)*.98,2);return g});
  // 지게꾼
  const por=K.grp(0,0,0),man=K.doll({color:0x3f77c9,hat:true,k:1.5}),jg=K.grp(0,0,0,por),wood=em(0xc48a4e,.35),strap=em(0x7a2a1e,.3);por.add(man);man.position.set(0,0,0);man.scale.multiplyScalar(1.25);jg.scale.setScalar(1.25);
  for(const s of[-1,1]){const p=K.box(.13,1.85,.13,wood,s*.42,.15,.66,jg);p.rotation.z=s*.1;
    K.box(.13,.13,1.15,wood,s*.45,.6,1.22,jg);K.box(.13,.5,.13,wood,s*.45,.65,1.82,jg);
    const q=K.add(new T.TorusGeometry(.5,.065,8,28),strap,s*.3,1.28,.08,jg);q.rotation.y=Math.PI/2;q.scale.set(1.25,.8,1)}
  for(const y of[.35,1.1,1.7])K.box(.95,.11,.11,wood,0,y,.66,jg);
  K.box(1.1,.12,1.05,wood,0,.72,1.24,jg);

  // 값: 동전 탑
  const gold=em(0xf2c23c,.35),extra=K.std(0xff9a3a,.4,{emissive:0xff6a10,emissiveIntensity:.8});
  const coins=[];[[6,13],[12.5,15]].forEach(([x,n],s)=>{for(let i=0;i<n;i++){const m=K.cyl(1.15,1.15,.28,i<13?gold:extra,x,0,3.2,S,24);coins.push({m,y:i*.32,a:i<13?L(4)+2.4+s*2+i*.11:L(4)+7.2+(i-13)*.45})}});

  // '원' 큰 동전
  const wonT=K.tex(256,256,(x,w)=>{x.fillStyle='#f7ca45';x.fillRect(0,0,w,w);x.strokeStyle='#9a6a10';x.lineWidth=16;x.beginPath();x.arc(128,128,108,0,6.283);x.stroke();x.fillStyle='#5a3600';x.font='800 140px P';x.textAlign='center';x.textBaseline='middle';x.fillText('원',128,136)});
  const wonM=K.std(0xffffff,.5,{map:wonT,emissive:0xffffff,emissiveMap:wonT,emissiveIntensity:.3});
  const won=[6,12.5].map(x=>{const g=K.grp(x,5.6,3.2),m=K.add(new T.CylinderGeometry(1.35,1.35,.3,32),gold,0,0,0,g);m.rotation.x=Math.PI/2;K.add(new T.CircleGeometry(1.33,32),wonM,0,0,.17,g);return g});

  const stop=L(2)+.3;
  const tz=t=>10+92*Math.pow(1-clamp(t/stop,0,1),1.4);
  const go=L(3)+3.2;
  const UK=[[go,0],[X(3),.15],[L(4)+5,.3],[X(4),.52],[L(5)+4,.67],[L(6)+3.6,1]];
  const uAt=t=>{if(t<=UK[0][0])return 0;for(let i=1;i<UK.length;i++)if(t<UK[i][0])return mix(UK[i-1][1],UK[i][1],(t-UK[i-1][0])/(UK[i][0]-UK[i-1][0]));return 1};
  const cam=[[0,3.5,7,21,0,3.6,10],[X(0),6,9,28,0,3.5,3],[L(1)+1.2,9,9,30,-6,4,0],[L(1)+5.5,5,8,27,0,3.5,5],[X(1),-5,7.5,25,0,3.2,8],
    [L(2)+1.2,10,11,23,0,2.5,3],[X(2),9,9,20,0,2.3,2.5],[L(3)+1,-13,7.5,19,-2.5,2,6.5],[go,-10,7,17,-1,2.5,6],
    [L(4)+2.4,9.5,8,20,9,2.3,3],[X(4)-.4,10,8.5,20.5,9,2.4,3],[L(5)+1.8,2,34,43,0,10,-18],[X(5),-19,21,9,-3,9,-18],
    [L(6)+2,-4,31,30,0,13,-25],[L(6)+4.8,4,24,-22,1.4,19.9,-39],[DUR,1,21.8,-26,1.6,19.7,-39]];

  return t=>{const c=path(cam,t),z=tz(t),dz=z-10;
    const m_=along(uAt(t)),fw=sm(go-.8,go+.6,t)*(1-sm(L(4)+1,L(4)+2.4,t)),near=sm(go,X(3),t);
    const fc=[m_[0]+mix(8,3.5,near),m_[1]+mix(6,6,near),m_[2]+mix(11,12,near),m_[0],m_[1]+1.9,m_[2]];
    const v=c.map((q,i)=>mix(i==2||i==5?q+dz:q,fc[i],fw));K.cam(v.slice(0,3),v.slice(3,6),44);st.up(t);K.note('',0);
    // 공장과 팻말
    shut.scale.y=mix(.12,1,sm(L(1)+1,L(1)+2.4,t));fsm(t,-13.5,15.5,25,{rise:7,size:2.4,wind:3,a:Math.max(.001,1-sm(L(1),L(1)+2,t))});const sk=1-sm(X(1)-1,X(1)-.4,t);sign.visible=sk>.01;sign.scale.setScalar(Math.max(.01,sk));
    // 트럭
    const brake=t>stop-.3?Math.exp(-Math.max(0,t-stop)*3.5)*Math.sin((t-stop+.3)*10)*.045:0;
    tr.position.set(0,t<stop?Math.abs(Math.sin(t*9))*.05:0,z);tr.rotation.z=-brake;wheels.forEach(w=>w.rotation.z=(z-10)/.7);
    dust.forEach((d,i)=>{const k=clamp((t-stop+.3)/1.6,0,1),s=i%2?1:-1;d.position.set(s*(1.8+k*(1+i*.25)),.6+k*(i%3),7+i*.3);d.scale.setScalar(1+k*3);d.material.opacity=k>0?.6*(1-k):0});
    // 손에서 손으로
    const work=t>L(3)-.2&&t<L(5);
    hands.forEach((d,i)=>{const z0=[11,8.8,6.6,4.4][i],k=back(L(2)+2+i*.25,L(2)+2.6+i*.25,t);d.visible=k>.01;d.position.set(-5.1,work?Math.max(0,Math.sin(t*7-i*1.4))*.25:0,z0)});
    pass.forEach((g,j)=>{const s=(Math.max(0,t-L(3))*1.3+j)%5,i=Math.min(4,s|0),k=s-i,a=CH[i],b=CH[i+1];g.visible=work&&t>L(3)+j*.15;g.position.set(mix(a[0],b[0],k),mix(a[1],b[1],k)+Math.sin(k*Math.PI)*.8,mix(a[2],b[2],k))});
    pile.forEach((g,i)=>g.visible=t>L(3)+3.6+i*.75);
    // 지게꾼과 주인공
    const u=uAt(t),p=along(u),walk=t>go&&u<1,by=p[1]+(walk?Math.abs(Math.sin(t*6))*.14:0);
    const mk=back(L(3)+1.6,L(3)+2.3,t),turn=Math.PI/2*sm(L(6)+3.4,L(6)+4.6,t);por.visible=mk>.01;por.position.set(p[0],by,p[2]);por.rotation.y=turn;
    const onT=[0,3.52+tr.position.y,z+2.5],onJ=[p[0]+Math.sin(turn)*1.55,by+1.05,p[2]+Math.cos(turn)*1.55];
    const a=sm(go-1,go,t);
    const hpnt=[0,1,2].map(j=>mix(onT[j],onJ[j],a));
    hpnt[1]+=Math.sin(a*Math.PI)*3;
    hero.position.set(...hpnt);hero.scale.setScalar(mix(.88,1,a));hero.rotation.y=t*.3;
    // 값
    coins.forEach(q=>{const k=sm(q.a,q.a+.35,t),gone=sm(X(4)-.3,X(4)+.3,t);q.m.visible=k>0&&gone<1;q.m.position.y=q.y+(1-k)*2;q.m.scale.setScalar(Math.max(.01,1-gone))});
    const off=1-sm(X(4)-1,X(4)-.6,t);
    won.forEach((g,s)=>{const a0=L(4)+2.3+s*2,k=back(a0,a0+.5,t)*(1-sm(X(4)-.3,X(4)+.3,t));g.visible=k>.01;g.scale.setScalar(Math.max(.01,k));g.position.y=1.45+.32*clamp((t-L(4)-2.4-s*2)/.11,0,13)+(s?.64*sm(L(4)+7.2,L(4)+8.1,t):0);g.rotation.y=.18*Math.sin(t*1.8+s)});
    K.lab('a','1,300원',6,7.8,3.2,sm(L(4)+2.5,L(4)+2.9,t)*off);
    K.lab('b','여기는 1,500원쯤',12.5,8.5,3.2,sm(L(4)+6.6,L(4)+7,t)*off);
    K.lab('f','문 닫은 서울 연탄공장',-17,10,30,sm(L(1)+1,L(1)+1.4,t)*(1-sm(L(1)+3.2,L(1)+3.6,t)));
    K.lab('d','동두천에서 왔어요',0,6.2,z+2,sm(L(1)+5.8,L(1)+6.2,t)*(1-sm(X(1),X(1)+.4,t)));
    K.lab('s','끽!',0,6.4,z-3,sm(stop-.1,stop+.1,t)*(1-sm(stop+1.6,stop+2,t)));
    // 굴뚝 연기
    houses.forEach((h,i)=>{const on=i==1||i==6?0:sm(L(5)+.6+i*.22,L(5)+1.4+i*.22,t),stay=i==9||i==4?1:1-sm(L(6)+.6+i*.15,L(6)+1.6+i*.15,t),top_=i==9?sm(L(6),L(6)+1,t):0,k=Math.max(on*stay,top_);
      smk[i](t+i*1.7,h.c[0],h.c[1],h.c[2],{rise:7,size:3,wind:2.5,a:Math.max(.001,k)});hg[i].material.opacity=.7*k;if(h.g)h.g.wm.emissiveIntensity=.15+1.3*k});
    const open=sm(L(6)+4.7,L(6)+5.8,t);door.rotation.y=-1.9*open;dg.material.opacity=.45*open;
    if(t<L(6))K.hud('1988년','열 집에 여덟 집',sm(L(5)+.4,L(5)+.9,t));
    else K.hud('2025년','6만 집 조금 안 돼요',sm(L(6),L(6)+.5,t)*(1-sm(L(6)+4.4,L(6)+5,t)));
  }}
export const cues=(L,X,DUR)=>[[0,'wind',.06,DUR,400,1,1],[.4,'beep',.08,260],[L(1)+1,'clang',.16],[L(1)+2.4,'thud',.2,90,.3],[L(2)+.1,'siren',.04,.5],[L(2)+.3,'thud',.35,70,.5],
  ...[...Array(9)].map((_,i)=>[L(3)+.5+i*.75,'pop',.14,320+(i%4)*40]),[L(3)+2.2,'whoosh',.18,.6,300,1400],...[...Array(12)].map((_,i)=>[L(3)+3.6+i*.6,'tick',.1]),
  ...[...Array(8)].map((_,i)=>[L(4)+2.5+i*.45,'coin',.12]),[L(4)+7.5,'coin',.25],[L(4)+7.95,'coin',.25],
  ...[...Array(8)].map((_,i)=>[L(5)+.7+i*.27,'pop',.13,420+i*30]),[L(6)+.8,'sad',.08],[L(6)+4.7,'bell',.2,660,1.4],[L(6)+6.5,'pop',.25,520]];
