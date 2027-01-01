import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S}=K;
  const st=K.stage('space');
  const Y=28, S0=L(1)+4.4;
  const city=K.grp(0,0,0), sky=K.grp(0,0,0);
  const glowMat=(c,e,i=.6)=>K.std(c,.6,{emissive:e,emissiveIntensity:i});

  // 지구와 달
  const earth=K.globe(7,{hl:{'South Korea':'#ff5a3c'}});earth.position.set(-40,Y,0);
  const mt=K.tex(512,256,(x,w,h)=>{x.fillStyle='#eeeade';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){const r=4+R()*R()*34,a=R()*w,b=R()*h;x.fillStyle='rgba(150,145,135,.35)';x.beginPath();x.arc(a,b,r,0,7);x.fill();x.strokeStyle='rgba(255,255,250,.8)';x.lineWidth=2;x.beginPath();x.arc(a,b,r,0,7);x.stroke()}});
  K.add(new T.SphereGeometry(8,48,32),new T.MeshStandardMaterial({map:mt,emissive:0xffffff,emissiveMap:mt,emissiveIntensity:.45,roughness:1}),40,Y,0,sky);
  K.glow(0xdfe8ff,30,40,Y,-6,sky,.5);
  K.inst(new T.SphereGeometry(.22,8,6),new T.MeshBasicMaterial({color:0x6d86b8}),24,(o,c,i)=>{o.position.set(-31+i*2.65,Y,0);c.setRGB(1,1,1)},sky);

  // 달 라디오
  const radio=K.grp(40,Y+7.8,0,sky);
  K.rbox(6,3.8,2.2,.4,glowMat(0xa4582c,0x4a2008),0,0,0,radio);
  K.box(2.8,2.6,.2,glowMat(0xf0d9a8,0x6a5020),-1.2,.6,1.1,radio);
  for(let i=0;i<6;i++)K.box(2.6,.12,.1,0x5a3a20,-1.2,.85+i*.4,1.23,radio);
  const dial=glowMat(0xfff0b0,0xffc040,.2);K.box(2,1.2,.2,dial,1.6,1.8,1.1,radio);
  K.box(.08,1.1,.1,0xd8372c,1.8,1.85,1.22,radio);
  for(const x of[1,2.2]){const k=K.cyl(.4,.4,.4,0x2c2420,x,.4,1.1,radio,14);k.rotation.x=Math.PI/2}
  const ant=K.grp(2.4,3.8,0,radio);K.cyl(.09,.09,4,0xdde4ee,0,0,0,ant,8);K.add(new T.SphereGeometry(.28,10,8),glowMat(0xff5a40,0xff3020,1),0,4,0,ant);
  const rg=K.glow(0x7fd0ff,18,0,2,2,radio,0);
  const rrings=[0,1,2].map(()=>K.add(new T.TorusGeometry(4,.18,8,48),new T.MeshBasicMaterial({color:0x8fdcff,transparent:true}),0,2,1.5,radio));

  // 전파
  const wave=K.grp(0,Y,0,sky);K.add(new T.SphereGeometry(1.2,20,14),new T.MeshBasicMaterial({color:0xbfeaff}),0,0,0,wave);K.glow(0x3aa8ff,11,0,0,0,wave,.95);
  const tail=[...Array(14)].map((_,i)=>K.add(new T.SphereGeometry(.8*(1-i/16),8,6),new T.MeshBasicMaterial({color:0x48b4ff,transparent:true,opacity:.85*(1-i/14)}),0,0,0,sky));

  // 가르는 줄
  const div=K.box(150,.35,.35,new T.MeshBasicMaterial({color:0xffd66a}),0,15.2,0);

  // 눈 덮인 땅과 길
  const flat=(w,d,c,x,y,z,e)=>{const m=K.add(new T.PlaneGeometry(w,d,60,10),K.std(c,.95,{emissive:e,emissiveIntensity:.5}),x,y,z,city);m.rotation.x=-Math.PI/2;m.receiveShadow=true;return m};
  flat(900,300,0x8d9cbc,250,-.05,-20,0x1c2744);
  flat(700,8,0x4a536c,300,.04,0,0x141a2c);
  for(let i=0;i<60;i++)K.box(3,.05,.25,glowMat(0xffe9a0,0xffd060),-36+i*9,.05,0,city);

  // 종각
  const bell=K.grp(-47,0,0,city);
  for(const x of[-3,3])for(const z of[-3,3])K.cyl(.4,.4,7,glowMat(0xb0382c,0x4a100a),x,0,z,bell,10);
  const roof=K.add(new T.ConeGeometry(6.4,3,4),glowMat(0x3c5a68,0x122630),0,8.5,0,bell);roof.rotation.y=Math.PI/4;
  const bz=glowMat(0x7f9a6a,0x39461f);K.cyl(1.5,2,3.6,bz,0,2,0,bell,20);K.add(new T.SphereGeometry(1.5,20,10,0,7,0,1.6),bz,0,5.6,0,bell);
  const log=K.grp(0,3.4,4,bell);const lg=K.cyl(.45,.45,3.6,0x9a6a3a,0,0,0,log,10);lg.rotation.x=Math.PI/2;lg.position.set(0,0,0);
  const bg=K.glow(0xffc850,16,0,4,2,bell,0);

  // 출발선, 결승선, 팻말
  K.box(.7,.08,8,glowMat(0xffffff,0x888888),-40,.05,0,city);
  for(let i=0;i<16;i++)K.box(.7,.1,.5,glowMat(i%2?0x222222:0xffffff,i%2?0x000000:0x888888),40+(i%2?.7:0),.05,-3.75+i*.5,city);
  const signs=[100,200,300,400,500].map(m=>{const x=-40+m*.16,g=K.grp(m==500?x+8:x,0,m==500?-9:-5.5,city);K.cyl(.18,.18,3,0xdde2ea,0,0,0,g,8);const s=K.sign(m+'m',5,2.4,m==500?'#d8452f':'#1f4f86','#fff',160);s.position.set(0,4,0);g.add(s);g.gl=K.glow(0xffd860,9,0,4,-.3,g,0);g.m=m;return g});
  const doll=K.doll({color:0x3f77c9,hat:true,k:3});city.add(doll);doll.position.set(43,0,-3.6);doll.rotation.y=Math.PI;

  // 밤 도시
  const win=K.tex(128,128,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<6;j++)for(let i=0;i<6;i++)if(R()<.55){x.fillStyle=R()<.8?'#ffd98a':'#cfe6ff';x.fillRect(i*21+5,j*21+5,11,12)}});
  for(let i=0;i<17;i++){const h=4+R()*6;K.box(6,h,6,new T.MeshStandardMaterial({color:[0x3b4668,0x55486a,0x3e5560][i%3],emissive:0xffffff,emissiveMap:win,emissiveIntensity:.9}),-66+i*7,0,-17-R()*6,city)}
  const far=K.grp(0,0,0,city);
  // 부산 가는 눈길
  for(let i=0;i<22;i++){const h=K.house({w:5,d:4,h:3,rh:2,wall:0xd8c8b0,roof:0xeaf0ff,x:66+i*16+R()*6,z:(i%2?1:-1)*(15+R()*10)});h.wm.emissiveIntensity=1.6;city.add(h)}
  K.pine(130,i=>[55+R()*420,(i%2?1:-1)*(8+R()*40),3+R()*4,0],0x3d6670,city);
  for(let i=0;i<16;i++){const z=(i%2?1:-1)*(75+R()*50),h=20+R()*30,x=60+i*30;K.add(new T.ConeGeometry(h*1.4,h,9),glowMat(0x46588a,0x141e3c),x,h/2-1,z,far);K.add(new T.ConeGeometry(h*.49,h*.35,9),glowMat(0xe8f0ff,0x46557a),x,h*.825-.9,z,far)}
  const post=K.grp(55,0,-5.8,city);K.cyl(.2,.2,3,0x8a6a48,0,0,0,post,8);const bs=K.sign('부산 →',6,2.4,'#2a7a54','#fff',160);bs.position.set(0,4,0);bs.rotation.y=-Math.PI/2+.5;post.add(bs);
  const snow=K.fall(500,[120,30,50],new T.SphereGeometry(.13,5,4),new T.MeshBasicMaterial({color:0xf4f8ff}));

  // 소리 선수
  const run=K.grp(-40,0,0);const body=K.grp(0,3.4,0,run);
  const gold=glowMat(0xffc93a,0xc07800,.9);K.add(new T.TorusGeometry(2.3,.55,14,48),gold,0,0,0,body);K.add(new T.TorusGeometry(1.15,.24,10,36),gold,0,0,0,body);
  K.glow(0xffc040,9,0,0,-.5,body,.65);
  const feet=[-1,1].map(s=>K.rbox(1.5,.8,1,.3,gold,0,0,s*.8,run));
  // 등에 멘 봇짐: 둥근 보따리, 십자로 묶은 끈, 위의 납작한 매듭
  const pack=K.grp(-1.9,3.5,0,run);const cloth=glowMat(0xe0567a,0x701830,.6),tie=glowMat(0xf3e6c4,0x5a4a28,.5);
  K.add(new T.SphereGeometry(1.6,22,16),cloth,0,0,0,pack).scale.set(.95,.95,1.15);
  const s1=K.add(new T.TorusGeometry(1.6,.16,8,40),tie,0,0,0,pack);s1.rotation.y=Math.PI/2;s1.scale.set(1.17,.97,1);
  const s2=K.add(new T.TorusGeometry(1.6,.16,8,40),tie,0,0,0,pack);s2.scale.set(.97,.97,1);
  K.add(new T.SphereGeometry(.42,12,10),cloth,0,1.65,0,pack);
  for(const s of[-1,1]){const e=K.add(new T.SphereGeometry(.45,12,8),cloth,0,1.7,s*.7,pack);e.scale.set(.6,.45,1.5);e.rotation.x=s*.25}
  const echo=[0,1,2].map(()=>K.add(new T.TorusGeometry(2.3,.16,8,40),new T.MeshBasicMaterial({color:0xffd870,transparent:true}),0,3.4,0));

  const TK=[[S0,0],[L(2)+1.3,.30],[L(2)+3.4,.90],[L(3),1.1],[X(3)-1,1.27],[L(4)+.8,1.28],[L(5)+1.6,1.5]];
  const tau=t=>{if(t<=TK[0][0])return 0;for(let i=1;i<TK.length;i++){const [a,va]=TK[i-1],[b,vb]=TK[i];if(t<b)return mix(va,vb,(t-a)/(b-a))}return 1.5};
  const G=X(5)-1.6;
  const cam=[[0,-57,44,25,-14,24,-4],[L(0)+1.3,-53,43,27,-10,25,-4],[L(0)+3.3,28,39,30,39,35,0],[X(0),33,39,28,40,35,0],[L(1)+1.8,0,26,77,-1,13,0],[L(2)-.6,-4,24,75,-3,13,0],[L(2)+1.5,-19,10,32,-20,5,0],[X(2),0,23,73,1,12,0],
    [L(3)+1,15,9,34,30,2.2,0],[X(3),22,8.5,32,34,2,0],[L(4),23,8.5,32,35,2,0],[L(4)+.9,23,37,36,37,33,0],[L(4)+2.8,25,37,34,38,33,0],[L(4)+4.8,10,25,74,8,13,0],
    [L(5)+1,29,10,32,37,4,0],[L(5)+3,30,9,28,40,4,0],[L(6),25,11,14,60,3,-1],[L(6)+3.5,36,17,17,90,2,-1],[DUR,54,30,20,140,0,0]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);
    const ta=tau(t),gone=t>L(5)+3.6;
    const big=clamp((c[2]-20)/30,1,1.75);
    const rise=sm(L(5)+1.5,L(5)+3.6,t);far.visible=rise>.01;far.scale.y=Math.max(.01,rise);
    city.visible=t>X(0)-.2;sky.visible=!gone;earth.visible=!gone;div.visible=t>L(1)&&!gone&&c[2]>55;div.scale.x=Math.max(.01,sm(L(1),L(1)+1.2,t));
    earth.face(37,127,Math.sin(t*.2)*.15);
    // 라디오 내려앉기
    const d=sm(L(0)+2.6,L(0)+3.8,t),b=t>L(0)+3.8?Math.abs(Math.sin((t-L(0)-3.8)*9))*Math.exp(-(t-L(0)-3.8)*4)*1.4:0;
    radio.visible=t>L(0)+2.6;radio.position.y=Y+7.6+14*(1-d*d)+b;
    ant.scale.y=Math.max(.05,back(L(0)+4.2,L(0)+5.2,t));
    const hit=t-(L(4)+.8),on=hit>0;
    dial.emissiveIntensity=on?1.6+.5*Math.sin(t*12):.25;rg.material.opacity=on?Math.max(.3,1-hit*.5):0;
    rrings.forEach((r,i)=>{const k=(hit*.9+i/3)%1;r.visible=on&&hit<4;r.scale.setScalar(.3+k*1.8);r.material.opacity=1-k});
    // 전파
    const wp=u=>{const k=clamp(u/1.28,0,1);return[mix(-33,40,k),Y+11.5*k*k*k,1.5*k]};
    const w=wp(ta);wave.position.set(...w);wave.visible=!on;wave.scale.setScalar(big*(1+.15*Math.sin(t*14)));
    tail.forEach((m,i)=>{const u=ta-(i+1)*.025;m.visible=!on&&u>0;m.position.set(...wp(Math.max(0,u)))});
    // 소리
    const u=Math.max(0,t-G),x=ta<1.5?-40+ta*80/1.5:40+5*u+.55*u*u;
    const moving=(t>S0&&ta<1.5)||u>0;
    run.position.set(x,moving?Math.abs(Math.sin(t*7))*.7:0,0);
    const turn=sm(L(5)+3.2,L(5)+4.6,t);
    body.rotation.y=mix(.5,Math.PI*2+Math.PI/2,turn);body.rotation.z=moving?.08*Math.sin(t*7):0;
    feet.forEach((f,i)=>{const p=moving?Math.sin(t*14+i*Math.PI):0;f.position.set(p*1.2,Math.max(0,p)*.6,(i?1:-1)*.9)});
    run.visible=t>X(0);run.scale.setScalar(big);
    const pk=back(L(5)+4.4,L(5)+5.1,t);pack.visible=pk>.01;pack.scale.setScalar(Math.max(.01,pk));
    echo.forEach((e,i)=>{const k=(t*1.6+i/3)%1;e.visible=moving&&u<=0;e.position.set(x-1-k*7*big,3.4*big,0);e.rotation.y=.5;e.scale.setScalar(big*(1-k*.6));e.material.opacity=.8*(1-k)});
    // 종
    const s=t-S0;log.position.z=s<0?4+2.5*sm(S0-1.2,S0-.3,t)-4.2*sm(S0-.3,S0,t):mix(2.3,4,sm(0,1,s));
    bg.material.opacity=s>0?Math.max(0,1-s*.5):0;
    signs.forEach(g=>{const p=ta*1000/3,q=p>=g.m?1:0;g.gl.material.opacity=q*(g.m==100||g.m==300||g.m==500?.8:.35)*(t<G?1:0);g.scale.setScalar((1+(big-1)*.7)*(1+((g.m==100||g.m==300)&&q?.25*Math.max(0,1-(p-g.m)/80):0)))});
    doll.position.y=ta>=1.5&&t<L(5)+3.5?Math.abs(Math.sin(t*8))*1.2:0;
    snow(t,.08,clamp(x,0,400),0,0,t>L(1)?1:0);
    // 글자
    if(t>S0-1&&t<L(6))K.hud(ta.toFixed(2)+'초','초시계',1);else K.hud('','',0);
    K.note(on&&t<L(6)?'달 도착 1.3초':'',on&&t<L(6)?sm(0,.3,hit):0);
    const inW=(a,z)=>sm(a,a+.4,t)*(1-sm(z-.4,z,t));
    K.lab('s','소리',x,7.4*big,0,inW(S0-1,L(4))+inW(L(4)+3.6,L(5)+3));
    K.lab('r','전파',w[0],w[1]+3,w[2],inW(S0-.8,L(3))*sm(50,65,c[2]));
    const rem=Math.max(0,Math.floor((40-x)*500/80/10)*10);
    K.lab('m','남은 '+rem+'m',(x+40)/2+2,9,0,inW(L(3)+.8,L(4)));
    K.lab('d','달',40,Y+10.5,0,inW(L(0)+.3,L(0)+2.2));
    K.lab('q','부산까지?',x,8.5,0,sm(L(6)+4.5,L(6)+5,t));
  }}
export const cues=(L,X,DUR)=>{const S0=L(1)+4.4;return[
  [L(0)+2.6,'whoosh',.2,1.1,900,200],[L(0)+3.8,'thud',.3,90,.4],[L(0)+4.3,'pop',.2,700],[L(1),'whoosh',.18,1.2,200,900],
  [S0,'bell',.45,150,3.5],[S0+.05,'beep',.12,1200],
  [L(2)+1.3,'pop',.25,520],[L(2)+3.4,'pop',.25,660],
  ...[...Array(8)].map((_,i)=>[L(3)+.2+i*.35,'tick',.2]),[L(3)+.5,'rise',.15,2.8,200,700],
  [L(4)+.8,'bell',.25,880,1.2],[L(4)+.9,'beep',.15,900],
  [L(5)+1.6,'bell',.25,520,1.4],[L(5)+1.7,'sad',.2],[L(5)+3.2,'whoosh',.2,1,300,1200],[L(5)+4.4,'pop',.25,400],
  [L(6),'wind',.08,DUR-L(6),450,1,1.5],...[...Array(12)].map((_,i)=>[X(5)-1+i*.6,'thud',.1*(1-i/16),130,.15])]};
