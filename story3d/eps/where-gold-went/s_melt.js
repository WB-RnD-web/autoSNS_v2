import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  K.ground(900,['#dfe9f2','#ffffff','#e2ebf4'],60,'#e9eff6');K.hills(16,320,560,60,130,0x8fa3b8);K.pine(60,i=>{const a=Math.PI+R()*Math.PI,d=70+R()*150;return[Math.cos(a)*d,Math.sin(a)*d,9+R()*8]},0x3f5f58);
  const fac=K.factory({x:-6,z:-46});K.clouds(12,700,170,100,260,.4);
  const gold=new T.MeshStandardMaterial({color:0xffc22e,roughness:.24,metalness:.45,emissive:0xa86a00,emissiveIntensity:.55}),red=K.std(0xe0261c,.6,{emissive:0x8a0a05,emissiveIntensity:.5}),hot=new T.MeshBasicMaterial({color:0xffb52e});
  const bandG=(k=1,n=40)=>new T.LatheGeometry([[.8,-.26],[.97,-.26],[1.06,-.14],[1.08,0],[1.06,.14],[.97,.26],[.8,.26],[.8,-.26]].map(v=>new T.Vector2(v[0]*k,v[1]*k)),n);
  const wood=K.std(0x9a6a3c,.8),steel=K.std(0x59636e,.5,{metalness:.4}),dkw=K.std(0x3c332c,.95);
  const yl=new T.PointLight(0xffd9a0,300,80,1.4);yl.position.set(6,14,18);S.add(yl);
  // 저울 널빤지: 왼쪽 금덩어리, 오른쪽 승용차 150대
  const bm=K.grp(0,3.2,0);K.box(46,.7,3,wood,0,0,0,bm);const pv=K.add(new T.CylinderGeometry(.1,3.4,3.4,4),steel,0,1.5,0);
  const lp=K.grp(-19,.7,0,bm);K.box(9,.3,9,wood,0,0,0,lp);const cube=K.rbox(2.27,2.27,2.27,.07,gold,0,.3,0,lp);const cg=K.glow(0xffd070,7,0,1.4,1.4,lp,.35);
  const room=K.grp(0,.3,0,lp),wl=K.std(0xe9dcc0,.95,{emissive:0x6a5a40,emissiveIntensity:.25});K.box(4.4,.05,4,K.std(0xd9ac58,.6),0,0,0,room);K.box(4.4,2.3,.12,wl,0,0,-2,room);K.box(.12,2.3,4,wl,-2.2,0,0,room);K.box(4.5,.1,1.1,K.std(0xf6efe0,.9),0,2.3,-1.5,room);K.box(.1,.12,4,K.std(0x7a4a2c),-2.13,2.2,0,room);K.box(1.1,1.95,.1,K.std(0x8a5a34,.7),1.35,.0,-1.93,room);
  const me=K.doll({color:0x3f6fae,k:.93,x:1.75,y:.05,z:.5},room);
  const rp=K.grp(11,.7,0,bm);K.box(21,.3,17,wood,0,0,0,rp);
  const SP=[];for(let j=0;SP.length<150;j++){const nx=4-(j>3?1:0),nz=[8,8,7,6,6,5,5,4][j]||4;for(let a=0;a<nx&&SP.length<150;a++)for(let b=0;b<nz&&SP.length<150;b++)SP.push([(a-(nx-1)/2)*4.75+(j%2)*.3,.3+j*1.42,(b-(nz-1)/2)*2.05])}
  const cc=[0xb9c0c6,0x2d5fa8,0xe9e6de,0x7a2f35,0x38424e,0x5a7a66,0xd9d2c4],Wm=K.std(0xffffff,.4),bG=new T.BoxGeometry(4.3,.75,1.75);bG.translate(0,.62,0);const tG=new T.BoxGeometry(2.3,.6,1.5);tG.translate(-.2,1.22,0);const wG=new T.CylinderGeometry(.36,.36,1.8,10);wG.rotateX(Math.PI/2);wG.translate(0,.36,0);
  const cars=[K.inst(bG,Wm,150,(o,c,i)=>c.setHex(cc[(i*5)%7]),rp),K.inst(tG,K.std(0x25313e,.25),150,()=>{},rp),K.inst(wG,K.std(0x17191d,.9),300,()=>{},rp)],ob=new T.Object3D();

  // 공장 안
  const IN=K.grp(0,600,0);const brick=K.tex(256,256,(x,w,h)=>{x.fillStyle='#6a4434';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<5;i++){x.fillStyle=['#7d5140','#86583f','#74493a'][(i*3+j)%3];x.fillRect(i*64-(j%2)*32+3,j*32+3,58,26)}},13,3.6);
  K.box(130,.3,60,K.std(0x4a423c,.9),0,-.3,0,IN);K.box(130,26,.5,new T.MeshStandardMaterial({map:brick,roughness:1}),0,0,-10,IN);
  for(const x of[-18,-4.4,13,30])K.box(1,22,1,steel,x,0,-9.4,IN);K.box(60,.8,1.2,steel,0,14,-5,IN);
  const fl=new T.PointLight(0xff9a3a,150,50,1.5);fl.position.set(-7,5,3);IN.add(fl);const fl2=new T.PointLight(0xffd9a6,110,50,1.5);fl2.position.set(8,11,10);IN.add(fl2);
  // 가마
  const fr=K.grp(-9.5,0,-5,IN);K.box(8,9,7,new T.MeshStandardMaterial({map:brick,roughness:1}),0,0,0,fr);K.cyl(1.4,1.7,14,K.std(0x4a3a34,.9),0,9,0,fr,18);const mo=K.add(new T.CylinderGeometry(2.3,2.3,.3,30),new T.MeshBasicMaterial({color:0xff8a1e}),0,3.6,3.5,fr);mo.rotation.x=Math.PI/2;K.add(new T.TorusGeometry(2.4,.36,12,30),steel,0,3.6,3.6,fr);const fg=K.glow(0xff8a2a,11,0,3.6,4.2,fr,.7);const fire=K.fire();
  // 도가니
  const cr=K.grp(-1.6,7.2,0,IN),pot=K.std(0x3a3e45,.6);K.add(new T.CylinderGeometry(1.7,1.25,2.6,28,1,true),K.std(0x3a3e45,.6,{side:T.DoubleSide}),0,-1.3,0,cr);K.cyl(1.25,1.2,.2,pot,0,-2.7,0,cr,28);K.add(new T.TorusGeometry(1.72,.14,10,30),steel,0,0,0,cr).rotation.x=Math.PI/2;const melt=K.cyl(1.55,1.5,.1,hot,0,-.5,0,cr,28);const hk=[-1,1].map(s=>K.cyl(.09,.09,7,steel,-1.6,6.6,s*1.75,IN,8));
  const rn=K.inst(bandG(.42,14),gold,70,()=>{},IN);const RN=[...Array(70)].map(()=>[R()*1.7-.85,R()*1.7-.85,R(),R()*6]);
  const str=K.cyl(.13,.16,1,hot,0,0,0,IN,12);const sg=K.glow(0xffc04a,4,0,0,0,IN,0);
  // 틀이 가는 길
  const barG=()=>{const g=new T.CylinderGeometry(.62,.8,.5,4);g.rotateY(Math.PI/4);g.scale(1.9,1,1);return g};const goldF=gold.clone();goldF.flatShading=true;
  K.box(15,.5,2.6,steel,7.4,1.5,0,IN);for(let i=0;i<8;i++)K.box(.3,1.5,2.2,steel,.6+i*1.95,0,0,IN);
  const mol=[...Array(9)].map(()=>{const g=K.grp(0,2,0,IN);K.box(2.6,.62,1.7,pot,0,0,0,g);const b=K.add(barG(),goldF,0,.62,0,g);b.scale.set(.95,.5,1.15);g.b=b;return g});
  const stk=K.grp(3.6,0,5.6,IN);K.box(5.4,.4,5.2,wood,0,0,0,stk);const NB=32,BP=[...Array(NB)].map((_,i)=>{const l=i>>3,a=i%8;return[(a%2?1.15:-1.15),.68+l*.52,(a>>1)*1.22-1.83]});const bars=K.inst(barG(),goldF,NB,()=>{},stk);
  // 밀려드는 상자
  const NC=70,CP=[];for(let l=0;CP.length<NC;l++){const nx=7-l,nz=4-(l>>1);for(let a=0;a<nx&&CP.length<NC;a++)for(let b=0;b<nz&&CP.length<NC;b++)CP.push([12.4+(a-(nx-1)/2)*1.75,l*1.5,-5.4+(b-(nz-1)/2)*1.75])}
  const cb=new T.BoxGeometry(1.6,1.2,1.6);cb.translate(0,.6,0);const gt=new T.SphereGeometry(.78,8,5,0,6.3,0,1.57);gt.scale(1,.5,1);gt.translate(0,1.15,0);const box=[K.inst(cb,wood,NC,()=>{},IN),K.inst(gt,goldF,NC,()=>{},IN)];const rr=K.inst(bandG(.3,10),gold,NC*3,()=>{},IN);
  // 창과 달력
  const wn=K.grp(6.6,7.8,-9.6,IN);K.box(6,4.6,.2,new T.MeshBasicMaterial({color:0x1c2f5c}),0,0,0,wn);const mn=K.add(new T.CircleGeometry(.5,24),new T.MeshBasicMaterial({color:0xfff2c4}),0,3,.16,wn);const mk_=K.glow(0xfff2c4,2.4,0,3,.2,wn,.5);for(const x of[-3,0,3])K.box(.22,4.8,.4,dkw,x,0,.1,wn);for(const y of[0,2.3,4.6])K.box(6.2,.22,.4,dkw,0,y,.1,wn);const fk=[...Array(40)].map(()=>[R()*5.6-2.8,R(),.4+R()*.6]),fm=K.inst(new T.SphereGeometry(.06,5,4),new T.MeshBasicMaterial({color:0xffffff}),40,()=>{},wn);
  const cal=K.grp(1.2,8.1,-9.5,IN);K.box(3.2,3.8,.14,K.std(0xf8f3e6,.9),0,0,0,cal);const c1=K.sign('설날',2.6,1.4,'#f8f3e6','#c9281c',200);c1.position.set(0,2.5,.1);cal.add(c1);const c2=K.sign('1월 28일',2.6,.8,'#f8f3e6','#3a3f48',140);c2.position.set(0,1.1,.1);cal.add(c2);
  const wk=[[-4.8,3.6,0xd98a2a],[9.6,3.0,0x4f7a9a],[-3.2,-4.4,0xa8553a]].map(([x,z,c],i)=>{const g=K.doll({color:c,k:1.7,x,z},IN);K.add(new T.SphereGeometry(.34,14,8,0,6.3,0,1.6),K.std(0xf2c93a,.5),0,1.56,0,g);K.box(.5,.7,.1,K.std(0x5a4a3c,.9),0,.3,.32,g);return g});
  // 빨간 실 반지와 나무 상자
  const hero=K.grp(0,0,0,IN),hr=K.grp(0,0,0,hero);K.add(bandG(.85),gold,0,0,0,hr);for(const z of[-.08,0,.08]){K.add(new T.TorusGeometry(.31,.045,8,18),red,.8,0,z,hr)}for(const s of[-1,1]){const b=K.add(new T.TorusGeometry(.2,.045,8,16),red,1.2,.05,s*.22,hr);b.rotation.x=Math.PI/2;const e=K.cyl(.04,.04,.65,red,1.24,-.62,s*.14,hr,6);e.rotation.x=s*.35}hr.rotation.x=Math.PI/2;
  const FR=K.grp(0,0,0,IN);K.box(27,.4,2.4,K.std(0x3f454c,.8),1,2.2,9.6,FR);for(let i=0;i<8;i++)K.box(.3,2.2,2,steel,-11+i*3.4,0,9.6,FR);
  const bx=K.grp(17.4,.6,9.6,IN),fro=[FR,bx,hero];K.box(5,.3,4,wood,0,0,0,bx);for(const z of[-1.9,1.9])K.box(5,1.9,.2,wood,0,0,z,bx);for(const x of[-2.4,2.4])K.box(.2,1.9,4,wood,x,0,0,bx);K.inst(bandG(.5,16),gold,90,(o,c,i)=>{o.position.set(R()*4-2,.6+R()*1.2,R()*3.2-1.6);o.rotation.set(R()*3,R()*3,R()*3)},bx);
  const oth=[...Array(5)].map(()=>{const g=K.add(bandG(.55,20),gold,0,0,0,IN);return g});
  // 비행기
  const pl=K.plane({len:46,color:0x2f66b0});const nl=[K.glow(0xffffff,9,21,0,0,pl,.9),K.glow(0xff4a3a,5,-2,-1,-20,pl,.9),K.glow(0x6affa0,5,-2,-1,20,pl,.9)];
  const snow=K.fall(420,[90,44,60],new T.SphereGeometry(.14,5,4),new T.MeshBasicMaterial({color:0xffffff}));

  const I=(t,x,y,z,a,b,c)=>[t,x,600+y,z,a,600+b,c];
  const cuts=[[0,[[0,-15.4,5.4,8.6,-18.6,2.6,0],[L(0)+2.4,-14.4,4.9,8.6,-18.4,2.4,0],[X(0)+.4,-13.8,4.9,9.2,-18.3,2.4,0],[L(1)+2.4,4,16,44,-1,5.2,0],[X(1)+1,-6,15,42,-1,5.8,0],[L(2)-.15,-9,14,41,-1,5.6,0]]],
   [L(2)-.15,[I(L(2)-.15,-6,10.6,9,-2.2,7.2,0),I(L(2)+2.4,-4.6,10.2,8.2,-1.6,6.4,0),I(L(2)+4.4,-.6,7.0,9.4,.6,3.6,0),I(X(2)+1.2,3.4,6.0,9.8,3.2,2.6,0),I(L(3)+1.6,6,7.4,15.6,3.8,1.2,3.4),I(X(3),2,7.4,16,3.8,1.4,3.4),I(L(4)+1.6,3,10,21,7.6,2.6,-1),I(X(4)+.6,8,9.6,21,8.2,3.0,-2),I(L(5)-.15,8,9.4,20,8,3.2,-2)]],
   [L(5)-.15,[I(L(5)-.15,2.4,8.8,2.6,2.6,9.0,-9),I(L(5)+2.0,4.0,9.0,4.2,4.2,8.6,-9),I(X(5)+.8,3.4,10,22,3.4,4.0,-4)]],
   [L(6)-.15,[I(L(6)-.15,-7.6,5.4,16.4,-6.6,3.6,8.6),I(L(6)+2.8,4.4,5.2,16.4,5.4,3.4,8.8),I(X(6)+1.6,14.6,6.4,16.6,16.6,2.2,9.4)]],
   [L(7)-.15,[[L(7)-.15,20,5,34,-10,14,-10],[X(7)-.4,28,7,40,8,24,-20],[DUR,30,8,42,24,34,-30]]]];
  const cut=t=>{let c=cuts[0];for(const q of cuts)if(t>=q[0])c=q;return path(c[1],t)};
  return t=>{const c=cut(t),far=c[1]>300;K.cam(c.slice(0,3),c.slice(3,6),42);K.env('dusk','night',far?1:(t>L(7)-1?.55:.8),90,1100,far?18:34,far?c[3]:0,far?600:2,far?c[5]:0);if(!far)K.hemi.intensity=1.7;K.hud('','',0);K.note('',0);K.film(.42);
    snow(t,.1,far?0:c[0]*.4,0,c[2]-44,far?0:1);
    // 금덩어리와 승용차
    const pp=back(0,.7,t);cube.scale.setScalar(Math.max(.01,pp));cg.material.opacity=.35+.1*Math.sin(t*2);
    const rm=1-sm(L(1)-.3,L(1)+.8,t);room.visible=rm>.01;room.scale.set(1,Math.max(.01,rm),1);me.position.y=.05+.03*Math.abs(Math.sin(t*3));
    const w=sm(L(1)+1.2,X(1)-.2,t);bm.rotation.z=mix(.10,0,sm(L(1)+2.2,X(1)+.2,t))+.008*Math.sin(t*4)*sm(X(1),X(1)+.3,t)*(1-sm(X(1),X(1)+1.6,t));if(t<L(1))bm.rotation.z=.10;
    if(!far)for(let i=0;i<150;i++){const p=SP[i],u=clamp((w*1.2-i/150)/.2);ob.position.set(p[0],p[1]+(1-u*u)*18,p[2]);ob.rotation.set(0,(i%2)*Math.PI,(1-u)*.4);ob.scale.setScalar(u>0?1:.0001);ob.updateMatrix();cars[0].setMatrixAt(i,ob.matrix);cars[1].setMatrixAt(i,ob.matrix);for(const s of[0,1]){const m=ob.matrix.clone().multiply(new T.Matrix4().makeTranslation(s?1.35:-1.35,0,0));cars[2].setMatrixAt(i*2+s,m)}}cars.forEach(q=>q.instanceMatrix.needsUpdate=true);
    rp.visible=t>L(1)-.4;lp.rotation.z=rp.rotation.z=-bm.rotation.z;bm.visible=pv.visible=t<L(2);fro.forEach(g=>g.visible=t>L(6)-.2);
    // 도가니
    const tl=sm(L(2)+3.0,L(2)+4.0,t),flow=sm(L(2)+3.7,L(2)+4.1,t)*(1-sm(L(5)-.4,L(5),t));cr.rotation.z=-tl*.62;melt.position.y=-.45;melt.scale.set(1,1,1);
    for(let i=0;i<70;i++){const p=RN[i],s=L(2)-1+p[2]*4.2,u=clamp((t-s)/.9);ob.position.set(-1.6+p[0]*.9,mix(17,6.7,u*u),p[1]*.9);ob.rotation.set(p[3]+t*4,p[3]*2,t*3);ob.scale.setScalar(u>0&&u<1?1:.0001);ob.updateMatrix();rn.setMatrixAt(i,ob.matrix)}rn.instanceMatrix.needsUpdate=true;
    const lip=[.12,6.35],my=2.7;str.visible=flow>.02;str.position.set(lip[0]+.15,(lip[1]+my)/2,0);str.scale.set(flow,lip[1]-my,flow);sg.position.set(lip[0]+.2,my+.3,.4);sg.material.opacity=.8*flow;
    const sp=1.05,o=(t-L(2)-4.2)*sp;mol.forEach((g,i)=>{const k=((o-i*1.9)%17.1+17.1)%17.1,go=t>L(2)+4.2?k:((-i*1.9)%17.1+17.1)%17.1;g.position.x=.3+go;g.visible=go<14.3;const fu=t>L(2)+3.8?clamp((o-i*1.9>=0||o>17.1)?(go+.4)/1.0:0):0;g.b.visible=fu>.02;g.b.scale.set(.95*Math.max(.05,fu),.5,1.15*Math.max(.05,fu))});
    const nb=sm(L(3)+.2,X(3)-.4,t);for(let i=0;i<NB;i++){const p=BP[i],u=clamp((nb*1.15-i/NB)/.15);ob.position.set(p[0],p[1]+(1-u*u)*4,p[2]);ob.rotation.set(0,0,0);ob.scale.setScalar(u>0?1:.0001);ob.updateMatrix();bars.setMatrixAt(i,ob.matrix)}bars.instanceMatrix.needsUpdate=true;
    // 상자 산
    const nc=sm(L(4)-1.2,X(4),t);for(let i=0;i<NC;i++){const p=CP[i],u=clamp((nc*1.12-i/NC)/.12);ob.position.set(p[0]+(1-u)*16,p[1]+(1-u)*.6,p[2]);ob.rotation.set(0,(i%5-2)*.03,0);ob.scale.setScalar(u>0?1:.0001);ob.updateMatrix();box.forEach(q=>q.setMatrixAt(i,ob.matrix));for(let j=0;j<3;j++){const m=ob.matrix.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(1+j,i+j,0)).setPosition((j-1)*.42,1.5,((i+j)%3-1)*.35));rr.setMatrixAt(i*3+j,m)}}box.forEach(q=>q.instanceMatrix.needsUpdate=true);rr.instanceMatrix.needsUpdate=true;
    // 창, 불, 일꾼
    const mu=sm(L(5)-.5,X(5)+1,t);mn.position.set(mix(-2,2.2,mu),1.4+2.2*Math.sin(mu*Math.PI*.8+.3),.16);mk_.position.copy(mn.position);for(let i=0;i<40;i++){const p=fk[i];ob.position.set(p[0]+.1*Math.sin(t+i),4.5-((p[1]+t*.16*p[2])%1)*4.4,.25);ob.rotation.set(0,0,0);ob.scale.setScalar(1);ob.updateMatrix();fm.setMatrixAt(i,ob.matrix)}fm.instanceMatrix.needsUpdate=true;
    const fl_=.85+.15*Math.sin(t*11)*Math.sin(t*4.3);fl.intensity=150*fl_;fg.material.opacity=.7*fl_;fire(t,-9.5,601.6,-1.4,2.2,far?.8:0);
    wk.forEach((g,i)=>{g.position.y=.12*Math.abs(Math.sin(t*3.2+i*1.3));g.rotation.y=.3*Math.sin(t*1.1+i*2)});
    // 빨간 실 반지
    const ru=clamp((t-L(6)+.4)/(X(6)+.2-L(6))),hx=mix(-8.4,14.4,ru),ju=sm(X(6)-.3,X(6)+.7,t);hero.position.set(mix(hx,17.4,ju),mix(3.55,2.9,ju)+1.5*Math.sin(ju*Math.PI),9.6);hr.rotation.z=.1*Math.sin(t*3);hero.rotation.y=.25+.3*Math.sin(t*1.2);
    oth.forEach((g,i)=>{const x=hx-3.4-i*2.1+(i>1?7+i*.6:0)+(i>1?2.6:0);g.position.set(Math.min(15.2,x),2.78,9.6+(i%2?.35:-.35));g.rotation.set(0,i,.05);g.visible=t>L(6)-.2&&x>-13&&x<15});
    // 비행기
    const f7=clamp((t-L(7)+.4)/(DUR-L(7)));pl.visible=t>L(7)-.3;pl.position.set(mix(-46,62,f7),mix(9,52,f7*f7*.6+f7*.4),mix(-14,-34,f7));pl.rotation.set(0,.16,.26);nl[0].material.opacity=.9;nl[1].material.opacity=.4+.6*(Math.sin(t*7)>0);nl[2].material.opacity=.4+.6*(Math.sin(t*7+2)>0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,240,.5,1],[.1,'thud',.4,60,.7],...[...Array(11)].map((_,i)=>[L(1)+1.4+i*.3,'thud',.13,90+(i%4)*22,.2]),[X(1)+.1,'bell',.12,440,1.2],...[...Array(6)].map((_,i)=>[L(2)+.2+i*.4,'coin',.13]),[L(2)+3.6,'rise',.12,1.6,120,300],...[...Array(8)].map((_,i)=>[L(3)+.5+i*.55,'clang',.06]),...[...Array(7)].map((_,i)=>[L(4)+.1+i*.55,'thud',.14,110+i*6,.22]),...[...Array(7)].map((_,i)=>[L(5)+.3+i*.6,'tick',.14]),[L(6)+.2,'bell',.1,880,1],[X(6)+.5,'coin',.24],[L(7),'whoosh',.3,3.4,70,420]];
