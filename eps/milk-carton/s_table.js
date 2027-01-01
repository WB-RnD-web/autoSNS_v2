import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const PI=Math.PI, V=(x,y,z)=>new T.Vector3(x,y,z);
  // 방 바닥과 벽
  const floor=K.tex(256,256,(x,w,h)=>{x.fillStyle='#d9a754';x.fillRect(0,0,w,h);x.strokeStyle='#b98a3e';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke();x.beginPath();x.moveTo(i*64+(i%2)*20,0);x.lineTo(i*64,h);x.stroke()}},6,6);
  K.box(34,1,17,K.std(0xffffff,.55,{map:floor}),0,-1,1);
  K.box(120,.8,90,0x4d5a48,0,-1.1,-30);
  const paper=K.tex(128,128,(x,w,h)=>{x.fillStyle='#efdfba';x.fillRect(0,0,w,h);x.fillStyle='#d9bd8a';for(const[a,b]of[[32,32],[96,96]])for(let i=0;i<5;i++){x.beginPath();x.arc(a+Math.cos(i*1.26)*10,b+Math.sin(i*1.26)*10,6,0,7);x.fill()}},5,3);
  const wm=K.std(0xffffff,.9,{map:paper});
  const walls=[-1,1].map(s=>{const g=K.grp(s*8,0,-7.6);K.box(16,9,.5,wm,0,0,0,g);K.box(16,.6,.7,0x7a4a26,0,0,0,g);K.box(16,.4,.7,0x7a4a26,0,9,0,g);K.box(.35,9,.7,0x7a4a26,-s*7.85,0,0,g);return g});
  // 창문, 시계
  K.box(5,3.6,.2,0x6b4020,0,3.6,.35,walls[1]);K.box(4.6,3.2,.2,new T.MeshBasicMaterial({color:0x6a5a9a}),0,3.8,.42,walls[1]);K.box(.18,3.2,.2,0x6b4020,0,3.8,.5,walls[1]);K.glow(0xfff0c0,1.6,1.2,6,.7,walls[1],.9);
  K.box(3.4,2.4,.2,0x6b4020,2.5,4.8,.35,walls[0]);K.box(3,2,.2,0x8fbf8a,2.5,5,.42,walls[0]);
  // 평상, 밥상, 장롱
  K.box(6.6,1,5,0x9a6232,-8.6,0,-3.6);K.box(6.2,.08,4.6,0xc4483c,-8.6,1,-3.6);
  K.cyl(1.5,1.5,.18,0x7a3f1c,-8.3,1.75,-2,S,28);for(const a of[-1,1])K.box(.2,.7,1.6,0x5c2e14,-8.3+a*.9,1.05,-2);
  [[-8.8,-2.2,0xffffff],[-7.8,-2.2,0xffffff],[-8.3,-1.3,0x7ab87a],[-8.3,-2.8,0xd8583c]].forEach(([x,z,c])=>{K.cyl(.36,.24,.3,c,x,1.93,z,S,16)});
  K.box(3.6,6.5,1.6,0x6e3a1e,-14,0,-6);for(const a of[-1,1]){K.box(1.6,5.6,.1,0x8a4c28,-14+a*.85,.5,-5.15);K.glow(0xffd070,.5,-14+a*.2,3.3,-5,S,.8)}
  // 부부
  const wife=K.doll({color:0xe0567a,k:1.6}),hus=K.doll({color:0x3f77c9,hat:0x27406e,k:1.7});
  const lampL=new T.PointLight(0xffcf8a,55,30,1.5);lampL.position.set(-5,8,3);S.add(lampL);
  // 운반 띠
  K.box(9.6,.5,3,0x59616c,3.1,.8,-2);for(const x of[-1.2,2,5,7.4])for(const z of[-3.2,-.8])K.box(.3,.8,.3,0x3a4048,x,0,z);
  K.box(9.6,.3,.2,0xf2b824,3.1,1.25,-.45);K.box(9.6,.3,.2,0xf2b824,3.1,1.25,-3.55);
  const O=new T.Object3D();
  const slats=K.inst(new T.BoxGeometry(.55,.14,2.8),K.std(0x23272e,.6),12,(o,c,i)=>{o.position.set(i*.78-1.3,1.38,-2)});
  for(const x of[-1.7,7.9]){const r=K.add(new T.CylinderGeometry(.45,.45,3,16),K.std(0x8b949e,.4,{metalness:.5}),x,1.05,-2);r.rotation.x=PI/2}
  // 불구덩이
  const brick=K.tex(128,128,(x,w,h)=>{x.fillStyle='#5a2a20';x.fillRect(0,0,w,h);for(let j=0;j<6;j++)for(let i=-1;i<4;i++){x.fillStyle=R()<.5?'#a4472f':'#8e3b28';x.fillRect(i*42+(j%2)*21+2,j*21+2,38,18)}},2,2);
  const bm=K.std(0xffffff,.9,{map:brick,emissive:0x2a0a04});
  K.box(1,5.4,4.6,bm,11,0,-2.2);K.box(3.2,4.6,.8,bm,9.4,0,-4.2);K.box(3.2,.7,1,bm,9.4,0,-.1);K.box(1.2,3,1.2,0x4a4a52,11,5.4,-3);
  const fire=[K.fire(),K.fire(),K.fire()],smoke=K.smoke(10,{color:0x777078});
  const fg=K.glow(0xff6a10,4.5,9.4,1.8,-2.6,S,.3);const fl=new T.PointLight(0xff6a18,18,16,1.5);fl.position.set(7.8,3.5,0);S.add(fl);
  // 우유팩
  const face=K.tex(256,320,(x,w,h)=>{x.fillStyle='#fbfbf6';x.fillRect(0,0,w,h);x.fillStyle='#2f7fd0';x.beginPath();x.moveTo(0,215);x.bezierCurveTo(80,170,150,260,256,200);x.lineTo(256,320);x.lineTo(0,320);x.fill();x.fillStyle='#1d5fa8';x.font='800 96px P';x.textAlign='center';x.fillText('우유',128,125)});
  const cm=K.std(0xffffff,.45,{map:face,emissive:0xffffff,emissiveMap:face,emissiveIntensity:.22}),white=K.std(0xfbfbf6,.45,{emissive:0x555550});
  const mkCarton=()=>{const g=K.grp(),b=K.grp(0,0,0,g);K.box(2,2.7,2,cm,0,0,0,b);
    const s=new T.Shape();s.moveTo(-1,0);s.lineTo(1,0);s.lineTo(0,.85);s.closePath();const eg=new T.ExtrudeGeometry(s,{depth:2,bevelEnabled:false});eg.translate(0,0,-1);K.add(eg,white,0,2.7,0,b).rotation.y=PI/2;
    K.box(2,.35,.14,0x2f7fd0,0,3.48,0,b);b.position.y=-1.9;g.body=b;return g};
  const car=mkCarton(),ghost=mkCarton();
  const halo=K.glow(0xfff2b0,7,0,0,0,S,0);
  // 종이 상자 더미
  const kraft=K.std(0xb98550,.85,{emissive:0x33200e}),tape=K.std(0xe0c38a,.6);
  const spots=[[-3.9,0,-5.6],[-1.5,0,-5.8],[-3.8,0,-3.9],[-1.3,0,-4],[-3,1.5,-5.2],[-1.7,1.5,-4.4],[-2.5,2.9,-4.9]];
  const boxes=spots.map((p,i)=>{const g=K.grp(),w=2.2-(i>3?.3:0),h=i>5?1:1.45;K.box(w,h,1.7,kraft,0,-h/2,0,g);K.box(.4,h+.04,1.74,tape,0,-h/2-.02,0,g);
    return {g,p:V(p[0],p[1]+h/2,p[2]),h,ry:(R()-.5)*.5,a:i*.9+.3,r:2+(i%3)*1.7}});
  // 큰 물통
  const CX=1,CZ=-17,TR=8,H=5.2;const tank=K.grp(CX,0,CZ);
  K.add(new T.CylinderGeometry(TR,TR,6.4,48,1,true),new T.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false,roughness:.1}),0,3.2,0,tank);
  for(const y of[.3,6.4]){const r=K.add(new T.TorusGeometry(TR,.32,10,64),K.std(0x8fa0b4,.35,{metalness:.6}),0,y,0,tank);r.rotation.x=PI/2}
  for(let i=0;i<10;i++){const a=i/10*PI*2+.3;K.box(.35,6.4,.35,0x70839a,Math.cos(a)*TR,0,Math.sin(a)*TR,tank)}
  const wat=K.std(0x4aaee0,.2,{transparent:true,opacity:.5,depthWrite:false});K.cyl(TR-.15,TR-.15,H-.1,wat,0,0,0,tank,48);
  const swirl=K.tex(512,512,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.75)';x.lineCap='round';for(let k=0;k<7;k++){x.lineWidth=7;x.beginPath();for(let i=0;i<50;i++){const a=k*.9+i*.07,r=30+i*4.4;x[i?'lineTo':'moveTo'](256+Math.cos(a)*r,256+Math.sin(a)*r)}x.stroke()}});
  const top=K.add(new T.CircleGeometry(TR-.2,48),new T.MeshBasicMaterial({map:swirl,transparent:true,opacity:.7,depthWrite:false}),0,H+.04,0,tank);top.rotation.x=-PI/2;
  const PN=520,pd=[...Array(PN)].map((_,i)=>({b:i%7,r:Math.sqrt(R())*(TR-.7),a:R()*7,s:.6+R()*.9,d:R()}));
  const pulp=K.inst(new T.IcosahedronGeometry(.3,0),K.std(0xffffff,.9,{emissive:0x2a1c0c}),PN,(o,c,i)=>{const k=R();c.setRGB(.55+k*.25,.38+k*.22,.18+k*.16)});
  const drops=K.inst(new T.SphereGeometry(.2,6,5),K.std(0xcdefff,.2,{emissive:0x4a80a0}),210,(o,c,i)=>{});
  const dd=[...Array(210)].map(()=>[R()*7,2+R()*5,6+R()*9,.5+R()]);
  // 뜰채
  const net=K.grp();const met=K.std(0xd8dde4,.3,{metalness:.6,emissive:0x333333});
  K.add(new T.TorusGeometry(2.1,.18,8,36),met,0,0,0,net).rotation.x=PI/2;
  K.add(new T.ConeGeometry(2.1,2,18,4,true),new T.MeshBasicMaterial({color:0xe8eef4,wireframe:true}),0,-1,0,net).rotation.x=PI;
  const hd=K.add(new T.CylinderGeometry(.2,.2,11,8),K.std(0xc88a40),6.6,2.6,0,net);hd.rotation.z=-1.09;
  // 창호지에 비친 둥근 그림자
  const scr=K.grp(4.2,.5,-6.2);for(const x of[-2.8,2.8])K.box(.35,3.2,.35,0x4a2a14,x,-.5,0,scr);K.box(7,7,.2,0x4a2a14,0,3,0,scr);K.box(6.5,6.5,.1,new T.MeshBasicMaterial({color:0xc9a878}),0,3.25,.14,scr);
  const cut=map=>new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  // 옆으로 누운 두루마리: 왼쪽 끝에 심지 구멍이 보인다
  const rollT=K.tex(480,300,(x,w,h)=>{x.clearRect(0,0,w,h);const el=(cx,rx,ry)=>{x.beginPath();x.ellipse(cx,150,rx,ry,0,0,7)};
    x.fillStyle='#3f2a22';x.fillRect(70,15,340,270);el(410,62,135);x.fill();el(70,62,135);x.fill();
    x.strokeStyle='#d9bc8e';x.lineWidth=9;el(70,56,129);x.stroke();x.lineWidth=4;el(70,42,96);x.stroke();
    x.fillStyle='#d9bc8e';el(70,27,60);x.fill();x.fillStyle='#6a4a38';el(75,17,45);x.fill()});
  const roll=K.add(new T.PlaneGeometry(4.8,3),cut(rollT),0,8.1,.23,scr);
  // 길게 풀려 늘어진 종이: 뜯는 점선과 물결 끝
  const tailT=K.tex(180,400,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#3f2a22';x.strokeStyle='#d9bc8e';x.lineWidth=8;
    x.beginPath();x.moveTo(5,0);x.lineTo(5,372);x.bezierCurveTo(55,340,110,420,175,375);x.lineTo(175,0);x.fill();x.stroke();
    x.lineWidth=6;x.setLineDash([14,11]);for(const y of[120,215,305]){x.beginPath();x.moveTo(14,y);x.lineTo(166,y);x.stroke()}x.setLineDash([])});
  const tg=new T.PlaneGeometry(1.8,4.1);tg.translate(0,-2.05,0);
  const tail=K.add(tg,cut(tailT),.9,8.1,.26,scr);
  // 물음표
  const qT=K.tex(200,260,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='800 240px P';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=20;x.strokeStyle='#fff6e0';x.strokeText('?',100,135);x.fillStyle='#d8452f';x.fillText('?',100,135)});
  const ques=K.add(new T.PlaneGeometry(1.9,2.47),cut(qT),-1.7,5.2,.3,scr);
  // 바깥 저녁 마을
  [[-22,-32],[-11,-38],[13,-37],[23,-29],[2,-43]].forEach(([x,z],i)=>{const h=K.house({w:7,d:5,h:3.5,rh:2,wall:0xe8d8c0,roof:[0x9a4a3a,0x45607a][i%2],x,z});h.wm.emissiveIntensity=1.4});
  K.hills(14,70,90,10,22,0x4a4868);K.clouds(9,90,28,8,9,.7);
  K.round(14,i=>[(i<7?-1:1)*(15+(i%7)*3.5),-22-(i%3)*6,1.6,0],[0x3f6b4a,0x537a48]);

  const Ts=L(3)+3.3, NT=L(7)+1.2, grab=NT+1.5, rel=NT+3.6, land=rel+.5, stop=L(11)+.5;
  const fly=(a,b,u,h)=>a.clone().lerp(b,u).add(V(0,Math.sin(PI*u)*h,0));
  const orbit=(r,a,y)=>V(CX+Math.cos(a)*r,y,CZ+Math.sin(a)*r);
  const HAND=V(-8.3,4.6,-2.6),PILE=V(-2.5,5.4,-4.9),DROP=V(1.3,6.2,-2);
  const swim=t=>orbit(3.6,PI/2+(t-L(6))*.17,H+1.35+.18*Math.sin(t*2));
  // 우유팩의 자리(가운데)와 크기
  const where=t=>{
    if(t<L(1))return [V(mix(0,5.2,t/L(1)),1.45+1.9*1.25+Math.abs(Math.sin(t*9))*.1,-2),1.25,Math.sin(t*9)*.025];
    const a=L(1)+.1,b=a+1.5,c=b+.8,d=c+.8;
    if(t<b){const u=sm(a,b,t);return [fly(V(5.2,3.83,-2),HAND,u,2.2),mix(1.25,.55,u),u*PI*4]}
    if(t<c)return [HAND.clone().add(V(0,.15*Math.sin(t*8),0)),.55,0];
    if(t<d){const u=sm(c,d,t);return [fly(HAND,PILE,u,4),mix(.55,.75,u),-u*PI*2]}
    if(t<Ts-1){const j=t>L(2)&&t<X(2)?Math.abs(Math.sin((t-L(2))*5))*.5:0;return [PILE.clone().add(V(0,j,0)),.75,Math.sin(t*3)*.06]}
    if(t<Ts+.2){const u=sm(Ts-1,Ts+.2,t);return [fly(PILE,swim(Ts+.2),u,7),mix(.75,1.5,u),u*PI*2]}
    if(t<grab)return [swim(t),1.5,.18*Math.sin(t*1.3)];
    const G=swim(grab);
    if(t<rel){const u=sm(grab,grab+.8,t),v=sm(grab+.8,rel,t);const p=G.clone().add(V(0,u*4,0));return [fly(p,DROP,v,3),mix(1.5,1,v),.22*Math.sin(grab*1.3)*(1-u)]}
    if(t<land){const u=(t-rel)/.5;return [DROP.clone().lerp(V(1.3,3.35,-2),u*u),1,u*.1]}
    const x=mix(1.3,6.3,clamp((t-land)/(stop-land),0,1)),j=Math.max(0,1-(t-land)*2.5)*Math.abs(Math.sin((t-land)*14))*.5;
    return [V(x,3.35+j,-2),1,0]};

  const cam=[[0,0,6,14,0,2.8,-3],[X(0),1.5,5.5,13,.5,3,-3],[L(1)+1.6,-2,6.5,15,-2.5,3.2,-4],[L(2)+.3,-3,6.5,12.5,-4,3,-4],[X(2),-3.5,6,11,-4,3,-4],
    [L(3)+2.6,1,17,17,0,2,-11],[L(4),1,16,13,-.5,1.6,-12],[L(5)+1,-2,15,11,-.5,2,-14],[L(5)+4.5,2,13,4,1,3.6,-14],[X(6),-1,11,2,.5,4,-14],
    [L(7)+2.5,1,13,15,0,4,-12],[land,0,8,15,-2,3,-4],[L(8)+1,-4,5.8,10,-6,2.8,-4],[L(8)+3.2,-6.8,5,6,-8.2,2.4,-3.6],[X(8),-7.6,4.8,5.5,-8.3,2.4,-3.6],[L(9)+1.8,2,5.2,8,4,2.9,-2],[X(9),3,5,7,5,2.9,-2],[L(10)+.8,-2,6.5,14,-2,3.5,-3],[L(11)+.8,1,6,16,.5,3.4,-4],[DUR,1.5,5.8,14.5,1,3.6,-4]];

  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('dusk','dusk',0,70,260,30,-1,0,-8);K.hud('','',0);K.note('',0);
    // 인형
    const talk=(who)=>{for(let i=who;i<12;i+=2)if(t>L(i)&&t<X(i))return Math.abs(Math.sin((t-L(i))*6))*.28;return 0};
    const bowK=sm(L(8)+.8,L(8)+1.5,t)*(1-sm(X(8)-.2,X(8)+.5,t));
    wife.position.set(-9.8,.75+talk(0),-3.8);wife.rotation.set(0,mix(.35,-PI/2+.25,bowK),0);
    const bow=a=>sm(a,a+.45,t)*(1-sm(a+.8,a+1.3,t));
    wife.rotation.z=-.55*(bow(L(8)+2)+bow(L(8)+5.6))-.12*sm(L(8),L(8)+.3,t)*(1-sm(L(8)+1,L(8)+1.3,t));
    hus.position.set(-6.9,.75+talk(1),-3.8);hus.rotation.set(0,t>L(1)&&t<X(1)?2.5:t>L(9)&&t<X(9)?2.7:.55,0);
    // 운반 띠: 되감을 때는 거꾸로
    const belt=t<L(1)?t*1.6:t<L(1)+1.6?L(1)*1.6-(t-L(1))*7:t<stop?L(1)*1.6-11.2+(t-L(1)-1.6)*1.1:L(1)*1.6-11.2+(stop-L(1)-1.6)*1.1;
    for(let i=0;i<12;i++){O.position.set(-1.45+(((i*.78+belt)%9.36)+9.36)%9.36,1.38,-2);O.rotation.set(0,0,0);O.scale.set(1,1,1);O.updateMatrix();slats.setMatrixAt(i,O.matrix)}slats.instanceMatrix.needsUpdate=true;
    // 불
    const flare=1+.5*sm(land,land+.3,t)*(1-sm(land+.8,land+1.6,t))+.15*sm(stop,DUR,t);
    fire.forEach((f,i)=>f(t+i*1.7,9+(i==1?.6:0),.4,-2+(i-1)*1.1,(i==1?1.9:1.4)*flare,.5));
    smoke(t,11,8.4,-3,{rise:7,size:2.4,wind:2});fg.material.opacity=(.28+.06*Math.sin(t*11))*flare;fl.intensity=(17+4*Math.sin(t*13))*flare;
    // 우유팩
    const [p,s,rz]=where(t);car.position.copy(p);car.scale.setScalar(s);car.rotation.set(0,-.35+(t>Ts&&t<grab?Math.sin(t*.5)*.4:0),rz);
    const shine=sm(L(5)+3.8,L(5)+4.4,t)*(1-sm(X(6),X(6)+.5,t))+sm(L(9)+2,L(9)+2.5,t)*(1-sm(X(9),X(9)+.5,t));
    halo.position.copy(p).add(V(0,0,-1.3));halo.material.opacity=shine*(.45+.15*Math.sin(t*5));
    // 또 우유팩? 하고 떠오른 팩은 뿅 사라진다
    const gk=back(L(10)+.3,L(10)+.9,t)*(1-sm(L(11),L(11)+.4,t));ghost.visible=gk>.01;ghost.scale.setScalar(.65*Math.max(.01,gk));ghost.position.set(-7,7+.2*Math.sin(t*3),-3.5);ghost.rotation.set(0,(t-L(10))*3,0);
    // 벽이 열리고 물통
    const open=sm(L(3)+.2,L(3)+1.9,t);walls.forEach((g,i)=>g.position.x=(i?1:-1)*(8+17*open));
    const tk=back(L(3)+.6,L(3)+1.8,t);tank.visible=t>L(3);tank.scale.set(1,Math.max(.01,tk),1);
    const mush=sm(L(4)-1,L(4)+2,t);
    wat.color.set(0x4aaee0).lerp(new T.Color(0xb99a68),mush*.8);top.rotation.z=-(t-L(3))*.9;
    // 상자
    boxes.forEach((b,i)=>{const s0=Ts+i*.13,a=b.a+(t-s0)*(.55-b.r*.04),q=orbit(b.r,a,H+.15),diss=sm(L(4)-1.4+i*.2,L(4)+1+i*.28,t);
      if(t<s0-1){b.g.position.copy(b.p);b.g.rotation.set(0,b.ry,0);const j=t>L(1)+2.9&&t<L(1)+3.8?Math.sin((t-L(1)-2.9)*14)*.12*(1-(t-L(1)-2.9)):0;b.g.position.y+=Math.max(0,j)}
      else if(t<s0){const u=sm(s0-1,s0,t),to=orbit(b.r,b.a,H+.15);b.g.position.copy(fly(b.p,to,u,7+i*.3));b.g.rotation.set(u*4,b.ry,u*3)}
      else{b.g.position.copy(q);b.g.position.y-=diss*.7;b.g.rotation.set(4+.15*Math.sin(t+i),a,3+.2*Math.sin(t*1.4+i))}
      if(t>=s0)b.g.rotation.set(.18*Math.sin(t+i),a,.18*Math.cos(t*1.3+i));
      b.g.visible=diss<.97;b.g.scale.set(1+diss*.35,Math.max(.05,1-diss),1+diss*.35).multiplyScalar(Math.max(.05,1-diss*diss))});
    // 죽처럼 풀린 종이
    pd.forEach((q,i)=>{const b=boxes[q.b],start=L(4)-1.4+q.b*.2+q.d*1.6,k=sm(start,start+2.4,t),s0=Ts+q.b*.13;
      const from=orbit(b.r,b.a+(t-s0)*(.55-b.r*.04),H),to=orbit(q.r,q.a+(t-Ts)*(.6-q.r*.04),H+.02+.12*Math.sin(t*2+i));
      O.position.copy(from).lerp(to,k);O.rotation.set(i,t*.4+i,0);const z=t>start?q.s*sm(start,start+.4,t):0;O.scale.set(z*1.3,z*.45,z*1.3);O.updateMatrix();pulp.setMatrixAt(i,O.matrix)});pulp.instanceMatrix.needsUpdate=true;
    dd.forEach(([a,r,v,s],i)=>{const g=i%7,b=boxes[g],u=t-(Ts+g*.13)-(i%3)*.05,o=orbit(b.r,b.a,H);const y=H+v*u-9*u*u;const on=u>0&&y>H-.3;
      O.position.set(o.x+Math.cos(a)*r*u,on?y:0,o.z+Math.sin(a)*r*u);O.rotation.set(0,0,0);O.scale.setScalar(on?s:.001);O.updateMatrix();drops.setMatrixAt(i,O.matrix)});drops.instanceMatrix.needsUpdate=true;
    // 뜰채
    net.visible=t>NT&&t<rel+1.6;
    if(net.visible){const G=swim(grab);let q;
      if(t<grab)q=fly(V(12,13,-12),G.clone().add(V(0,-1.2,0)),sm(NT,grab,t),0);
      else if(t<rel)q=p.clone().add(V(0,-1.2*s,0));
      else q=DROP.clone().add(V(0,-1.2,0)).lerp(V(14,13,-4),sm(rel+.3,rel+1.6,t));
      net.position.copy(q);net.rotation.set(0,0,t>rel?.9*sm(rel-.1,rel+.25,t):0)}
    // 둥근 그림자
    const sk=back(L(11),L(11)+.8,t);scr.visible=t>L(11);scr.scale.set(1,Math.max(.01,sk),1);
    const tl=sm(L(11)+.6,L(11)+2.3,t);tail.scale.y=Math.max(.01,tl);tail.visible=tl>.01;tail.rotation.z=.025*Math.sin(t*2.4)*tl;
    roll.rotation.z=.04*Math.sin(t*9)*(1-tl)*sm(L(11)+.6,L(11)+.9,t);
    const qk=back(L(11)+1.5,L(11)+2.1,t);ques.visible=qk>.01;ques.scale.setScalar(Math.max(.01,qk));ques.rotation.z=.1*Math.sin(t*3.2);
    K.lab('b','종이 상자',-3.9,2,-3,sm(L(2)+.4,L(2)+.8,t)*(1-sm(L(3),L(3)+.4,t)));
  }}
export const cues=(L,X,DUR)=>[[.1,'whoosh',.25,.6,200,900],[.3,'wind',.07,4,250,.4,.6],[1.4,'thud',.15,90,.4],[L(1)+.1,'rise',.2,1.4,900,200],[L(1)+1.6,'pop',.25,420],[L(1)+2.4,'whoosh',.3,.7,300,1400],[L(1)+3.2,'thud',.25,120,.3],
  [L(2)+.4,'pop',.18,500],[L(3)+.3,'rise',.18,1.4,120,420],[L(3)+2.3,'whoosh',.3,.9,200,1200],[L(3)+3.3,'thud',.35,80,.6],[L(3)+3.5,'drip',.25,600],[L(3)+3.8,'drip',.22,480],[L(3)+4.1,'drip',.2,720],
  [L(4)+.2,'drip',.18,380],[L(4)+1.1,'drip',.15,320],[L(5)+4.2,'bell',.15,700,1.2],[L(6)+.3,'pop',.15,360],[L(6)+1.6,'drip',.18,540],
  [L(7)+1.3,'whoosh',.25,.8,300,900],[L(7)+2.7,'drip',.3,450],[L(7)+4.8,'whoosh',.2,.4,900,200],[L(7)+5.3,'thud',.4,75,.5],[L(8)+2.2,'pop',.2,440],[L(8)+5.8,'pop',.18,440],
  [L(9)+2.2,'bell',.14,520,1.4],[L(10)+.4,'pop',.25,600],[L(11),'pop',.2,300],[L(11)+.5,'rise',.15,2,200,600],[L(11)+2.3,'bell',.2,660,1.5]];
