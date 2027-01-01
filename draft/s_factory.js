import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const st=K.stage('city',{sky:'night',road:false,cars:false,open:30});
  const P=L(0)+4.5,P2=L(2)+1.9,WIG=L(7)+.1;
  const glowM=(c,e=.35,r=.7)=>K.std(c,r,{emissive:c,emissiveIntensity:e});
  const wood=glowM(0xc98f55,.18),dark=glowM(0x6b4630,.15),metal=K.std(0x9aa7b4,.35,{metalness:.5});
  // 공장 바닥과 벽
  const plank=K.tex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=['#a97448','#b98252','#9d6a41'][i%3];x.fillRect(0,i*32,w,30);x.fillStyle='#6f4a2e';x.fillRect(0,i*32+30,w,2);x.fillRect((i*97)%w,i*32,3,30)}},5,3);
  K.box(44,.4,20,K.std(0xffffff,.8,{map:plank}),1,-.25,-1.5);
  const brick=glowM(0xa4553f,.16),inner=glowM(0x5d8288,.12);
  K.box(44,12,.8,inner,1,0,-11.6);K.box(.8,4,20,inner,-21,0,-1.5);K.box(.8,4,20,inner,23,0,-1.5);K.box(44,1,.6,inner,1,0,8.6);
  const win=glowM(0xffd676,.9);
  const window_=(x,y,z,w,h)=>{K.box(w,h,.12,win,x,y,z);K.box(.16,h,.16,dark,x,y,z+.03);K.box(w,.16,.16,dark,x,y+h/2,z+.03)};
  for(const x of[-17,-11,-5,1,17,21])window_(x,6.2,-11.15,3.2,3.6);
  for(let x=-19;x<=21;x+=4)window_(x,.15,8.93,1.6,.7);
  // 양옆 작업동과 굴뚝
  for(const x of[-27,29]){K.box(9,11,14,brick,x,0,-6);for(let j=0;j<3;j++)for(let i=0;i<3;i++)window_(x-2.7+i*2.7,1.4+j*3.2,1.1,1.7,2);
    for(let i=0;i<3;i++){const g=K.cyl(.1,2.4,2,0x4d5566,x-3+i*3,11,-6,S,4);g.scale.z=3}K.cyl(1,1.4,19,0x8a4a3a,x,0,-14,S,14)}
  const chim=[K.smoke(10,{color:0x9aa3b8}),K.smoke(10,{color:0x9aa3b8})];
  // 매달린 전등
  for(const x of[-13,-5,5,13]){K.cyl(.05,.05,3,0x222222,x,13,-3,S,6);K.cyl(.3,1,.8,0x2f6b55,x,12.4,-3,S,16);K.glow(0xffd28a,3.2,x,12.2,-3,S,.6)}
  const lamp=(x,y,z,n)=>{const l=new T.PointLight(0xffe6c8,n,40,1.5);l.position.set(x,y,z);S.add(l)};
  lamp(-9,11,3,45);lamp(9,11,4,45);lamp(9,10,-6,22);
  // 커다란 통 두 개
  const vat=(x,liq)=>{const g=K.grp(x,0,-3);const m=glowM(0xb77a45,.18);m.side=T.DoubleSide;
    K.add(new T.CylinderGeometry(3.1,2.7,3.6,28,1,true),m,0,1.8,0,g);
    for(const y of[.5,2.1,3.55]){const r=K.add(new T.TorusGeometry(2.72+y*.11,.14,8,40),metal,0,y,0,g);r.rotation.x=Math.PI/2}
    const s=K.add(new T.CircleGeometry(3,32),glowM(liq,.35,.25),0,3.15,0,g);s.rotation.x=-Math.PI/2;return g};
  vat(-13,0xcfeee8);vat(-5,0x4a2410);
  const steam=[K.smoke(14,{color:0xffffff}),K.smoke(14,{color:0xe8c6a8})];
  const drops=(col)=>{const d=[...Array(46)].map(()=>[R()*6.28,2+R()*5,6+R()*8,.14+R()*.2]);
    const q=K.inst(new T.SphereGeometry(1,8,6),glowM(col,.4,.3),46,(o,c,i)=>{o.scale.setScalar(.001);c.setRGB(1,1,1)});q.frustumCulled=false;const o=new T.Object3D();
    return (u,x)=>{d.forEach(([a,v,vy,s],i)=>{const y=3.2+vy*u-12*u*u,on=u>0&&y>2.9;o.position.set(x+Math.cos(a)*(1+v*u),y,-3+Math.sin(a)*(1+v*u));o.scale.setScalar(on?s:.001);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.instanceMatrix.needsUpdate=true}};
  const sp1=drops(0xdff8f2),sp2=drops(0x5e3016);
  // 주인공: 머리 타래
  const braid=K.grp(0,0,0),hm=[];const ball=new T.SphereGeometry(1,14,10);
  for(let i=0;i<14;i++){const m=K.std(0x141214,.45,{emissive:0x141214,emissiveIntensity:.35});hm.push(m);const r=1-i*.028;
    for(const s of[-1,1]){const b=K.add(ball,m,s*.2*r,2.1-i*.33-(s>0?.16:0),0,braid);b.scale.set(.42*r,.23*r,.36*r);b.rotation.z=s*.7}}
  for(let i=0;i<9;i++){const c=K.add(new T.ConeGeometry(.08,1,6),hm[13],(i%3-1)*.14,-2.8,((i/3|0)-1)*.12,braid);c.rotation.z=Math.PI+(i%3-1)*.18}
  // 새빨간 댕기
  const rib=K.grp(0,0,0),red=glowM(0xff1522,.75,.5);
  K.add(new T.SphereGeometry(.42,16,12),red,0,0,0,rib).scale.set(1.2,.8,1.1);
  for(const s of[-1,1]){const w=K.add(new T.TorusGeometry(.36,.14,8,20),red,s*.62,.1,0,rib);w.scale.y=.65;w.rotation.z=s*.35;
    const tail=K.grp(s*.18,-.2,.38,rib);tail.rotation.z=s*.3;K.add(new T.BoxGeometry(.34,1.5,.08),red,0,-.75,0,tail)}
  const rg=K.glow(0xff3a3a,3,0,0,0,rib,.3);
  const rope=K.cyl(.06,.06,1,0xd9c9a0,0,0,0,S,6);
  // 작업대와 인형들
  const dolls=[],arms=[],heroArms=[];
  const row=(bz,dz,xs,hero)=>{K.box(20,.4,2.6,wood,9,2.4,bz);for(const x of[-.5,9,18.5])K.box(.5,2.4,2,dark,x,0,bz);
    xs.forEach((x,i)=>{const stool=K.box(1.8,1.4,1.4,dark,x,0,dz);const col=[0x4f9a8a,0xd9a13c,0x6d7fc4,0xb86a9a,0x7aa35a][(i+(hero?0:2))%5],d=K.doll({color:col,k:1.9});d.position.set(x,.9,dz);dolls.push(d);if(hero&&x==9)heroArms.push(stool,d);
      const sleeve=glowM(col,.2);
      for(const s of[-1,1]){const a=K.grp(x+s*.65,3.15,dz);const c=K.add(new T.CylinderGeometry(.17,.22,1.5,10),sleeve,0,-.14,-.72,a);c.rotation.x=-Math.PI/2-.2;K.add(ball,wood,0,-.28,-1.45,a).scale.setScalar(.23);arms.push([a,i*1.7+s+(hero?0:3)]);if(hero&&x==9)heroArms.push(a)}
      if(!(hero&&x==9)){K.cyl(.15,.3,.6,dark,x,2.8,bz,S,8);K.add(ball,wood,x,3.9,bz).scale.setScalar(.55);const h=K.add(new T.SphereGeometry(.68,16,12,0,6.29,0,2.05),glowM([0x4a2812,0x1c1618,0x6a3a1c][i%3],.25),x,3.92,bz);h.scale.y=1.2;h.rotation.x=.3}})};
  row(0,2.3,[1,5,9,13,17],true);row(-6.6,-4.7,[1,5,13,17],false);
  // 가발 틀, 망, 심어지는 머리칼
  const C0=[9,4.9,0];K.cyl(.3,.7,1,dark,9,2.8,0,S,14);
  const wig=K.grp(...C0);K.add(new T.SphereGeometry(1.42,28,20),wood,0,0,0,wig);
  const net=K.add(new T.SphereGeometry(1.5,22,9,0,6.29,0,1.75),new T.MeshBasicMaterial({color:0xfff1d8,wireframe:true}),0,0,0,wig);
  const strands=[];const sm_=glowM(0x5e3318,.3,.4);
  [[1.38,58],[1.1,56],[.82,48],[.52,36],[.2,22]].forEach(([th,n],ri)=>{const r=1.55+ri*.025,pts=[];
    for(let j=0;j<=4;j++){const a=th+(1.65-th)*j/4;pts.push(new T.Vector3(r*Math.sin(a),r*Math.cos(a),0))}
    pts.push(new T.Vector3(r*1.04,-.8,0),new T.Vector3(r*.94,-1.6,.08));
    const list=[];for(let i=0;i<n;i++){const ph=i/n*6.283+ri*.13,df=Math.atan2(Math.sin(ph+1.571),Math.cos(ph+1.571));if(Math.abs(df)<.72&&th>.6)continue;list.push(ph)}
    const q=K.inst(new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,.085,5),sm_,list.length,(o,c,i)=>{o.scale.setScalar(.001);c.setRGB(1,1,1)},wig);q.frustumCulled=false;
    list.forEach((ph,i)=>strands.push({q,i,ph}))});
  const o=new T.Object3D();
  // 나무 손 두 개와 바늘
  // 가발 뒤에 서서 심는 직공: 두 손이 어깨에서 팔로 이어진다
  const wk=K.grp(9,0,-3.1),coat=glowM(0x6d7fc4,.22);wk.add(K.doll({color:0x6d7fc4,k:4}));
  K.add(new T.CapsuleGeometry(.48,1.7,6,14),coat,0,4.75,0,wk).rotation.z=Math.PI/2;
  const limbs=[-1,1].map(s=>({s,up:K.cyl(.34,.44,1,coat,0,0,0,S,12),fore:K.cyl(.24,.34,1,coat,0,0,0,S,12),el:K.add(new T.SphereGeometry(.38,14,10),coat,0,0,0),wr:K.add(new T.SphereGeometry(.28,14,10),wood,0,0,0)}));
  const hand=s=>{const g=K.grp(0,0,0);K.rbox(.9,.34,.8,.14,wood,0,-.17,0,g);
    for(let i=0;i<4;i++){const f=K.add(new T.CapsuleGeometry(.11,.65,4,8),wood,-.33+i*.22,0,-.65,g);f.rotation.x=Math.PI/2-.15}
    const th=K.add(new T.CapsuleGeometry(.13,.5,4,8),wood,-s*.55,-.05,-.3,g);th.rotation.set(Math.PI/2,0,s*.5);return g};
  const hl=hand(-1),hr=hand(1);
  const needle=K.grp(0,0,0,hr);const nd=K.cyl(.035,.035,1.2,metal,0,0,0,needle,6);nd.position.set(-.55,-.1,-1.25);nd.rotation.set(-.4,0,.9);
  const th1=K.cyl(.045,.045,1,sm_,0,0,0,S,6),th2=K.cyl(.045,.045,1,sm_,0,0,0,S,6);
  const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0);
  const link=(m,a,b)=>{const d=b.clone().sub(a),n=d.length();m.position.copy(a).addScaledVector(d,.5);m.geometry.center();m.scale.y=n;m.quaternion.setFromUnitVectors(up,d.normalize())};
  // 벽시계
  const clk=K.grp(9,9.2,-11);const disc=(r,d,m,z)=>{const c=K.add(new T.CylinderGeometry(r,r,d,48),m,0,0,z,clk);c.rotation.x=Math.PI/2;return c};
  disc(2.75,.3,dark,0);disc(2.4,.36,glowM(0xfff4da,.55),.04);
  for(let i=0;i<12;i++){const a=i/12*6.283,m=K.add(new T.BoxGeometry(.14,i%3?.3:.55,.08),dark,Math.sin(a)*2,Math.cos(a)*2,.26,clk);m.rotation.z=-a}
  const hh=K.grp(0,0,.32,clk),mh=K.grp(0,0,.4,clk);K.add(new T.BoxGeometry(.32,1.45,.08),glowM(0x222a3a,.2),0,.6,0,hh);K.add(new T.BoxGeometry(.18,2.15,.08),glowM(0xd23a2c,.4),0,.95,0,mh);disc(.22,.2,dark,.4);
  const sparks=[...Array(8)].map(()=>K.glow(0xffe6a0,.8,0,0,0,S,0));
  // 타래가 움직이는 길
  const BP=[[0,-13,9,-3],[P-.55,-13,9,-3],[P,-13,1.4,-3],[L(1)-1,-13,1.4,-3],[L(1)+.3,-13,7.4,-3],[L(2)+.2,-13,7.4,-3],[L(2)+1.1,-8.6,11,-3],[P2-.35,-5,8.6,-3],[P2,-5,1.4,-3],[L(2)+3.9,-5,1.4,-3],[L(2)+5,-5,7.4,-3],[X(2)+.5,-5,7.4,-3],[X(2)+1,1,8,-1],[L(3)+.2,5.6,6.2,0],[DUR,5.6,6.2,0]];
  const bpos=t=>{let i=0;while(i<BP.length-2&&t>BP[i+1][0])i++;const a=BP[i],b=BP[i+1],k=sm(a[0],b[0],t);return [mix(a[1],b[1],k),mix(a[2],b[2],k),mix(a[3],b[3],k)]};
  const post=K.grp(5.6,0,-.8);K.cyl(.12,.16,6.3,dark,0,2.8,0,post,8);K.box(.2,.2,1,dark,0,9,.4,post);
  const cam=[[0,-11,10.5,9,-13,8.4,-3],[L(0)+.6,-11.6,11,11,-13,8,-3],[L(0)+2.7,0,26,43,0,2,-3],[P-.3,-9,13,17,-13,4.6,-3],[X(0),-10.5,11.5,14,-13,4,-3],[L(1)+.4,-11.5,9,12.5,-13,5.8,-3],[X(1),-14.5,8.5,10.5,-13,6,-3],
    [L(2)+1.5,-7,15,16,-6.5,4.5,-3],[L(2)+3.6,-4,12,13,-5,4,-3],[L(2)+5.3,-3,9.5,11,-5,6.2,-3],[L(2)+6.8,-4,10.2,6.5,-5,8.6,-3],[X(2)+.5,-4.4,10,6,-5,8.6,-3],
    [L(3)+.7,12.8,10.8,12.5,8.8,5.4,0],[L(3)+3,11.8,10,10.4,9,5.6,0],[X(3),10.6,9.4,9.4,9,5.6,0],[L(4)+2.5,1,14,19,8,3.8,-2],[X(4),3,12.5,17,8.5,4.6,-3],
    [L(5)+1.2,9.5,10.5,11,9,7.6,-9],[L(5)+3.4,10,10.3,10.5,9,7.6,-9],[L(5)+4.9,15,8,13,8,3,1.5],[X(5),13,7.6,12.5,8,3,1.5],[L(6)+2.5,2,16,28,7,3,-2],[X(6),14,14,26,8,3,-2],[L(7)+1.2,11,8.5,10,9,4.5,0],[DUR,7,8,10.5,9,4.6,0]];
  const blk=new T.Color(0x141214),wht=new T.Color(0xf4ecd8),brn=new T.Color(0x5a3016);
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),42);st.up(t);K.hud('','',0);K.note('',0);
    chim[0](t,-27,19,-14,{rise:9,size:4,wind:4});chim[1](t+3,29,19,-14,{rise:9,size:4,wind:4});
    steam[0](t,-13,3.4,-3,{rise:6,size:2,wind:.5,spread:2.4,a:.35});steam[1](t+2,-5,3.4,-3,{rise:6,size:2,wind:.5,spread:2.4,a:.35});
    sp1(t-P+.12,-13);sp2(t-P2+.08,-5);
    // 타래
    const p=bpos(t),sw=Math.sin(t*2.6)*(t<P-.6?.14:.04),done=sm(WIG-.4,WIG+.4,t);
    braid.position.set(...p);braid.rotation.z=sw;const thin=mix(1,.45,sm(L(3)+1,L(7),t))*(1-done);braid.visible=thin>.02;braid.scale.set(Math.max(.01,thin),Math.max(.01,1-done),Math.max(.01,thin));
    hm.forEach((m,i)=>{const w=sm(L(1)+.4+(13-i)*.17,L(1)+1+(13-i)*.17,t),b=sm(P2+.3,P2+1.4,t);m.color.copy(blk).lerp(wht,w).lerp(brn,b);m.emissive.copy(m.color)});
    rope.visible=t<X(2)+.5;const top=p[1]+2.5;rope.position.set(p[0],top,p[2]);rope.scale.y=Math.max(.1,16-top);
    // 댕기: 타래 위 → 가발 옆
    const a=12.566*sm(WIG,WIG+4.5,t)+.3*Math.sin((t-WIG)*1.4)*sm(WIG+4,WIG+5,t);wig.rotation.y=a;post.visible=t<WIG;
    const lx=-1.35,lz=1.35,wx=C0[0]+lx*Math.cos(a)+lz*Math.sin(a),wz=C0[2]-lx*Math.sin(a)+lz*Math.cos(a),fk=sm(WIG-.5,WIG+.5,t);
    rib.position.set(mix(p[0]-2.45*Math.sin(sw),wx,fk),mix(p[1]+2.45,C0[1]+.5,fk)+Math.sin(fk*3.1416)*2.5,mix(p[2]+.15,wz,fk));
    rib.rotation.set(0,a*fk,Math.sin(t*3)*.07);const hi=sm(L(2)+6,L(2)+6.6,t)*(1-sm(X(2),X(2)+.6,t));rib.scale.setScalar(mix(1,.95,fk)*(1+hi*(.12+.08*Math.sin(t*7))));rg.material.opacity=.22+.35*hi;
    // 머리칼 심기
    const prog=.03+.09*sm(L(3)+.5,X(3),t)+.5*clamp((t-L(4))/(X(5)-L(4)),0,1)+.2*sm(L(6),X(6),t)+.18*sm(L(7)-.4,WIG+.4,t);
    const n=prog*strands.length;strands.forEach((s,j)=>{o.position.set(0,0,0);o.rotation.set(0,s.ph,0);o.scale.setScalar(Math.max(.001,clamp(n-j,0,1)));o.updateMatrix();s.q.setMatrixAt(s.i,o.matrix);s.q.instanceMatrix.needsUpdate=true});
    net.visible=prog<.97;
    const work=1-sm(L(6)+.3,L(6)+.9,t),beat=Math.max(0,Math.sin(t*4.4)),on=work>.01;
    hl.position.set(7.65,6.35+.08*Math.sin(t*4.4+1.5),1.15);hl.rotation.set(-.1,-1.25,0);
    hr.position.set(10.35+beat*.2,6.4+beat*.25,1.15+beat*.15);hr.rotation.set(-.1,1.25,0);
    hl.visible=hr.visible=th1.visible=th2.visible=wk.visible=on;wk.scale.setScalar(Math.max(.01,work));
    limbs.forEach(q=>{const h=q.s<0?hl:hr,sh=V(9+q.s*1.15,4.75,-3.05),el=V(9+q.s*2.75,5.2,-.9),wr=V(h.position.x+q.s*.42,h.position.y-.02,h.position.z+.15);
      link(q.up,sh,el);link(q.fore,el,wr);q.el.position.copy(el);q.wr.position.copy(wr);q.up.visible=q.fore.visible=q.el.visible=q.wr.visible=on});
    const A=V(8.55,6.3,1.05),B=V(hr.position.x-1.25,hr.position.y,hr.position.z+.1),D=V(9,6.05,1.1);link(th1,A,B);link(th2,B,D);
    // 인형 손놀림, 뻐근한 어깨
    const ache=sm(L(5)+4.2,L(5)+4.8,t)*(1-sm(X(5),X(5)+.6,t));
    arms.forEach(([g,ph])=>{g.rotation.x=.08*Math.sin(t*5+ph)*(1-ache)+ache*(1.3+.3*Math.sin(t*4));g.position.y=3.15+ache*.25*Math.abs(Math.sin(t*3))});
    const aside=2.6*sm(L(7)-.6,L(7)+.6,t),[stool,hd,...ha]=heroArms;stool.position.x=hd.position.x=9+aside;stool.visible=hd.visible=!hl.visible;
    ha.forEach((g,i)=>{g.visible=!hl.visible;g.position.x=9+(i?.65:-.65)+aside});
    dolls.forEach((d,i)=>{const h=sm(L(6)+1+i*.3,L(6)+1.3+i*.3,t)*(1-sm(L(6)+2+i*.3,L(6)+2.4+i*.3,t));d.position.y=.9+h*.6+ache*.15*Math.abs(Math.sin(t*3+i));d.rotation.z=.03*Math.sin(t*2+i)});
    // 시계: 아침 8시 → 저녁 8시
    const hr_=8+12*sm(L(4)+6,L(4)+8.6,t)+12*sm(L(5)+2,L(5)+3.5,t);
    hh.rotation.z=-hr_/12*6.283;mh.rotation.z=-(hr_%1)*6.283;
    sparks.forEach((g,i)=>{const q=i/8*6.283+t*.8;g.position.set(9+Math.cos(q)*2.5,4.9+Math.sin(q*2+t)*1.3,Math.sin(q)*2.5);g.material.opacity=sm(WIG+.5,WIG+1.2,t)*(.4+.4*Math.sin(t*5+i*2))});
    K.lab('h','하루 12시간',9,12.4,-10.8,sm(L(4)+6,L(4)+6.4,t)*(1-sm(X(4),X(4)+.4,t)));
    K.lab('am','아침 8시',5,10,-10.8,sm(L(5)+.2,L(5)+.5,t)*(1-sm(L(5)+1.8,L(5)+2,t)));
    K.lab('pm','저녁 8시',13,10,-10.8,sm(L(5)+3.5,L(5)+3.8,t)*(1-sm(L(5)+4.8,L(5)+5.2,t)));
  }}
export const cues=(L,X,DUR)=>{const P=L(0)+4.5,P2=L(2)+1.9;return [[L(0),'bell',.1,520,1.4],[P-.5,'whoosh',.2,.5,200,900],[P,'thud',.35,90,.4],[P+.1,'drip',.2,500],[L(1)+.5,'rise',.08,2.4,300,800],[L(2)+.4,'whoosh',.18,.8,250,800],[P2,'thud',.3,80,.4],[P2+.2,'drip',.18,420],[L(2)+5,'pop',.2,440],[L(2)+6.4,'bell',.14,880,1.2],[X(2)+.2,'whoosh',.16,.9,250,900],
  ...[...Array(9)].map((_,i)=>[L(3)+.7+i*.7,'tick',.14]),...[...Array(12)].map((_,i)=>[L(5)+2+i*.125,'tick',.22]),[L(5)+3.5,'bell',.14,440,1.6],[L(6)+1,'pop',.14,360],[L(6)+1.6,'pop',.14,400],[L(6)+2.2,'pop',.14,440],[L(7)+.1,'whoosh',.2,.8,300,1200],[L(7)+.7,'bell',.18,660,1.8],[L(7)+1.6,'coin',.12]]};
