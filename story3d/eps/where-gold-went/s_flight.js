import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const st=K.stage('sea',{sky:[[0,'gold'],[L(4)-1,'dusk',5]],wave:.5});
  const P=K.grp(0,60,0),DS={side:T.DoubleSide};
  const wh=K.std(0xf4f5f7,.4,{metalness:.1,...DS}),bl=K.std(0x2f66b0,.45),wood=K.std(0x9a6a3c,.8),dark=K.std(0x3a4656,.8);
  // 비행기: 앞쪽 옆구리를 열어 짐칸이 보인다
  const r=4,sec=(x0,x1,a,b,m)=>{const g=new T.CylinderGeometry(r,r,x1-x0,30,1,true,a,b);const q=K.add(g,m,(x0+x1)/2,0,0,P);q.rotation.z=Math.PI/2;return q};
  sec(-6,18,Math.PI*.16,Math.PI*1.42,wh);                                   // 열린 칸
  sec(-20,-6,0,Math.PI*2,wh);
  const nose=K.add(new T.SphereGeometry(r,30,20,Math.PI/2,Math.PI),wh,18,0,0,P);nose.scale.x=1.9;
  const tg=new T.CylinderGeometry(1,r,18,30,8,true);tg.rotateZ(Math.PI/2);{const a=tg.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)+(9-a.getX(i))/18*2.4);tg.computeVertexNormals()}K.add(tg,wh,-29,0,0,P);K.add(new T.SphereGeometry(1.02,14,10),wh,-38,2.4,0,P);
  for(const x of[-6,18]){const q=K.add(new T.CircleGeometry(3.98,30),K.std(0xc9a878,.8,DS),x+(x<0?.05:-.05),0,0,P);q.rotation.y=Math.PI/2}
  K.box(24,.3,6.2,wood,6,-2.5,-.1,P);
  const sh=(p,d)=>{const s=new T.Shape();p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false})};
  const wg=sh([[-8,0],[-20,30],[-25,30],[-20,0]],.6);for(const s of[1,-1]){const m=K.add(wg,wh,0,-2.2,s*2.6,P);m.rotation.x=s*Math.PI/2;m.scale.z=s;const e=K.add(new T.CylinderGeometry(1.8,1.5,6,20),bl,-11,-4,s*12,P);e.rotation.z=Math.PI/2}
  K.add(sh([[-26,0],[-34,13],[-39,13],[-37,0]],.7),bl,0,2.6,-.35,P);
  const hg=sh([[-30,0],[-36,11],[-39,11],[-37.5,0]],.4);for(const s of[1,-1]){const m=K.add(hg,wh,0,1.8,0,P);m.rotation.x=s*Math.PI/2;m.scale.z=s}
  K.inst(new T.BoxGeometry(.8,1,.12),K.std(0x2b3f55,.3),8,(o,c,i)=>o.position.set(-18+i*1.5,1.1,3.92),P);
  for(const s of[1])K.box(24.4,.35,.5,bl,6,2.35,3.2,P);
  const cw=K.box(2.2,1.3,4,K.std(0x22303f,.2),23.4,.9,0,P);cw.rotation.z=-.5;
  // 금반지 더미
  const gold=new T.MeshStandardMaterial({color:0xffc22e,roughness:.24,metalness:.45,emissive:0xa86a00,emissiveIntensity:.5});
  const bandG=(k=1)=>new T.LatheGeometry([[.8,-.26],[.97,-.26],[1.06,-.14],[1.08,0],[1.06,.14],[.97,.26],[.8,.26],[.8,-.26]].map(v=>new T.Vector2(v[0]*k,v[1]*k)),k<.7?14:40);
  const N=520,q=K.inst(bandG(.36),gold,N,(o,c,i)=>{const x=-4.6+R()*21,z=-2.6+R()*5.0,h=1.9*(.55+.45*Math.sin(x*.55+1))*(1-Math.pow(Math.abs(z+.2)/3.4,2));o.position.set(x,-2.1+R()*h,z);o.rotation.set(R()*3,R()*3,R()*3);const v=.85+R()*.3;c.setRGB(v,v,v)},P);
  for(const [x,z] of[[-3.6,-1.8],[1.8,-2],[8.6,-2],[14.6,-1.6]]){K.box(3,1.7,1.8,wood,x,-2.2,z,P);K.inst(bandG(.34),gold,14,(o,c,i)=>{o.position.set(x-1.2+R()*2.4,-.35+R()*.3,z-.6+R()*1.2);o.rotation.set(R()*3,R()*3,R()*3)},P)}
  // 목걸이: 나무 상자에 걸쳐 늘어진다
  for(const [a,b,z] of[[-2.6,2.6,-.9],[4.6,8.6,-.9],[10.4,15,-.7]])K.inst(new T.SphereGeometry(.13,8,6),gold,34,(o,c,i)=>{const u=i/33;o.position.set(mix(a,b,u),-.35-1.0*Math.sin(u*Math.PI),z+.35*Math.sin(u*Math.PI))},P);
  K.glow(0xffc65a,10,4,-1,2,P,.35);K.glow(0xffc65a,9,12,-1,2,P,.3);
  const pl=new T.PointLight(0xffcf8a,26,24,1.5);pl.position.set(5,2.6,1.5);P.add(pl);
  // 빨간 실을 묶은 할머니 반지
  const hero=K.grp(0,0,0,P),red=K.std(0xe0261c,.6,{emissive:0x8a0a05,emissiveIntensity:.5});const hr=K.grp(0,0,0,hero);
  K.add(bandG(1),gold,0,0,0,hr);for(const z of[-.09,0,.09]){const c=K.add(new T.TorusGeometry(.36,.05,8,20),red,.94,0,z,hr)}
  for(const s of[-1,1]){const b=K.add(new T.TorusGeometry(.24,.05,8,18),red,1.42,.06,s*.26,hr);b.rotation.set(Math.PI/2,0,0);b.scale.set(.8,1.1,1);const e=K.cyl(.045,.045,.8,red,1.45,-.75,s*.16,hr,6);e.rotation.x=s*.35}
  hr.rotation.x=Math.PI/2;                                                  // 세워서 구멍이 보이게
  const hg2=K.glow(0xffe09a,5,0,0,0,hero,.0);
  // 스쳐 가는 구름
  const cl=K.clouds(26,1,0,0,42,.8).map((m,i)=>{const far=i%3;m.userData={x:R()*320,y:20+R()*(far?70:26),z:far?-40-R()*130:14+R()*30,s:(far?26:20)+R()*24};m.scale.set(m.userData.s*1.6,m.userData.s*.8,1);return m});
  const cam=[[0,10.6,60.2,9.6,8.4,58.8,1.2],[L(0)+1.5,12,61.4,15,7,59.4,0],[X(0)+.6,24,68,44,2,59,0],[L(1)+.2,21,66,37,3,59,0],[L(1)+2.4,11,61.6,12.4,9,58.6,-.6],[X(1)+.3,-1,61.4,11.4,2,58.6,-.6],[L(2)+1.4,7.6,61.4,12,7.8,60.4,2],[X(2)-.8,9.6,61.6,12.4,7.8,60.3,2],[X(2)+1.2,15,63.5,20,5.5,59.8,.5],[L(3)+2.9,32,69,46,-3,58,-4],[X(3),44,64,46,-4,58,-4],[L(4)+1.4,38,66,52,2,60,-6],[X(4),-20,72,86,26,66,-40],[DUR,-34,74,92,40,70,-60]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),42);st.up(t,{ext:46,at:[4,58,0],far:2600});K.hud('','',0);K.note('',0);K.film(.42);
    const go=sm(L(4)+1.6,DUR+3,t);P.position.set(go*90,60+.5*Math.sin(t*.9)+go*26,-go*150);P.rotation.set(.03*Math.sin(t*.7),go*.5,.02*Math.sin(t*.8)+go*.16);
    cl.forEach((m,i)=>{const d=m.userData;m.position.set(150-((d.x+t*(i%3?20:34))%320),d.y,d.z);m.material.opacity=(i%3?.8:.34)*sm(150,120,Math.abs(m.position.x))});
    const up=back(L(2)+.2,L(2)+1.3,t)*(1-sm(L(3)-.2,L(3)+.8,t));
    hero.position.set(8.2,mix(-1.05+.05*Math.sin(t*7),.45+.08*Math.sin(t*2),up),mix(1.7,2.4,up));hero.rotation.y=.35+.18*Math.sin(t*1.3)+up*(t-L(2))*1.5;hero.rotation.z=.12*Math.sin(t*2.2)*(1-up);hero.scale.setScalar(1.02);hg2.material.opacity=.5*up;
    q.position.y=.04*Math.abs(Math.sin(t*9));}}
export const cues=(L,X,DUR)=>[[0,'wind',.09,DUR,260,.2,1.5],[.15,'coin',.2],[.7,'coin',.14],[1.3,'coin',.12],[L(1)+2.4,'coin',.12],[L(1)+3.4,'coin',.12],[L(1)+4.2,'coin',.1],[L(2)+.3,'bell',.14,880,1.4],[L(3)+.2,'whoosh',.16,1.6,120,420],[L(4)+1.6,'whoosh',.24,3,90,380],[L(4)+3,'bell',.1,660,1.8]];
