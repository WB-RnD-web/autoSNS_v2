import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  K.ground(700,['#2b3442','#323c4c','#27303e'],50,'#2c3544');
  const B=c=>new T.MeshBasicMaterial({color:c,fog:false});
  // 안방: 장판, 벽, 지붕
  const floor=K.tex(256,256,(x,w,h)=>{x.fillStyle='#c99a4e';x.fillRect(0,0,w,h);x.strokeStyle='#a87c36';x.lineWidth=4;for(let i=0;i<=256;i+=128){x.strokeRect(i,0,128,256)}},4,3);
  K.box(12,.12,9,new T.MeshStandardMaterial({map:floor,roughness:.6}),0,0,0);
  const paper=K.std(0xe3d3b0,.95),wood=K.std(0x6b4526,.8);
  const back_=K.grp(0,0,-4.6);K.box(12.2,4.2,.2,paper,0,0,0,back_);K.box(12.3,.25,.3,wood,0,4.1,0,back_);K.box(12.3,.3,.28,wood,0,.1,0,back_);
  K.box(2.6,1.9,.06,wood,2.6,1.45,.12,back_);K.box(2.3,1.6,.06,B(0x0b1430),2.6,1.6,.15,back_);K.box(.08,1.6,.05,wood,2.6,1.6,.19,back_);K.box(2.3,.08,.05,wood,2.6,2.38,.19,back_);
  K.add(new T.CircleGeometry(.22,24),B(0xfff3c4),3.2,2.75,.2,back_);for(let i=0;i<14;i++)K.add(new T.CircleGeometry(.018,6),B(0xffffff),1.6+R()*2,1.75+R()*1.2,.2,back_);
  const lw=K.grp(-6.1,0,0);K.box(.2,4.2,9.2,paper,0,0,0,lw);K.box(.3,.25,9.3,wood,0,4.1,0,lw);
  const rw=K.grp(6.1,0,0);K.box(.2,4.2,1.6,paper,0,0,-3.8,rw);K.box(.2,4.2,1.4,paper,0,0,3.9,rw);K.box(.24,.9,6.2,paper,0,3.3,.1,rw);for(const z of[-3,3.2])K.box(.34,3.4,.18,wood,0,0,z,rw);
  const roofs=[-1,1].map(s=>{const g=K.grp(s*3.05,4.3,0);K.box(6.2,.25,9.4,wood,0,0,0,g);for(let i=0;i<9;i++)K.box(6.3,.2,.5,K.std(0x3b414c,.7),0,.25,-4.2+i*1.05,g);return g});
  // 이불장과 방석
  K.box(1.8,2.3,.9,K.std(0x5a2f1c,.5),-5,0,-3.9);for(const x of[-5.4,-4.6])K.box(.12,.12,.06,K.std(0xd9b25a,.4),x,1.2,-3.42);
  for(const [x,z,c] of[[-4.4,1.6,0xb23b4a],[4.4,2,0x2e6b8f]])K.box(1.2,.18,1.2,K.std(c,.9),x,.1,z);
  // 마당: 장독과 연탄
  K.jars(7,i=>[8+(i%3)*1.5,-4.4+(i/3|0)*1.5,1+((i*7)%3)*.18]);
  const coals=[...Array(10)].map((_,i)=>K.coal(7.4+(i%4)*.62+(i/4|0)*.31,(i/4|0)*.5,.3));coals.forEach((g,i)=>{g.scale.setScalar(.45);if(i%4==1)g.hot(1)});
  for(let i=0;i<14;i++)K.box(.18,1.5,.18,wood,13.5,0,-7+i*.8);
  K.glow(0xffb366,4,9,2.6,-1,S,.5);
  const drops=[...Array(14)].map(()=>K.add(new T.SphereGeometry(.09,10,8),B(0x6fc4ff),0,0,0));
  // 마을
  const houses=[];for(let i=0;i<70;i++){const x=-75+R()*150,z=-90+R()*100;if((Math.abs(x)<17&&z>-20)||Math.abs(x-18)<9||(x>0&&x<30&&z>-8))continue;if(houses.some(p=>Math.hypot(p[0]-x,p[1]-z)<11))continue;houses.push([x,z]);const h=K.house({w:6+R()*2,d:5,h:2.8,rh:1.6,wall:0xcfc3a8,roof:[0x8a3b2e,0x35507c,0x4a5560,0x7a5a30][i%4],x,z,ry:(R()-.5)*.8});h.wm.emissiveIntensity=1.6}
  const mt=K.std(0x2b3d55,.95);for(let i=0;i<13;i++){const h=34+R()*34;K.add(new T.ConeGeometry(38,h,7),mt,-200+i*33+((i>5&&i<8)?(i==6?-14:14):0),h/2-3,-190-R()*30)}
  for(const s of[-1,1])K.add(new T.ConeGeometry(44,80,7),mt,18+s*52,37,-165);
  // 길
  K.box(8,.08,200,K.std(0x58606e,.8),18,0,-88);for(let i=0;i<30;i++)K.box(.3,.04,2.6,B(0xffe08a),18,.09,6-i*6.4);
  for(let i=0;i<10;i++){const z=-6-i*17;K.cyl(.12,.16,5,0x20252e,23,0,z,S,8);K.glow(0xffc672,4,23,5.1,z,S,.85)}
  // 텔레비전
  const tv=K.grp(-2.6,0,-3.5);const cab=K.std(0x8a4f28,.45);
  for(const x of[-1.25,1.25])K.box(.16,.6,.7,wood,x,0,0,tv);K.rbox(3.3,2.2,1,.12,cab,0,.55,0,tv);
  K.box(2.45,1.82,.04,K.std(0x1c1c20,.5),-.3,.74,.5,tv);
  for(const y of[2.2,1.7]){const n=K.add(new T.CylinderGeometry(.17,.17,.1,20),K.std(0xd9c39a,.4),1.3,y,.55,tv);n.rotation.x=Math.PI/2}
  for(let i=0;i<5;i++)K.box(.5,.05,.03,K.std(0xd9c39a,.5),1.3,.85+i*.13,.51,tv);
  for(const s of[-1,1]){const a=K.cyl(.02,.02,1.2,0xc9ced4,s*.1,2.7,0,tv,6);a.rotation.z=-s*.6}
  const waveT=K.tex(512,384,(x,w,h)=>{x.fillStyle='#1d63a8';x.fillRect(0,0,w,h);for(let j=0;j<7;j++){x.fillStyle=j%2?'#2f82c8':'#3f9bd8';x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=8)x.lineTo(i,60+j*48+Math.sin(i/128*Math.PI*2+j*1.7)*18);x.lineTo(w,h);x.fill();x.strokeStyle='#eaf8ff';x.lineWidth=5;x.beginPath();for(let i=0;i<=w;i+=8)x.lineTo(i,60+j*48+Math.sin(i/128*Math.PI*2+j*1.7)*18);x.stroke()}},1,1);
  const skyT=K.tex(512,384,(x,w,h)=>{x.fillStyle='#bfe0f2';x.fillRect(0,0,w,h);x.fillStyle='#6f9a6a';x.beginPath();x.moveTo(0,70);x.lineTo(210,330);x.lineTo(210,384);x.lineTo(0,384);x.fill();x.beginPath();x.moveTo(512,60);x.lineTo(300,330);x.lineTo(300,384);x.lineTo(512,384);x.fill();x.fillStyle='#3f8fd0';x.fillRect(150,320,220,64)},1,1);
  const SY=1.65,sm_=new T.MeshBasicMaterial({map:waveT,fog:false});
  const scr=K.add(new T.PlaneGeometry(2.3,1.68),sm_,-.3,SY,.53,tv);
  const skyP=K.add(new T.PlaneGeometry(2.3,1.68),new T.MeshBasicMaterial({map:skyT,fog:false}),-.3,SY,.54,tv);
  const damG=K.grp(-.3,SY-.62,.56,tv);const dp=(w,h,c,x,y,z=0)=>K.add(new T.PlaneGeometry(w,h),B(c),x,y,z,damG);
  dp(1.4,.9,0xd9d6cc,0,.45);dp(1.5,.09,0x6a6660,0,.92,.002);for(let i=-3;i<=3;i++)dp(.06,.86,0x9a968c,i*.2,.44,.003);
  const num=K.sign('200억 톤',1.8,.52,'#c9302a','#ffffff',200);num.position.set(-.3,SY+.1,.58);tv.add(num);
  const tvL=new T.PointLight(0x8fc4ff,8,12,1.5);tvL.position.set(-2.6,1.8,-2.2);S.add(tvL);
  const lamp=new T.PointLight(0xffd29a,28,22,1.3);lamp.position.set(0,3.6,1.5);S.add(lamp);
  const yl=new T.PointLight(0xffc080,12,12,1.5);yl.position.set(9,3,0);S.add(yl);
  // 성금 인형과 상자
  const ks=[.55,.7,.82,.95,1.08];const dolls=ks.map((k,i)=>K.doll({color:[0xe0568a,0x2d6fc4,0xe08a1c,0x1f8a5b,0x8a5ab0][i],hat:[0xffd23a,0xd8452f,0x2456b8,0x7a4a2c,0x555a66][i],k}));
  const bx=K.grp(3.2,0,.6);K.box(1.5,1.3,1.2,K.std(0xc9302a,.6),0,0,0,bx);K.box(.7,.04,.12,B(0x220a08),0,1.3,0,bx);const bs=K.sign('성금',1.2,.55,'#fff3dc','#c9302a',160);bs.position.set(0,.7,.62);bx.add(bs);
  const coins=[...Array(20)].map(()=>{const c=K.add(new T.CylinderGeometry(.17,.17,.05,18),K.coinM,0,0,0);return c});
  // 돼지저금통
  const pig=K.grp(0,0,.6),pm=K.std(0xf58aa6,.4,{side:T.DoubleSide});
  const halves=[-1,1].map(s=>{const g=K.grp(0,0,0,pig);const b=K.add(new T.SphereGeometry(1.15,32,22,s<0?-Math.PI/2:Math.PI/2,Math.PI),pm,0,1.35,0,g);b.scale.set(1.2,1,1.05);
    for(const z of[-.6,.6])K.cyl(.22,.2,.5,pm,s*.7,0,z,g,12);const e=K.add(new T.ConeGeometry(.3,.6,12),pm,s*.65,2.45,.55,g);e.rotation.z=-s*.4;
    K.add(new T.SphereGeometry(.09,10,8),B(0x2a1a1a),s*.4,1.75,1.14,g);return g});
  const sn=K.add(new T.CylinderGeometry(.42,.45,.3,24),K.std(0xf06f90,.4),0,1.3,1.25,halves[0]);sn.rotation.x=Math.PI/2;for(const x of[-.14,.14])K.add(new T.CircleGeometry(.08,12),B(0x7a2a44),x,1.3,1.41,halves[0]);
  K.box(.6,.06,.16,B(0x7a2a44),0,2.49,0,halves[1]);
  const pile=K.pile(420,{what:'coin',rad:2.7,h:1.1});
  // 돈다발 산
  const spots=[];const NL=20;for(let j=0;j<NL;j++){const r=3*(1-j/(NL+1))+.15;for(let z=-r;z<=r;z+=.36)for(let x=-r+((j%2)*.3);x<=r;x+=.64){if(x*x+z*z<r*r)spots.push([x+(R()-.5)*.08,j*.21+.11,z,(R()-.5)*.35])}}
  const mnt=K.grp(0,0,.3);const N=spots.length;
  const q1=K.inst(new T.BoxGeometry(.6,.2,.32),K.std(0x8fd09a,.7,{emissive:0x1f5a30,emissiveIntensity:.35}),N,(o,c)=>{c.setRGB(1,1,1)},mnt);
  const q2=K.inst(new T.BoxGeometry(.14,.215,.335),K.std(0xfff3dc,.7,{emissive:0x55482a}),N,(o,c)=>{c.setRGB(1,1,1)},mnt);
  const dum=new T.Object3D();
  const mg=K.glow(0xffd76a,9,0,2,.3,S,0);
  // 트럭
  const trucks=[0,1,2].map(i=>{const g=K.grp(18,0,0);const cc=[0x3f8fe4,0xf0553a,0x2fb378][i],cm=K.std(cc,.45,{emissive:cc,emissiveIntensity:.45});
    K.box(3,2.4,2.4,cm,0,.9,-3.4,g);K.box(2.6,.9,.08,B(0xcfe6ff),0,2.2,-4.62,g);K.box(3.2,.5,7.8,K.std(0x333a46,.7),0,.8,-.9,g);
    for(const x of[-1.55,1.55])for(const z of[-3.5,0,2]){const w=K.add(new T.CylinderGeometry(.7,.7,.45,18),K.std(0x15171c,.8),x,.7,z,g);w.rotation.z=Math.PI/2}
    const load=K.grp(0,1.3,.6,g);for(let a=0;a<4;a++)for(let b=0;b<3;b++)for(let c=0;c<6-a;c++){K.box(.9,.42,.66,K.std(0x8fd09a,.7,{emissive:0x2a6a3c,emissiveIntensity:.5}),(b-1)*.95,a*.45,(c-(5-a)/2)*.72,load);K.box(.22,.44,.68,K.std(0xfff3dc,.7,{emissive:0x55482a}),(b-1)*.95,a*.45,(c-(5-a)/2)*.72,load)}
    for(const x of[-1,1]){K.glow(0xfff0c0,2.4,x,1.6,-5,g,.9);K.glow(0xff3a2a,1.2,x*1.3,1.1,3.1,g,.9)}g.load=load;return g});
  const CAM=[[0,-2.6,2.0,2.2,-2.6,1.45,-3.5],[L(0)+3,-2.7,1.9,1.2,-2.8,1.55,-3.5],[L(1)-.2,-2.5,2.0,1.6,-2.7,1.5,-3.5],[L(1)+2.4,-2,2.8,6.5,.5,1.3,-2],[L(1)+5,-.5,3.2,5.8,8.5,.9,-2],[X(1),0,3.1,5.4,8.8,.9,-2],[L(2)+1.1,-2.4,1.9,.9,-2.8,1.55,-3.5],[X(2),-2.8,1.85,.5,-2.8,1.55,-3.5],[L(3)+1.2,-.4,2.7,9.2,-.4,1.1,0],[X(3),.7,2.6,8.2,.4,1.1,0],[L(4)+.8,0,2.6,7.2,0,.55,.4],[X(4)+1,.5,3,8.2,0,.5,.4],[L(5)+2,-.5,3.4,10.5,0,1.9,0],[X(5),0,3.6,11.5,0,2.3,0],[L(6)+2,14,17,36,0,7,0],[X(6),7,19,42,1,7,-2],[L(7)+1,30,12,26,13,3,-4],[DUR,27,13,17,17,3,-42]];
  return t=>{const c=path(CAM,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,90,420,40,0,0,0);K.film(.5);
    // 화면
    const dm=t>L(2)+.4&&t<L(3)+1;const fk=.86+.14*Math.sin(t*23)*Math.sin(t*7.3);sm_.color.setScalar(fk);tvL.intensity=7+6*(fk-.72)*3;
    waveT.offset.x=t*.16;skyP.visible=damG.visible=dm;damG.scale.set(1,Math.max(.01,back(L(2)+2,L(2)+3.4,t)),1);
    const nk=back(L(0)+3.4,L(0)+4.1,t)*(1-sm(L(2)-.3,L(2),t));num.visible=nk>.01;num.scale.setScalar(Math.max(.01,nk)*(1+.04*Math.sin(t*5)));
    drops.forEach((d,i)=>{const u=(t*.8+i/14)%1;d.visible=t>L(1)+3&&t<L(2);d.position.set(9.5+.25*Math.sin(i*5),3.6-u*2.4,-2.9+.25*Math.cos(i*3))});
    // 성금
    const dk=sm(L(3)-.4,L(3),t)*(1-sm(L(4)-1.1,L(4)-.6,t));
    dolls.forEach((g,i)=>{const a=L(3)+i*.35,k=back(a-.3,a+.3,t)*(1-sm(L(4)-1.1,L(4)-.6,t));g.visible=k>.01;g.scale.setScalar(ks[i]*Math.max(.01,k));const step=.5*sm(L(3)+2,X(3),t);g.position.set(-3.8+i*1.35+step,.12+Math.abs(Math.sin(t*5+i))*.12,.9)});
    const bk=back(L(3)-.2,L(3)+.4,t)*(1-sm(L(4)-1.1,L(4)-.6,t));bx.visible=bk>.01;bx.scale.setScalar(Math.max(.01,bk));
    coins.forEach((q,i)=>{const d=i%5,u=((t-L(3))*.9+i*.29)%1,x0=-3.8+d*1.35+.5*sm(L(3)+2,X(3),t);q.visible=dk>.9&&t>L(3)+1;q.position.set(mix(x0,3.2,u),mix(2*ks[d],1.4,u)+Math.sin(u*Math.PI)*1.6,mix(.9,.6,u));q.rotation.set(t*7+i,0,t*5)});
    // 돼지
    const pk=back(L(4)-.3,L(4)+.4,t)*(1-sm(L(5)+.5,L(5)+1.6,t)),br=sm(L(4)+1.5,L(4)+2.2,t);pig.visible=pk>.01;pig.scale.setScalar(Math.max(.01,pk));
    pig.rotation.z=.07*Math.sin(t*28)*sm(L(4)+.6,L(4)+1.4,t)*(1-br);
    halves.forEach((g,i)=>{const s=i?1:-1;g.position.x=s*1.9*br;g.rotation.z=-s*.55*br});
    const pv=sm(L(4)+1.6,L(4)+4,t);pile.set(t<L(6)?pv:0,0,.1,.6,4);
    // 돈다발
    const fill=sm(L(5)-.3,X(5),t),load=sm(L(7)-.6,L(7)+.9,t);
    for(let i=0;i<N;i++){const p=spots[i],u=clamp((fill*1.16-i/N)/.16,0,1);dum.position.set(p[0],p[1]+(1-u)*(1-u)*.9,p[2]);dum.rotation.set(0,p[3],0);dum.scale.setScalar(u>0?1:.001);dum.updateMatrix();q1.setMatrixAt(i,dum.matrix);q2.setMatrixAt(i,dum.matrix)}
    q1.instanceMatrix.needsUpdate=true;q2.instanceMatrix.needsUpdate=true;
    const grow=1+2.6*sm(L(6)+.8,X(6),t);mnt.scale.setScalar(Math.max(.01,grow*(1-load)));mnt.visible=fill>0&&load<.99;
    mg.material.opacity=.45*fill*(1-load);mg.position.y=2*grow;mg.scale.setScalar(9*grow);
    const op=sm(L(6),L(6)+1.6,t);roofs.forEach((g,i)=>{const s=i?1:-1;g.position.set(s*(3.05+op*9),4.3+op*7,0);g.rotation.z=-s*op*1.3;g.visible=op<.98});
    lw.rotation.z=op*1.55;rw.rotation.z=-op*1.55;back_.rotation.x=-op*1.55;lamp.intensity=28+20*op;
    // 트럭
    const tk=sm(L(7)-1.4,L(7)-.4,t),go=Math.max(0,t-(L(7)+1));
    trucks.forEach((g,i)=>{g.visible=tk>0;g.position.set(18,0,mix(30,2,tk)+i*11-go*go*1.1-go*5);const l=back(L(7)-.4+i*.3,L(7)+.3+i*.3,t);g.load.visible=l>.01;g.load.scale.setScalar(Math.max(.01,l))});
    const h5=sm(L(5)+.4,L(5)+.9,t)*(1-sm(L(6)-.3,L(6),t)),h6=sm(L(6)+.3,L(6)+.8,t)*(1-sm(L(7)-.3,L(7),t));
    if(h6>0)K.hud('600만 장','만 원짜리로 쳐도',h6);else K.hud('600억 원 넘게','모인 성금 (기사마다 다름)',h5);K.note('',0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,200,.8,1],[L(0),'beep',.1,600],[L(0)+3.5,'pop',.3,330],[L(1)+3.2,'drip',.2,700],[L(1)+4,'drip',.18,600],[L(2)+.4,'tick',.3],[L(2)+2.2,'rise',.14,1.4,150,320],...[0,1,2,3,4].map(i=>[L(3)+i*.35,'pop',.18,380+i*40]),...[...Array(6)].map((_,i)=>[L(3)+1.6+i*.75,'coin',.14]),[L(4),'pop',.3,260],[L(4)+1.5,'clang',.25],...[...Array(8)].map((_,i)=>[L(4)+1.7+i*.22,'coin',.16]),[L(5),'rise',.18,X(5)-L(5),140,500],[L(6),'whoosh',.3,1.6,100,600],[L(6)+1,'thud',.2,70,.5],[L(7)+.2,'thud',.2,90,.3],[L(7)+1,'horn',.2,180,.8],[L(7)+1.6,'whoosh',.2,2,90,300]];
