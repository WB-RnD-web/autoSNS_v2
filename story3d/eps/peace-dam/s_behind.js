import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  K.ground(2600,['#a9b4bc','#98a4ac','#b6c0c6'],70,'#a4afb6');
  const B=c=>new T.MeshBasicMaterial({color:c,fog:false});
  const main=K.grp(0,0,0),cut=K.grp(0,0,0);
  // 산과 나무
  const mts=[];for(let i=0;i<13;i++)for(const s of[-1,1])mts.push([s*(250+R()*40),420-i*115+R()*30,140+R()*35,140+R()*110]);
  for(let i=0;i<10;i++)mts.push([-700+i*155,-1300-R()*80,170,180+R()*120]);
  const mm=[0x76969a,0x87a6a8,0x6a8a90].map(c=>new T.MeshStandardMaterial({color:c,roughness:.95,flatShading:true}));
  const cap=new T.MeshStandardMaterial({color:0xe8f0f6,roughness:.8,flatShading:true});
  mts.forEach(([x,z,r,h],i)=>{K.add(new T.ConeGeometry(r,h,9),mm[i%3],x,h/2-2,z,main);K.add(new T.ConeGeometry(r*.38,h*.38,9),cap,x,h*.81-1,z,main)});
  const tr=[];for(let i=0;i<1600;i++){const m=mts[(R()*26)|0],a=R()*Math.PI*2,f=.45+R()*.52,x=m[0]+Math.cos(a)*m[2]*f,z=m[1]+Math.sin(a)*m[2]*f;if(Math.abs(x)<90)continue;tr.push([x,Math.max(0,m[3]*(1-f)-3),z,9+R()*8])}
  K.inst(new T.ConeGeometry(.45,1,7),K.std(0x4c7a68,.95),tr.length,(o,c,i)=>{const [x,y,z,h]=tr[i];o.position.set(x,y+h/2,z);o.scale.set(h*.85,h,h*.85);c.setRGB(1,1,1)},main);
  // 댐 뒤 마른 바닥과 가는 강
  K.box(360,.4,760,K.std(0x9a7f5c,1),0,0,-455,main);
  for(let i=0;i<60;i++){const s=K.add(new T.IcosahedronGeometry(1,0),K.std(0x7d705e,1),(R()<.5?-1:1)*(20+R()*140),1,-100-R()*600,main);s.scale.set(3+R()*7,1+R()*3,3+R()*7)}
  const riv=K.std(0x3f9ad6,.3,{emissive:0x15517f,emissiveIntensity:.5});
  for(let i=0;i<44;i++){const z=-130-i*16,x=Math.sin(i*.35)*24*sm(0,8,i);K.box(13,.5,19,riv,x,.3,z,main).rotation.y=Math.atan2(x-Math.sin((i+1)*.35)*24*sm(0,8,i+1),16)}
  K.box(34,.4,640,riv,0,.2,270,main);
  // 댐: 아래 80m + 새 벽 45m
  const old=K.std(0xb4bac2,.95,{emissive:0x2c333e}),neu=K.std(0xf0e4c4,.85,{emissive:0x4a3f26});
  for(let i=0;i<16;i++){K.box(380,5,34-i*.6,i%2?old:K.std(0xa6acb4,.95,{emissive:0x272e38}),0,i*5,-60,main)}
  for(let i=0;i<13;i++)K.box(5,80,4,K.std(0x8d929a,.9,{emissive:0x1c222c}),-144+i*24,0,-43,main);
  const stubs=K.grp(0,80,-60,main);for(let i=0;i<34;i++)K.cyl(.4,.4,3+R()*5,0x7a4a2c,-165+i*10,0,(R()-.5)*14,stubs,6);
  const nw=[...Array(9)].map((_,i)=>K.box(380,5,24-i*.8,i%2?neu:K.std(0xe6d8b4,.85,{emissive:0x453a22}),0,80+i*5,-60,main));
  // 물길 네 개
  const flows=[],holes=K.grp(0,0,-78.2,main);
  [-48,-16,16,48].forEach(x=>{const c=K.add(new T.CircleGeometry(10,32),B(0x0a1420),x,11,-.2,holes);c.rotation.y=Math.PI;K.add(new T.TorusGeometry(10.6,1.6,10,32),K.std(0xe8e2d0,.6,{emissive:0x55503e}),x,11,-.6,holes);
    const len=Math.hypot(x*.7,58);const st=K.box(9,.6,len,riv,x*.65,.5,-78-29,main);st.rotation.y=Math.atan2(x*.7,58);K.box(13,6,.6,riv,x,2,-.9,holes);
    for(let i=0;i<7;i++)flows.push({x,p:i/7,m:K.add(new T.SphereGeometry(1.5,8,6),B(0xd8f2ff),0,0,0,main)})});
  // 북쪽 댐과 금
  const nd=K.grp(0,0,-950,main);K.box(330,62,52,K.std(0x9b9186,.95),0,0,0,nd);K.box(330,.5,130,riv,0,30,-90,nd);
  const crackM=B(0x16100c);const zz=[[-6,-26],[8,-16],[-5,-6],[10,4],[-2,14],[7,26]];
  for(let i=0;i<zz.length-1;i++){const [x1,z1]=zz[i],[x2,z2]=zz[i+1],len=Math.hypot(x2-x1,z2-z1);const q=K.box(3.2,1,len+2,crackM,(x1+x2)/2,62,(z1+z2)/2,nd);q.rotation.y=Math.atan2(x2-x1,z2-z1)}
  for(let i=0;i<6;i++){const q=K.box(3,13,.6,crackM,(i%2?7:-3),50-i*9.5,26.4,nd);q.rotation.z=i%2?.7:-.7}
  const ringM=new T.MeshBasicMaterial({color:0xffd23a,transparent:true,fog:false,depthWrite:false,side:T.DoubleSide});const ring=K.add(new T.RingGeometry(38,43,48),ringM,0,64,0,nd);ring.rotation.x=-Math.PI/2;
  // 밀려오는 물, 차오르는 물
  const wat=K.water(360,800,60,0x2f7fb8);main.add(wat);
  const roll=K.add(new T.CylinderGeometry(1,1,360,12),K.std(0xeaf6ff,.6,{emissive:0x44606e}),0,0,0,main);roll.rotation.z=Math.PI/2;
  const lake=new T.Mesh(new T.BoxGeometry(372,1,640),new T.MeshStandardMaterial({color:0x2a8fe8,transparent:true,opacity:.6,roughness:.2,emissive:0x0c3a70,emissiveIntensity:.5,depthWrite:false}));main.add(lake);
  // 날아오는 물통
  const tank=K.grp(0,0,0,main);const tw=K.add(new T.CylinderGeometry(24,24,1,32),new T.MeshStandardMaterial({color:0x1f7fe0,emissive:0x0a3a7a,emissiveIntensity:.6,roughness:.25}),0,0,0,tank);
  K.add(new T.CylinderGeometry(26,26,70,32,1,true),new T.MeshStandardMaterial({color:0x8cc4ec,emissive:0x16334a,roughness:.4,side:T.DoubleSide}),0,0,0,tank);
  for(const y of[-35,-12,12,35]){const r=K.add(new T.TorusGeometry(26.2,1.4,8,32),K.std(0xe9edf2,.35),0,y,0,tank);r.rotation.x=Math.PI/2}
  const stream=K.add(new T.CylinderGeometry(1,1.5,1,16),B(0x6fc4ff),0,0,0,main);
  // 공사: 크레인, 트럭, 불빛
  const cranes=[[-105,-22],[130,-28]].map(([x,z])=>{const g=K.crane({h:150});g.position.set(x,0,z);main.add(g);return g});
  const trucks=[...Array(5)].map((_,i)=>{const g=K.truck({kind:'dump',color:[0xf0a81c,0xd8452f,0x2f6fc4][i%3]});g.scale.setScalar(2.8);main.add(g);K.glow(0xfff0c0,2,4.5,1.5,0,g,.9);return g});
  const lamps=[...Array(26)].map((_,i)=>{const x=-150+i*12,y=i%2?6:42+(i%4)*9;return K.glow(0xffc672,i%2?12:8,i%2?x+(x<0?-10:10):x,y,i%2?-20+R()*40:-41,main,0)});
  // 높이 눈금
  const rul=K.grp(-78,0,-30,main);for(let i=0;i<5;i++)K.box(4,25,4,B(i%2?0xffffff:0xd8372c),0,i*25,0,rul);for(let i=1;i<=5;i++)K.box(13,1.2,3,B(0xffe04a),0,i*25-.6,0,rul);
  const t63=K.tower('63',{x:88,z:-12});main.add(t63);
  t63.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set(0xffc44a);o.material.emissive&&o.material.emissive.set(0x7a5208)}});
  const line=K.box(1,2.4,2.4,B(0xffe04a),0,0,0,main);
  // 비
  const rain=K.fall(1400,[520,300,520],new T.BoxGeometry(.35,9,.35),new T.MeshBasicMaterial({color:0xbcd4ea,transparent:true,opacity:.55}));
  // 땅속 잘라 본 모습
  const rock=K.tex(1024,256,(x,w,h)=>{x.fillStyle='#5a4432';x.fillRect(0,0,w,h);for(let j=0;j<3;j++){x.fillStyle=['#6e523a','#54453e','#3d3638'][j];x.fillRect(0,20+j*80,w,80)}for(let i=0;i<420;i++){x.fillStyle=['#8a7a68','#77675a','#9a8a74','#4a3c32'][(R()*4)|0];x.beginPath();x.ellipse(R()*w,R()*h,6+R()*22,4+R()*13,R()*3,0,7);x.fill()}});
  K.add(new T.PlaneGeometry(440,56),new T.MeshBasicMaterial({map:rock,fog:false}),0,28,0,cut);
  K.box(440,3,4,K.std(0xeef4f8,.9),0,55,0,cut);
  const sec=new T.Shape();sec.moveTo(-34,0);sec.lineTo(34,0);sec.lineTo(13,44);sec.lineTo(-7,44);
  K.add(new T.ExtrudeGeometry(sec,{depth:4,bevelEnabled:false}),K.std(0xd8d2c0,.8,{emissive:0x3a362c}),0,57,-3,cut);
  K.box(150,3.4,1,riv,100,56,-6,cut);for(let i=0;i<9;i++){const dy=1+i*4.7;K.box(67-1.091*dy,.7,.4,K.std(i>5?0xc9b98e:0x8f98a4,.9),.068*dy,57+dy,1.2,cut)}
  const cg=new T.CylinderGeometry(2,2,.6,20);const coinAt=[...Array(75)].map(()=>[(R()-.5)*150,6+R()*44,R()*6]);
  const coins=K.inst(cg,new T.MeshStandardMaterial({color:0xffd24a,emissive:0xb07800,metalness:.4,roughness:.3}),75,(o,c,i)=>{o.position.set(coinAt[i][0],coinAt[i][1],1.5);o.rotation.x=Math.PI/2;c.setRGB(1,1,1)},cut);
  const tw_=[...Array(14)].map((_,i)=>K.glow(0xffe9a0,11,coinAt[i*5][0],coinAt[i*5][1],3,cut,0));
  const dum=new T.Object3D();
  const sw=()=>L(11)-.35;
  const CAM=[[0,70,120,-500,0,35,-190],[X(0),25,105,-400,0,40,-90],[L(1)+1.7,0,600,-690,0,55,-950],[X(1)+.3,10,430,-740,0,55,-950],[L(2)+1.6,-70,130,270,0,45,-60],[X(2),-120,95,215,-10,45,-60],[X(3),40,115,290,0,75,-60],[L(4)+2,-150,105,270,-40,80,-50],[X(4),-110,130,300,-35,90,-50],[L(5)+2,30,150,510,10,115,-30],[X(5),65,155,480,10,118,-30],[L(6)+2,0,205,170,0,90,-80],[X(6)+1,0,200,-35,0,30,-330],[L(7)+.5,30,190,-110,-5,0,-350],[X(7)+.5,55,165,-125,-10,0,-320],[L(8)+2.4,65,42,-265,-5,15,-77],[X(8),-55,34,-215,0,15,-77],[L(9)+2.2,100,215,-440,0,50,-120],[X(9),65,200,-455,0,50,-120],[L(10)+2.2,165,265,-520,-10,95,-150],[DUR,50,215,-390,0,90,-90]];
  const CUT=[[L(11)-.35,-22,52,155,0,44,0],[DUR,14,42,105,4,36,0]];
  return t=>{const in_=t>=sw(),c=path(in_?CUT:CAM,t);K.cam(c.slice(0,3),c.slice(3,6),44);
    main.visible=!in_;cut.visible=in_;
    const dawn=sm(L(6),L(6)+4,t),day=sm(L(8),L(9),t);
    if(t<L(6))K.env('night','gray',.7,600,2600,330,0,0,in_?0:-80);
    else if(t<L(8))K.env('night','gold',dawn,700,2800,330,0,0,-150);
    else K.env('gold','day',day,800,3000,330,0,0,-150);
    K.film(.5*(1-sm(L(6)+.8,L(6)+3.4,t)));const wet=1-sm(L(1)-.5,L(1)+.6,t);rain(t,130,c[0],110,c[2]-60,wet);
    // 북쪽에서 온 물
    const edge=mix(-430,-80,sm(0,5.5,t)),lv=mix(9,34,sm(0,X(0),t))*(1-sm(L(1)+1.5,L(2),t));
    wat.visible=roll.visible=t<L(2)-.1&&lv>.5;wat.position.set(0,lv,edge-400);wat.up(t,.7);
    roll.position.set(0,lv,edge);roll.scale.set(6+1.5*Math.sin(t*6),1,6+1.5*Math.sin(t*6));roll.visible=wat.visible&&t<6.5;
    const pu=(t*.8)%1;ring.visible=t>L(1)+1.4&&t<L(2);ring.scale.setScalar(.8+pu*.7);ringM.opacity=1-pu;
    // 다시 공사
    const on=sm(L(2)+1,L(2)+2.5,t)*(1-sm(L(6),L(6)+2,t));lamps.forEach((g,i)=>g.material.opacity=.9*clamp(on*26-i,0,1));
    cranes.forEach((g,i)=>{const a=back(L(2)+1.6+i*.4,L(2)+2.6+i*.4,t)*(1-sm(L(5)-.5,L(5)+.3,t));g.visible=a>.01;g.scale.set(1,Math.max(.01,a),1);g.top.rotation.y=(i?2.4:.5)+.7*Math.sin(t*.6+i*2)});
    trucks.forEach((g,i)=>{const k=sm(L(2)+1.4+i*.35,L(2)+4.5+i*.35,t);g.visible=k>0&&t<L(5)-.3;g.position.set(mix(i%2?-330:330,-60+i*30,k),1,-6+(i%2)*24);g.rotation.y=i%2?0:Math.PI});
    let up=0;nw.forEach((g,i)=>{const a=L(3)+.1+i*((X(3)-L(3))/9),k=sm(a,a+.4,t);g.visible=t>a;g.position.y=80+i*5+(1-k)*2;g.scale.x=Math.max(.01,k);up+=5*k});
    stubs.visible=t<L(3)+.1;
    const rk=back(L(4)+.3,L(4)+1.4,t)*(1-sm(L(6),L(6)+1,t));rul.visible=rk>.01;rul.scale.set(1,Math.max(.01,rk),1);
    const tk=sm(L(5),L(5)+1.8,t)*(1-sm(L(6),L(6)+1.4,t));t63.visible=tk>.001;t63.position.y=-260*(1-tk);
    const ln=sm(L(5)+1.9,L(5)+3,t)*(1-sm(L(6)-.2,L(6)+.3,t));line.visible=ln>.01;const x1=mix(-78,88,ln);line.scale.x=Math.max(.01,x1+78);line.position.set((x1-78)/2,123.8,-10);
    holes.visible=t>L(6);
    // 물길
    flows.forEach(f=>{const u=(t*.45+f.p)%1,a=clamp(u/.8,0,1);f.m.visible=t>L(7)-1&&t<L(9)+1.5;f.m.position.set(mix(f.x*.3,f.x,a)+Math.sin(u*20)*1.5,mix(2,6,a),mix(-150,-79,u))});
    // 차올랐다 빠지고, 다시 물통으로 채운다
    const h1=62*sm(L(9)+.4,L(9)+2.6,t)*(1-sm(L(9)+3.8,X(9)+.6,t)),h2=116*sm(L(10)+1.6,X(10)+.5,t),h=Math.max(h1,h2);
    lake.visible=h>.5;lake.scale.y=Math.max(.5,h*(1+.006*Math.sin(t*3)));lake.position.set(0,h/2,-398);
    const fly=sm(L(10)-.6,L(10)+1.2,t),tip=sm(L(10)+1,L(10)+1.8,t),leave=sm(X(10)+.6,X(10)+1.6,t);
    tank.visible=t>L(10)-.6&&leave<.99;const tx=mix(-520,-70,fly),ty=mix(320,168,fly)+leave*260;tank.position.set(tx,ty,-210);tank.rotation.z=-2*tip*(1-leave);
    const remain=1-sm(L(10)+1.6,X(10)+.5,t);tw.scale.y=Math.max(.5,68*remain);tw.position.y=-34+tw.scale.y/2;
    const pour=tip>.7&&remain>.02;stream.visible=pour;const sx=tx+36,sy=ty-6,len=Math.max(1,sy-h);stream.position.set(sx,h+len/2,-210);stream.scale.set(6+Math.sin(t*14),len,6+Math.sin(t*14));
    // 동전
    if(in_){coinAt.forEach((p,i)=>{dum.position.set(p[0],p[1],1.5+p[2]*.2);dum.rotation.set(Math.PI/2,0,.6*Math.sin(t*2+i));dum.scale.setScalar(Math.max(.01,back(L(11)+.2+(i%25)*.07,L(11)+.7+(i%25)*.07,t)));dum.updateMatrix();coins.setMatrixAt(i,dum.matrix)});coins.instanceMatrix.needsUpdate=true}
    tw_.forEach((g,i)=>g.material.opacity=sm(L(11)+1,L(11)+1.6,t)*Math.pow(.5+.5*Math.sin(t*3+i*1.9),3));
    // 글자
    const h0=sm(L(0)+3,L(0)+3.5,t)*(1-sm(L(1)-.3,L(1),t)),h3=sm(L(3),L(3)+.4,t)*(1-sm(L(6),L(6)+.5,t));
    if(t<L(2))K.hud('3억 톤 넘게','북쪽에서 내려온 물',h0);else K.hud(Math.round(80+up)+'m','댐 높이',h3);
    K.note(t<L(1)?'2002년 1월':'위성에서 본 금강산댐',t<L(1)?sm(.5,1,t):sm(L(1)+1,L(1)+1.5,t)*(1-sm(X(1),L(2),t)));
    K.lab('c','금이 간 자국',0,66,-945,sm(L(1)+2,L(1)+2.4,t)*(1-sm(X(1),X(1)+.4,t)));
    K.lab('n','새로 올린 45m',60,108,-48,sm(X(3),X(3)+.4,t)*(1-sm(L(4)-.3,L(4),t)));
    K.lab('r','125m',-78,134,-30,sm(L(4)+1.4,L(4)+1.9,t)*(1-sm(L(6),L(6)+.5,t)));
    K.lab('h','63빌딩 절반',88,125,6,sm(L(5)+2.8,L(5)+3.3,t)*(1-sm(L(6)-.3,L(6),t)));
    K.lab('p','평화의 댐',0,104,0,sm(L(11)+.3,L(11)+.8,t));K.lab('q','물길 4개',0,28,-80,sm(L(8)+2,L(8)+2.5,t)*(1-sm(X(8),X(8)+.4,t)))}}
export const cues=(L,X,DUR)=>[[0,'wind',.09,L(2),250,.5,1],[.1,'whoosh',.35,4,90,500],[L(0)+4.5,'thud',.3,60,.8],[L(1),'whoosh',.25,1.6,200,1200],[L(1)+1.8,'beep',.14,900],[L(1)+2.4,'beep',.14,900],[L(2)+1.4,'clang',.2],[L(2)+2.2,'horn',.16,200,.8],...[...Array(9)].map((_,i)=>[L(3)+.3+i*((X(3)-L(3))/9),'thud',.18,80+i*8,.3]),[L(4)+.4,'rise',.16,1.2,200,600],[L(4)+1.5,'bell',.14,660,1],[L(5),'rise',.2,1.8,60,260],[L(5)+2,'whoosh',.15,1,400,900],[L(6)+1,'bell',.14,520,2],[L(7),'wind',.08,4,500,.8,1],...[...Array(8)].map((_,i)=>[L(8)+1+i*.7,'drip',.14,500+(i%3)*80]),[L(9)+.4,'rise',.14,2.2,100,300],[L(9)+3.8,'whoosh',.18,2,600,120],[L(10),'whoosh',.2,1.4,150,600],[L(10)+1.6,'whoosh',.3,X(10)-L(10)-1,100,400],[X(10)+.5,'thud',.3,60,.8],...[...Array(8)].map((_,i)=>[L(11)+.3+i*.35,'coin',.12])];
