import {sm,mix,path,back,clamp,key} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  K.ground(1600,['#b9b46a','#c9b268','#a9a95c'],60,'#bdb26a');K.clouds(14,800,130,90,260,.8);
  // 골짜기 산과 단풍
  const mt=[];for(let i=0;i<19;i++){const a=.1+i/18*2.94,d=235+R()*50+(i%2)*45,h=66+R()*56,r=h*1.3;mt.push([Math.cos(a)*d,-Math.sin(a)*d*.95,r,h]);const q=K.add(new T.ConeGeometry(r,h,9,2),K.std([0x9a8a4a,0xa87a42,0x8a8f52][i%3],1,{flatShading:true}),Math.cos(a)*d,h/2-3,-Math.sin(a)*d*.95);q.rotation.y=R()*6;q.castShadow=false}
  K.hills(16,700,1050,190,330,0x7f8f7c);
  const ft=[];for(let i=0;i<330;i++){const m=mt[(R()*mt.length)|0],a=R()*6.28,u=.35+R()*.6,x=m[0]+Math.cos(a)*m[2]*u,z=m[1]+Math.sin(a)*m[2]*u;if(Math.hypot(x,z)<108)continue;ft.push([x,z,5+R()*4,m[3]*(1-u)-5])}K.round(ft.length,i=>ft[i],[0xd9742c,0xe0a030,0xb8482c,0x8f9a4a,0xe8c04a]);
  // 마을
  const RF=[0x3f5f8a,0xa8493a,0x4a6a4a,0x6b5a4a,0xc4622a];const hs=[[-34,-20,.3],[-52,4,.7],[-30,24,2.6],[36,-26,-.4],[52,-6,-.9],[44,20,-2.4],[-58,-34,.4],[14,-46,0],[-14,-50,.1],[66,-34,-.5]].map(([x,z,r],i)=>{const h=K.house({x,z,ry:r,w:10,d:8,h:4,rh:2.8,roof:RF[i%5],wall:[0xf4ead6,0xfaf5ea,0xe9dcc4][i%3]});return h});
  K.jars(7,i=>[-40+(i%4)*2,14-(i/4|0)*2,1]);for(let i=0;i<9;i++){const b=K.box(17,.22,12,[0xe0c050,0xd2ae48,0xc8b85a][i%3],-84+i*21,0,52+(i%2)*13);b.rotation.y=.06}
  const sc=K.grp(0,0,-27);K.box(26,5,8,0xf2ead8,0,0,0,sc);K.box(27.4,1.2,9.4,0x3f7f8a,0,5,0,sc);for(let i=0;i<6;i++)K.box(2.6,2.2,.2,K.std(0x7fa9c0,.3),-10.5+i*4.2,1.7,4.05,sc);
  // 흙 언덕
  const RT=14,mdM=K.std(0xb08250,1,{flatShading:true}),md=K.add(new T.CylinderGeometry(RT,29,15,26,4),mdM,0,7.5,0),gc=K.cyl(RT+.3,RT+.6,.7,K.std(0x9ab04c,1),0,0,0,S,30);
  const wall=[...Array(5)].map((_,i)=>K.add(new T.TorusGeometry(RT+15-15*(i+1)/5.2,.28,6,40),K.std(0x8f6a40,1),0,3*(i+.6),0));wall.forEach(m=>m.rotation.x=Math.PI/2);
  // 은행나무
  const TR=K.grp(0,0,0),bk=K.std(0x7a5a3c,1,{flatShading:true});{K.cyl(1.6,3,8,bk,0,0,0,TR,11);for(let i=0;i<7;i++){const a=i*.898+.2,q=K.add(new T.CylinderGeometry(.42,1.05,13,7),bk,Math.cos(a)*3.1,11,Math.sin(a)*3.1,TR);q.rotation.set(Math.sin(a)*.42,0,-Math.cos(a)*.42)}K.cyl(.5,1.4,14,bk,0,7,0,TR,8);for(let i=0;i<6;i++){const a=i*1.047;const r=K.add(new T.ConeGeometry(.9,5,6),bk,Math.cos(a)*2.6,.5,Math.sin(a)*2.6,TR);r.rotation.set(Math.sin(a)*1.15,0,-Math.cos(a)*1.15)}}
  const lvM=K.std(0xffffff,.85,{flatShading:true,emissive:0x9a7400,emissiveIntensity:.5});const NB=230,lb=[];for(let i=0;i<NB;i++){const v=i/NB,y=11+19*v,r=(v<.22?mix(8.5,11.8,v/.22):11.8*Math.pow(1-(v-.22)/.8,.62))*(.55+.47*Math.sqrt(R())),a=i*2.399;lb.push([Math.cos(a)*r,y+R()*1.6,Math.sin(a)*r,1.7+R()*1.5])}
  const lf=K.inst(new T.IcosahedronGeometry(1,1),lvM,NB,(o,c,i)=>{const q=lb[i];o.position.set(q[0],q[1],q[2]);o.scale.set(q[3],q[3]*.82,q[3]);o.rotation.set(i,i*2,0);const v=.84+R()*.26;c.setRGB(v,v*(.95+R()*.06),v*.9)},TR);
  const prop=[...Array(4)].map((_,i)=>{const a=i*1.57+.78,q=K.add(new T.CylinderGeometry(.22,.22,11,8),K.std(0x9aa4ac,.4,{metalness:.5}),Math.cos(a)*6.6,5.4,Math.sin(a)*6.6,TR);q.rotation.set(-Math.sin(a)*.3,0,Math.cos(a)*.3);return q});
  // 물, 다리, 가랑잎, 눈
  const W=K.water(560,460,96,0x3f86ae);const br=K.grp(0,0,0);K.box(66,.8,4,0xd8c8a4,45,14.2,0,br);for(const s of[-1,1]){K.box(66,.25,.25,0xc0452f,45,16.4,s*1.9,br);for(let i=0;i<14;i++)K.box(.25,2,.25,0xc0452f,14+i*4.8,14.6,s*1.9,br)}for(let i=0;i<4;i++)K.box(1.6,20,3,0xb8ac94,24+i*14,-5.4,0,br);
  const bank=K.add(new T.ConeGeometry(54,40,10,2),K.std(0x9a8f4e,1,{flatShading:true}),99,8,-6);
  const lfG=new T.CircleGeometry(.55,6,0,3.6),yl=new T.MeshStandardMaterial({color:0xffd23a,side:T.DoubleSide,emissive:0xb07a00,emissiveIntensity:.5});const drop=K.fall(190,[46,34,46],lfG,yl),snow=K.fall(420,[150,60,120],new T.SphereGeometry(.28,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  const FL=[...Array(130)].map(()=>[R()*6.28,30+R()*42,R()*6]);const fg=lfG.clone();fg.rotateX(-Math.PI/2);const flo=K.inst(fg,yl,130,()=>{}),ob=new T.Object3D();
  // 사람들과 짐차
  const cols=[0xe0567a,0x3f77c9,0x7a4a9c,0x2a8f7a,0xe08a2a,0xc4402f,0x5a7a3a,0x3f5f9a],ppl=cols.map((c,i)=>{const d=K.doll({color:c,hat:i%3==0?0xf3e2b0:null,k:1.75});const b=K.add(new T.DodecahedronGeometry(.42,0),K.std(0x9a6a3c,1),0,2.1,.1,d);const bd=K.rbox(.8,.6,.6,.15,[0xf0d9b0,0x8fb4d8,0xe8a0a0][i%3],.55,.5,.2,d);d.b=b;d.bd=bd;return d});
  const tk=[K.truck({kind:'dump',color:0xe0a21c,load:0x9a6a3c}),K.truck({kind:'dump',color:0x2f7fb8,load:0x9a6a3c})];tk.forEach(g=>{g.scale.setScalar(1.5);const h=K.add(new T.SphereGeometry(1.5,12,8,0,6.3,0,1.57),K.std(0xa87443,1,{flatShading:true}),-1.3,1.5,0,g);h.scale.set(1.7,.9,.8)});
  const YEL=new T.Color(0xffd83a),GRN=new T.Color(0x5fa83c),LIM=new T.Color(0xa8d44a),WHT=new T.Color(0xdfe6ea),tc=new T.Color();
  const s0=L(5),s1=X(5)+1.3,ss=u=>s0+(s1-s0)*u;
  const cam=[[0,-64,30,88,-6,8,-6],[X(0),-40,22,76,-2,10,-6],[L(1)+1.8,-22,9,52,0,13.5,0],[X(1)+.6,6,8,46,0,14.5,0],[L(2)+1.2,20,7,39,1,6.2,2],[X(2)+.8,8,6.5,37,0,6,2],[L(3)+1,-30,26,58,0,10,0],[X(3)+.8,-38,20,56,0,11,0],[L(4)+1.4,-32,13,58,0,14,0],[X(4)+1.8,2,16,68,0,19,0],[L(5)+1.4,34,24,66,0,20,0],[s1,48,30,72,2,20,0],[L(6)+2,30,24,78,6,21,0],[X(6)+1.6,-10,20,66,3,24,0],[L(7)+1,-30,17,56,0,25,0],[X(7),-34,16.5,50,0,25,0],[L(8)+2.6,-23,18.5,42,0,20.5,0],[X(8)-.6,-25,18.5,45,0,21,0],[DUR,-46,20,74,5,24,0]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.sched([[0,'gold'],[ss(.02),'gray',1.1],[ss(.34),'day',1.2],[ss(.86),'gold',1.4],[L(8)-1.2,'dusk',5]],t,3,170,1500,92,0,8,0);K.hud('','',0);K.note('',0);
    const rise=clamp(.72*sm(L(4)+.3,X(4)+2,t)+.28*sm(L(5)+.2,ss(.7),t)),HT=15*rise;TR.position.y=HT-.2;TR.rotation.z=.012*Math.sin(t*1.3)*(rise>0&&rise<1?1:.3);md.scale.set(1,Math.max(.002,rise),1);md.position.y=7.5*rise;md.visible=rise>.004;gc.position.y=HT-.5;wall.forEach((m,i)=>{m.visible=HT>3*(i+.6)&&t<ss(.8);m.scale.setScalar(1)});mdM.color.setHex(0xb08250).lerp(tc.setHex(0x9aa055),sm(ss(.4),ss(.95),t));prop.forEach(q=>q.visible=rise>.02);
    const lv=key([[0,-1.2],[L(1)+.4,-1.2],[X(1)+.5,-.35],[ss(.25),-.3],[ss(1),10.8],[DUR,11]],t)[0];W.position.y=lv;W.up(t,.3+.12*sm(0,1,lv));W.visible=t>L(1);
    // 철 따라 바뀌는 잎
    const win=sm(ss(.02),ss(.16),t)*(1-sm(ss(.3),ss(.42),t)),gr=sm(ss(.34),ss(.5),t)*(1-sm(ss(.8),ss(1),t));lvM.color.copy(YEL).lerp(WHT,win).lerp(gr>.5?tc.copy(LIM).lerp(GRN,sm(ss(.5),ss(.7),t)):LIM,gr);lvM.emissive.setHex(gr>.3||win>.3?0x1f3008:0x9a7400);lf.scale.setScalar(1);
    snow(t,.22,0,0,10,win);drop(t,.12,0,HT-1,0,(1-sm(L(4),L(5),t))*.9+sm(L(6)-.3,L(6)+1,t));
    const fk=sm(L(6),L(7),t);for(let i=0;i<130;i++){const q=FL[i],a=q[0]+t*.012,x=Math.cos(a)*q[1],z=Math.sin(a)*q[1];ob.position.set(x,lv+W.h(x,z,t,.4)+.12,z);ob.rotation.set(0,q[2]+t*.1,0);ob.scale.setScalar(Math.max(.0001,1.25*fk));ob.updateMatrix();flo.setMatrixAt(i,ob.matrix)}flo.instanceMatrix.needsUpdate=true;
    const bk2=sm(ss(.82),ss(1.05),t);br.visible=bk2>.01;bank.visible=t>ss(.3);br.position.y=mix(-22,0,bk2);
    // 사람들: 나무를 둘러싸고 섰다가, 흙을 나르고, 이사를 가고, 가을이면 다시 온다
    ppl.forEach((d,i)=>{const n=ppl.length,a0=1.57+(i-3.5)*.42,ring=sm(L(2)-.8,L(2)+1.4+i*.1,t),wk=sm(L(4)-.2,L(4)+.8,t),x0=-30+i*7.4,z0=30+(i%3)*3;let x=mix(x0,Math.cos(a0)*7.4,ring),z=mix(z0,Math.sin(a0)*7.4,ring),y=0,ry=Math.atan2(-x,-z);
      if(wk>0){const u=((t*.16+i/n)%1),v=u<.5?u*2:2-u*2,rr=mix(44,29.5-13*rise*.4,v),b=.35+i*.36;x=mix(x,Math.cos(b)*rr,wk);z=mix(z,Math.sin(b)*rr,wk);y=wk*Math.max(0,(29-rr)*rise*.9);ry=Math.atan2(-x,-z)+(u<.5?0:Math.PI)}
      const back2=t>L(6)-.2;if(back2){const b=1.2+(i-1.5)*.5+(i==1?.75:0)*sm(L(8)+.2,L(8)+2,t),rr=mix(10.4,i==1||i==2?4.6:10.4,sm(L(8)+.2,L(8)+2,t));x=Math.cos(b)*rr;z=Math.sin(b)*rr;y=14.9;ry=b*0+Math.atan2(-x,-z)+.3*i}
      d.visible=back2?i<4:t<ss(.3)&&t>L(1)-.5;d.position.set(x,y+.16*Math.abs(Math.sin(t*(wk>0&&!back2?7:3)+i)),z);d.rotation.y=ry;d.b.visible=wk>.5&&!back2;d.bd.visible=t<L(4)-.2;});
    tk.forEach((g,i)=>{const u=t-L(4)+i*2.2,on=t>L(4)-.6&&t<ss(.35);g.visible=on;const x=(i?1:-1)*mix(74,36,sm(0,2.2,(u%5)))*(1);g.position.set(x,0,19+i*7);g.rotation.y=i?Math.PI:0;g.wh.forEach(w=>w.rotation.y=-t*6)});
    K.lab('v','경북 안동 용계리',-6,18,-60,sm(L(0)+3,L(0)+3.4,t)*(1-sm(X(0)+.1,X(0)+.5,t)));K.lab('m','15m',-23,HT*.42+7,16,sm(L(4)+2,L(4)+2.4,t)*(1-sm(L(5)-.2,L(5)+.2,t)));}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,360,.8,2],[.6,'bell',.12,520,1.6],[L(1)+.8,'whoosh',.12,2.2,140,420],[L(2)+.4,'thud',.14,160,.2],[L(2)+1,'thud',.14,180,.2],[L(4)+.2,'rise',.18,X(4)-L(4)+1.6,110,440],...[...Array(12)].map((_,i)=>[L(4)+.5+i*.55,'thud',.15,90+(i%3)*22,.22]),[X(4)+1.8,'clang',.08],[L(5)+.3,'wind',.09,2,700,.4,.8],[L(5)+2.4,'bell',.14,660,1.2],[X(5)+.2,'whoosh',.18,2.4,120,480],[L(6)+.4,'bell',.2,784,2],[L(6)+2.4,'bell',.16,988,2],[X(6)+.6,'flap',.12],[L(7)+.4,'pop',.14,620],[L(8)+.5,'bell',.16,523,2.4]];
