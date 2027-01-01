// 줄: 0 팩 백 개 쌓기 1 한 칠십 개? 2 열네 개 3 딴 길로 4 무게→개수 5 밤배 6 바나나? 7 다 쓴 종이팩 8 우리 팩부터 살리자
import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  // 항구: 바다, 부두, 건너편 불빛
  const water=K.water(900,600,60,0x1b3a5c);water.position.set(0,-1.6,-310);
  const deck=K.std(0x58667a,.85,{emissive:0x1a2434,emissiveIntensity:.6});
  K.box(240,5,100,deck,0,-5,28);
  K.box(240,.5,1,K.std(0xe8b93a,.7,{emissive:0x6a4a08}),0,0,-21.6);
  const wins=K.tex(128,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<14;j++)for(let i=0;i<6;i++)if(R()<.45){x.fillStyle=['#ffd98a','#fff1cc','#bfe0ff'][R()*3|0];x.fillRect(i*21+5,j*18+5,11,9)}});
  const bm=K.std(0x2a3550,.9,{emissive:0xffffff,emissiveMap:wins,emissiveIntensity:.9});
  for(let i=0;i<34;i++){const x=-210+i*13+R()*5,h=10+R()*28;K.box(9+R()*4,h,8,bm,x,-2,-150-R()*40);K.glow(0xffc470,5,x,0,-135,S,.7)}
  K.hills(16,330,420,30,70,0x172440);
  K.glow(0xfff3d0,38,-90,80,-260,S,.9);
  const cc=[0xb8463a,0x2f6c9e,0x2f8a66,0xc98a2a];
  for(let i=0;i<14;i++){const s=i%2?1:-1,x=s*((s>0?52:29)+(i%4)*2),y=((i/4|0)%3)*3.1;K.box3(cc[i%4],x,y,-17+(i/2|0)%2*3.4)}
  [-27,-9,27,38].forEach(x=>{K.cyl(.15,.22,9,0x2a3346,x,0,-20,S,8);K.glow(0xffd28a,6,x,9,-20,S,.9)});
  const pl=new T.PointLight(0xffc988,260,60,1.6);pl.position.set(2,14,8);S.add(pl);

  // 상표 없는 팩
  const ctex=K.tex(128,160,(x,w,h)=>{x.fillStyle='#f6f8fb';x.fillRect(0,0,w,h);x.fillStyle='#3f86d8';x.fillRect(0,104,w,56);x.fillStyle='#fff';x.beginPath();x.arc(64,66,20,0,7);x.fill();x.fillStyle='#6fb0ee';x.beginPath();x.moveTo(64,24);x.lineTo(84,62);x.arc(64,66,20,0,Math.PI);x.closePath();x.fill();x.strokeStyle='#8a98ac';x.lineWidth=5;x.strokeRect(0,0,w,h)});
  const cm=K.std(0xffffff,.6,{map:ctex,emissive:0xffffff,emissiveMap:ctex,emissiveIntensity:.25});
  const body=new T.BoxGeometry(1.04,1.35,1.04);body.translate(0,.675,0);
  const sh=new T.Shape();sh.moveTo(-.52,0);sh.lineTo(.52,0);sh.lineTo(0,.36);
  const top=new T.ExtrudeGeometry(sh,{depth:1.04,bevelEnabled:false});top.translate(0,1.35,-.52);
  const tm=K.std(0xdfe8f4,.6,{emissive:0x55637a,emissiveIntensity:.5});
  const pack=n=>[K.inst(body,cm,n,()=>{}),K.inst(top,tm,n,()=>{})];
  const main=pack(100),mini=pack(100),o=new T.Object3D(),col=new T.Color();
  const put=(set,i,x,y,z,s,lit=1,rz=0)=>{o.position.set(x,y,z);o.rotation.set(0,0,rz);o.scale.setScalar(Math.max(.001,s));o.updateMatrix();col.setRGB(lit,lit,lit);set.forEach(q=>{q.setMatrixAt(i,o.matrix);q.setColorAt(i,col)})};
  const flush=set=>set.forEach(q=>{q.instanceMatrix.needsUpdate=true;if(q.instanceColor)q.instanceColor.needsUpdate=true;q.frustumCulled=false});

  // 눈금자
  const ruler=K.grp(4.2,0,-3);K.box(.25,18,.25,0xc8d2e0,0,0,0,ruler);
  for(let i=0;i<=10;i++)K.box(i%5?.8:1.4,.1,.3,0xffffff,.4,i*1.75,0,ruler);
  const mark=K.box(8,.16,.16,new T.MeshBasicMaterial({color:0xffd23a}),-3.6,0,.4,ruler);
  const mg=K.glow(0xffd23a,3,0,0,.5,ruler,.9);

  // 밝은 길(화장지)과 어두운 길
  const bright=K.grp(0,0,0);
  K.box(17,.08,5.4,K.std(0xffe6a8,.8,{emissive:0xc89840,emissiveIntensity:.55}),10.5,0,-3.5,bright);
  for(let i=0;i<6;i++)for(const z of[-.6,-6.4])K.glow(0xffd680,1.8,3+i*2.8,.4,z,bright,.9);
  const roll=K.grp(21,0,-4);const paper=K.std(0xffffff,.9,{emissive:0x8a867c,emissiveIntensity:.55});
  K.cyl(2.8,2.8,4.8,paper,0,0,0,roll,32);K.cyl(1,1,.1,0x8a6a48,0,4.8,0,roll,24);K.cyl(.65,.65,.12,0x1c1410,0,4.82,0,roll,24);
  K.box(2.6,3.8,.12,paper,-1.3,0,2.75,roll);K.glow(0xffe2a8,12,0,3,-1,roll,.5);
  const dark=K.grp(0,0,0);
  const road=K.box(19,.07,5,K.std(0x151a24,1),-9,0,-11,dark);road.rotation.y=-.82;
  const gate=K.grp(-15.5,0,-18,dark);gate.rotation.y=.7;
  K.box(8,7,3,K.std(0x2c3242,.9),0,0,-1.6,gate);K.box(6,5,.2,new T.MeshBasicMaterial({color:0x04050a}),0,0,0,gate);K.box(8.6,.6,3.6,0x454c60,0,7,-1.4,gate);K.glow(0xff5040,3,0,6,.3,gate,.8);

  // 저울
  const scale=K.grp(-1,0,-9);const gold=K.std(0xd8ae52,.4,{metalness:.5,emissive:0x5a4010});
  K.cyl(1.8,2.2,.5,gold,0,0,0,scale);K.cyl(.3,.4,9,gold,0,0,0,scale);
  const beam=K.box(11.4,.35,.35,gold,0,9,0,scale);
  const pans=[-1,1].map(()=>{const g=K.grp(0,0,0,scale);K.cyl(2.5,2.2,.25,gold,0,-.25,0,g,28);for(const x of[-2.35,2.35])K.box(.07,5.4,.07,gold,x,0,0,g);K.box(4.8,.1,.1,gold,0,5.35,0,g);return g});
  const flatG=new T.BoxGeometry(1.3,.16,.9);
  const heaps=pans.map((p,s)=>{const g=K.grp(0,0,0,p);for(let i=0;i<(s?60:10);i++){const m=K.add(flatG,K.std([0xf2f4f8,0x9cc4ec,0xd8e2ee][i%3],.8,{emissive:0x333c4c}),(R()-.5)*3,.15+(s?i*.05:i*.07),(R()-.5)*1.6,g);m.rotation.set((R()-.5)*.4,R()*3,(R()-.5)*.4)}return g});

  // 배, 크레인, 컨테이너
  const ship=K.ship({kind:'cargo',len:46,color:0x2a4a74,ry:Math.PI});
  ship.scale.setScalar(1.15);
  const lamps=[-21,-15,-9,-3,3,9,14,20].map((x,i)=>K.glow(0xffe2a0,i%2?6:10,x,i%2?5:11,3,ship,.9));
  const steel=K.std(0xe0742c,.6,{emissive:0x5a2606}),crane=K.grp(0,0,0);
  for(const x of[-.5,15.5])for(const z of[-15,-21])K.box(.7,18,.7,steel,x,0,z,crane);
  for(const x of[-.5,15.5])K.box(.8,.8,8,steel,x,18,-18,crane);
  K.box(17,.8,.8,steel,7.5,18,-15,crane);K.box(17,.8,.8,steel,7.5,18,-21,crane);
  K.box(1.2,1,36,steel,7,18.8,-23,crane);
  const trol=K.box(2.4,.8,2,0x333a48,7,18,-10,crane),cable=K.box(.14,1,.14,0xcfd6e0,7,0,-10,crane);
  const flatM=K.std(0xffffff,.85,{emissive:0x3a4250});
  const mkBox=color=>{const g=K.grp(0,0,0);const m=K.std(color,.6,{emissive:color,emissiveIntensity:.22}),in_=K.std(0x2a2420,.9);
    K.box(11,.3,5,m,0,0,0,g);K.box(11,.3,5,m,0,5.3,0,g);K.box(11,5,.2,in_,0,.3,-2.4,g);for(const x of[-5.4,5.4])K.box(.25,5,5,m,x,.3,0,g);
    g.doors=[-1,1].map(s=>{const d=K.grp(s*5.5,0,2.5,g);K.box(5.45,5.6,.22,m,-s*2.75,0,0,d);for(let i=0;i<4;i++)K.box(.2,5,.14,m,-s*(.8+i*1.3),.3,.17,d);return d});
    K.inst(new T.BoxGeometry(1.55,.22,1.8),flatM,6*17*2,(q,c,i)=>{const cx=i%6,row=(i/6|0)%17,d=i/102|0;q.position.set(-4.3+cx*1.72+(R()-.5)*.14,.45+row*.27,d*1.9-.6+(R()-.5)*.2);q.rotation.y=(R()-.5)*.08;const v=[[.95,.96,.98],[.45,.68,.92],[.85,.82,.72],[.9,.45,.4],[.55,.82,.6]][R()*5|0];c.setRGB(...v)},g);
    for(const x of[-2.6,2.6])K.box(.16,4.7,.1,0x2b2f38,x,.3,1.25,g);
    const li=K.glow(0xffe2a8,9,0,3,2.2,g,0);g.li=li;return g};
  const box1=mkBox(0x2f7a9e),box2=mkBox(0xa84a38);
  const loose=[...Array(36)].map((_,i)=>{const m=K.add(flatG,K.std([0xf4f6fa,0x7fb2e8,0xe0685a,0x8ac89a][i%4],.8,{emissive:0x333a46}),0,0,0,S);return{m,x:2.5+R()*9,z:-6.5+R()*4,y:.1+R()*.4,r:R()*6}});

  // 바나나
  const ban=K.grp(0,0,0);const ym=K.std(0xffd52e,.55,{emissive:0x8a6a00,emissiveIntensity:.6});
  for(let i=0;i<5;i++){const g=K.grp(0,0,0,ban);g.rotation.y=(i-2)*.36;const m=K.add(new T.TorusGeometry(2,.42,10,24,2.1),ym,0,0,(i-2)*.12,g);m.rotation.z=-2.6}
  K.box(.6,1,.6,0x6a5a20,-1.8,-1.3,0,ban);

  // 우리 집 팩
  const hero=K.grp(0,0,0);K.add(body,cm,0,0,0,hero);K.add(top,tm,0,0,0,hero);const hg=K.glow(0xffe28a,5,0,.9,-.6,hero,.8);

  // 부부
  const pal=K.grp(0,0,0);K.box(5,2.2,2.4,K.std(0x9a6e42,.9,{emissive:0x2e1c0a}),1.1,0,0,pal);
  const hus=K.doll({color:0x3f77c9,hat:true,k:1.8}),wife=K.doll({color:0xe0567a,k:1.8});
  [hus,wife].forEach(d=>{pal.add(d);d.rotation.y=-Math.PI/2});
  const dk=[[0,-8.5,2],[L(0)+3,-11,2],[L(3)+1,-10,2],[X(3)+.2,-6,2],[X(4),-10,2],[L(5)+1.6,8.4,-12],[L(6)+1,0,-13],[L(7),-4,-7],[L(7)+3.4,-4,2],[X(7),-4.5,2],[L(8)+2,-7,2],[DUR,-7,2]];

  const cam=[[0,7,5,20,0,4,-4],[L(0)+2.5,4,9,28,0,7,-4],[X(0)+.5,2,11,33,0,8.5,-4],[L(1)+2,-2,9,29,.5,7.5,-4],[L(2)+.5,-1,9,28,1,7,-4],[X(2)+.8,1,7,23,1,4,-4],
    [L(3)+1.2,0,18,33,0,3,-8],[X(3)+.2,5,11,21,6,2,-5],[L(4)+.8,0,9,19,-1,6,-9],[X(4),-3,8,18,-1,5.5,-9],[L(5)+1.6,10,13,12,30,0,-35],[L(6)+1,6,11,10,16,0,-35],[L(7),4,11,14,9,4,-30],[L(7)+1.9,4,9,23,7,8,-18],
    [L(7)+3.8,4,8,20,7,4,-10],[L(7)+6,5,9,23,7,6,-10],[X(7),3,10,26,6,6,-10],[L(8)+3,-1,10,26,3,5,-6],[DUR,-3,13,33,4,4,-6]];
  const tpos=i=>[(i%5-2)*1.15,(i/10|0)*1.75,-4+((i%10)<5?.6:-.6)];

  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,90,520,45,0,0,-8);water.up(t,.35);K.hud('','',0);
    K.note(t<L(5)?'2024년 · 무게 기준':'2025년 초 뉴스',t<L(5)?sm(L(4),L(4)+.5,t)*(1-sm(X(4),X(4)+.3,t)):sm(L(7)+4,L(7)+4.5,t)*(1-sm(X(7),X(7)+.4,t)));
    const d=path(dk,t);pal.position.set(d[0],0,d[1]);
    [[hus,0,[0,2,4,5,7]],[wife,2.2,[1,3,6,8]]].forEach(([g,x,ls])=>{const on=ls.some(i=>t>L(i)&&t<X(i));g.position.set(x,2.2+(on?Math.abs(Math.sin(t*8))*.35:0),0);g.rotation.z=on?.05*Math.sin(t*5):0});
    // 눈금
    const n=t<L(2)?70*sm(L(1)+1.4,L(1)+3,t):mix(70,14,sm(L(2)+.1,L(2)+1.6,t));
    const rk=back(L(1),L(1)+.6,t)*(1-sm(L(3)+.3,L(3)+1,t));ruler.visible=rk>.01;ruler.scale.set(1,Math.max(.01,rk),1);
    const my=n/10*1.75;mark.position.y=my;mg.position.y=my;
    K.lab('n',Math.round(n)+(t<L(2)?'개?':'개'),5.6,my+.4,-2.6,sm(L(1)+1.6,L(1)+2,t)*(1-sm(L(3),L(3)+.5,t)));
    // 팩 백 개
    const gone=1-sm(L(4)-.4,L(4)+.2,t);
    const ck=Math.max(1-sm(L(5),L(5)+.7,t),sm(L(7)-.7,L(7),t));crane.visible=ck>.01;crane.scale.y=Math.max(.01,ck);
    for(let i=0;i<100;i++){const a=.35+i*.052,p=clamp((t-a)/.35,0,1);let [x,y,z]=tpos(i),s=t>a?1:0,lit=1,rz=0;y+=5*(1-p*p);
      if(t>L(1)+1.4)lit=i<n?1.15:.35;
      if(i<14){const u=sm(L(3)+2.1+i*.08,L(3)+3+i*.08,t),k=i%7;x=mix(x,3.2+k*1.9,u);y=mix(y,.08,u)+Math.sin(u*Math.PI)*3;z=mix(z,-2.4-(i/7|0)*2.2,u);s*=(1+.55*u)*gone;if(u>0)lit=1.2}
      else{const st=L(3)+.3+(99-i)*.022,u=clamp((t-st)/1.9,0,1),lane=(i%3-1)*1.2;
        if(u>0){lit=mix(.35,.2,u);if(u<.35){const q=u/.35;x=mix(x,-3+lane*.7,q);y=mix(y,0,q*q);z=mix(z,-6-lane*.7,q)}else{const q=(u-.35)/.65;x=mix(-3,-14.5,q)+lane*.7;z=mix(-6,-17,q)-lane*.7;y=Math.abs(Math.sin(q*14+i))*.3;rz=Math.sin(t*14+i)*.2;s*=1-sm(.88,1,q)}}
        // 다시 살리기
        if(i<34){const st2=L(8)+4.4+(i-14)*.11,v=clamp((t-st2)/2.4,0,1);if(v>0){const q=v<.4?v/.4:(v-.4)/.6;if(v<.4){x=mix(-14.5,-1,q);z=mix(-16,-3,q)}else{x=mix(-1,19,q);z=-3.2-(i%2)*1.2}y=Math.abs(Math.sin(v*16))*.7;s=1-sm(.92,1,v);lit=1.2;rz=0}}
        else s*=gone}
      put(main,i,x,y,z,s,lit,rz)}
    flush(main);
    const onB=Math.max(sm(L(3),L(3)+.6,t)*gone,sm(L(8)+3.4,L(8)+4.2,t));
    bright.visible=onB>.01;bright.scale.set(1,1,Math.max(.01,onB));
    const rk2=back(L(3)+.4,L(3)+1.2,t)*gone+back(L(8)+3.6,L(8)+4.4,t);roll.visible=rk2>.01;roll.scale.setScalar(Math.max(.01,rk2));roll.rotation.y=.12*Math.sin(t*1.3);
    dark.visible=t>L(3)-.2&&(t<L(4)-.1||t>L(8)+3.8);
    K.lab('a','14개만 다시',9,4,-3.5,sm(L(3)+3.2,L(3)+3.6,t)*(1-sm(X(3)+.2,L(4),t)));
    K.lab('b','86개는 딴 길',-11,5,-12,sm(L(3)+1.4,L(3)+1.8,t)*(1-sm(X(3)+.2,L(4),t)));
    // 저울: 무게 → 개수
    const sk=back(L(4)-.1,L(4)+.6,t)*(1-sm(X(4),X(4)+.4,t));scale.visible=sk>.01;scale.scale.setScalar(Math.max(.01,sk));
    const tip=.22*back(L(4)+1,L(4)+2,t)+.02*Math.sin(t*3);beam.rotation.z=-tip;
    pans.forEach((p,j)=>{const s=j?1:-1;p.position.set(s*5.5*Math.cos(tip),9.1-s*5.5*Math.sin(tip)-5.35,0)});
    const sw=L(4)+3.2;heaps.forEach(h=>{h.visible=t<sw});
    for(let i=0;i<100;i++){const right=i>=14,k=right?i-14:i,per=right?6:5,dep=right?3:1,pan=pans[right?1:0].position;
      const pop=back(sw+k*.012,sw+.35+k*.012,t)*sk;
      put(mini,i,-1+pan.x+(k%per-(per-1)/2)*.65*sk,pan.y*sk+(k/(per*dep)|0)*.95*sk,-9+((k/per|0)%dep-(dep-1)/2)*.65,t>sw?.57*pop:0,right?.6:1.2)}
    flush(mini);
    const cl=sm(sw+.6,sw+1,t)*(1-sm(X(4)-.1,X(4)+.2,t));
    K.lab('c','14',-6.4,pans[0].position.y+4,-9,cl);K.lab('d','86',4.4,pans[1].position.y+6,-9,cl);
    // 밤배
    const sa=clamp((t-L(5)+.8)/(L(7)-L(5)+1.2),0,1),sx=mix(68,9,1-(1-sa)*(1-sa));
    ship.position.set(sx,-1.4+.15*Math.sin(t),-35);ship.visible=t>L(5)-.8;
    lamps.forEach((g,i)=>g.material.opacity=.65+.35*Math.sin(t*3+i*1.7));
    // 크레인이 내린다
    const move=(g,a,ox,ty)=>{const up=sm(a,a+1.1,t),go=sm(a+1,a+2.3,t),down=sm(a+2.2,a+3.3,t);
      const x=mix(sx+ox,7,go),z=mix(-35,-10,go),y=mix(mix(4,11.8,up),ty,down);g.position.set(x,y,z);g.visible=ship.visible;g.scale.setScalar(mix(.75,1,go));return[x,y,z]};
    const a1=L(7)-.1,a2=L(7)+4.8;
    const p1=move(box1,a1,-6,.05),p2=move(box2,a2,8,5.75);
    const hp=t<a2?p1:p2,hy=(t>a1&&t<a1+3.4)||(t>a2&&t<a2+3.4)?hp[1]+5.6:14;
    const tz=t>a1?hp[2]:-30;trol.position.set(7,18,tz);cable.position.set(7,hy,tz);cable.scale.y=18-hy;
    const o1=back(a1+3.5,a1+4.5,t),o2=back(L(8)+.3,L(8)+1.3,t);
    [[box1,o1],[box2,o2]].forEach(([g,k])=>{g.doors[0].rotation.y=-2*k;g.doors[1].rotation.y=2*k;g.li.material.opacity=.45*clamp(k,0,1)});
    loose.forEach((q,i)=>{const s=(i<18?a1+4.6:L(8)+1.1)+(i%18)*.07,u=clamp((t-s)/.8,0,1),y0=i<18?3:8.5;q.m.visible=u>0;
      q.m.position.set(q.x,mix(y0,q.y,u*u)+Math.sin(u*Math.PI)*1.2,mix(-8,q.z,u));q.m.rotation.set((1-u)*5,q.r,(1-u)*3)});
    K.lab('e','다 쓴 종이팩',7,7.2,-7,sm(a1+4.2,a1+4.6,t)*(1-sm(a2+1,a2+1.5,t)));
    // 바나나?
    const bk=back(L(6)+2,L(6)+2.6,t)*(1-sm(L(7),L(7)+.5,t));ban.visible=bk>.01;ban.scale.setScalar(1.35*Math.max(.01,bk));
    ban.position.set(d[0]+2.5,9+.3*Math.sin(t*3),d[1]);ban.rotation.z=.15*Math.sin(t*2);
    K.lab('f','바나나?',d[0]+2.5,12.2,d[1],sm(L(6)+2.3,L(6)+2.6,t)*(1-sm(L(7),L(7)+.3,t)));
    // 우리 집 팩
    const hk=back(L(8)+2.6,L(8)+3.3,t);hero.visible=hk>.01;hero.scale.setScalar(2.8*Math.max(.01,hk));
    const go=sm(L(8)+5.2,DUR-.6,t);hero.position.set(mix(0,17,go),1+Math.abs(Math.sin((t-L(8))*4))*1.1+sm(.85,1,go)*3,-1);
    hero.rotation.y=.35*Math.sin(t*2);hg.material.opacity=.6+.3*Math.sin(t*5);
  };
}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,300,1,1.5],
  ...[...Array(18)].map((_,i)=>[.7+i*.29,'tick',.14,500+i*30]),
  [L(1)+1.4,'rise',.12,1.6,300,800],[L(2)+.1,'whoosh',.18,1.4,900,200],[L(2)+1.6,'thud',.25,90,.3],
  [L(3)+.4,'whoosh',.22,1.8,600,150],[L(3)+2.2,'coin',.18],[L(3)+2.8,'coin',.18],[L(3)+3.4,'bell',.14,660,1],
  [L(4)+1.2,'clang',.12],[L(4)+3.2,'pop',.2,420],[L(4)+3.6,'pop',.2,540],
  [L(5)+.8,'horn',.3,100,1.8],[L(6)+2,'pop',.3,620],
  [L(7)+1,'rise',.08,2,120,240],[L(7)+3.2,'thud',.35,60,.5],[L(7)+3.5,'clang',.2],[L(7)+4.6,'whoosh',.18,1,800,200],[L(7)+8.1,'thud',.3,70,.5],
  [L(8)+.3,'clang',.2],[L(8)+2.6,'pop',.3,700],[L(8)+3.6,'bell',.18,780,1.4],[L(8)+5.6,'coin',.15],[L(8)+6.3,'coin',.15]];
