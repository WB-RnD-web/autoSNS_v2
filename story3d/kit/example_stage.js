// 줄: 0 "저 큰 배가 하루에 한 번씩 들어와요" 1 "한 척에 드럼통이 이백만 개쯤 실려 있대요" 2 "그런데 길목이 갑자기 막혔어요" 3 "배들이 바다 한가운데 줄줄이 섰지요" 4 "해가 져도 안 움직여요"
import {sm,mix,path,back} from './lib.js';
export default function(K,L,X,DUR){const {S}=K;
  const st=K.stage('sea',{sky:[[0,'day'],[L(4)-1.4,'dusk',3]],wave:.6});
  const N=6,ships=[...Array(N)].map((_,i)=>K.ship({kind:i%3==1?'cargo':'tanker',len:i?56:74,color:[0x23303f,0x1f4f86,0x7a2f2a][i%3]}));
  const smk=ships.map(()=>K.smoke(9,{color:0xc9ced4}));
  // 드럼통이 갑판에서 튀어 올라 배 옆에 탑처럼 쌓인다
  const bar=[...Array(48)].map((_,i)=>K.barrel([0x1f5fa8,0xd8452f,0xe0a21c][i%3],0,0,0,S,2.2));
  // 길목을 막는 붉은 부표 줄
  const buoy=[...Array(9)].map((_,i)=>{const g=K.grp(78,0,-34+i*11);K.cyl(.5,2.6,5,0xd8372c,0,0,0,g,14);K.cyl(2.62,2.62,.7,0xffffff,0,1.4,0,g,14);g.li=K.glow(0xff5a3a,9,0,6,0,g,0);return g});
  const lamps=ships.map(g=>[K.glow(0xffe2a0,12,-22,14,0,g,0),K.glow(0xffe2a0,8,22,8,0,g,0)]);
  const cam=[[0,8,7,50,-22,10,0],[L(1),-6,17,60,-6,10,2],[X(1)-.6,2,24,64,6,12,4],[L(2)+.8,58,17,50,82,4,0],[X(2)-.8,60,24,60,74,4,-4],[L(3)+2.2,66,56,96,-14,0,-10],[L(4),54,60,100,-24,0,-10],[DUR,16,40,106,-30,6,-8]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);
    const stop=L(2)+.4,run=u=>u<stop?u*7:stop*7+7*2*(1-Math.exp(-(u-stop)/2));          // 길이 막히면 미끄러지듯 선다
    ships.forEach((g,i)=>{const x=-30-i*62+run(t)+(i?18*sm(L(3)-1,L(3)+3,t)*i:0),z=i?(i%2?-26:22):0;g.position.set(x,st.h(x,z,t)*.6,z);g.rotation.z=.012*Math.sin(t*.9+i);
      g.wake.material.opacity=.75*(1-sm(stop,stop+2,t));smk[i](t+i*3,x+g.funnel[0]*(i?.93:1.23),g.funnel[1]*1.15,z,{rise:14,size:6,wind:-12+10*sm(stop,stop+3,t)});
      const n=sm(L(4)+.4+i*.25,L(4)+1.2+i*.25,t);lamps[i].forEach(q=>q.material.opacity=.95*n)});
    bar.forEach((g,i)=>{const a=L(1)+.2+i*.05,k=back(a,a+.5,t)*(1-sm(L(2)-.5,L(2),t)),x=ships[0].position.x-9+(i%4)*3.2;g.visible=k>.01;g.scale.setScalar(2.2*Math.max(.01,k));g.position.set(x,(i/8|0)*4.1+mix(9,0,sm(a,a+.45,t))*(1-sm(a,a+.45,t)),17+(i%8>3?3.2:0))});
    buoy.forEach((g,i)=>{const k=back(L(2)+i*.07,L(2)+.6+i*.07,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k));g.position.y=-.6+.5*Math.sin(t*1.6+i);g.li.material.opacity=.9*(.5+.5*Math.sin(t*5))*sm(L(2)+.6,L(2)+1,t)});
    K.lab('a','드럼통 200만 개',ships[0].position.x,30,16,sm(L(1)+1.6,L(1)+2,t)*(1-sm(X(1),X(1)+.4,t)))}}
export const cues=(L,X,DUR)=>[[.2,'horn',.3,110,1.8],[0,'wind',.05,DUR,500,.6,1],...[...Array(10)].map((_,i)=>[L(1)+.3+i*.24,'pop',.16,300+i*28]),[L(2)+.1,'siren',.18,1.6],[L(2)+.5,'thud',.3,70,.5],[L(3)+.4,'horn',.2,92,1.4],[L(4)+.6,'bell',.12,520,1.6]];
