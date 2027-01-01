import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const glowM=(c,e,k=.7)=>K.std(c,.5,{emissive:e,emissiveIntensity:k});
  S.add(new T.HemisphereLight(0x9fbcff,0x25304a,.9));
  // 바닥: 우리나라 지도(서울과 부산은 길 뒤쪽)
  const map=K.map({lon:[122,134],lat:[31,41],w:300,h:1,sea:'#12264a',hl:{'South Korea':'#b7a36c'}});
  const s0=map.at(37.55,126.98,1),b0=map.at(35.15,129.05,1);
  const mo=[60-(s0[0]+b0[0])/2,-1.6,-75-(s0[2]+b0[2])/2];map.position.set(...mo);
  const seoul=V(s0[0]+mo[0],0,s0[2]+mo[2]),busan=V(b0[0]+mo[0],0,b0[2]+mo[2]);
  // 길 두 줄
  const lane=(z,c,e,x1)=>{K.box(x1+4,.5,7,glowM(c,c,.15),(x1-4)/2,0,z);for(const d of[-3.6,3.6])K.box(x1+4,.62,.35,glowM(e,e,.9),(x1-4)/2,0,z+d)};
  lane(4,0x5a4330,0xffc94a,116);lane(-9,0x1f3a66,0x4fc4ff,106);
  K.box(.7,.06,20,glowM(0xffffff,0xffffff,.6),2.6,.5,-2.5);
  for(let i=1;i<11;i++){const x=i*10;K.cyl(.12,.12,1.6,0x2a3244,x,0,8.4);K.glow(0xffd68a,2.2,x,1.8,8.4,S,.8)}
  const end=[];
  [25,50,75,100].forEach(d=>{const x=8+d,p=K.cyl(.18,.18,3,0x6b4a2c,x,0,-1.6);const s=K.sign(d+'m',d==100?5:3.6,d==100?2.4:1.6,d==100?'#d8372c':'#f4ead2',d==100?'#fff':'#3a2a18',160);s.position.set(x,d==100?4:3.6,-1.5);S.add(s);if(d==100)end.push(p,s)});
  for(let i=0;i<14;i++)K.box(.9,.08,.9,glowM(i%2?0xffffff:0x111111,i%2?0x999999:0,.5),108+(i%2)*.9-.4,.5,.9+Math.floor(i/2)*.95);
  // 종각과 종
  const bx=-7,bell=K.grp(bx,11,4);
  const pts=[[0,0],[1.4,-.2],[2.3,-1.4],[2.6,-4],[2.9,-6.6],[3.3,-7.6]].map(p=>new T.Vector2(p[0],p[1]));
  K.add(new T.LatheGeometry(pts,40),K.std(0x8fc0a0,.4,{metalness:.35,emissive:0x376650,emissiveIntensity:.85,side:T.DoubleSide}),0,0,0,bell);
  K.glow(0xffd68a,12,0,-4,3.4,bell,.3);
  for(const y of[-1.8,-6.6]){const r=K.add(new T.TorusGeometry(y<-3?2.98:2.42,.16,8,40),glowM(0xc9a24a,0x6a4a10),0,y,0,bell);r.rotation.x=Math.PI/2}
  for(const x of[-5.7,5.7])for(const z of[-3.6,3.6])K.cyl(.45,.5,12,glowM(0x9a2f25,0x3a0f0a),bx+x,0,4+z);
  K.box(12,.8,9,glowM(0x2f6b5a,0x0f2a22),bx,11.4,4);
  const roof=K.add(new T.ConeGeometry(10,4,4),glowM(0x39414f,0x151a24),bx,14.2,4);roof.rotation.y=Math.PI/4;
  K.box(12.4,.3,9.4,0xf2f6ff,bx,12.2,4);K.glow(0xffc672,14,bx,6,4,S,.4);
  const log=K.grp(bx-6.6,5.4,4);const lg=K.cyl(.7,.7,5,glowM(0x8a5a30,0x2a1808),0,0,0,log);lg.rotation.z=-Math.PI/2;lg.position.set(-2.5,0,0);
  const waves=[0,1,2].map(()=>{const m=K.add(new T.TorusGeometry(1,.035,8,64),new T.MeshBasicMaterial({color:0xffd66b,transparent:true,depthWrite:false}),bx,6,4);return m});
  // 마이크
  const mic=K.grp(-1,0,-9);K.cyl(1.1,1.3,.4,0x222833,0,.5,0,mic);K.cyl(.18,.18,4,0xaab4c4,0,.8,0,mic);
  K.add(new T.SphereGeometry(.95,20,14),K.std(0xc8d2de,.3,{metalness:.7,emissive:0x303844}),0,5.4,0,mic);
  const mr=K.add(new T.TorusGeometry(1,.14,8,28),glowM(0x222833,0),0,5.4,0,mic);mr.rotation.x=Math.PI/2;
  // 소리 선수(금빛 고리)
  const gold=glowM(0xffc93a,0xd08a00,.8),snd=K.grp(2,.5,4),body=K.grp(0,3.6,0,snd);
  K.add(new T.TorusGeometry(1.8,.42,14,48),gold,0,0,0,body);K.add(new T.TorusGeometry(1.05,.14,8,40),gold,0,0,0,body);K.glow(0xffc94a,7,0,0,-.2,body,.55);
  const legs=[-1,1].map(s=>{const g=K.grp(s*.6,1.9,0,snd);K.cyl(.16,.16,1.7,gold,0,-1.7,0,g);K.box(.8,.3,.6,gold,.2,-1.85,0,g);return g});
  const echo=[1,2,3].map(i=>K.add(new T.TorusGeometry(1.8+i*.15,.12,8,40),new T.MeshBasicMaterial({color:0xffd66b,transparent:true,opacity:.5-i*.13,depthWrite:false}),0,0,4));
  const sweatG=new T.SphereGeometry(.24,10,8),sweatM=glowM(0x9fe0ff,0x4aa8ff);
  const sweat=[...Array(14)].map(()=>{const m=K.add(sweatG,sweatM,0,0,0);m.scale.set(1.5,1,1);return m});
  // 전파 선수(파란 불빛)
  const rad=K.grp(2,3.5,-9);K.add(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:0xc8f2ff}),0,0,0,rad);K.glow(0x35b6ff,9,0,0,0,rad,.95);
  const rings=[0,1].map(()=>K.add(new T.TorusGeometry(1.8,.09,8,40),new T.MeshBasicMaterial({color:0x5fd0ff}),0,0,0,rad));
  const trail=K.box(1,.35,.35,new T.MeshBasicMaterial({color:0x6fd6ff}),0,3.3,-9),trailG=K.box(1,1.2,1.2,new T.MeshBasicMaterial({color:0x2a8fff,transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false}),0,2.9,-9);
  // 부산 안방
  const n0=S.children.length;
  K.box(18,.6,13,glowM(0xc89a5a,0x4a3010,.5),115,0,-9.5);K.box(18,11,.6,glowM(0xe6d3a8,0x5a4828,.45),115,0,-16);K.box(.6,11,13,glowM(0xd4bd90,0x4a3a1c,.4),124,0,-9.5);
  K.box(4.6,3.6,.2,glowM(0x1a2c55,0x14224a),119,5.6,-15.6);for(const x of[-2.3,0,2.3])K.box(.25,3.8,.3,0x6b4a2c,119+x,5.5,-15.5);
  K.box(7.6,1.2,4,glowM(0x6b3f22,0x2a1408),111,.6,-9.5);
  const rd=K.grp(111,1.8,-9.5);K.rbox(6.6,4.4,2.6,.5,glowM(0x9a5a2c,0x3a1c08,.55),0,0,0,rd);
  K.box(3,2.9,.15,glowM(0xd9c08a,0x4a3a18),-1.4,.8,1.35,rd);for(let i=0;i<8;i++)K.box(3,.13,.1,0x5a3a20,-1.4,1+i*.34,1.47,rd);
  const dialM=K.std(0x6a5a40,.5,{emissive:0xffc040,emissiveIntensity:0});K.box(2.4,1.4,.15,dialM,1.7,2.2,1.35,rd);
  for(let i=0;i<9;i++)K.box(.05,i%4?.3:.55,.05,0x3a2410,.75+i*.24,2.9,1.45,rd);const needle=K.box(.09,1.2,.06,0xd8372c,1,2.3,1.5,rd);
  for(const x of[1,2.4]){const k=K.cyl(.45,.45,.4,0x2a1a10,x,0,0,rd);k.rotation.x=Math.PI/2;k.position.set(x,1.1,1.5)}
  const ant=K.cyl(.07,.07,3.6,0xd8dee8,2.6,4.2,0,rd);ant.rotation.z=-.4;
  const dg=K.glow(0xffc050,6,1.7,2.9,1.9,rd,0),flash=K.glow(0x7fdcff,20,0,2.5,1.5,rd,0);
  const hb=glowM(0xf0ead8,0x6a665a,.35),vest=glowM(0x8a5030,0x3a1c0c),skin=glowM(0xe0b488,0x5a3a20,.4);
  const gp=K.grp(118.5,.6,-8.5);K.rbox(5,1.3,3,.5,glowM(0x8a93a8,0x30364a),0,0,.3,gp);K.cyl(1.1,1.7,3.2,hb,0,1,0,gp);K.cyl(1.2,1.6,2.2,vest,0,1.7,-.12,gp);
  const head=K.grp(0,5.3,0,gp);K.add(new T.SphereGeometry(1.2,24,18),skin,0,0,0,head);K.add(new T.SphereGeometry(1.27,24,12,0,Math.PI*2,0,1.15),glowM(0xf4f4f4,0x777777),0,.05,-.1,head);
  const arm=K.grp(-1.45,3.8,.5,gp);K.cyl(.38,.45,2.4,hb,0,-2.4,0,arm);K.add(new T.SphereGeometry(.5,14,10),skin,0,-2.5,0,arm);
  const clap=K.glow(0xfff0a0,4,-1.5,1.5,2,gp,0);
  const room=S.children.slice(n0);
  // 100m 앞에 선 분
  const man=K.doll({color:0x3fa36c,hat:true,k:2.7});man.position.set(111.5,.5,4);
  const goal=K.glow(0xffd66b,16,108,5,4,S,0);
  // 한 자짜리 나무 자
  const rul=K.grp(5,.5,4);K.box(6,.5,2.2,glowM(0xd9a35a,0x6a4218,.6),0,0,0,rul);
  for(let i=0;i<=10;i++)K.box(.07,.05,i%5?.6:1.2,0x2a1808,-2.96+i*.592,.5,i%5?.8:.5,rul);
  for(let i=0;i<=10;i++)K.box(.07,i%5?.2:.4,.05,0x2a1808,-2.96+i*.592,i%5?.3:.1,1.11,rul);
  // 느려진 초시계
  const sw=K.grp(20,13,-10);const disc=(r,c,z)=>{const m=K.add(new T.CircleGeometry(r,48),new T.MeshBasicMaterial({color:c}),0,0,z,sw);return m};
  disc(6,0xd9a83a,0);disc(5.3,0xf6f1e2,.05);
  for(let i=0;i<60;i++){const a=i/60*Math.PI*2,m=K.box(.12,i%5?.45:1,.1,0x2a3244,0,0,0,sw);m.position.set(Math.sin(a)*4.6,Math.cos(a)*4.6,.15);m.rotation.z=-a}
  const hand=K.grp(0,0,.3,sw);K.box(.25,4.4,.1,glowM(0xd8372c,0x7a1208),0,0,0,hand);disc(.45,0x2a3244,.45);K.box(1.4,1.2,.8,0xd9a83a,0,5.9,0,sw);
  // 서울 부산 오가는 전파
  const curve=new T.QuadraticBezierCurve3(V(seoul.x,.5,seoul.z),V((seoul.x+busan.x)/2,38,(seoul.z+busan.z)/2),V(busan.x,.5,busan.z));
  const arc=K.add(new T.TubeGeometry(curve,64,.55,8),new T.MeshBasicMaterial({color:0x5fd0ff,transparent:true,opacity:.75}),0,0,0);
  const orbs=[...Array(8)].map(()=>K.glow(0x9fe6ff,11,0,0,0,S,0));
  const cities=[seoul,busan].map(p=>{K.cyl(2,2,1,glowM(0xffe08a,0xc08a20),p.x,-.6,p.z);return K.glow(0xffd66b,14,p.x,2,p.z,S,.8)});
  // 눈과 둘레 나무
  const snow=K.fall(650,[150,34,48],new T.SphereGeometry(.16,6,5),new T.MeshBasicMaterial({color:0xeef5ff}));
  K.pine(44,i=>[-20+i*3+R()*2,-20-R()*8,3+R()*3,-.6],0x1f4a44);
  K.pine(10,i=>[-18-R()*14,-14+i*2.6,5+R()*5,-.6],0x1f4a44);

  const clock=t=>t<L(4)?0:t<L(8)?.001*clamp((t-L(4))/(L(6)+1.4-L(4)),0,1):.001+.299*clamp((t-L(8))/(L(9)+1.4-L(8)),0,1);
  const sx=t=>{const c=clock(t);return t<L(8)?2+6*c/.001:8+100*(c-.001)/.299};
  const slow=t=>{const a=L(3),D=2.5,q=t-a;let u=q<0?t:q<D?a+q-.98*q*q/(2*D):a+D*.51+.02*(q-D);if(t>L(8))u+=(t-L(8))*.35;return u};
  const busanCam=[103,11,17,113.5,3.6,-9];
  const cam=[[0,15,10,27,-1,6,1],[L(0)+2.2,11,10,29,1,4.5,1],[X(0),-24,24,42,30,0,-2],
    [L(1)+.6,14,11,26,2,3,-5],[L(1)+3.6,15,13,29,4,3,-6],[X(1),62,26,42,80,1,-8],
    [L(2)+1.2,...busanCam],[X(2),107,9,14,113,3.8,-9],
    [L(3)+1.4,16,12,40,15,7,-6],[X(3),13,12,38,13,6,-5],[L(4)+.2,13,12,34,9,3.5,-3],[X(4),24,15,42,25,2,-4],
    [L(5)+.3,...busanCam],[L(6)+1.5,105,10,15,114,3.5,-9],
    [L(6)+3.6,13,10,28,6,3,0],[L(7)+.6,7.5,6,17,4.5,2.4,4],[L(8),6.5,5.5,16.5,5,2.4,4],
    [L(9)+2,108,11,32,106,3,0],[L(9)+5,62,78,100,61,0,-45],[DUR,50,88,108,58,0,-52]];
  return t=>{
    const c=path(cam,t),rx=sx(t),f=sm(L(8),L(8)+1.6,t)*(1-sm(L(9)+1.3,L(9)+2.6,t)),fo=[rx-3,9,27,rx+5,2.5,0];
    const v=c.map((a,i)=>mix(a,fo[i],f));
    K.cam(v.slice(0,3),v.slice(3,6),44);K.env('night','night',0,260,900,55,v[3],0,0);
    snow(slow(t),.09,v[3]*.6+22,0,-2,1-sm(L(9)+2,L(9)+4,t));
    // 종
    const hit=t-L(4);log.position.x=bx-3.2-(hit<0?1.8*sm(L(4)-1.2,L(4)-.3,t)*(1-sm(L(4)-.25,L(4),t)):2*sm(0,1,hit))+.0;
    bell.rotation.z=hit>0?.07*Math.sin(hit*5)*Math.exp(-hit*.6):0;
    waves.forEach((w,i)=>{const p=hit>0&&hit<7?clamp(hit/2.4-i*.5,0,1):0;w.visible=p>0&&p<1;w.scale.setScalar(3+p*6);w.material.opacity=.8*(1-p)});
    // 소리 선수
    const ak=back(L(0)+.3,L(0)+1,t),run=t>L(8)&&t<L(9)+1.4,rk=back(L(6)+2.4,L(6)+3.2,t);
    const hop=t<L(4)?.35*Math.abs(Math.sin(t*4)):run?.5*Math.abs(Math.sin(t*9)):t>L(9)+1.4&&t<L(9)+3?.8*Math.abs(Math.sin(t*6)):0;
    snd.visible=ak>.01;snd.scale.setScalar(Math.max(.01,ak));snd.position.set(rx,.5+.5*clamp(rk,0,1)*(1-sm(8,10,rx))+hop,4);
    body.rotation.z=run?-.18:0;legs.forEach((g,i)=>g.rotation.z=run?.9*Math.sin(t*13+i*Math.PI):0);
    echo.forEach((e,i)=>{e.visible=run&&rx>8+(i+1)*2.4;e.position.set(rx-(i+1)*2.4,4.1,4)});
    sweat.forEach((m,i)=>{const p=(t*1.3+i/14)%1;m.visible=run&&t>L(8)+.3;m.position.set(rx-1-p*5,5.4+4*p-6*p*p,4.4+(i%3-1)*.9);m.scale.set(1.6*(1-p*.5),1-p*.5,1-p*.5)});
    rul.visible=rk>.01&&t<L(9)+2;rul.scale.setScalar(Math.max(.01,rk));
    // 전파
    const rk2=back(L(1)+.5,L(1)+1.3,t),go=sm(L(4)+.35,L(4)+1.15,t),out=sm(L(1)+.5,L(1)+1.5,t);
    const px=mix(mix(-1,3,out),108,go);
    rad.visible=rk2>.01&&go<.99;rad.scale.setScalar(Math.max(.01,rk2));rad.position.set(px,mix(5.4,3.5,out)+(go>0?0:.3*Math.sin(t*5)),-9);
    rings.forEach((r,i)=>{r.rotation.set(t*3+i*1.6,t*2,0)});
    const far=t>L(7)?260:px;
    for(const m of[trail,trailG]){m.visible=go>.01;m.scale.x=Math.max(.01,far-3);m.position.x=(far+3)/2}
    room.forEach(m=>m.visible=t<=L(7));
    // 부산
    const on=sm(L(2)+1.5,L(2)+2.3,t),arr=t-L(5);
    dialM.emissiveIntensity=1.6*on;dg.material.opacity=.7*on;needle.position.x=mix(.8,2.2,sm(L(2)+1.8,L(2)+3.4,t));
    flash.material.opacity=arr>0?Math.max(0,1-arr/1.4)+.25*Math.abs(Math.sin(t*8))*(1-sm(1.5,4,arr)):0;
    rd.scale.setScalar(1+(arr>0?.14*Math.exp(-arr*2.5)*Math.abs(Math.sin(arr*14)):0));
    const q=arr-.5,slap=q>0&&q<3?(q%1):-1;
    arm.rotation.x=slap<0?-.45:slap<.6?-.45-1.9*sm(0,.6,slap):-.45-1.9*(1-sm(.6,.75,slap));
    clap.material.opacity=slap>=0&&q>.7&&slap>.73?1-(slap-.73)/.27:0;head.position.y=5.3+(slap>.75?.2:0);
    // 결승
    const showEnd=t<L(2)-.2||t>L(7);man.visible=showEnd;end.forEach(m=>m.visible=showEnd);
    const fin=t-(L(9)+1.4);goal.material.opacity=fin>0?Math.max(0,1-fin/2.5):0;man.position.y=.5+(fin>0&&fin<2.4?1.2*Math.abs(Math.sin(fin*5))*(1-fin/2.4):0);
    // 초시계 판
    const k3=back(L(3)+.4,L(3)+1.2,t)*(1-sm(L(4)-.2,L(4)+.4,t));sw.visible=k3>.01;sw.scale.setScalar(Math.max(.01,k3));hand.rotation.z=-slow(t)*7;
    // 지도 위 왕복
    const mk=sm(L(9)+1.8,L(9)+3,t);arc.visible=mk>.01;arc.material.opacity=.75*mk;
    orbs.forEach((o,i)=>{const p=(t*2.6+i*.25)%2,u=p<1?p:2-p;o.position.copy(curve.getPoint(u));o.material.opacity=mk});
    cities.forEach(g=>{g.visible=mk>.01;g.material.opacity=.6+.35*Math.sin(t*12)});
    K.hud(clock(t).toFixed(3)+'초',t<L(3)+.8?'초시계':t<L(8)?'아주 느린 화면':'시간이 다시 흘러요',sm(.4,1,t));K.note('',0);
    const win=(a,b)=>sm(a,a+.4,t)*(1-sm(b-.4,b,t));
    const late=t>L(9)+2.4;
    K.lab('s',late?'서울':t>L(8)?Math.round(clamp(clock(t)*333,0,100))+'m':'소리',late?seoul.x:rx,late?7:snd.position.y+6.4,late?seoul.z:4,
      late?sm(L(9)+3.2,L(9)+3.8,t):t<L(7)?win(L(0)+1,L(1)+.5):t<L(8)?0:sm(L(8),L(8)+.4,t)*(1-sm(L(9)+.6,L(9)+1,t)));
    K.lab('m','종 앞 100m',111.5,7.6,4,win(L(9)+.1,L(9)+2.4));
    K.lab('r',late?'부산':'전파',late?busan.x:px,late?7:7.6,late?busan.z:-9,late?sm(L(9)+3.2,L(9)+3.8,t):win(L(1)+1,L(1)+3.3)+win(L(3),L(4)+.7));
    const trips=Math.floor(clamp((t-L(9)-2.4)/4,0,1)*138),mid=curve.getPoint(.5);
    if(late)K.lab('b',`전파 왕복 ${trips}번`,mid.x+30,mid.y+4,mid.z,sm(L(9)+3.4,L(9)+4,t));
    else if(t>L(6)+2.8&&t<L(8)+.4)K.lab('b','한 자 (약 30cm)',5,1,6.5,win(L(7),L(8)+.4));
    else if(t<L(2))K.lab('b','종 곁 마이크',-1,7.4,-9,win(L(1)+3.5,L(2)));
    else K.lab('b','부산 라디오',111,9.4,-9.5,t<L(3)?win(L(2)+.6,L(3)):win(L(5),L(6)+1.7));
  }}
export const cues=(L,X,DUR)=>[[L(0)+.3,'pop',.3,520],[L(0)+2.4,'tick',.15],[L(1)+.5,'pop',.3,760],[L(2)+1.6,'beep',.12,620],
  [L(3)+.5,'pop',.2,400],...[0,.5,1.1,1.9,2.9,4.2].map(d=>[L(3)+1+d,'tick',.18]),
  [L(4),'bell',.55,180,3.5],[L(4)+.35,'whoosh',.35,.6,500,3000],[L(5),'bell',.2,880,1],[L(5)+1.2,'thud',.3,160,.2],[L(5)+2.2,'thud',.25,160,.2],
  [L(6)+1.4,'tick',.3],[L(6)+2.4,'whoosh',.15,.8,200,900],[L(7)+.5,'pop',.2,500],
  [L(8),'rise',.12,L(9)+1.4-L(8),200,700],...[1,2.2,3.4,4.6,5.8,7,8.2].map(d=>[L(8)+d,'drip',.15,700]),
  [L(9)+1.4,'bell',.35,520,2],...[0,.4,.8,1.2,1.6,2,2.4,2.8].map(d=>[L(9)+3+d,'beep',.07,900+d*120])];
