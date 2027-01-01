import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,S}=K;
  const st=K.stage('room',{night:true});
  const lights=[];S.traverse(o=>{if(o.isLight)lights.push(o)});
  const basic=(o)=>new T.MeshBasicMaterial(o);
  const plane=(w,h,m,x,y,z,p)=>K.add(new T.PlaneGeometry(w,h),m,x,y,z,p);

  // 달력
  const page=y=>K.tex(384,448,(x,w,h)=>{x.fillStyle='#f4ecd8';x.fillRect(0,0,w,h);x.fillStyle='#b8362a';x.fillRect(0,0,w,96);x.fillStyle='#fff';x.textAlign='center';x.font='800 56px P';x.fillText('달 력',w/2,68);x.fillStyle='#1d1a17';x.font='800 150px P';x.fillText(''+y,w/2,260);x.font='800 70px P';x.fillText('1월 1일',w/2,380)});
  const pages={};for(let y=1983;y<=1992;y++)pages[y]=page(y);
  const cal=K.grp(-1.4,4.9,-4.3);
  K.box(2.8,.16,.12,0x3a2a1c,0,-.04,0,cal);
  const base=plane(2.6,3,basic({map:pages[1992],color:0xe8e0cc}),0,-1.5,.02,cal);
  const fp=K.grp(0,0,.08,cal);
  const fly=plane(2.6,3,basic({map:pages[1992],color:0xfff8e8,transparent:true,side:T.DoubleSide}),0,-1.5,0,fp);

  // 텔레비전
  const tv=K.tv({x:-4.1,z:-2.6,ry:.3});
  const noise=K.tex(128,128,(x,w,h)=>{for(let j=0;j<h;j+=3)for(let i=0;i<w;i+=3){const v=60+K.R()*190|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i,j,3,3)}},1,1);
  const nm=basic({map:noise,transparent:true});plane(1.9,1.55,nm,-.35,1.6,1.02,tv);
  const sm0=basic({color:0x3f74b0,transparent:true,opacity:0});plane(1.9,1.55,sm0,-.35,1.6,1.04,tv);
  const tp=K.plane({len:1.8,color:0x2b4f8a});tv.add(tp);
  const tvl=K.glow(0xcfe4ff,4,-.35,1.6,1.4,tv,.35);

  // 길과 비행기
  const road=K.box(3.8,.04,7,K.std(0x8a7a62,.9),2,0,.4);
  const big=K.plane({len:3.2,color:0x2f62b0});big.position.set(2,1.1,-3.1);big.rotation.y=.35;
  const stand=K.cyl(.1,.4,1.2,0x55463a,2,0,-3.1);

  // 차단봉
  const bar=K.grp(0,0,.8);
  K.box(.36,1.5,.36,0x4a4f58,4,0,0,bar);
  const arm=K.grp(4,1.35,0,bar);
  for(let i=0;i<8;i++)K.box(.48,.18,.18,K.std(i%2?0xf5f0e6:0xc8342a,.6,{emissive:i%2?0x55524c:0x5a140e}),-.24-i*.48,-.09,0,arm);
  const sign=K.sign('50세 이상',2.6,.8,'#fff3c8','#a01c12',256);sign.position.set(-2,.55,.14);sign.material.transparent=true;arm.add(sign);

  // 인형
  const old=K.doll({color:0x7a5a3a,hat:0x3c3c44,k:.85});
  const young=K.doll({color:0x3f77c9,k:.85});
  const more=[0xe0567a,0xe0a21c,0x3a9a6a,0xd8523a].map(c=>K.doll({color:c,k:.8}));
  const billM=basic({map:K.tex(320,150,(x,w,h)=>{x.fillStyle='#b9d0a8';x.fillRect(0,0,w,h);x.strokeStyle='#1f3a26';x.lineWidth=12;x.strokeRect(6,6,w-12,h-12);x.lineWidth=4;x.strokeRect(22,22,w-44,h-44);x.fillStyle='#14281a';x.textAlign='center';x.font='800 70px P';x.fillText('10000',w/2,100)}),color:0xd8d8c8});
  const bills=g=>{for(let i=0;i<3;i++){const b=plane(1.15,.55,billM,(i-1)*.14,i*.2,i*.05,g);b.rotation.z=(1-i)*.16}};
  const money=K.grp(0,0,0);bills(money);
  const mg=K.glow(0xffe08a,2.2,0,.2,0,money,.5);

  // 금고
  const safe=K.grp(-1.7,0,-.9);const iron=K.std(0x47515c,.45,{metalness:.5,emissive:0x151a20});
  K.box(1.9,.2,1.3,iron,0,0,0,safe);K.box(1.9,.2,1.3,iron,0,1.9,0,safe);
  for(const x of[-.85,.85])K.box(.2,1.7,1.3,iron,x,.2,0,safe);
  K.box(1.5,1.7,.15,0x14171b,0,.2,-.55,safe);
  const door=K.grp(-.75,1.05,.68,safe);
  K.box(1.5,1.7,.16,K.std(0x67737f,.4,{metalness:.5,emissive:0x1c222a}),.75,-.85,0,door);
  const wheel=K.grp(.75,0,.16,door);K.add(new T.TorusGeometry(.32,.06,8,24),K.std(0xe8c46a,.35,{metalness:.6,emissive:0x4a3810}),0,0,0,wheel);
  for(let i=0;i<3;i++){const s=K.box(.66,.07,.07,0xe8c46a,0,-.035,0,wheel);s.rotation.z=i*Math.PI/3}
  const paid=K.grp(0,0,0);bills(paid);

  // 여권과 도장
  const pp=K.grp(0,2.3,2.6);
  const pageT=(seal)=>K.tex(320,420,(x,w,h)=>{x.fillStyle='#f3ead2';x.fillRect(0,0,w,h);x.strokeStyle='#b9a981';x.lineWidth=4;x.strokeRect(14,14,w-28,h-28);x.fillStyle='#4a3f2c';x.textAlign='center';x.font='800 46px P';x.fillText(seal?'사 증':'여 권',w/2,80);if(!seal){x.fillStyle='#cbbd98';x.fillRect(90,110,140,160);for(let i=0;i<4;i++)x.fillRect(40,300+i*28,240,10)}});
  K.box(3.6,2.45,.08,K.std(0x24503a,.6,{emissive:0x0c2418}),0,-1.225,-.08,pp);
  plane(1.7,2.25,basic({map:pageT(false),color:0xddd5c0}),-.87,0,0,pp);
  plane(1.7,2.25,basic({map:pageT(true),color:0xeee6d0}),.87,0,0,pp);
  const inkM=basic({map:K.tex(320,240,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle=x.fillStyle='#b81e18';x.lineWidth=12;x.strokeRect(10,10,w-20,h-20);x.textAlign='center';x.font='800 84px P';x.fillText('1년에',w/2,100);x.fillText('1번',w/2,200)}),transparent:true});
  const ink=plane(1.5,1.15,inkM,.87,-.25,.02,pp);ink.rotation.z=.12;
  const stamp=K.grp(.87,-.25,0,pp);
  K.box(.96,.72,.08,K.std(0xe8564a,.6,{emissive:0x8a1c14}),0,-.36,.04,stamp);
  K.box(1,.76,.18,K.std(0xd9a86a,.5,{emissive:0x5a3c1c}),0,-.38,.17,stamp);
  const hm=K.std(0xb98350,.45,{emissive:0x4a2c12});
  const hd=K.cyl(.11,.17,.5,hm,0,0,0,stamp);hd.rotation.x=Math.PI/2;hd.position.set(0,0,.5);
  K.add(new T.SphereGeometry(.2,16,12),hm,0,0,.84,stamp);

  // 맡긴 돈 팻말
  const dep=K.sign('200만 원 · 1년',3,.8,'#fff3c8','#3a2408',320);dep.position.set(-1.7,2.75,-.8);dep.rotation.x=-.3;S.add(dep);

  // 교실 문
  const gate=K.grp(2,0,-2.7);const wood=K.std(0x9a6a3c,.7,{emissive:0x3a2410});
  for(const x of[-1.15,1.15])K.box(.25,3.1,.35,0x5a3a22,x,0,0,gate);
  K.box(2.55,.25,.35,0x5a3a22,0,3.1,0,gate);
  K.box(2.05,3.05,.12,wood,0,0,0,gate);
  K.box(1.4,.9,.04,basic({color:0xffe6ae}),0,1.75,.08,gate);
  K.box(.06,.9,.06,0x5a3a22,0,1.75,.11,gate);
  K.add(new T.SphereGeometry(.1,10,8),K.std(0xe8c46a,.3,{metalness:.6}),.75,1.3,.14,gate);
  const gs=K.sign('교육장',1.9,.55,'#f6efdc','#2a1c10',200);gs.position.set(0,3.6,.2);gate.add(gs);
  const gg=K.glow(0xffdf9a,6,0,2,.3,gate,0);

  const cam=[[0,-1.4,3.6,5.4,-1.4,3.2,-4.3],[X(0),-1.4,3.5,3.6,-1.4,3.2,-4.3],
    [L(1)+.8,-3.2,2.5,2.8,-3.9,1,-2.6],[X(1),-3.6,2.1,1.8,-4.1,1.05,-2.6],
    [L(2)+.6,1.2,4.6,9.4,1.2,.3,0],[L(3)-.3,1.8,4,8.8,1.6,.5,.3],
    [X(3),3,3.3,7.8,2,.9,.8],
    [L(4)+1,-.4,3.6,6.4,-.7,.5,-.8],[X(4),-1,3,5.2,-1,.55,-.9],
    [L(5)+.8,.2,5.8,8.2,0,1.9,2.4],[X(5),0,5.4,7.6,0,1.9,2.5],
    [L(6)+1,.3,3.8,9,.1,1.4,-1.5],[L(6)+3.4,.1,3.8,8.6,0,1.5,-1.5],[X(6),-1.2,3.5,3.2,-1.4,3.1,-4.3],
    [L(7)+.7,.6,4.4,9.6,1.6,.4,0],[X(7),3.2,3.8,8.6,1.8,.4,-.5],
    [L(8)+1,2,3.6,8,2,.9,-2],[DUR,2,3,5.8,2,1.2,-2.7]];
  const hop=(a,b,t)=>t>a&&t<b?Math.abs(Math.sin((t-a)*9))*.12:0;
  const show=(g,k,s=1)=>{g.visible=k>.01;g.scale.setScalar(s*Math.max(.01,k))};

  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.film(1);
    lights.forEach(l=>{const u=l.userData,b=l.intensity===u.w?u.b:l.intensity;u.b=b;l.intensity=u.w=b*.5});K.hud('','',0);K.note('',0);
    // 달력
    const fwd=t>L(6),v=fwd?mix(1983,1989,sm(L(6)+1.2,X(6)-.5,t)):mix(1992,1983,sm(L(0)+.8,L(0)+4.4,t));
    const lo=Math.floor(v),hi=Math.ceil(v),p=fwd?v-lo:hi-v;
    base.material.map=pages[fwd?hi:lo];fly.material.map=pages[fwd?lo:hi];
    fp.visible=p>.001;fp.rotation.x=-p*2.6;fly.material.opacity=1-p*p;

    cal.scale.setScalar(1+.07*Math.max(0,Math.sin(Math.PI*clamp((t-X(6)+.5)/.6,0,1))));
    cal.visible=t<L(1)+.4||t>L(6)-.1;
    // 텔레비전
    noise.offset.set((Math.sin(Math.floor(t*12)*91.7)*43)%1,(Math.sin(Math.floor(t*12)*47.3)*29)%1);
    const on=sm(L(1)+.3,L(1)+1.3,t);nm.opacity=1-.92*on;sm0.opacity=on*.95;tv.screen.color.setScalar(.6+.15*Math.sin(t*23));
    const fk=back(L(1)+.9,L(1)+1.6,t),q=sm(L(1)+.9,X(1),t);show(tp,fk);tp.scale.z*=.25;
    tp.position.set(-.35+mix(-.25,.15,q),mix(1.3,1.75,q)+.04*Math.sin(t*3),1.16);tp.rotation.z=.14*(1-q*.6);
    tvl.material.opacity=.25+.1*Math.sin(t*17);
    // 비행기와 차단봉
    const pk=back(L(2),L(2)+.6,t)*(1-sm(L(8)-.2,L(8)+.3,t));show(big,pk);stand.visible=pk>.01;big.position.y=1.15+.1*Math.sin(t*1.5);
    road.visible=t>L(2)-.2;
    const bk=back(L(2)+.1,L(2)+.7,t);show(bar,bk*(1-sm(L(8)+.2,L(8)+.8,t)));
    const down=sm(L(2)+2.3,L(2)+2.8,t),up=back(L(7)+.4,L(7)+1,t);
    let ang=1.45*(1-down)+1.45*up;
    if(t>L(2)+2.8&&t<L(2)+3.3)ang+=Math.abs(Math.sin((t-L(2)-2.8)*12))*.12*(1-(t-L(2)-2.8)*2);
    arm.rotation.z=-ang;
    arm.position.y=1.35+(t>L(3)+2&&t<L(3)+3?.04*Math.sin(t*40):0);
    sign.material.opacity=1-.9*sm(L(6)+.4,L(6)+3.6,t);sign.visible=t<L(7)+.4;
    // 인형 둘
    const a=sm(L(2)+.5,L(2)+2.3,t),side=sm(L(2)+2.6,L(2)+3.6,t),go=sm(L(7)+1.3,L(8)+1.6,t);
    show(old,back(L(2)+.1,L(2)+.6,t)*(1-sm(L(7)-.4,L(7),t)));
    old.position.set(mix(1,.1,side),hop(L(2)+.5,L(2)+2.3,t),mix(3,-1,a));old.rotation.y=t<L(4)?Math.PI/2:Math.PI;
    const b=sm(L(2)+1.6,L(2)+3.4,t);
    show(young,back(L(2)+.3,L(2)+.8,t));
    young.position.set(2.4,hop(L(2)+1.6,L(2)+3.4,t)+hop(L(3)+.3,L(3)+1.8,t)+hop(L(7)+1.3,L(8)+1.6,t),mix(mix(3.8,1.7,b),-1.3,go));young.rotation.y=Math.PI/2;
    const mk=back(L(3)+.4,L(3)+1,t)*(1-sm(L(4)-.4,L(4),t));show(money,mk);
    money.position.set(3.4+(t>L(3)+1&&t<L(3)+3?.12*Math.sin(t*11):0),1.4+.5*sm(L(3)+1,L(3)+1.6,t),young.position.z+.2);
    more.forEach((g,i)=>{const s=L(7)+1+i*.45,w=sm(s,s+3.6,t);show(g,back(s-.3,s+.2,t));g.position.set([.8,3.2,1.5,2.8][i],hop(s,s+3.6,t)+hop(L(8)+3+i*.2,L(8)+3.4+i*.2,t),mix(4.2,[-.7,-.4,.3,.6][i],w));g.rotation.y=Math.PI/2});
    // 금고
    const sk=back(L(4)+.2,L(4)+.9,t)*(1-sm(L(6),L(6)+.5,t));show(safe,sk);
    const shut=sm(L(4)+4.2,L(4)+4.5,t);door.rotation.y=-1.9*sm(L(4)+.9,L(4)+1.5,t)*(1-shut*shut);
    wheel.rotation.z=4*sm(L(4)+4.6,L(4)+5.6,t);
    safe.position.y=t>L(4)+4.5&&t<L(4)+4.9?Math.abs(Math.sin((t-L(4)-4.5)*16))*.1:0;
    const m=sm(L(4)+2,L(4)+3.6,t);paid.visible=t>L(4)+1.4&&t<L(4)+4.45;
    paid.position.set(mix(.1,-1.7,m),mix(1.7,.25,m)+Math.sin(m*Math.PI)*1.4,mix(-.6,-.8,m));
    // 여권
    const vk=back(L(5),L(5)+.6,t)*(1-sm(L(6)-.2,L(6)+.3,t));show(pp,vk);pp.rotation.set(-1.15,.04*Math.sin(t*.8),0);
    const hit=L(5)+2.3,dn=sm(hit-.45,hit,t),lift=sm(hit+.3,hit+.9,t),away=1-dn+lift;
    stamp.visible=t>L(5)+.8&&t<hit+.9;
    stamp.position.set(.87+1.15*away,-.25,.03+.85*away+(t<hit-.45?.08*Math.sin(t*5):0));
    stamp.rotation.y=.8*away;
    ink.visible=t>=hit;
    // 교실 문
    const dk=sm(L(8),L(8)+.6,t);gate.visible=t>L(8);gate.position.y=mix(5,0,dk*dk)+(t>L(8)+.6&&t<L(8)+1?Math.abs(Math.sin((t-L(8)-.6)*16))*.12:0);
    gg.material.opacity=.6*sm(L(8)+2.5,L(8)+4,t);
    const fade=u=>1-sm(u,u+.4,t);
    K.lab('o','쉰 살',old.position.x,2.1,old.position.z,sm(L(2)+2.8,L(2)+3.2,t)*fade(L(4)-.4));
    K.lab('y','마흔아홉',1.4,.9,1.9,sm(L(3)+.2,L(3)+.6,t)*fade(X(3)));
    show(dep,back(L(4)+4.6,L(4)+5.1,t)*fade(L(5)-.3));
  }}
export const cues=(L,X,DUR)=>[
  ...[...Array(9)].map((_,i)=>[L(0)+1.1+i*.34,'flap',.2]),[L(0)+4.5,'bell',.15,660,1],
  [L(1)+.3,'beep',.08,900],[L(1)+1.3,'whoosh',.18,1.2,300,1400],
  [L(2)+.1,'pop',.25,420],[L(2)+2.7,'clang',.3],
  [L(3)+.4,'coin',.25],[L(3)+2,'sad',.18],
  [L(4)+.3,'thud',.3,80,.4],[L(4)+2,'whoosh',.15,1,400,1200],[L(4)+3.6,'coin',.2],[L(4)+4.45,'thud',.5,55,.6],[L(4)+4.6,'clang',.2],
  [L(5),'pop',.2,500],[L(5)+2.3,'thud',.45,90,.3],
  ...[...Array(6)].map((_,i)=>[L(6)+1.5+i*.6,'flap',.18]),[X(6)-.4,'bell',.25,880,1.4],
  [L(7)+.4,'rise',.15,.7,300,900],[L(7)+1,'bell',.2,1040,1],
  ...[...Array(8)].map((_,i)=>[L(7)+1.4+i*.35,'pop',.1,340+i*30]),
  [L(8)+.6,'thud',.4,70,.5],[L(8)+3,'bell',.12,520,1.5]];
