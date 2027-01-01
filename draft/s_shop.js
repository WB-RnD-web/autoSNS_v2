import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const st=K.stage('city',{sky:[[0,'night'],[L(6),'gold',3.5]],road:false,cars:false,open:30});
  const red=K.std(0xf0102c,.5,{emissive:0xb0001a,emissiveIntensity:.55}),hair=K.std(0x6c3418,.48,{emissive:0x2a0f04,emissiveIntensity:.55}),hair2=K.std(0x8a4a24,.44,{emissive:0x341505,emissiveIntensity:.55}),wood=K.std(0xd9a66c,.6,{emissive:0x3a2008,emissiveIntensity:.35});
  const ball=(r,m,x,y,z,g)=>K.add(new T.SphereGeometry(r,24,18),m,x,y,z,g);
  // 빨간 댕기
  const daenggi=(par,x,y,z,s)=>{const g=K.grp(x,y,z,par);g.scale.setScalar(s);
    for(const q of[-1,1]){const l=K.add(new T.TorusGeometry(.28,.12,10,20),red,q*.34,.06,0,g);l.scale.set(1.25,.75,1);l.rotation.z=q*.45}
    ball(.18,red,0,0,.04,g);g.tails=[-1,1].map(q=>{const p=K.grp(q*.08,-.05,.05,g);K.box(.2,1,.08,red,0,-1,0,p);p.rotation.z=q*.28;return p});return g};
  // 밤색 가발 (얼굴 쪽 +z)
  const wig=K.grp(0,0,0);
  const cap=K.add(new T.SphereGeometry(1.1,32,18,0,Math.PI*2,0,Math.PI*.42),hair,0,.04,-.04,wig);cap.rotation.x=-.28;
  const tube=(pts,r,m)=>{K.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),18,r,8),m,0,0,0,wig);ball(r*1.05,m,...pts[pts.length-1],wig)};
  for(let i=0;i<30;i++){const a=(62+i*(236/29))*Math.PI/180,s=Math.sin(a),c=Math.cos(a),q=1+(i%2)*.06;
    tube([[s*.25,1.12,c*.25],[s*.98*q,.7,c*.98*q],[s*1.22*q,-.1,c*1.22*q],[s*1.28*q,-.75,c*1.28*q],[s*1.02,-1.08-(i%3)*.06,c*1.02]],.17,i%3?hair:hair2)}
  for(let i=0;i<6;i++){const d=i*.07;tube([[-.4,1.1,.1],[.1+d,1.08-d*.5,.72+d*.3],[.75+d*.3,.75-d,.82],[1.14,.25-d,.55],[1.22,-.4-d,.5]],.12,i%2?hair:hair2)}
  const bow=daenggi(wig,1.24,.45,.9,1.15);const glint=K.glow(0xffd0c0,1.2,0,.15,.3,bow,.5);
  // 가게
  const wall=K.std(0x2f7f86,.8,{emissive:0x123c40,emissiveIntensity:.5}),trim=K.std(0xffe3b0,.7,{emissive:0x7a5a28,emissiveIntensity:.35});
  K.box(22.6,.3,11.4,K.std(0x9a6a44,.75,{emissive:0x2a1808,emissiveIntensity:.4}),0,0,-2.5);
  for(let i=0;i<11;i++)K.box(.06,.02,11.4,K.std(0x6d4428,.8),-10+i*2,.3,-2.5);
  K.box(2.6,9,.5,wall,-9.7,0,-8);K.box(16.6,9,.5,wall,2.7,0,-8);K.box(2.8,2.6,.5,wall,-7,6.4,-8);
  for(const x of[-11,11]){K.box(.5,9,11,wall,x,0,-2.7);K.box(.7,.4,11.2,trim,x,9,-2.7)}K.box(22.6,.4,.7,trim,0,9,-8);
  const door=K.grp(-8.4,.3,-7.8);K.box(2.8,6.1,.2,K.std(0xc8452f,.6),1.4,0,0,door);K.box(1.8,2.4,.22,K.std(0xffe2a0,.5,{emissive:0xffc860,emissiveIntensity:.6}),1.4,3,0,door);ball(.15,K.std(0xffd25a,.3,{metalness:.7}),2.4,2.8,.2,door);
  const sign=K.sign('WIGS',8,2.2,'#d8452f','#fff4d8',200);sign.position.set(0,10.5,-7.8);S.add(sign);
  for(let i=0;i<22;i++)K.glow(0xffd27a,.9,-10.5+i,9.5,-7.4,S,.8);
  // 선반과 다른 가발들
  for(const y of[3,5.6]){K.box(9,.2,1,trim,3.2,y,-7.3);for(let i=0;i<5;i++){const x=-.4+i*1.8;ball(.48,wood,x,y+.9,-7.2);const h=K.add(new T.SphereGeometry(.62,18,12,0,Math.PI*2,0,Math.PI*.62),K.std([0x241712,0x4a2a18,0x6b3a20,0x1b1310][(i+(y>4?1:0))%4],.5),x,y+.98,-7.3);h.rotation.x=-.5}}
  const win=K.add(new T.PlaneGeometry(3.4,4.4),new T.MeshBasicMaterial({color:0x22335c}),-3,5,-7.72);
  for(const x of[-4.75,-3,-1.25])K.box(.12,4.6,.1,trim,x,2.7,-7.68);
  const night=new T.Color(0x22335c),morn=new T.Color(0xffe6ae);const sun=K.glow(0xffd58a,12,-3,5,-7.3,S,0);
  // 진열대
  K.cyl(1.7,2,.7,trim,0,.3,-1,S,32);K.cyl(.35,.5,1.9,wood,0,1,-1);ball(1.05,wood,0,3.9,-1);K.glow(0xffdf9a,8,0,3.9,-2.6,S,.4);
  const lamp=new T.PointLight(0xffe4c0,26,22,1.5);lamp.position.set(0,7.5,2);S.add(lamp);
  const lamp2=new T.PointLight(0xffd8ac,10,20,1.5);lamp2.position.set(5,6,1);S.add(lamp2);
  // 손님 인형
  const skin=K.std(0x9a6038,.6,{emissive:0x2c1406,emissiveIntensity:.4});
  const doll=col=>{const g=K.grp(0,0,0),m=K.std(col,.7,{emissive:col,emissiveIntensity:.18});K.cyl(.45,1.15,2.6,m,0,0,0,g,24);K.cyl(.22,.22,.5,skin,0,2.5,0,g);
    for(const q of[-1,1]){const a=K.cyl(.16,.16,1.5,m,q*.72,1,0,g);a.rotation.z=q*.28;ball(.2,skin,q*.93,.98,0,g)}
    g.head=K.grp(0,3.7,0,g);ball(.85,skin,0,0,0,g.head);return g};
  const who=[doll(0xf2b21f),doll(0x7a4fc4),doll(0x2f9a5a)];
  const refl=K.grp(0,0,0);refl.add(wig.clone());ball(.82,skin,0,-.05,0,refl);
  const way=[[[-7,-11],[-6,-4.5],[3.9,-1.5]],[[-7,-11],[-7,-6],[-7.6,-1]],[[-7,-11],[-6.5,-6],[-4,.6]]];
  // 거울
  const mir=K.grp(7,0,-3.6);K.box(3.6,6,.3,trim,0,.6,0,mir);K.box(3.1,5.5,.1,K.std(0xbfe4f2,.5,{metalness:.15,emissive:0x36586a,emissiveIntensity:.6}),0,.85,.17,mir);K.box(4,.6,1.2,trim,0,0,0,mir);
  // 금화 탑
  const tower=K.grp(6.6,.3,1);const gold=K.std(0xffc632,.3,{metalness:.55,emissive:0x8a5600,emissiveIntensity:.55}),gold2=K.std(0xffe27a,.3,{metalness:.55,emissive:0x9a6a10,emissiveIntensity:.55});
  const coins=[...Array(56)].map((_,i)=>{const g=K.grp(0,0,0,tower);K.cyl(1.7,1.7,.4,gold,0,0,0,g,32);K.cyl(1.18,1.18,.44,gold2,0,0,0,g,32);return g});
  const at=i=>i?L(4)+.4+5*Math.pow((i-1)/55,.75):L(3)+1.1;
  const cg=K.glow(0xffd76a,5,0,.6,0,tower,0);
  // 도시 건물
  const wt=K.tex(128,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<14;j++)for(let i=0;i<6;i++)if(R()<.5){x.fillStyle=['#ffd98a','#fff0c8','#bfe0ff'][(R()*3)|0];x.fillRect(i*21+5,j*18+5,12,10)}});
  for(let i=0;i<14;i++){const x=-52+i*8,z=-19-(i%3)*7,h=15+R()*22;K.box(6.6,h,6,new T.MeshStandardMaterial({color:[0x4a5878,0x6a4a5c,0x3e6068,0x7a5a48][i%4],roughness:.85,emissive:0xffffff,emissiveMap:wt,emissiveIntensity:.9}),x,0,z);K.box(7,.5,6.4,trim,x,h,z);if(i%3==0){K.cyl(.1,.1,4,0x888888,x,h,z);K.glow(0xff5040,2,x,h+4,z,S,.8)}}
  // 수출품 상자 열 개
  const card=K.std(0xc69159,.8,{emissive:0x4a2c10,emissiveIntensity:.4}),tape=K.std(0xead9ac,.6,{emissive:0x5a4a20,emissiveIntensity:.3}),bx=i=>-15.75+i*3.5,MY=4,BX=bx(MY);
  const boxes=[...Array(10)].map((_,i)=>{const g=K.grp(bx(i),0,9);K.box(3,2.6,3,card,0,0,0,g);K.box(.6,.06,3.04,tape,0,2.6,0,g);K.box(.6,2.6,.04,tape,0,0,1.5,g);return g});
  const tie=K.grp(0,0,0,boxes[MY]);K.box(.42,.12,3.14,red,0,2.62,0,tie);K.box(3.14,.12,.42,red,0,2.65,0,tie);K.box(.42,2.7,.08,red,0,0,1.55,tie);
  const big=daenggi(tie,0,3.3,.3,2);big.tails.forEach((p,i)=>{p.position.z=1.0});const bg=K.glow(0xff9a80,7,0,2.8,-.5,tie,.35);
  const T1=L(0)+4.8,HOP=L(2)+.2,BACK=X(2)+.6;
  const P=[[-16,24,-6],[10,23,14],[0,3.9,-1]];
  const cam=[[T1,0,5.9,12,0,3.1,-1],[X(0),3.2,5.8,11.5,0,3.3,-1],[L(1)+1.2,-1,9,19,-3.5,3,-4],[X(1),-1,8,17,-1.5,3,-3],[L(2)+1.3,5.6,5.4,9.4,4.7,3.6,-1.8],[X(2),3.8,5,8.8,4.6,3.8,-1.8],
    [L(3)+1.4,8.5,6,13,4,2,0],[X(3),7.5,4.6,11.5,4.8,1.8,.5],[L(4)+1.5,7,10,28,4,5,0],[X(4),1,18,54,3,10.5,0],[L(5)+1.6,0,17,38,0,2,9],[X(5),-1.5,14,34,-.3,2,9],[L(6)+2.2,BX+2,6,19,BX,2.8,9],[DUR,BX-.6,5,15.5,BX,3,9]];
  return t=>{
    const u=clamp(t/T1,0,1),k=mix(u,sm(0,1,u),.6);
    const fly=[0,1,2].map(j=>(1-k)*(1-k)*P[0][j]+2*k*(1-k)*P[1][j]+k*k*P[2][j]);
    if(t<T1)K.cam([fly[0]+mix(2,0,k),fly[1]+mix(1.5,2,k),fly[2]+mix(14,13,k)],[fly[0],fly[1]-mix(.5,.8,k),fly[2]],44);
    else{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44)}
    st.up(t);K.note('',0);
    door.rotation.y=-1.9*sm(L(1)-.5,L(1)+.3,t);
    who.forEach((g,i)=>{const a=L(1)+i*.7,p=clamp((t-a)/3.2,0,1),w=way[i],s=p<.4?0:1,q=p<.4?p/.4:(p-.4)/.6;g.visible=t>a;
      g.position.set(mix(w[s][0],w[s+1][0],q),.3+(p>0&&p<1?.22*Math.abs(Math.sin(t*9)):0),mix(w[s][1],w[s+1][1],q));g.head.rotation.y=i?.35*Math.sin(t*.9+i*2):0});
    const h=who[0],turn=sm(HOP+.9,HOP+1.5,t)*(1-sm(BACK-.6,BACK,t)),yaw=.85*Math.sin((t-HOP-.9)*1.9)*turn;
    h.head.rotation.y=yaw;h.head.rotation.z=.12*Math.sin((t-HOP)*1.9)*turn;
    const go=sm(HOP,HOP+.9,t)*(1-sm(BACK,BACK+.9,t)),arc=Math.sin(Math.PI*go)*2.4;
    if(t<T1){wig.position.set(...fly);wig.scale.setScalar(mix(2.3,1.25,k));wig.rotation.set(.15*Math.sin(t*3)*(1-k),(-.45+.45*Math.sin(t*2.6))*(1-k),.22*Math.sin(t*2.3)*(1-k))}
    else{const land=Math.exp(-(t-T1)*4)*Math.sin((t-T1)*14);
      wig.position.set(mix(0,3.9,go),mix(3.9,4.02,go)+arc,mix(-1,-1.5,go));wig.scale.set(mix(1.25,.94,go)*(1+land*.08),mix(1.25,.94,go)*(1-land*.14),mix(1.25,.94,go)*(1+land*.08));
      wig.rotation.set(0,go>.98?yaw:.18*Math.sin((t-T1)*.9)*(1-go),go>.98?h.head.rotation.z:0)}
    glint.material.opacity=.25+.6*Math.pow(Math.max(0,Math.sin(t*3)),6);
    bow.tails.forEach((p,i)=>p.rotation.z=(i?1:-1)*.28+.18*Math.sin(t*5+i)*(t<T1?2:.5));
    refl.visible=go>.98;refl.position.set(6.85,4.1,-3.3);refl.scale.set(.9,.9,.08);refl.rotation.set(0,0,-h.head.rotation.z);refl.position.x-=yaw*.5;
    tower.visible=t>L(3)+.6&&t<L(5)+1.2;tower.position.y=.3-30*sm(L(5),L(5)+1.2,t);
    let top=0;coins.forEach((g,i)=>{const a=at(i),p=clamp((t-a)/(i?.3:.6),0,1);g.visible=t>a;if(t>a)top=i;
      const bounce=i?0:Math.abs(Math.sin((t-a-.6)*9))*Math.exp(-(t-a-.6)*3)*(t>a+.6?1.2:0);
      g.position.set(Math.sin(i*2.4)*.09,i*.45+(1-p*p)*(i?2.5:6)+bounce,Math.cos(i*1.7)*.09);g.rotation.set(i?0:(1-p)*5,i*.4,0)});
    cg.position.y=top*.45+.6;cg.material.opacity=t>at(0)?.35+.25*Math.sin(t*6):0;
    boxes.forEach((g,i)=>{const a=L(5)+.1+i*.22,s=back(a,a+.5,t);g.visible=s>.01;g.scale.setScalar(Math.max(.01,s));
      g.position.y=i==MY?.9*Math.abs(Math.sin((t-L(5)-4)*4))*sm(L(5)+3.8,L(5)+4.1,t)*(1-sm(L(5)+5.5,L(5)+6,t)):0});
    const ti=back(L(5)+3.4,L(5)+4,t);tie.visible=ti>.01;tie.scale.setScalar(Math.max(.01,ti));
    big.tails.forEach((p,i)=>p.rotation.z=(i?1:-1)*.3+.14*Math.sin(t*3+i*2));bg.material.opacity=.2+.2*Math.sin(t*4);
    const m=sm(L(6),DUR-.5,t);wall.color.set(0x2f7f86).lerp(morn,m*.85);wall.emissive.set(0x123c40).lerp(new T.Color(0x6a4a22),m);win.material.color.copy(night).lerp(morn,m);sun.material.opacity=.8*m;sun.scale.setScalar(12+10*m);
    lamp.position.set(mix(0,BX+4,m),7.5,mix(2,15,sm(L(5),L(5)+1,t)));lamp.color.set(0xffd59a).lerp(morn,m);lamp.intensity=26+30*m;
    if(t<T1){const f=sm(T1-1.5,T1,t);lamp.position.set(mix(fly[0]+2,0,f),mix(fly[1]+3,7.5,f),mix(fly[2]+6,2,f));lamp.intensity=mix(70,26,f)}
    if(t>=L(4)+.4&&t<L(5))K.hud('1970년','9,000만 달러 넘게',sm(L(4)+.4,L(4)+.8,t)*(1-sm(L(5)-.4,L(5),t)));
    else if(t>=L(3)+.8&&t<L(4)+.4)K.hud('1965년','160만 달러쯤',sm(L(3)+.8,L(3)+1.2,t));
    else K.hud('','',0);
    K.lab('w','가발',BX,6.4,9,sm(L(5)+4.2,L(5)+4.6,t)*(1-sm(L(6),L(6)+.5,t)));
  }}
export const cues=(L,X,DUR)=>[[.1,'whoosh',.22,1.6,300,1400],[L(0)+2.2,'whoosh',.18,1.4,500,1200],[L(0)+4.8,'thud',.22,160,.25],[L(0)+5,'bell',.16,880,1.2],
  [L(1)-.4,'bell',.18,1200,.8],[L(1)+.5,'tick',.14],[L(1)+1.2,'tick',.14],[L(1)+1.9,'tick',.14],[L(2)+.2,'whoosh',.16,.8,400,1200],[L(2)+1.1,'pop',.25,520],[L(2)+3.2,'bell',.1,990,1],[X(2)+.6,'whoosh',.12,.8,1200,400],
  [L(3)+1.7,'coin',.35],...[...Array(16)].map((_,i)=>[L(4)+.7+i*.31,'coin',.13]),[L(4)+.5,'rise',.08,5,300,1100],[L(4)+5.6,'bell',.2,660,1.6],
  ...[...Array(10)].map((_,i)=>[L(5)+.2+i*.22,'pop',.14,320+i*30]),[L(5)+3.6,'bell',.18,880,1.4],[L(6)+.3,'rise',.07,3,400,800],[L(6)+2.4,'bell',.12,1040,1.8]];
