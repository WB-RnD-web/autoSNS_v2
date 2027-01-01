// 줄: 0 긴 머리를 묶고 싹둑 1 엿도 돈도 안 받아요 2 아이들 가발 3 일 년 반 길러서 4 머리카락 파신 적 5 목도리, 또 올게요
import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const wood=K.std(0xd9a86c,.6,{emissive:0x4a3018,emissiveIntensity:.25}),hairM=K.std(0x17111a,.42),redM=K.std(0xe8141c,.5,{emissive:0x8a0408,emissiveIntensity:.55});
  const ball=(r,m,x,y,z,p)=>K.add(new T.SphereGeometry(r,22,16),m,x,y,z,p);
  // 방
  K.box(44,1,22,K.std(0xcfa577,.55),0,-1,3);for(let i=-10;i<=10;i++)K.box(.05,.02,22,0xa97f55,i*2.1,0,3);
  const wall=K.std(0xf3e8d6,.9);K.box(15,16,.6,wall,-14.5,0,-7);K.box(15,16,.6,wall,14.5,0,-7);K.box(14,2.6,.6,wall,0,0,-7);K.box(14,5,.6,wall,0,11,-7);
  const fr=K.std(0xffffff,.5);for(const x of[-7,7])K.box(.35,8.6,.8,fr,x,2.5,-6.9);K.box(.14,8.4,.2,fr,0,2.6,-7.1);K.box(14.4,.35,.8,fr,0,10.9,-6.9);K.box(14.8,.3,1.5,fr,0,2.4,-6.5);
  for(const x of[-8.3,8.3])for(let i=0;i<3;i++)K.cyl(.38,.46,9.2,0xf0c98a,x+(i-1)*.55,2.2,-6.3,S,10);
  const sofa=K.std(0x8fa9b8,.9);K.rbox(9,1.2,2.4,.4,sofa,0,0,-5);K.rbox(9,1.4,.7,.3,sofa,0,.8,-5.9);for(const x of[-4.7,4.7])K.rbox(.8,1.9,2.4,.3,sofa,x,0,-5);
  K.cyl(.9,.7,1.4,0xc8704a,12.5,0,-4,S,16);for(let i=0;i<14;i++)ball(.5+R()*.35,K.std(0x3f8a55,.8),12.5+(R()-.5)*2,2+R()*2.4,-4+(R()-.5)*1.4);
  const tm=K.std(0x9a6a44,.5);K.rbox(8.4,.35,3.4,.12,tm,1,1.35,2.6);for(const x of[-2.7,4.7])for(const z of[1.3,3.9])K.cyl(.16,.16,1.4,tm,x,0,z,S,10);
  const beam=new T.MeshBasicMaterial({color:0xffe6a8,transparent:true,opacity:.07,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  for(const x of[-4,2]){const p=K.add(new T.PlaneGeometry(2.6,12),beam,x+1.5,5,-3.2);p.rotation.set(-.75,0,.25);p.castShadow=false}
  // 창밖
  K.box(110,1,60,K.std(0xd8cdb8,.95),0,.4,-38);
  for(let i=0;i<7;i++){const h=ball(9+R()*5,K.std(0x9db4c8,.95),-45+i*15,0,-62);h.scale.y=.8}
  const city=K.grp(0,0,0),vil=K.grp(0,0,0),leaf=K.std(0x6cc06a,.8,{emissive:0x222222});
  [-17,-7,4,15].forEach((x,i)=>{const a=K.apt({w:18,d:10,floors:10+(i%2)*5,x,z:-46});a.scale.setScalar(.34);a.position.y=1.4;city.add(a)});
  const tr=K.grp(0,0,0);[-13,-8,-3,3,9,14].forEach((x,i)=>{const z=-19-(i%2)*6;K.cyl(.25,.35,2.6,0x7a5336,x,1.4,z,tr,8);for(let j=0;j<5;j++)ball(1.15,leaf,x+(j%3-1)*.95,4.4+(j>2?1:0),z+(j%2)*.5,tr)});
  const snowM=K.std(0xf7fbff,.85,{emissive:0x334050,emissiveIntensity:.3});
  K.box(100,.3,50,snowM,0,1.25,-34,vil);
  [[-11,-27],[0,-31],[11,-26]].forEach(([x,z])=>{K.box(6,2.8,4,0xe9d3a8,x,1.5,z,vil);K.box(1.2,1.9,.2,0x7a5336,x,1.5,z+2.05,vil);const r=ball(4,K.std(0xc99a45,.9),x,4.2,z,vil);r.scale.set(1.05,.52,.8);const s=ball(2.5,snowM,x,6,z,vil);s.scale.set(1,.34,.75)});
  for(let i=0;i<7;i++){const j=ball(.75,K.std(0x5a3424,.35),4+(i%4)*1.5,2.4-(i>3?.1:0),-21+(i>3?1.4:0),vil);j.scale.y=1.15;ball(.55,snowM,j.position.x,3.25,j.position.z,vil).scale.y=.3}
  K.pine(10,i=>[-30+i*6.6,-40-(i%3)*3,6+(i%3),1.4],0x3c6b58,vil);
  const snow=K.fall(260,[46,14,20],new T.SphereGeometry(.12,6,5),new T.MeshBasicMaterial({color:0xffffff}));
  // 머리 타래와 빨간 댕기
  function ribbon(p,noTail){const g=K.grp(0,0,0,p);K.rbox(.44,.48,.6,.16,redM,0,-.24,.06,g);for(const s of[-1,1]){const o=ball(.4,redM,s*.52,.08,.2,g);o.scale.set(1.35,.75,.45);o.rotation.z=s*.28;if(!noTail){const q=K.grp(s*.14,-.1,.32,g);q.rotation.z=s*.32;K.box(.38,1.25,.08,redM,0,-1.25,0,q)}}return g}
  function tail(len,p,n=16){const g=K.grp(0,0,0,p);for(let i=0;i<n;i++){const a=i/n*6.283,dx=Math.cos(a)*(.18+R()*.2),dz=Math.sin(a)*(.14+R()*.16);const c=new T.CatmullRomCurve3([[0,0,0],[dx,-len*.22,dz],[dx*1.15+.08,-len*.6,dz],[dx*.5+(R()-.5)*.2,-len*(.9+R()*.1),dz*.4]].map(v=>new T.Vector3(...v)));K.add(new T.TubeGeometry(c,14,.085,6),hairM,0,0,0,g)}return g}
  // 나무 인형
  function doll(col,k,x,y,z,bald){const g=K.grp(x,y,z);g.scale.setScalar(k);K.cyl(.65,1.15,2.5,col,0,0,0,g,20);for(const s of[-1,1]){const a=K.cyl(.2,.2,1.7,wood,s*.95,.85,.15,g,10);a.rotation.z=s*.28}
    g.head=ball(.98,wood,0,3.35,0,g);if(!bald){const c=K.add(new T.SphereGeometry(1.06,26,16,0,6.283,0,1.6),hairM,0,3.4,-.05,g);c.rotation.z=-.5}
    const sc=K.add(new T.TorusGeometry(.75,.24,10,24),K.std(col===0x3f77c9?0xf2c230:0x2f9c8c,.95),0,2.5,0,g);sc.rotation.x=Math.PI/2;const end=K.box(.4,1.1,.18,sc.material,.35,1.4,.9,g);g.scarf=[sc,end];return g}
  K.cyl(1.1,1.1,1,0xb98a5e,-5,0,0,S,20);
  const girl=doll(0xe0567a,1,-5,1,0),mom=doll(0x8a6fc0,1.15,-10.2,0,-2,0),dad=doll(0x3f77c9,1.25,10.8,0,-2.5,0),kid=doll(0xf2a13a,.75,7.2,.9,1.2,1);
  K.cyl(1.2,1.2,.9,0x7fb59a,7.2,0,1.2,S,20);
  const nape=K.cyl(.36,.4,.8,hairM,.9,3.1,0,girl,12);nape.rotation.z=.6;
  const main=tail(2.9,S,22),rb=ribbon(main);
  const elastic=K.add(new T.TorusGeometry(.38,.1,8,20),K.std(0xffd23a,.5),0,0,0,main);elastic.rotation.x=Math.PI/2;
  const regrow=tail(2.4,S),band=K.add(new T.TorusGeometry(.36,.11,8,20),K.std(0x2f8fd8,.5),0,-.1,0,regrow);band.rotation.x=Math.PI/2;
  const mt=tail(2.6,mom);mt.position.set(.9,3.4,0);mt.rotation.z=.25;const dt=tail(1.8,dad);dt.position.set(.9,3.5,0);dt.rotation.z=.35;
  // 가위
  const sci=K.grp(0,0,0),steel=K.std(0xdfe6ee,.2,{metalness:.8,emissive:0x333a44}),hm=K.std(0x2f8fd8,.4);
  const blades=[1,-1].map(s=>{const g=K.grp(0,0,s*.08,sci);K.box(2,.2,.1,steel,-1,-.1,0,g);K.box(.9,.18,.12,hm,.45,-.09,0,g);K.add(new T.TorusGeometry(.38,.12,8,20),hm,1.2,s*.15,0,g);return g});
  ball(.14,steel,0,0,.18,sci);
  // 엿과 돈
  const fade=c=>K.std(c,.6,{transparent:true,emissive:c,emissiveIntensity:.15});
  const ym=fade(0xfff4dc),cm=fade(0x8fc28a),bm=fade(0xfff0d0);
  const yeot=K.grp(-1.6,1.72,3.6),cash=K.grp(3,1.72,3.6);
  for(let i=0;i<5;i++){const c=K.add(new T.CylinderGeometry(.18,.18,2,12),ym,(i%2)*.1,.2+(i>2?.32:0),(i%3-1)*.4+(i>2?.2:0),yeot);c.rotation.z=Math.PI/2}
  for(let i=0;i<5;i++){K.box(1.7,.16,.9,cm,(i%2)*.08,i*.17,0,cash);K.box(.35,.18,.94,bm,(i%2)*.08,i*.17,0,cash)}
  const sp=[yeot,cash].map(g=>K.glow(0xfff0b0,3.4,g.position.x,2.6,3.6,S,0));
  // 상자
  const bx=K.grp(3.7,1.72,2.3),card=K.std(0xe2b878,.85);K.box(3,.15,2,card,0,0,0,bx);for(const s of[-1,1]){K.box(3,1.2,.14,card,0,0,s,bx);K.box(.14,1.2,2,card,s*1.5,0,0,bx)}
  const lid=K.grp(0,1.22,-1,bx);K.box(3.1,.18,2.1,card,0,0,1.05,lid);K.box(.35,.2,2.12,0xffffff,0,.01,1.05,lid);
  const boxGlow=K.glow(0xffe9a0,6,3.7,3.2,2.3,S,0);
  // 어린이 가발
  const wig=K.grp(0,0,0);K.add(new T.SphereGeometry(1.08,28,18,0,6.283,0,1.55),hairM,0,.08,0,wig);
  for(let i=0;i<15;i++){const a=Math.PI*.8+i/14*Math.PI*1.4;ball(.34,hairM,Math.cos(a)*.93,-.25,Math.sin(a)*.93,wig).scale.y=1.45}
  const wr=ribbon(wig);wr.position.set(.72,.72,.68);wr.scale.setScalar(.72);
  // 달력
  const cal=K.grp(-9.8,6,-6.55);K.box(3.6,4,.15,0xffffff,0,0,0,cal);K.box(3.6,.8,.2,0x2f6fb8,0,3.4,.05,cal);
  const pages=[...Array(9)].map((_,i)=>{const g=K.grp(0,3.35,.14+(9-i)*.015,cal);const tx=K.tex(256,256,(x,w,h)=>{x.fillStyle='#fffdf6';x.fillRect(0,0,w,h);x.fillStyle=['#e46f92','#3c9c5c','#d9781f','#4a88c0'][i%4];for(let r=0;r<4;r++)for(let c=0;c<6;c++)x.fillRect(16+c*39,60+r*46,24,24);x.fillRect(80,10,96,30)});const m=new T.MeshStandardMaterial({map:tx,side:T.DoubleSide});K.add(new T.PlaneGeometry(3.3,3.2),m,0,-1.65,0,g);return g});
  // 엿장수
  const man=K.grp(0,1.4,-16.5);man.scale.setScalar(1.35);{const b=K.doll({color:0x6d5a48,k:1.7});b.position.set(0,0,0);man.add(b);K.cyl(1.4,1.4,.12,0x3a2c20,0,3.05,0,man,20);K.cyl(.5,.6,.6,0x3a2c20,0,3.1,0,man,16);
    const ji=K.grp(1.6,0,0,man),w=K.std(0x8a5a30,.8);for(const z of[-.6,.6]){const p=K.box(.2,4,.2,w,0,0,z,ji);p.rotation.z=-.12}K.box(2.2,.25,2,w,.5,3.6,0,ji);for(let i=0;i<4;i++){const c=K.cyl(.14,.14,1.5,0xfff4dc,0,3.9,0,ji,10);c.position.set(-.1+i*.35,4,0);c.rotation.x=Math.PI/2}
    const tl=tail(1.9,ji);tl.position.set(1.2,4.5,.8);const r=ribbon(tl);r.scale.setScalar(1.1);man.tl=tl}
  // 마지막 줄의 고르기와 창가 댕기
  const pickY=K.grp(-3.6,4.4,-4),pickC=K.grp(3.6,4.4,-4);
  for(let i=0;i<3;i++){const c=K.add(new T.CylinderGeometry(.26,.26,2.6,14),K.std(0xfff4dc,.6,{emissive:0x665838}),0,i*.46-.4,0,pickY);c.rotation.z=Math.PI/2+.15}
  for(let i=0;i<7;i++){const c=K.add(new T.CylinderGeometry(.7,.7,.2,24),K.coinM,(i%2)*.1,i*.22-.7,0,pickC)}
  K.box(3.2,.16,1.4,0x9a6a44,4,2.7,-6.4);
  const sill=K.grp(4,3.15,-6);const knot=ribbon(sill,true);knot.scale.setScalar(1.15);
  const flat=redM.clone();flat.side=T.DoubleSide;
  const waves=[-1,1].map(()=>{const m=K.add(new T.PlaneGeometry(.5,1.6,1,14),flat,0,0,0,sill);m.frustumCulled=false;return m});
  const qz=new T.Quaternion(),qx=new T.Quaternion(),AZ=new T.Vector3(0,0,1),AX=new T.Vector3(1,0,0);
  const sg=K.glow(0xffdf9a,4,4,3.4,-6.3,S,0);

  const cam=[[0,-2.9,4.8,9.2,-4,3.7,.5],[L(0)+3.6,-2.8,4.9,10,-3.5,3.6,.8],[X(0)+.2,-1,6.5,12.5,-1.2,2.8,1.8],[L(1),.2,7,13.5,.4,2.2,2.6],[X(1),1.4,6.5,12.5,1,2.3,2.6],[L(2)+1.5,3.4,6.6,13,3.4,2.5,2],[L(2)+4,5,6,14,4.8,3,1.5],[X(2),6.6,4.9,10.5,6.4,3.1,1.3],
    [L(3)+.6,-1,7,19,-1,4.2,-3],[L(3)+3.6,0,6.8,17.5,-2,3.9,-2],[X(3),-2,6.2,14.5,-3,1.9,1],[L(4)+.8,0,7,9,0,5.5,-14],[L(4)+4,1.2,6.8,8,0,5.2,-14],[X(4),-.5,7,11,0,5,-9],[L(5)+1,0,7.5,21,0,3.8,-2],[L(5)+3,2,6.5,15,2,3.6,-3],[X(5)+.6,3.2,4.4,2.6,4,2.6,-6],[DUR,3.8,3.9,.8,4.05,2.6,-6]];
  const cSea=[0x6cc06a,0xffb3c8,0x55b35a,0xe8862c,0xf4f8ff,0xffb3c8,0x55b35a,0xe8862c].map(c=>new T.Color(c));

  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('day','gold',.35*sm(L(4),DUR,t),90,420,24,0,0,-4);K.hud('','',0);K.note('',0);
    // 묶고 싹둑
    const tie=L(0)+2.2,cut=L(0)+4.4,fall=sm(cut+.1,cut+1.1,t),into=sm(L(2)+.6,L(2)+1.7,t);
    elastic.visible=t>tie&&t<cut;elastic.scale.setScalar(Math.max(.01,back(tie,tie+.5,t)));
    rb.visible=t>=cut;rb.scale.setScalar(1.2*Math.max(.01,back(cut,cut+.6,t)));
    const sway=Math.sin(t*2.2)*.06*(1-fall);
    let px=mix(-3.75,-.9,fall),py=mix(4.35,2.15,fall)+Math.sin(fall*Math.PI)*1.6,pz=mix(1,2.3,fall);
    px=mix(px,3,into);py=mix(py,2.5,into)+Math.sin(into*Math.PI)*2;
    main.position.set(px,py,pz);main.rotation.z=mix(.18+sway,Math.PI/2,fall);main.scale.setScalar(mix(1,.6,into));main.visible=t<L(2)+2.1;
    rb.quaternion.copy(qz.setFromAxisAngle(AZ,-main.rotation.z)).multiply(qx.setFromAxisAngle(AX,-1.15*fall));
    const sc=.55*sm(L(0),L(0)+1.4,t)+.45*sm(L(0)+3,L(0)+3.9,t),out=sm(cut+.5,cut+1.2,t);
    sci.scale.setScalar(1.25);sci.visible=t>L(0)&&out<1;sci.position.set(mix(1,-3.35,sc)+out*5,4.65+out*2,1.35);sci.rotation.z=.12;
    const op=.48*(1-sm(cut-.14,cut,t));blades[0].rotation.z=op;blades[1].rotation.z=-op;
    // 엿도 돈도 스르르
    [yeot,cash].forEach((g,i)=>{const a=L(1)+1+i*1.3,f=sm(a,a+1.2,t),k=back(cut+.7+i*.25,cut+1.3+i*.25,t);g.visible=k>.01&&f<.99;g.scale.setScalar(Math.max(.01,k)*(1-f*.4));g.position.y=1.72+f*1.5;sp[i].material.opacity=.8*Math.sin(f*Math.PI)});
    ym.opacity=1-sm(L(1)+1,L(1)+2.2,t);cm.opacity=bm.opacity=1-sm(L(1)+2.3,L(1)+3.5,t);
    // 상자에서 어린이 가발
    const bk=back(L(2)-.1,L(2)+.6,t)*(1-sm(L(3),L(3)+.5,t));bx.visible=bk>.01;bx.scale.setScalar(Math.max(.01,bk));
    const open=(1-sm(L(2)+1.9,L(2)+2.3,t))+back(L(2)+3.5,L(2)+4,t);lid.rotation.x=-2*open;
    const shake=sm(L(2)+2.4,L(2)+2.7,t)*(1-sm(L(2)+3.4,L(2)+3.6,t));bx.rotation.z=Math.sin(t*24)*.06*shake;
    boxGlow.material.opacity=.75*shake+.5*sm(L(2)+3.5,L(2)+3.8,t)*(1-sm(L(2)+4.6,L(2)+5.2,t));
    const up=back(L(2)+3.7,L(2)+4.5,t),go=sm(L(2)+4.9,L(2)+5.9,t),hop=t>L(2)+6&&(t<X(2)+.3||t>L(5)+3)?Math.abs(Math.sin(t*5))*.3:0;
    kid.position.y=.9+hop;wig.visible=t>L(2)+3.7;
    wig.position.set(mix(3.7,7.2,go),mix(mix(2.4,4.6,up),.9+3.35*.75+hop,go)+Math.sin(go*Math.PI)*1.8,mix(2.3,1.2,go));
    wig.scale.setScalar(.8*Math.max(.01,Math.min(1.1,up)));wig.rotation.y=(1-go)*(t-L(2))*1.6;
    // 일 년 반: 계절, 달력, 자라는 머리
    const s=clamp((t-L(3))/(X(3)-L(3))*7,0,7),si=Math.min(6,s|0);leaf.color.copy(cSea[si]).lerp(cSea[si+1],s-si);
    pages.forEach((g,i)=>{const a=L(3)+.2+i*.55,f=i<8?sm(a,a+.5,t):0;g.rotation.x=-f*2.7;g.visible=f<.98});
    const grow=sm(L(3)+.3,L(3)+4,t),cut2=L(3)+4.6,f2=sm(cut2,cut2+1,t);
    regrow.visible=t>cut+1.5&&t<L(4)+1;regrow.position.set(mix(-3.85,-2.4,f2),mix(4.2,2.1,f2)+Math.sin(f2*Math.PI)*1.5,mix(1,3,f2));regrow.rotation.z=mix(.22,Math.PI/2,f2);regrow.scale.set(1,f2>0?1:mix(.15,1,grow),1);band.visible=t>cut2-.5;
    if(t>cut2-.9&&t<cut2+.8){const a=sm(cut2-.9,cut2-.2,t),b=sm(cut2+.2,cut2+.8,t);sci.visible=true;sci.position.set(mix(1,-3.4,a)+b*5,4.4+b*2,1.35);const o=.48*(1-sm(cut2-.14,cut2,t));blades[0].rotation.z=o;blades[1].rotation.z=-o}
    mt.scale.y=mix(.4,1.15,grow);dt.scale.y=mix(.25,.9,grow);
    // 창밖: 아파트에서 옛 마을로
    const v=sm(L(4),L(4)+.9,t);tr.visible=v<.5;city.position.y=-18*v;city.visible=v<.99;vil.visible=v>.01;vil.position.y=-12*(1-back(L(4),L(4)+1.1,t));
    if(v>.5)leaf.color.set(0xf4f8ff);
    snow(t,.09,0,1.4,-21,v);
    man.visible=v>.5&&t<L(5)+2.2;man.position.x=mix(8,-9,clamp((t-L(4)-.6)/(L(5)+1.5-L(4)),0,1));man.position.y=1.4+Math.abs(Math.sin(t*4.5))*.25;man.tl.rotation.z=.2*Math.sin(t*4.5);
    // 엿이냐 돈이냐
    [pickY,pickC].forEach((g,i)=>{const a=L(4)+3.8+i*.7,k=back(a,a+.6,t)*(1-sm(L(5)-.3,L(5)+.2,t));g.visible=k>.01;const turn=Math.max(0,Math.sin((t-L(4))*2.4+i*Math.PI));g.scale.setScalar(Math.max(.01,k)*(.9+.2*turn));g.position.y=4.4+turn*.6;g.rotation.y=.35*Math.sin(t*1.5+i)});
    // 목도리
    [girl,mom,dad,kid].forEach((d,i)=>{const a=L(5)+.3+i*.4,k=sm(a,a+.6,t),[q,e]=d.scarf;q.visible=k>.01;e.visible=k>.9;q.position.y=mix(6,2.5,k)});
    // 창가의 댕기
    const rk=back(L(5)+1.8,L(5)+2.5,t);sill.visible=rk>.01;sill.scale.setScalar(Math.max(.01,rk));sill.rotation.z=.07*Math.sin(t*1.7);
    waves.forEach((w,j)=>{const p=w.geometry.attributes.position,s=j?1:-1;for(let i=0;i<=14;i++){const u=i/14,ph=t*3-u*4.5+j*1.7,cx=s*(.18+u*.75)+Math.sin(ph)*.16*u,y=-.15-u*1.3+Math.sin(ph)*.1*u,z=.4+u*.45+Math.cos(ph)*.16*u;for(let k=0;k<2;k++)p.setXYZ(i*2+k,cx+(k?.23:-.23),y,z+j*.04)}p.needsUpdate=true;w.geometry.computeVertexNormals()});
    sg.material.opacity=sm(L(5)+2.5,L(5)+4,t)*(.35+.1*Math.sin(t*2));
  }}
export const cues=(L,X,DUR)=>[[L(0)+2.2,'pop',.25,420],[L(0)+4.35,'clang',.18],[L(0)+4.4,'tick',.4],[L(0)+5.4,'thud',.2,140,.3],[L(1)+1,'whoosh',.18,.9,300,1400],[L(1)+2.3,'whoosh',.18,.9,300,1400],[L(2)+1.6,'thud',.2,120,.3],[L(2)+2.5,'rise',.12,1,300,800],[L(2)+3.6,'pop',.3,620],[L(2)+5.9,'bell',.14,880,1],
  ...[...Array(8)].map((_,i)=>[L(3)+.2+i*.55,'flap',.16]),[L(3)+4.55,'clang',.14],[L(4),'whoosh',.25,1,200,1200],[L(4)+.6,'wind',.05,8,500,.6,1],[L(4)+1.4,'clang',.1],[L(4)+2,'clang',.1],[L(4)+3.8,'pop',.22,500],[L(4)+4.5,'coin',.2],[L(5)+.4,'pop',.16,380],[L(5)+.8,'pop',.16,430],[L(5)+1.2,'pop',.16,480],[L(5)+1.6,'pop',.16,530],[X(5)+.6,'bell',.14,660,2]];
