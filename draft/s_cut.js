// 줄: 0 싹둑, 엿하고 바꿈 1 엿장수가 머리카락도 모음 2 짧은 머리는 안 받음 3 긴 머리는 엿 한 뼘 더 4 얻다 쓰려고? 5 빨간 댕기를 따라가자
import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  K.ground(700,['#eef3f8','#e2eaf2','#f7f9fc','#d8d2c6'],60,'#e9eff6');
  K.hills(16,90,170,16,40,0xbfcfe0);K.clouds(10,240,60,14,26,.8);
  K.pine(70,i=>{const a=R()*6.28,r=32+R()*40;return[Math.cos(a)*r,-Math.abs(Math.sin(a)*r)-4,3+R()*4,0]},0x3f6e5c);
  const wood=K.std(0x8a5a32,.85),white=K.std(0xfffaf0,.5,{emissive:0x554e40,emissiveIntensity:.35}),black=K.std(0x17120f,.38),red=K.std(0xe8141c,.5,{emissive:0x9a0008,emissiveIntensity:.55}),skin=K.std(0xdcb283,.6),steel=K.std(0xd5dde6,.25,{metalness:.8});
  const ball=(r,m,x,y,z,p,sx=1,sy=1,sz=1)=>{const q=K.add(new T.SphereGeometry(r,16,12),m,x,y,z,p);q.scale.set(sx,sy,sz);return q};

  // 초가집, 장독, 울타리
  const hemi=new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2);
  const choga=(x,z,k,ry)=>{const g=K.grp(x,0,z);g.scale.setScalar(k);g.rotation.y=ry;
    K.box(5,2.4,3.6,K.std(0xd3b183,.95),0,0,0,g);for(const q of[-2.5,-.8,.8,2.5])K.box(.18,2.4,.18,wood,q,0,1.82,g);
    K.box(1.2,1.8,.08,K.std(0xf4e6c4,.9),0,.1,1.82,g);K.box(.06,1.8,.1,wood,0,.1,1.85,g);K.box(.9,.8,.08,K.std(0xf4e6c4,.9),1.7,1,1.82,g);K.box(5.4,.25,1,wood,0,0,2.2,g);
    K.add(hemi,K.std(0xc59a45,.95),0,2.3,0,g).scale.set(3.5,1.7,2.8);K.add(hemi,K.std(0xffffff,.9),0,2.95,0,g).scale.set(2.5,1.14,1.9)};
  choga(-7,-8,1.15,.3);choga(8,-11,1.1,-.25);choga(-19,-14,1,.5);choga(21,-12,1,-.5);choga(1,-22,1,0);
  K.jars(9,i=>[3+(i%5)*1.5+(i>4?.7:0),-5-(i>4?1.5:0),.7+(i%3)*.15]);
  for(let i=0;i<9;i++)ball(.5,K.std(0xffffff,.9),3+(i%5)*1.5+(i>4?.7:0),i>4?0:0,-4.2-(i>4?3:0),S,1.2,.25,.8);
  K.inst(new T.CylinderGeometry(.09,.12,1.5,6),wood,130,(o,c,i)=>{o.position.set(-28+i*.43,.7+.08*(i%3),-16);c.setRGB(.55,.4,.25)});
  K.box(56,.12,.14,wood,0,1,-15.9);

  // ★ 주인공: 땋은 머리 타래와 새빨간 댕기 (모든 장면에서 같은 모양)
  const hair=()=>{const g=K.grp(0,0,0);
    for(let i=0;i<17;i++){const s=i%2?1:-1,r=.4-i*.009,q=ball(r,black,s*.15,1.5-i*.168,0,g,.85,.95,.8);q.rotation.z=s*.65}
    K.cyl(.29,.29,.46,red,0,-1.5,0,g,16);
    ball(.2,red,0,-1.22,.3,g,1.3,1,.8);for(const s of[-1,1])ball(.17,red,s*.25,-1.16,.24,g,1.4,.8,.7).rotation.z=s*.5;
    const tip=K.add(new T.ConeGeometry(.25,.8,12),black,0,-1.8,0,g);tip.rotation.x=Math.PI;
    const gold=K.std(0xffd45a,.35,{metalness:.5,emissive:0x8a6200,emissiveIntensity:.5});
    g.tails=K.grp(0,-1.3,.36,g);g.tl=[-1,1].map(s=>{const q=K.grp(s*.12,0,s*.04,g.tails);K.box(.38,1.15,.07,red,0,-1.15,0,q);
      const e=K.add(new T.ConeGeometry(.269,.34,4,1,false,Math.PI/4),red,0,-1.32,0,q);e.rotation.x=Math.PI;e.scale.z=.18;
      for(const y of[-1.02,-.88])K.box(.39,.05,.09,gold,0,y,0,q);q.rotation.z=s*.16;return q});
    return g};
  const H=hair();
  const stub=K.grp(0,4.9,2);for(let i=0;i<22;i++){const s=i%2?1:-1;ball(.41,black,s*.15,.15+i*.17,0,stub,.85,.95,.8).rotation.z=s*.65}

  // 가위
  const scissor=(len)=>{const g=K.grp(0,0,0);g.arm=[-1,1].map(s=>{const a=K.grp(0,0,s*.06,g);
      const b=K.add(new T.ConeGeometry(.2,len,4),steel,-len/2,0,0,a);b.rotation.z=Math.PI/2;b.scale.z=.35;
      K.box(len*.5,.16,.1,steel,len*.22,-.08,0,a);K.add(new T.TorusGeometry(.38,.11,10,22),K.std(0x3a3f48,.35,{metalness:.7}),len*.5+.3,0,0,a);return a});
    ball(.13,wood,0,0,.14,g);g.open=v=>g.arm.forEach((a,i)=>a.rotation.z=(i?1:-1)*v);return g};
  const big=scissor(2.6),small=scissor(1.2);
  const flash=K.glow(0xfff2c0,4,0,4.9,2.6,S,0);
  const bits=[...Array(18)].map(()=>{const q=K.box(.04,.28,.04,black,0,0,0);return{q,vx:(R()-.5)*3,vy:R()*2,vz:R()*1.5,r:R()*6}});

  // 얼굴 없는 나무 인형
  const person=(col,vendor)=>{const g=K.grp(0,0,0);
    g.legs=[-1,1].map(s=>{const p=K.grp(s*.22,.85,0,g);K.cyl(.15,.17,.85,K.std(vendor?0xe8e0cc:0x3b4a66,.8),0,-.85,0,p,10);return p});
    K.cyl(.34,.58,1.05,K.std(col,.7),0,.75,0,g,18);
    g.arms=[-1,1].map(s=>{const p=K.grp(s*.45,1.65,0,g);K.cyl(.11,.13,.8,K.std(col,.7),0,-.8,0,p,10);ball(.15,skin,0,-.88,0,p);p.rotation.z=s*.2;return p});
    g.head=K.grp(0,2.15,0,g);ball(.38,skin,0,0,0,g.head);
    if(vendor){K.cyl(.72,.72,.07,0x5a3d22,0,.2,0,g.head,22);K.cyl(.28,.36,.34,0x6e4c2c,0,.25,0,g.head,16);K.cyl(.365,.37,.09,0x1f5fa8,0,.28,0,g.head,16);ball(.14,K.std(0x2f8f5a,.7),.65,.22,.1,g.head)}
    else{K.add(hemi,K.std(0xf4f1e8,.8),0,.04,0,g.head).scale.set(.43,.43,.43);ball(.16,K.std(0xf4f1e8,.8),0,.08,-.42,g.head)}
    return g};
  const man=person(0x9a6a3a,true),mom=person(0x3f8f88,false);

  // 지게 + 엿판 + 머리카락 광주리
  const jige=K.grp(4.2,0,0);
  for(const z of[-.6,.6]){const p=K.box(.18,3.1,.18,wood,-.2,0,z,jige);p.rotation.z=-.06;K.box(1.5,.15,.15,wood,.55,1.25,z,jige)}
  for(const y of[.6,1.8,2.6])K.box(.14,.14,1.4,wood,-.2+y*.06,y,0,jige);
  K.box(1.9,.18,1.7,K.std(0xb5813f,.8),.75,1.4,0,jige);for(const z of[-.85,.85])K.box(1.9,.18,.08,wood,.75,1.55,z,jige);
  for(let i=0;i<7;i++){const q=K.cyl(.1,.1,1.25,white,.15+i*.21,1.68,0,jige,10);q.rotation.x=Math.PI/2;q.position.set(.1+i*.22,1.68,0)}
  K.cyl(1,.72,.65,0xc08f4a,0,2.5,0,jige,18);K.add(new T.TorusGeometry(1,.09,8,26),wood,0,3.15,0,jige).rotation.x=Math.PI/2;
  for(let i=0;i<9;i++)ball(.3,black,Math.cos(i*2.4)*.55*(i?1:0),3.02+(i%3)*.06,Math.sin(i*2.4)*.55*(i?1:0),jige,1.1,.75,1);
  const prop=K.box(.13,1.7,.13,wood,-.75,0,0,jige);prop.rotation.z=-.38;
  // 동네에서 모여드는 머리 뭉치
  const clump=(k)=>{const g=K.grp(0,0,0);ball(.3*k,black,0,0,0,g,1.2,.8,1);for(let i=0;i<9;i++){const q=K.add(new T.TorusGeometry(.25*k,.055*k,6,14,4),black,(R()-.5)*.3*k,(R()-.5)*.2*k,(R()-.5)*.3*k,g);q.rotation.set(R()*6,R()*6,R()*6)}return g};
  const gather=[0,1,2,3].map(()=>clump(1));
  const short=clump(1.5);
  const no=K.grp(0,0,0);for(const s of[-1,1])K.box(.2,1.3,.18,red,0,-.65,0,K.grp(0,0,0,no)).parent.rotation.z=s*.78;

  // 엿
  const tray=K.grp(2,0,3.1);K.box(1.6,.14,1.2,wood,0,0,0,tray);
  const ys=[0,1,2,3].map(i=>{const g=K.grp(-.5+i*.34,.3,0,tray);const q=K.add(new T.CylinderGeometry(.13,.13,1.3,12),white,0,0,0,g);q.rotation.x=Math.PI/2;return g});
  const rod=(m)=>{const g=K.grp(0,0,0);const q=K.add(new T.CylinderGeometry(.24,.24,1,16),m,.5,0,0,g);q.rotation.z=Math.PI/2;return g};
  const yeot=rod(white),extra=rod(white);const yg=K.glow(0xffe9a0,2.6,0,0,0,S,0);
  const snow=K.fall(220,[30,14,20],new T.SphereGeometry(.05,6,4),K.std(0xffffff,.9,{emissive:0x888888}));

  const tc=.95,dep=L(5)+4.4;
  const cam=[[0,.2,3.4,8.1,0,3.15,2],[tc,0,3.3,8.2,0,3,2],[2.4,.4,4.6,8.8,.4,.5,2.2],[L(1),1,4.4,9.4,.7,.5,2],[L(1)+2.8,-3,6.5,17,0,1,-2],[X(1),2,5.5,15,1,1.2,-1],[L(2)+1,-.2,3.5,11,-.2,1.5,.8],[X(2),.8,3.2,10,.4,1.7,.8],[L(3)+1.2,1.2,3.8,11,.5,1.6,1.4],[X(3),2,3.5,10,.9,1.7,1.5],[L(4)+1.6,9,5.2,9,3.6,2.3,0],[X(4),10,4.8,6.4,4.4,3,0],[L(5)+1.6,6.4,3.2,6,5,3,.3],[dep,5.8,3,4.9,5.4,3,.4],[DUR,.2,5.6,10,5,2.4,0]];

  return t=>{
    const go=Math.max(0,t-dep),dx=go<1?go*go*.8:1.6*go-.8;
    const c=path(cam,t);K.cam([c[0]+dx,c[1],c[2]],[c[3]+dx,c[4],c[5]],42);K.env('day','day',0,70,330,26,2+dx,0,0);K.hud('','',0);K.note('',0);
    // 지게와 엿장수
    const come=sm(L(1),L(1)+3.4,t),walkIn=t>L(1)&&t<L(1)+3.4,walking=walkIn||go>0,lift=sm(dep-.5,dep,t);
    const jx=mix(-15,4.2,come)+dx,bob=walking?Math.abs(Math.sin(t*6))*.12:0;
    jige.visible=t>L(1);man.visible=t>L(1);
    jige.position.set(jx,lift*.35+bob,walkIn?-1.5*(1-come):0);prop.visible=!walking&&lift<.5;
    const beside=sm(L(1)+3,L(1)+4,t)*(1-sm(dep-1.2,dep-.4,t));
    man.position.set(jx+mix(1.3,-2.3,beside),bob,mix(0,.9,beside));
    man.legs.forEach((p,i)=>p.rotation.z=walking?(i?1:-1)*.45*Math.sin(t*6):0);
    const shakeK=sm(L(2)+1.8,L(2)+2.1,t)*(1-sm(X(2)-.2,X(2)+.2,t)),sh=Math.sin((t-L(2))*9)*shakeK;
    man.head.rotation.set(0,sh*.9,sh*.15);man.head.position.x=sh*.22;
    man.arms[0].rotation.z=-.2-1.3*sm(L(3)+.5,L(3)+1,t)*(1-sm(L(4),L(4)+.5,t));
    man.arms[1].rotation.z=.2+shakeK*(2.3+.35*Math.sin(t*10));
    // 어머니 인형
    const mk=back(L(1)+3.8,L(1)+4.4,t);mom.visible=mk>.01&&t<dep;mom.scale.setScalar(Math.max(.01,mk));mom.position.set(-2.8,0,.6);
    const give=sm(L(2)+.3,L(2)+1.4,t)*(1-sm(X(2)-.4,X(2)+.2,t));mom.arms[1].rotation.z=.2+1.3*Math.max(give,sm(L(3),L(3)+.8,t)*(1-sm(L(4),L(4)+.5,t)));
    // 짧은 머리
    const sk=back(L(2),L(2)+.4,t)*(1-sm(L(3)-.3,L(3)+.2,t));short.visible=sk>.01;short.scale.setScalar(Math.max(.01,sk));
    short.position.set(mix(-1.7,-.4,give),1.75,1.1);
    const nk=back(L(2)+2,L(2)+2.4,t)*(1-sm(X(2),X(2)+.4,t));no.visible=nk>.01;no.scale.setScalar(Math.max(.01,nk));no.position.set(man.position.x,3.8,.9);
    gather.forEach((g,i)=>{const a=L(1)+3.2+i*.55,u=clamp((t-a)/1,0,1);g.visible=u>0&&u<1;const s=[[-7,-6],[8,-9],[-12,-4],[10,-4]][i];g.position.set(mix(s[0],jx,u),mix(1,3.2,u)+Math.sin(u*Math.PI)*4,mix(s[1],0,u))});
    // ★ 타래: 매달림 → 싹둑 → 마당 → 내밀기 → 지게 위
    const f=clamp((t-tc)/.75,0,1),land=clamp((t-tc-.75)/.5,0,1),up=sm(L(3),L(3)+1.2,t),hop=clamp((t-L(4)-.4)/1.2,0,1);
    let x=0,y=mix(3.2,.38,f*f)+Math.sin(land*Math.PI)*.45,z=mix(2,2.3,f),rz=f*f*Math.PI/2;
    if(t<tc){rz=.035*Math.sin(t*5)}
    x=mix(x,-.4,up);y=mix(y,3,up);z=mix(z,.7,up);
    if(hop>0){x=mix(-.4,jx,hop);y=mix(3,3.65,hop)+Math.sin(hop*Math.PI)*1.8;z=mix(.7,.35,hop)}
    if(go>0||hop>=1){x=jx;y=3.65+lift*.35+bob}
    H.position.set(x,y,z);H.rotation.z=rz;
    H.tails.rotation.z=-rz+.14*Math.sin(t*3.2)-(go>0?.35:0);H.tl.forEach((q,i)=>q.rotation.z=(i?1:-1)*.16+.1*Math.sin(t*4+i*2));
    const cutK=sm(tc,tc+.9,t);stub.position.set(cutK*-.4,4.9+cutK*cutK*5,2);stub.visible=t<tc+1.1;
    // 큰 가위
    big.visible=t<tc+1.3;big.position.set(mix(2.4,.9,sm(0,tc-.15,t))+sm(tc+.3,tc+1.3,t)*6,4.9,2.35);
    big.open(t<tc-.14?.42+.05*Math.sin(t*8):.42*(1-sm(tc-.14,tc,t))+.3*sm(tc+.25,tc+.6,t));
    flash.material.opacity=sm(tc-.05,tc,t)*(1-sm(tc,tc+.35,t));
    bits.forEach(b=>{const u=t-tc;b.q.visible=u>0&&u<1.4;b.q.position.set(b.vx*u,4.9+b.vy*u-3.5*u*u,2+b.vz*u);b.q.rotation.z=b.r+u*6});
    // 엿 몇 가락
    tray.visible=t<L(1)+.8;ys.forEach((g,i)=>{const k=back(2.5+i*.4,2.95+i*.4,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k));g.position.y=.3+(1-sm(2.5+i*.4,2.95+i*.4,t))*1.5});
    // 한 뼘 더
    const a=L(3)+1,cut=L(3)+2.8,len=t<cut?mix(.4,3,sm(a,a+1.5,t)):1.9,show=t>a&&t<L(4)+.4;
    yeot.visible=show;yeot.position.set(-1.6,1.65,1.25);yeot.scale.x=len;
    const fly=sm(cut,cut+.8,t);extra.visible=show&&t>=cut;extra.position.set(.3+fly*.5,1.65-fly*.6+Math.sin(fly*Math.PI)*.5,1.25+fly*1);extra.scale.x=1.1;
    yg.position.set(1.4,1.1,2.4);yg.material.opacity=.7*sm(cut,cut+.2,t)*(1-sm(cut+.8,cut+1.4,t));
    small.visible=t>a+.6&&t<L(4)+.2;small.scale.setScalar(1.3);small.position.set(.3,mix(-1,.65,sm(a+.6,cut-.2,t))-sm(cut+.6,cut+1.4,t)*.35,1.55);small.rotation.z=-Math.PI/2;small.open(.5*(1-sm(cut-.12,cut,t))+.4*sm(cut+.2,cut+.5,t));
    K.lab('y','한 뼘 더!',1.4,1.25,2.4,sm(cut+.2,cut+.5,t)*(1-sm(L(4),L(4)+.3,t)));
    K.lab('q','어디에 쓰려고?',jx-.4,5.1,0,sm(L(4)+1.9,L(4)+2.3,t)*(1-sm(X(4),X(4)+.4,t)));
    K.lab('d','빨간 댕기',x+1.5,y+.85,z,sm(L(5)+2,L(5)+2.4,t)*(1-sm(dep+1,dep+1.5,t)));
    snow(t,.07,jx,0,0,sm(L(5),L(5)+2,t))}}
export const cues=(L,X,DUR)=>[[.95,'clang',.35,900],[1,'whoosh',.5,300,1200],[1.7,'thud',.35,90,.35],[2.6,'pop',.2,500],[3,'pop',.2,560],[3.4,'pop',.2,620],[3.8,'pop',.2,700],
  [L(1)+.2,'clang',.15,1200],[L(1)+.6,'clang',.15,1200],[L(1)+1.6,'clang',.15,1200],[L(1)+4.2,'pop',.15,400],[L(1)+4.8,'pop',.15,460],[L(1)+5.3,'pop',.15,520],
  [L(2)+.1,'pop',.2,300],[L(2)+2,'sad',.22],[L(3)+.1,'whoosh',.6,250,900],[L(3)+1,'rise',1.4,250,700],[L(3)+2.8,'clang',.25,1100],[L(3)+3,'bell',.15,880,.8],
  [L(4)+.4,'whoosh',.8,300,1400],[L(4)+1.6,'thud',.2,140,.25],[L(5)+2,'bell',.14,660,1],[L(5)+4.4,'clang',.15,1200],[L(5)+5,'clang',.15,1200],[L(5)+6,'tick',.2],[L(5)+6.5,'tick',.2],[L(5)+7,'tick',.2],[0,'wind',.04,DUR,300,1,1]];
