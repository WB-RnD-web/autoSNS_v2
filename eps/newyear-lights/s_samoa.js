import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const sea=K.water(1600,1600,120,0x17528c);
  const o=new T.Object3D(),col=c=>new T.Color(c);
  const basic=(c,p={})=>new T.MeshBasicMaterial({color:c,...p});
  const many=(geo,mat,n)=>{const q=K.inst(geo,mat,n,(d,c)=>{c.setRGB(1,1,1)});q.frustumCulled=false;return q};
  const put=(q,i,x,y,z,sx,sy=sx,sz=sx,ry=0)=>{o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(0,ry,0);o.updateMatrix();q.setMatrixAt(i,o.matrix)};

  // 섬 둘
  const isle=(cx,r)=>{const g=K.grp(cx,0,0),mats=[];
    const M=c=>{const m=K.std(c,.85,{emissive:c,emissiveIntensity:.28});mats.push([m,col(c)]);return m};
    const sand=M(0xd9c08a),green=M(0x2f8a52),hill=M(0x22703f),trunk=M(0x8a6238),leaf=M(0x37a05a);
    K.cyl(r,r+3,2,sand,0,-.5,0,g,40);K.cyl(r*.8,r*.88,1.2,green,0,1.4,0,g,40);
    [[-.4,-.38,11],[.08,-.5,15],[.46,-.3,9]].forEach(([a,b,h])=>K.add(new T.ConeGeometry(r*.34,h,9),hill,a*r,2.4+h/2,b*r,g));
    [[-.85,.15],[-.68,.45],[.8,.2],[.66,.5],[-.72,-.3],[.78,-.22],[.05,.82]].forEach(([a,b],i)=>{const p=K.grp(a*r,1.6,b*r,g),h=6+(i%3)*1.4;K.cyl(.25,.45,h,trunk,0,0,0,p,7);
      for(let j=0;j<6;j++){const q=K.grp(0,h,0,p);q.rotation.y=j*1.047+i;const l=K.add(new T.SphereGeometry(1,8,6),leaf,1.8,-.3,0,q);l.scale.set(2.2,.18,.6);l.rotation.z=-.35}});
    const hs=[[-.48,.36],[-.2,.55],[.22,.54],[.5,.32],[.34,.08]].map(([a,b],i)=>{const h=K.house({w:3.4,d:2.8,h:2.2,rh:1.5,wall:0xf1e6d0,roof:[0xc9503c,0x3d6fb0][i%2],x:cx+a*r,z:b*r});h.position.y=2.5;return h});
    const gl=hs.map(h=>K.glow(0xffc870,6,h.position.x,4,h.position.z+2,S,.4));
    return{mats,hs,gl}};
  const sa=isle(-34,18),am=isle(34,15);

  // 큰 달력
  const page=(d,w,bg,band)=>K.tex(512,576,(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle=band;x.fillRect(0,0,W,130);x.textAlign='center';x.textBaseline='middle';
    x.fillStyle='#fff';x.font='800 84px P';x.fillText('12월',W/2,70);x.fillStyle='#1d2330';x.font='800 230px P';x.fillText(d,W/2,295);x.fillStyle=band;x.font='800 108px P';x.fillText(w,W/2,480)});
  const PG=new T.PlaneGeometry(17,19),pm=m=>basic(0xe8e8e8,{map:m,side:T.DoubleSide,transparent:true,fog:false});
  const cal=K.grp(-34,2.6,-2);
  K.box(18.4,21,.6,0x7a4a2c,0,1.6,-.2,cal);for(const x of[-7,7])K.box(.8,3,.8,0x5a3720,x,0,-.2,cal);
  for(const x of[-5,0,5])K.add(new T.TorusGeometry(.8,.22,8,20),K.std(0xd8dde4,.3,{metalness:.6}),x,22.4,.4,cal).rotation.y=Math.PI/2;
  K.add(PG,pm(page('31','토요일','#fff0b8','#d88a12')),0,12.4,.3,cal);
  const p30=K.add(PG,pm(page('30','금요일','#ffffff','#2d6fc4')),0,0,0,S);
  const piv=K.grp(0,21.9,.7,cal),p29=K.add(PG,pm(page('29','목요일','#ffffff','#d8452f')),0,-9.5,0,piv);

  // 작은 달력들: 금요일 장이 차례로 날아간다
  const card=(t,bg,fg)=>basic(0xdddddd,{side:T.DoubleSide,map:K.tex(128,152,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.fillRect(0,0,w,32);x.textAlign='center';x.textBaseline='middle';x.font='800 82px P';x.fillText(t,w/2,94)})});
  const cg=new T.PlaneGeometry(3.2,3.8),mF=card('금','#ffffff','#2d6fc4'),mS=card('토','#ffd45a','#a8560c');
  const cards=[...Array(26)].map((_,i)=>{const a=-.25+i/25*(Math.PI+.5),r=i%2?27:23,x=-34+Math.cos(a)*r,z=Math.sin(a)*r*.85;
    const g=K.grp(x,2.4,z);const b=K.add(cg,mS,0,0,0,g),f=K.add(cg,mF,0,0,.12,g);b.rotation.x=-.3;return{g,f,x,z}});

  // 날짜 금
  const A=[[-320,-40],[-170,-40],[-105,-95],[-45,-68],[35,-68],[90,-112],[180,-62],[320,-62]];
  const B=[[-320,-40],[-170,-40],[-105,-18],[-45,2],[35,2],[90,-26],[180,-62],[320,-62]];
  const at=(P,z)=>{let i=0;while(i<P.length-2&&z>P[i+1][0])i++;return mix(P[i][1],P[i+1][1],clamp((z-P[i][0])/(P[i+1][0]-P[i][0]),0,1))};
  const N=220,line=many(new T.BoxGeometry(1.3,.6,2.5),basic(0xbdf3ff,{fog:false}),N);
  const lg=[...Array(44)].map(()=>K.glow(0x55d4ff,9,0,0,0,S,.65));
  const bend=(z,t)=>{const d=Math.abs(z)/320*1.3;return back(L(2)+.8+d,L(2)+4+d,t)};
  const lp=(z,t)=>{const k=bend(z,t),c=clamp(k,0,1);return[mix(at(A,z),at(B,z),k),2.6+Math.sin(t*2.2-z*.08)*.7+34*Math.sin(Math.PI*c)*Math.exp(-z*z/9000),z]};

  // 바다의 반짝임, 구름
  const sp=[...Array(360)].map(()=>[(R()-.5)*600,(R()-.5)*500,R()*6.3]),spq=many(new T.BoxGeometry(1.8,.05,.25),basic(0x9fc8ff,{transparent:true,opacity:.6}),360);
  const cl=[...Array(34)].map((_,i)=>{const x=(R()-.5)*360,y=150+R()*110,z=40+R()*180;return{s:K.glow(0x7f9cc8,50+R()*60,x,y,z,S,.22),x,y,z}});

  // 사모아의 등불
  const lan=[...Array(80)].map((_,i)=>{const a=i*2.39996,r=20+(i%9)*1.25;return{x:-34+Math.cos(a)*r,z:Math.sin(a)*r*.9,ph:R()*6.3,d:R()}});
  const lq=many(new T.SphereGeometry(.65,8,6),basic(0xffd66a),80);
  const lgl=lan.filter((_,i)=>i%3==0).map(q=>K.glow(0xffb83c,7,q.x,2,q.z,S,0));
  const big=K.glow(0xffb640,75,-34,6,0,S,0);
  const pl=new T.PointLight(0xffc060,0,90,1.2);pl.position.set(-34,22,18);S.add(pl);
  const ring=(c,x)=>{const m=K.add(new T.RingGeometry(.96,1,80),basic(c,{transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}),x,1,0,S);m.rotation.x=-Math.PI/2;return m};
  const rs=[0,1,2].map(()=>ring(0xffd66a,-34)),ra=[0,1].map(()=>ring(0x9db8e0,34));

  // 서쪽에서 오는 화물선
  const ships=[[-76,22,32,0],[-100,-30,42,.6],[-94,54,28,1.2]].map(([x,z,len,d],i)=>{const g=K.ship({kind:'cargo',len,color:[0x2a5f96,0x9a3a30,0x2f7a62][i]});
    K.glow(0xffe2a0,9,-len*.3,9,0,g,.9);K.glow(0xffe2a0,7,len*.4,5,0,g,.8);return{g,x,z,d}});

  const cam=[[0,20,440,300,0,0,0],[2.3,-10,150,170,-22,6,0],[4.6,-28,36,82,-34,14,0],[X(0),-37,25,68,-34,15,0],[L(1)+1.5,-30,24,68,-32,16,0],
    [12.6,-14,34,84,-25,12,0],[15.8,-58,46,80,-34,6,6],[L(2),-22,76,104,-16,0,0],[L(2)+5,-48,90,128,-48,0,0],[29.3,-68,48,106,-47,4,0],
    [L(3)+.5,-10,50,96,-4,3,0],[36.5,2,42,93,-1,4,0],[DUR,14,37,90,1,5,0]];

  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,320,1700,90,0,0,0);sea.up(t,.4);
    K.hud('2011년','',sm(.4,1.2,t));K.note('',0);
    // 달력
    const f=sm(L(1)+.3,L(1)+1.3,t);piv.rotation.x=-f*2.7;p29.material.opacity=1-sm(.65,1,f);piv.visible=f<.99;
    const t1=L(1)+1.9,u=clamp((t-t1)/4.6,0,1),e=u*u*(3-2*u),land=sm(.75,1,u);
    p30.position.set(mix(-34,8,e)+Math.max(0,t-t1-4.6)*1.2,mix(15,1,e)+22*Math.sin(Math.PI*u),mix(-1.55,36,e));
    p30.rotation.set(mix(Math.sin(u*14)*.8,-Math.PI/2,land),u*12.566*(1-land),mix(u*9,6.9,land));
    p30.scale.setScalar(1-.45*e);p30.material.opacity=1-sm(L(2),L(2)+1.5,t);p30.visible=t<L(2)+1.5;
    // 작은 달력
    cards.forEach((q,i)=>{const a=L(1)+2+i*.05,k=back(a,a+.5,t)*(1-sm(L(2)+3+i*.05,L(2)+3.8+i*.05,t));q.g.visible=k>.01;q.g.scale.setScalar(Math.max(.01,k));
      q.g.position.y=3+Math.sin(t*2+i*.8*(1-sm(16,18,t)))*.45;
      const s=12.3+i*.14,v=clamp((t-s)/1.8,0,1);q.f.position.set(v*14,Math.sin(v*2.6)*11,.12+v*5);q.f.rotation.set(-.3+v*7,v*9,-v*5);q.f.scale.setScalar(Math.max(.01,1-sm(.7,1,v)));q.f.visible=v<.99});
    // 날짜 금
    for(let i=0;i<N;i++){const z=-320+i*640/(N-1),p=lp(z,t),n=lp(z+2,t);o.rotation.set(0,0,0);put(line,i,p[0],p[1],p[2],1,1,1.15+Math.abs(n[0]-p[0])*.35,Math.atan2(n[0]-p[0],2))}
    line.instanceMatrix.needsUpdate=true;
    lg.forEach((g,i)=>{const z=-240+((i*11+t*9)%480),p=lp(z,t);g.position.set(p[0],p[1],p[2])});
    sp.forEach(([x,z,ph],i)=>put(spq,i,x+Math.sin(t*.4+ph)*2,.55,z,Math.max(.05,Math.sin(t*1.7+ph)),1,1));spq.instanceMatrix.needsUpdate=true;
    cl.forEach((q,i)=>{q.s.position.x=q.x+t*(i%2?4:-4);q.s.material.opacity=.22*(1-sm(2.5,4.5,t))});
    // 밝아지는 사모아, 어두워지는 옆 섬
    const on=sm(L(2)+3.2,L(2)+8,t),off=sm(L(2)+4,L(3)+1,t);
    for(const [m,b] of sa.mats){m.color.copy(b);m.emissive.copy(b);m.emissiveIntensity=.28+.25*on}
    for(const [m,b] of am.mats){m.color.copy(b).multiplyScalar(1-.55*off);m.emissive.copy(b);m.emissiveIntensity=.28-.22*off}
    sa.hs.forEach((h,i)=>{const k=sm(L(2)+3.5+i*.5,L(2)+4+i*.5,t);h.wm.emissiveIntensity=.6+2*k;sa.gl[i].material.opacity=.4+.55*k});
    am.hs.forEach((h,i)=>{const k=sm(L(2)+4+i*.6,L(2)+5+i*.6,t);h.wm.emissiveIntensity=.6*(1-.9*k);am.gl[i].material.opacity=.4*(1-k)});
    const sync=sm(29,L(3)+4,t),beat=Math.pow(.5+.5*Math.cos((t-L(3))*4.19),3);
    lan.forEach((q,i)=>{const a=L(2)+3.4+q.d*4.5,k=back(a,a+.6,t),w=Math.sin(t*4.19+q.ph*(1-sync));put(lq,i,q.x,1.6+w*.7+(1-clamp(k,0,1))*6,q.z,Math.max(.01,k)*(1+.2*sync*beat));if(i%3==0){const g=lgl[i/3];g.position.y=1.6+w*.7;g.material.opacity=clamp(k,0,1)*(.6+.3*w)}});
    lq.instanceMatrix.needsUpdate=true;
    big.material.opacity=on*(.38+.12*beat*sync);pl.intensity=90*on;
    rs.forEach((m,i)=>{const k=((t-L(2)-4)/3.77+i/3)%1;m.visible=t>L(2)+4&&k>=0;m.scale.setScalar(6+29*Math.max(0,k));m.material.opacity=.7*(1-k)*on});
    ra.forEach((m,i)=>{const k=((t-L(3))/4.3+i/2)%1,v=sm(L(3)+2,L(3)+4,t);m.visible=v>0;m.scale.setScalar(16+10*Math.max(0,k));m.material.opacity=.45*(1-k)*v});
    // 배
    ships.forEach(s=>{const k=clamp((t-L(2)-1.2-s.d)/7.5,0,1),e=1-(1-k)*(1-k),x=mix(s.x-130,s.x,e)+Math.max(0,t-L(3)-2)*.35;s.g.visible=t>L(2)+1.2+s.d;s.g.position.set(x,sea.h(x,s.z,t,.4)*.5,s.z);s.g.wake.material.opacity=.7*(1-k*.8)});
    K.lab('s','사모아',-34,mix(32,43,sm(L(2),29,t)),-2,sm(3.8,4.6,t)*(1-sm(L(1),L(1)+.3,t)*(1-sm(L(1)+1.4,L(1)+1.8,t))));
    K.lab('l','날짜 금',-68,8,-30,sm(4.6,5.2,t)*(1-sm(L(1)-.3,L(1)+.2,t)));
    K.lab('a','아메리칸사모아',34,20,-6,sm(L(2)-.6,L(2),t));
    K.lab('w','← 호주 · 뉴질랜드',-84,13,0,sm(L(2)+3.6,L(2)+4.3,t)*(1-sm(29.6,30.2,t)));
  }}
export const cues=(L,X,DUR)=>[[0,'wind',.09,DUR,420,1,1.2],[.2,'whoosh',.18,3.6,200,900],
  ...[...Array(8)].map((_,i)=>[1+i*5.3,'whoosh',.07,2.6,160,520]),
  [L(1)+.3,'flap',.35],[L(1)+1.9,'flap',.45],[L(1)+2,'whoosh',.25,1.6,300,1500],[L(1)+2.7,'flap',.25],[L(1)+3.5,'flap',.16],
  ...[...Array(13)].map((_,i)=>[12.3+i*.28,'flap',.12]),[16.6,'bell',.12,660,1.4],
  [L(2)+.8,'rise',.14,3.2,180,620],[L(2)+4.2,'thud',.25,90,.5],
  ...[...Array(9)].map((_,i)=>[L(2)+3.6+i*.5,'pop',.13,420+i*35]),
  [L(2)+6.5,'horn',.24,105,1.6],[29.6,'horn',.14,88,1.4],
  ...[...Array(7)].map((_,i)=>[L(3)+i*1.5,'tick',.12]),
  [L(3)+4.5,'bell',.14,520,2],[X(3)+2,'bell',.1,390,2.4]];
