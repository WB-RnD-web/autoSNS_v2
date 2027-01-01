import {sm,mix,path,key,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const V=a=>new T.Vector3(...a);
  const show=(g,k,s=1)=>{g.visible=k>.01;g.scale.setScalar(s*Math.max(.01,k))};
  const basic=(c,o={})=>new T.MeshBasicMaterial({color:c,...o});

  // 우주
  const stars=K.inst(new T.SphereGeometry(2.2,6,4),basic(0xffffff,{fog:false}),700,(o,c)=>{const v=new T.Vector3(R()-.5,R()-.5,R()-.5).normalize().multiplyScalar(1700);o.position.copy(v);o.scale.setScalar(.4+R()*1.1);c.setRGB(.8+R()*.2,.85,1)});
  const sun=new T.DirectionalLight(0xffffff,0);sun.position.set(20,30,60);S.add(sun);
  const hemi=new T.HemisphereLight(0xcfe4ff,0x35507a,0);S.add(hemi);
  const RR=20,g=K.globe(RR,{hl:{'South Korea':'#ffb12e'}});
  const halo=K.glow(0x4a9cff,66,0,0,-14,S,.45);
  const P=(la,lo,h=0)=>V(g.at(la,lo,0)).normalize().multiplyScalar(RR+h);
  // 붉은 네모 (남위5~북위5, 서경170~120 = 동경190~240)
  const pos=[],idx=[],NX=40,NY=8;
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)pos.push(...P(-5+10*j/NY,190+50*i/NX,.25).toArray());
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i;idx.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}
  const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(pos,3));bg.setIndex(idx);
  const boxM=basic(0xff3b22,{transparent:true,side:T.DoubleSide,depthWrite:false}),patch=new T.Mesh(bg,boxM);g.add(patch);
  const edge=[];for(let i=0;i<=20;i++)edge.push(P(-5,190+i*2.5,.4));for(let i=1;i<=4;i++)edge.push(P(-5+i*2.5,240,.4));for(let i=1;i<=20;i++)edge.push(P(5,240-i*2.5,.4));for(let i=1;i<4;i++)edge.push(P(5-i*2.5,190,.4));
  const frame=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(edge,true),160,.17,6,true),basic(0xffe27a));g.add(frame);
  const boxGlow=[0,1,2].map(i=>K.glow(0xff5a2a,11,...P(0,198+i*17,1).toArray(),g,0));
  // 남한 조각 60개
  const KR=[[126.2,37.7],[127,38.3],[128.4,38.6],[129.4,37],[129.5,35.6],[129,35.1],[127.7,34.6],[126.4,34.4],[126.7,35.7],[126.2,36.7],[126.9,37]];
  const tileM=basic(0xffe832,{side:T.DoubleSide});
  const tiles=[...Array(60)].map((_,n)=>{const i=n%15,j=n/15|0,la=3.75-j*2.5,lo=190+1.67+i*3.333,c=P(la,lo,.55);
    const sg=new T.ShapeGeometry(new T.Shape(KR.map(p=>new T.Vector2((p[0]-127.8)*.72,(p[1]-36.5)*.47)))),a=sg.attributes.position;
    for(let k=0;k<a.count;k++){const v=P(la+a.getY(k),lo+a.getX(k),.55).sub(c);a.setXYZ(k,v.x,v.y,v.z)}
    const m=new T.Mesh(sg,tileM);m.position.copy(c);g.add(m);return{m,c,i,j}});
  // 한반도의 작은 집
  const hn=P(36.8,127.8,.1),home=K.grp(hn.x,hn.y,hn.z,g);home.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),hn.clone().normalize());
  K.box(1.5,1.1,1.3,K.std(0xfff1d8,.7,{emissive:0x806a48}),0,0,0,home);
  const roof=K.add(new T.ConeGeometry(1.35,.9,4),K.std(0xd8452f,.7,{emissive:0x501008}),0,1.55,0,home);roof.rotation.y=Math.PI/4;
  K.box(.5,.5,.1,basic(0xffd45a),0,.3,.68,home);const hg=K.glow(0xffc44a,8,0,1,0,home,0);
  // 온도계
  const th=K.grp(26,-10,8);const H=v=>v/35*20;
  K.cyl(1.25,1.25,22,new T.MeshStandardMaterial({color:0xeaf6ff,transparent:true,opacity:.35,depthWrite:false}),0,0,0,th,20);
  K.add(new T.SphereGeometry(2.3,24,16),basic(0xf0342a),0,0,0,th);
  const col=K.cyl(.75,.75,1,basic(0xf0342a),0,0,0,th,16);
  for(let v=5;v<=35;v+=5)K.box(.9,.14,.2,basic(0xffffff),1.7,H(v),0,th);
  const usual=K.box(4.6,.3,.3,basic(0x7fd4ff),0,H(26.4),1.3,th);
  // 김
  const steam=[0,1,2].map(()=>K.smoke(12,{color:0xffffff}));
  // 기록 막대
  const bars=[[-11,14,0xff3a26],[0,11,0xff8a3a],[11,9.6,0xffb45a]].map(([x,h,c])=>{const q=K.grp(x,-10,27);K.cyl(2.5,2.5,.6,0xdfe8f2,0,0,0,q,24);const b=K.cyl(1.8,1.8,1,K.std(c,.35,{emissive:c,emissiveIntensity:.45}),0,.6,0,q,24);const cap=K.add(new T.SphereGeometry(1.8,24,12,0,7,0,Math.PI/2),K.std(c,.35,{emissive:c,emissiveIntensity:.6}),0,0,0,q);return{q,b,cap,h}});
  const sh=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.8:1.9;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
  const star=K.add(new T.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false}),basic(0xffe04a),-11,8,27);
  // 달력 네 장과 팻말 (카메라 앞에 붙인다)
  const flat=(w,h,pw,ph,draw)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),basic(0xffffff,{map:K.tex(pw,ph,draw),fog:false,toneMapped:false,depthTest:false,depthWrite:false,transparent:true}));m.renderOrder=20;S.add(m);return m};
  const months=['12월','1월','2월','3월'].map((n,i)=>flat(11,10,440,400,(x,w,h)=>{const last=i==3;x.fillStyle='#14203a';x.fillRect(0,0,w,h);x.fillStyle=last?'#d8261a':'#ffffff';x.fillRect(12,12,w-24,h-24);x.fillStyle=last?'#8a120a':'#d8261a';x.fillRect(12,12,w-24,104);
    x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffffff';x.font='800 72px P';x.fillText(i?'2027년':'2026년',w/2,68);x.fillStyle=last?'#ffffff':'#111111';x.font='800 170px P';x.fillText(n,w/2,258)}));
  const banner=flat(30,5,960,160,(x,w,h)=>{x.fillStyle='#0a1024';x.fillRect(0,0,w,h);x.strokeStyle='#ffd23a';x.lineWidth=10;x.strokeRect(5,5,w-10,h-10);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffe14a';x.font='800 108px P';x.fillText('2027년 3월까지',w/2,h/2+4)});
  // 흘러올까? 점선
  const dots=[...Array(16)].map((_,i)=>{const k=(i+1)/18,p=P(mix(2,34,k)+Math.sin(k*Math.PI)*6,mix(200,130,k),.8);return K.add(new T.SphereGeometry(.45,10,8),basic(0xffd23a),p.x,p.y,p.z,g)});

  // 목욕통 (x=-600)
  const BX=-600;
  const tile=K.tex(256,256,(x,w,h)=>{x.fillStyle='#bfe0e6';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=8;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke()}},8,4);
  K.box(120,1,70,K.std(0xb98a5a,.8),BX,-1,0);K.box(120,50,1,new T.MeshStandardMaterial({map:tile,roughness:.6}),BX,0,-18);
  K.inst(new T.BoxGeometry(2.15,7,.8),K.std(0xffffff,.7),24,(o,c,i)=>{const a=i/24*Math.PI*2;o.position.set(BX+Math.sin(a)*8,3.5,Math.cos(a)*8);o.rotation.y=a;c.set(i%2?0xc88a48:0xb5763a)});
  for(const y of[1.4,5.6]){const r=K.add(new T.TorusGeometry(8.45,.25,8,64),K.std(0x6a6f7a,.4,{metalness:.6}),BX,y,0);r.rotation.x=Math.PI/2}
  const bw=K.add(new T.CircleGeometry(7.8,48),K.std(0x6fc4d8,.15,{emissive:0x1a5a6a}),BX,5.8,0);bw.rotation.x=-Math.PI/2;
  K.box(5,5.5,5,K.std(0x9a6a3c,.8),BX-12.5,0,2);
  const doll=K.doll({color:0x3f77c9,k:3.6});
  const ripple=K.add(new T.TorusGeometry(1,.12,6,40),basic(0xffffff,{transparent:true}),BX-4,5.9,1);ripple.rotation.x=Math.PI/2;
  const hot=K.glow(0xff4a2a,12,BX-5,9,2,S,0);
  const bsm=[0,1,2].map(()=>K.smoke(12,{color:0xffffff}));
  const duck=K.grp(BX+3,6,2);K.add(new T.SphereGeometry(1.2,16,12),K.std(0xffd23a),0,.5,0,duck);K.add(new T.SphereGeometry(.75,16,12),K.std(0xffd23a),.8,1.8,0,duck);const bk=K.add(new T.ConeGeometry(.3,.8,8),K.std(0xff8a1a),1.7,1.7,0,duck);bk.rotation.z=-Math.PI/2;

  // 바다 단면 (x=600)
  const OX=600;
  const face=K.tex(1024,384,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#48c4e8');q.addColorStop(.45,'#1c78b8');q.addColorStop(1,'#0a2550');x.fillStyle=q;x.fillRect(0,0,w,h);
    const blob=(cx,cy,rx,ry,c)=>{x.save();x.translate(cx,cy);x.scale(rx,ry);const gr=x.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,c);gr.addColorStop(.6,c);gr.addColorStop(1,'rgba(255,190,60,0)');x.fillStyle=gr;x.beginPath();x.arc(0,0,1,0,7);x.fill();x.restore()};
    blob(560,190,480,55,'rgba(255,190,70,.55)');blob(790,256,260,110,'rgba(255,170,40,.9)')});
  K.box(80,30,15,K.std(0x1668a0,.5,{emissive:0x0a3050}),OX,-30,-7.6);
  K.add(new T.PlaneGeometry(80,30),basic(0xffffff,{map:face}),OX,-15,0);
  K.box(80,3,15,K.std(0xd9b878,.9),OX,-33.05,-7.6);
  const w1=K.water(80,15,40,0x2f9fd0);w1.position.set(OX,.3,-7.6);
  const slab=K.grp(OX,0,0);K.box(80,33,15,K.std(0x2388c0,.4,{emissive:0x0c3a58}),0,-33,7.6,slab);const w2=K.water(80,15,40,0x2f9fd0);w2.position.set(0,.3,7.6);slab.add(w2);
  // 식칼
  const knife=K.grp(OX+24,12,.5),kn=K.grp(-24,-4,0,knife);
  const ks=new T.Shape();ks.moveTo(-30,3);ks.quadraticCurveTo(-10,11,18,10);ks.lineTo(18,-3);ks.quadraticCurveTo(-14,-5,-30,3);
  K.add(new T.ExtrudeGeometry(ks,{depth:1,bevelEnabled:false}),K.std(0xdfe8f0,.25,{metalness:.35,emissive:0x6a7484}),0,0,-.5,kn);
  K.add(new T.TubeGeometry(new T.QuadraticBezierCurve3(V([18,-3,.6]),V([-14,-5,.6]),V([-30,3,.6])),40,.35,6),basic(0xffffff),0,0,0,kn);
  K.box(2,10,2.2,K.std(0x8a929e,.3,{metalness:.6,emissive:0x333940}),19,0,0,kn);
  K.rbox(17,6.4,2.6,1.2,K.std(0x6a3818,.6,{emissive:0x2a1408}),28.4,2,0,kn);
  for(const x of[24,29,34])K.add(new T.SphereGeometry(.8,12,8),basic(0xffd98a),x,5.2,1.4,kn);
  // 칼자국과 물보라
  const cutLine=K.box(1,.5,.7,basic(0xffffff),OX,1,0);
  const sides=[-40.3,40.3].map(x=>K.box(.5,1,.7,basic(0xffffff),OX+x,0,0));
  const drops=K.inst(new T.SphereGeometry(.55,8,6),basic(0xe8fbff),90,()=>{});
  const dv=[...Array(90)].map(()=>[(R()-.5)*66,(R()-.5)*10,10+R()*18,(R()-.5)*10,.5+R()]);
  const dm=new T.Object3D();
  const blobs=[[3.6,0xff2a14,1],[5.6,0xff5a1a,.45],[7.8,0xff8a2a,.22]].map(([r,c,o])=>K.add(new T.SphereGeometry(r,32,20),basic(c,{transparent:true,opacity:o,depthWrite:false}),OX+23,-20,1));
  const bglow=K.glow(0xff6a2a,30,OX+23,-20,4,S,0);
  const surf=K.box(26,.3,13,basic(0xff5a3a,{transparent:true,opacity:.85}),OX+23,.9,-7);
  const apt=K.apt({w:18,d:8,floors:33});apt.position.set(OX+7,0,3);apt.rotation.x=Math.PI;apt.light(1);
  const depth=[...Array(14)].map((_,i)=>K.box(1,.28,.2,basic(0xffe25a),OX+9+i*1.6,-20.1,5.5));
  const fish=K.fish(40,{color:0xffd27a,size:1});
  K.inst(new T.SphereGeometry(1,12,8),K.std(0xffffff,1,{emissive:0x667788}),90,(o,c,i)=>{const n=i/6|0;o.position.set(OX-170+n*25+(i%6)*4,-45+(n*37%70)+(i%3)*1.5,-80-(n%3)*20);o.scale.set(6,3+R()*2,4)});

  const camA=[[0,0,12,72,0,-2,0],[L(0)+2.8,0,7,56,0,-3,0],[L(1),-4,4,42,0,-3.5,0],[X(1),4,3,40,0,-3.5,0],[L(2)+1.2,10,4,70,8,-2,0],[X(2),14,1,64,10,-1,0],[L(3)+1.5,0,8,84,0,-3,0],[L(3)+5,-10,10,62,-7,0,0],[L(4),-15,13,52,-10,3,0]];
  const camB=[[L(5)-.4,8,3,50,0,-3,0],[X(5),-6,7,62,0,-3,0],[L(6)+1.2,0,5,86,0,-2,0],[X(6),-12,3,76,0,-1,4],[L(7),-7,2,72,0,-1,6]];
  const camO=[[L(7)-.1,OX+16,24,102,OX,-2,0],[L(7)+2.3,OX+8,17,94,OX,-3,0],[X(7),OX-4,0,68,OX+4,-13,0],[L(8)+3,OX+14,-12,50,OX+13,-15,0],[L(9)+2,OX+30,-13,34,OX+19,-16,0],[L(9)+4.6,OX+6,5,62,OX+16,-11,0],[L(10),OX+2,8,66,OX+14,-11,0]];
  const camD=[[L(10)-.4,8,14,64,0,-2,0],[L(11),0,4,72,0,-3,0],[DUR,-10,8,78,0,-2,0]];
  const camBath=[[L(4)-.4,BX+10,19,40,BX-2,5,0],[L(4)+4,BX-2,14,32,BX-4,6,0],[L(5),BX-8,15,35,BX-4,6,0]];

  return t=>{
    const bath=t>=L(4)-.4&&t<L(5)-.4,ocean=t>=L(7)-.1&&t<L(10)-.4,space=!bath&&!ocean,end=t>=L(10)-.4,barsOn=t>=L(6)-.4&&t<L(7)-.1;
    const cam=bath?camBath:ocean?camO:end?camD:t<L(4)-.4?camA:camB,c=path(cam,t);
    K.cam(c.slice(0,3),c.slice(3,6),44);
    if(space)K.env('night','night',0,600,4000,40);else if(bath)K.env('gold','gold',0,200,900,30,BX,0,0);else K.env('day','day',0,300,1500,60,OX,0,0);
    stars.visible=space;halo.visible=space;sun.intensity=space?1.5:0;hemi.intensity=space?.9:0;g.visible=space;
    // 지구본 돌리기
    let lat=key([[0,34],[.3,34],[2.8,6],[L(3),6],[L(3)+3,20]],t),lon=key([[0,120],[.3,127],[2.8,215],[L(3),215],[L(3)+3,170],[L(4),164]],t);
    if(t>=L(5)-.4){lat=8;lon=206+(t-L(5))*.25}
    if(end){lat=18;lon=mix(186,171,sm(L(10),L(11),t))}
    g.face(lat,lon,0);g.updateMatrixWorld(true);
    const on=sm(2.7,3.4,t),flash=t>L(5)&&t<X(5)?.5+.5*Math.sin((t-L(5))*5):0;
    patch.visible=frame.visible=on>.01;boxM.opacity=on*(.82+.15*Math.sin(t*3));
    boxGlow.forEach((q,i)=>q.material.opacity=on*(.25+.12*Math.sin(t*3+i)+.45*flash)*(1-.7*sm(L(1),L(1)+.5,t)*(1-sm(X(1),X(1)+.5,t))));
    tiles.forEach(q=>{const a=L(1)+.4+q.i*.2+q.j*.08;show(q.m,back(a,a+.4,t)*(1-sm(L(2)+1,L(2)+2,t)));q.m.position.copy(q.c).multiplyScalar(1+.08*(1-sm(a,a+.4,t)))});
    [0,1,2].forEach(i=>{const p=P(0,198+i*17,1).applyMatrix4(g.matrixWorld);steam[i](t+i*1.7,p.x,p.y,p.z,{rise:7,size:2.4,spread:1.5,a:space?.5*on*(t<L(1)||t>X(1)?1:.2):0})});
    const hk=back(L(3)+4.2,L(3)+4.9,t);show(home,end?1:t>L(3)+4.2&&t<L(4)?hk:0,1.1);hg.material.opacity=.95*sm(L(3)+4.5,L(3)+5,t)*(.85+.15*Math.sin(t*4));
    // 온도계
    const tk=space&&t<L(3)?back(L(2)-.2,L(2)+.6,t)*(1-sm(L(3)-.5,L(3),t)):0;show(th,tk,1.25);
    const deg=mix(3,30,sm(L(2)+1,L(2)+4,t));col.scale.y=H(deg);col.position.y=H(deg)/2;show(usual,back(L(2)+4.6,L(2)+5.2,t));
    // 막대
    bars.forEach((b,i)=>{const a=L(6)+[1.2,6.2,3.4][i],k=barsOn?back(a,a+1,t):0,h=Math.max(.05,b.h*k);b.q.visible=barsOn&&t>a-.6;b.b.scale.y=h;b.b.position.y=.6+h/2;b.cap.position.y=.6+h});
    const sk=barsOn?back(L(6)+2.3,L(6)+2.9,t):0;show(star,sk);star.position.y=7.2+.4*Math.sin(t*4);star.rotation.y=Math.sin(t*2)*.5;
    // 달력과 팻말
    C.updateMatrixWorld(true);
    const stick=(m,x,y)=>{m.position.set(x,y,-40).applyQuaternion(C.quaternion).add(C.position);m.quaternion.copy(C.quaternion)};
    const out=1-sm(L(11)-.4,L(11),t),cal=end&&t<L(11);
    months.forEach((s,i)=>{const a=L(10)+.3+i*.75;stick(s,-18.9+i*12.6,4.6);show(s,cal?back(a,a+.4,t)*out:0)});
    stick(banner,0,12.6);show(banner,cal?back(L(10),L(10)+.4,t)*out:0);
    dots.forEach((m,i)=>{const a=L(11)+.4+i*.17;show(m,end?back(a,a+.3,t):0,1+.35*Math.max(0,Math.sin(t*7-i*.7)))});
    // 목욕통
    const u=t-L(4),dip=sm(2.2,3.2,u),dn=sm(3.6,4.5,u),jump=sm(5,5.45,u),hop=Math.sin(Math.PI*clamp((u-5)/1,0,1));
    const over=dip*(1-jump);
    doll.position.set(BX+mix(-12.5,-4,over),mix(5.5,8,over)-dn*(1-jump)*4+hop*8,mix(2,1,over)+Math.sin(u*2)*.05);
    doll.rotation.z=hop*.5+(u>5.9?Math.sin(u*18)*.06:0);
    const rk=clamp((u-4.2)/1.2,0,1);ripple.visible=rk>0&&rk<1;ripple.scale.setScalar(1+rk*5);ripple.material.opacity=1-rk;
    hot.material.opacity=.9*sm(4.8,5,u)*(1-sm(6,6.8,u));duck.position.y=5.6+.25*Math.sin(t*2.5)+hop*1.5;duck.rotation.y=2.4+Math.sin(t)*.3;
    bsm.forEach((s,i)=>s(t+i*2,BX-4+i*4.5,6.2,-2,{rise:10,size:2.6,spread:1.5,a:bath?.45:0}));
    // 바다 단면: 내리치고 앞쪽이 떨어져 나간다
    w1.up(t,.35);w2.up(t,.35);
    const hit=L(7)+2.1,chop=Math.pow(clamp((t-L(7)-1.75)/.35,0,1),2),lift=sm(L(7)+2.8,L(7)+3.7,t),drop=sm(L(7)+2.5,L(7)+4.4,t);
    const enter=sm(L(7)+.1,L(7)+.9,t),wind=sm(L(7)+1.2,L(7)+1.7,t);
    knife.visible=ocean&&enter>0&&lift<.99;
    knife.position.set(OX+24,mix(mix(40,13,enter)+wind*2,3.6,chop)+lift*50,.5);
    knife.rotation.z=mix(-.24-.08*wind,0,chop);
    const grow=sm(hit,hit+.3,t),fade=1-sm(L(7)+4.4,L(7)+5.2,t);
    cutLine.visible=ocean&&grow>0&&fade>0;cutLine.scale.x=Math.max(.01,80*grow*fade);
    const deep=sm(hit,hit+.5,t);sides.forEach(q=>{q.visible=ocean&&deep>0&&fade>0;q.scale.y=Math.max(.01,31*deep);q.position.y=-31*deep/2});
    const su=t-hit;
    drops.visible=ocean&&su>0&&su<1.5;
    dv.forEach((d,i)=>{const v=Math.max(0,su);dm.position.set(OX+d[0]+d[1]*v,.8+d[2]*v-15*v*v,d[3]*v);dm.scale.setScalar(d[4]*Math.max(.01,1-v/1.5));dm.updateMatrix();drops.setMatrixAt(i,dm.matrix)});
    drops.instanceMatrix.needsUpdate=true;
    if(ocean&&su>0&&su<.5)C.position.y+=Math.sin(su*55)*1.1*(1-su/.5);
    slab.position.set(OX,-drop*drop*110,drop*6);slab.rotation.x=drop*.5;slab.visible=drop<.99;
    const ag=sm(L(8)+1.6,L(8)+3.6,t);apt.visible=ag>.01;apt.scale.set(.3,.2*Math.max(.01,ag),.3);
    depth.forEach((d,i)=>d.visible=t>L(8)+3.4+i*.08);
    const bk2=back(L(8)+3.8,L(8)+4.8,t),beat=1+.07*Math.sin(t*4)+.12*sm(L(9),L(9)+1,t);
    blobs.forEach(m=>{show(m,bk2,beat);m.scale.x*=1.35;m.scale.y*=.8;m.scale.z*=.35});
    bglow.material.opacity=ocean?bk2*(.35+.3*sm(L(9),L(9)+1,t)+.1*Math.sin(t*4)):0;
    surf.visible=ocean&&t>L(9)+3.8;
    fish(t,OX-20,-13,5,8,4);
    // 글자
    const win2=(a,b)=>sm(a,a+.4,t)*(1-sm(b-.4,b,t));
    const at=(la,lo,h)=>P(la,lo,h).applyMatrix4(g.matrixWorld).toArray();
    K.lab('p','태평양 한가운데',...at(9,215,1),win2(3.2,L(1)));
    K.lab('k','남한 60개',...at(9,215,1),win2(L(1)+3,L(2)));
    K.lab('t','30도',26,-10+H(30)*1.25+2,9,win2(L(2)+3.8,L(3)-.2));
    K.lab('u','평소보다 +3.6도',26,-10+H(13)*1.25,10,win2(L(2)+5,L(3)-.2));
    K.lab('h','우리 집',...at(42,127.8,3),win2(L(3)+4.8,L(4)-.4));
    K.lab('o','앗 뜨거!',BX-4,19,2,bath?win2(L(4)+5.1,L(5)-.4):0);
    K.lab('e','엘니뇨',...at(10,215,1.5),win2(L(5)+.8,L(6)-.4));
    K.lab('y1','2026년',-11,10.1,27,barsOn?sm(L(6)+2,L(6)+2.4,t):0);
    K.lab('y2','1997년',0,3.4,27,barsOn?sm(L(6)+7,L(6)+7.4,t):0);
    K.lab('y3','2015년',11,-1,29,barsOn?sm(L(6)+4.2,L(6)+4.6,t):0);
    K.lab('d','아파트 33층 = 100m',OX+4,-18,6,ocean?win2(L(8)+3.8,L(10)-.4):0);
    K.lab('b','물속 +10도',OX+24,-14,5,ocean?win2(L(9)+1.2,L(10)-.4):0);
    K.lab('s','물 위 +3.6도',OX+23,2,0,ocean?win2(L(9)+4,L(10)-.4):0);
    K.lab('kr','한반도',...at(44,127,2),end?sm(L(11),L(11)+.4,t):0);
    K.lab('q','여기까지 올까?',...at(31,165,3),end?sm(L(11)+2.2,L(11)+2.6,t):0);
    K.hud('','',0);K.note('',0);
  }}
export const cues=(L,X,DUR)=>[[.2,'whoosh',.3,2.4,200,1200],[2.9,'thud',.3,80,.6],[3,'rise',.15,2,200,600],
  ...[...Array(15)].map((_,i)=>[L(1)+.5+i*.2,'tick',.14,500+i*40]),
  [L(2),'pop',.25,400],[L(2)+1,'rise',.18,3,250,900],[L(2)+4.7,'bell',.14,700,.8],
  [L(3)+4.3,'pop',.25,620],[L(3)+4.6,'bell',.14,880,1.2],
  [L(4)+4.3,'drip',.3,500],[L(4)+5,'pop',.4,800],[L(4)+5.1,'whoosh',.2,.5,400,1600],
  [L(5)+.8,'bell',.15,520,1],
  [L(6)+1.2,'thud',.25,120,.3],[L(6)+2.3,'bell',.2,1040,1],[L(6)+3.4,'thud',.2,140,.3],[L(6)+6.2,'thud',.2,130,.3],
  [L(7)+1.7,'whoosh',.35,.4,600,2400],[L(7)+2.1,'thud',.45,80,.5],[L(7)+2.1,'clang',.16],[L(7)+2.6,'whoosh',.25,1.6,900,150],
  [L(8)+1.6,'rise',.14,2,500,150],[L(8)+3.9,'thud',.35,60,.8],[L(9)+1.2,'bell',.18,440,1.4],[L(9)+4,'pop',.2,500],
  ...[0,1,2,3].map(i=>[L(10)+.3+i*.75,'pop',.22,380+i*80]),
  ...[...Array(8)].map((_,i)=>[L(11)+.4+i*.34,'drip',.16,400+i*60])];
