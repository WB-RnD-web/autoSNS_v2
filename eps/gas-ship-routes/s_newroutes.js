import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,S,C}=K;
  const SEA='#4894c4';
  const floor=K.add(new T.PlaneGeometry(1200,800,48,32),K.std(SEA,.9),70,-1.6,0,S);floor.rotation.x=-Math.PI/2;
  // 태평양 지도: 서쪽(아시아·호주)과 동쪽(아메리카)을 날짜선에서 이어 붙인다
  const mk=(lon,hl)=>K.map({lon,lat:[-45,68],w:120,hl,sea:SEA});
  const A=mk([60,180],{'South Korea':'#ff5a3c','Australia':'#ffc23a'});
  const Bs=[mk([-180,-60],{}),mk([-180,-60],{'Canada':'#ef7fa0'}),mk([-180,-60],{'Canada':'#ef7fa0','United States of America':'#a98be8'})];
  // 마지막 줄: 아메리카 땅 전체가 밝게 켜져 솟는다
  const am={};['United States of America','Canada','Mexico','Guatemala','Belize','Honduras','El Salvador','Nicaragua','Costa Rica','Panama','Colombia','Venezuela','Ecuador','Peru','Brazil','Bolivia','Chile','Argentina','Paraguay','Uruguay','Guyana','Suriname','Cuba','Haiti','Dominican Republic'].forEach(n=>am[n]='#ff9d2e');
  Bs.push(mk([-180,-60],am));
  const e=A.at(0,180,0),w=Bs[0].at(0,-180,0),off=[e[0]-w[0],0,e[2]-w[2]];
  Bs.forEach(b=>b.position.set(off[0],-.03,off[2]));
  const P=(la,lo,y=1.9)=>{if(lo>0){const p=A.at(la,lo,0);return[p[0],y,p[2]]}const p=Bs[0].at(la,lo,0);return[p[0]+off[0],y,p[2]+off[2]]};
  const V=p=>Array.isArray(p)?p:[p.x,p.y,p.z];
  const route=(pts,color,wd,y=1.9)=>K.route(pts.map(q=>P(q[0],q[1],y)),{color,w:wd});
  const AU=[[-19,117],[-11,116],[-5,118],[1,119.5],[5,125],[16,128],[27,128],[34,128]];
  const CA=[[54,-131],[53,-145],[51,-164],[48,178],[43,162],[36,148],[30,137],[31,131],[34,129]];
  const US=[[29.3,-93.5],[26,-89.5],[24,-86.5],[23.6,-88.5]];
  const rA=route(AU,0xffd23a,.8),rC=route(CA,0xff5f8f,.7),rC2=route(CA,0xff3f78,2.1,1.8),rU=route(US,0x9a6cf0,.8);
  // 가스 배: 둥근 흰 탱크 넷
  const gas=(col,k)=>{const g=K.grp(0,0,0),b=K.grp(0,0,0,g);b.scale.setScalar(k);
    K.rbox(8,1.3,2.6,.5,col,0,0,0,b);const nose=K.cyl(.1,1.3,1.3,col,4,0,0,b,4);nose.scale.x=1.6;
    for(let i=0;i<4;i++)K.add(new T.SphereGeometry(.86,18,12),K.std(0xffffff,.35,{emissive:0x555555}),-1.8+i*1.65,1.55,0,b);
    K.box(1.2,2,2.2,0xf1ead8,-3.3,1.2,0,b);K.cyl(.3,.35,1,0xd8452f,-3.5,3.2,0,b,10);
    for(let i=1;i<4;i++){const f=K.add(new T.SphereGeometry(.5-i*.08,8,6),K.std(0xeaf8ff,.8),-4-i*1.3,0,0,b);f.scale.y=.3}return g};
  const put=(g,r,k,vis=true,y=.7)=>{g.visible=vis;if(!vis)return;const a=V(r.pt(clamp(k,0,.999))),p=V(r.pt(clamp(k-.02,0,.97))),q=V(r.pt(clamp(k+.02,.03,1)));g.position.set(a[0],y,a[2]);g.rotation.y=Math.atan2(-(q[2]-p[2]),q[0]-p[0])};
  const shA=[0,1,2].map(()=>gas(0x9a3b2e,.95)),shC=[0,1,2,3].map(()=>gas(0x1f4f86,1.35)),shU=gas(0x4b3a8c,1.6);
  // 호주의 해
  const sunP=P(-20,148,13),sun=K.grp(...sunP);
  K.add(new T.SphereGeometry(3.6,24,16),new T.MeshBasicMaterial({color:0xffc21c}),0,0,0,sun);
  const rays=K.grp(0,0,0,sun);for(let i=0;i<12;i++){const a=i*Math.PI/6,c=K.add(new T.ConeGeometry(.8,3,8),new T.MeshBasicMaterial({color:0xff9a1c}),Math.cos(a)*6,0,Math.sin(a)*6,rays);c.rotation.set(0,-a,-Math.PI/2)}
  const sg=K.glow(0xffb020,24,0,0,0,sun,.8);
  const heat=[0,1,2,3,4].map(i=>{const p=P(-22-(i%2)*7,122+i*6);return K.glow(0xff6a20,8,p[0],2,p[2],S,0)});
  // 우리나라의 눈구름
  const kr=P(36.3,128),cloud=K.grp(kr[0],15,kr[2]);
  [[-4,0,0,2.6],[-1,1,0,3.4],[2.5,.4,.4,3],[5,-.3,0,2],[0,-.2,1.8,2.4]].forEach(q=>K.add(new T.SphereGeometry(q[3],16,12),K.std(0xe4ebf4,1,{emissive:0x445066}),q[0],q[1],q[2],cloud));
  const snow=K.fall(260,[15,13,12],new T.SphereGeometry(.38,6,4),new T.MeshBasicMaterial({color:0xffffff}));
  const snowman=K.grp(kr[0]+4.5,1.3,kr[2]+1);
  K.add(new T.SphereGeometry(1.1,16,12),K.std(0xffffff,.8),0,1,0,snowman);K.add(new T.SphereGeometry(.75,16,12),K.std(0xffffff,.8),0,2.5,0,snowman);K.cyl(.45,.55,.8,0xd8372c,0,3,0,snowman,12);
  // 우리나라 둘레 빛 고리
  const ring=(p,col,r)=>{const m=K.add(new T.TorusGeometry(r,.35,8,48),new T.MeshBasicMaterial({color:col}),p[0],1.6,p[2],S);m.rotation.x=Math.PI/2;return m};
  const rk=ring(kr,0xffffff,4),rg=ring(P(29.3,-93.5),0xffe23a,3.5);
  // 가스 저장 탱크 셋
  const white=K.std(0xf4f6f8,.45,{emissive:0x3a3f46}),stripe=K.std(0x7d55e0,.5,{emissive:0x2a1a60}),steel=K.std(0x59636f,.6);
  const tanks=[-109,-99,-89].map(lo=>{const p=P(38,lo,1.15),g=K.grp(...p);
    K.cyl(3.3,3.3,4.2,white,0,0,0,g,28);K.cyl(3.36,3.36,.9,stripe,0,1.5,0,g,28);
    const d=K.add(new T.SphereGeometry(3.3,28,10,0,Math.PI*2,0,Math.PI/2),white,0,4.2,0,g);d.scale.y=.5;
    const r=K.add(new T.TorusGeometry(3.35,.16,6,32),steel,0,4.3,0,g);r.rotation.x=Math.PI/2;
    K.cyl(.35,.35,1,steel,0,5.6,0,g,10);K.box(.5,4.4,.3,steel,0,0,3.4,g);return g});
  // 물음표
  const qm=K.grp(0,0,0),ym=K.std(0xffffff,.4,{emissive:0xaaaaaa,emissiveIntensity:.8});
  const arc=K.add(new T.TorusGeometry(1.7,.55,12,32,Math.PI*1.5),ym,0,3.6,0,qm);arc.rotation.z=-Math.PI/2;
  K.cyl(.55,.55,1.4,ym,0,.7,0,qm,12);K.add(new T.SphereGeometry(.7,16,12),ym,0,-.4,0,qm);

  const view=(t,la,lo,d,yaw=0)=>{const p=P(la,lo,0);return[t,p[0]+Math.sin(yaw)*d*.62,d*.78,p[2]+Math.cos(yaw)*d*.62,p[0],0,p[2]]};
  const cam=[view(0,4,-172,235),view(L(0)+1.2,-4,160,185),view(X(0),-8,127,132,-.08),
    view(L(1)+3,-10,129,130,.06),view(X(1),-8,131,136,.12),
    view(L(2)+2,36,-170,155),view(L(3)+1,42,-148,82,.3),view(X(3),32,150,88,-.35),
    view(L(4)+1.4,34,-103,96,.1),view(X(4),29,-97,82,.2),
    view(L(5)+1.6,26,-95,78,.25),view(X(5)-.6,22,-172,205),
    view(L(6)+1.6,23,-99,128,.1),view(DUR,22,-96,108,.28)];

  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('day','day',0,420,1300,150,70,0,0);K.hud('','',0);K.note('',0);
    const bi=t<L(2)+.2?0:t<L(4)+.2?1:t<L(6)+.1?2:3;
    const blink=(a)=>t>a&&t<a+1.4&&((t-a)*5|0)%2==1;
    const show=blink(L(4)+.2)?1:blink(L(2)+.2)?0:bi;Bs.forEach((b,i)=>b.visible=i==show);
    Bs[3].scale.y=mix(1,2.3,back(L(6)+.2,L(6)+1.3,t));
    // 호주 길
    const ka=sm(L(0)+1.6,L(0)+4.6,t);rA.set(ka);
    shA.forEach((g,i)=>{const s=L(0)+2+i*3.6,u=(t-s)/10;put(g,rA,u%1.08,u>0&&t<L(4))});
    const hot=sm(L(1),L(1)+.8,t)*(1-sm(L(2),L(2)+1,t));
    const sk=back(L(1),L(1)+.7,t)*(1-sm(L(2)+.2,L(2)+1.2,t));sun.visible=sk>.01;sun.scale.setScalar(Math.max(.01,sk)*1.6);rays.rotation.y=t*.7;sg.material.opacity=.6+.2*Math.sin(t*4);
    heat.forEach((h,i)=>h.material.opacity=hot*(.35+.25*Math.sin(t*4+i*1.7)));
    const sn=back(L(1)+2.2,L(1)+3,t)*(1-sm(L(4)-.6,L(4),t));cloud.visible=sn>.01;cloud.scale.setScalar(Math.max(.01,sn)*1.6);cloud.position.x=kr[0]+Math.sin(t*.6);
    snow(t,.3,kr[0],1.2,kr[2],clamp(sn,0,1));
    snowman.visible=sn>.01;snowman.scale.setScalar(Math.max(.01,sn)*1.5);
    const pu=1+.12*Math.sin(t*4);rk.scale.set(pu,pu,1);
    // 캐나다 길
    rC.set(sm(L(2)+1,L(2)+5,t));rC2.set(sm(L(3)+.3,L(3)+3,t));
    shC.forEach((g,i)=>{const s=i?L(3)+.4+(i-1)*1.5:L(2)+1.2,u=(t-s)/13;put(g,rC,u%1.05,u>0,t>L(3)?3.4:1.4)});
    // 미국
    tanks.forEach((g,i)=>{const a=L(4)+.7+i*.55,k=back(a,a+.55,t)*(1-sm(L(5),L(5)+.6,t));g.visible=k>.01;g.scale.setScalar(Math.max(.01,k))});
    const gr=back(L(4)+3.3,L(4)+4,t)*(1-sm(L(5)+2,L(5)+2.5,t));rg.visible=gr>.01;rg.scale.set(Math.max(.01,gr*pu),Math.max(.01,gr*pu),1);
    const go=sm(L(5)+.4,L(5)+5.5,t),hit=L(6)+3;
    const uk=go*.72+.28*sm(L(6)+1.4,hit,t)-(t>hit?.12*Math.abs(Math.sin((t-hit)*3))*Math.exp(-(t-hit)*.9):0);
    rU.set(uk);put(shU,rU,uk,t>L(4)+3.3);const big=sm(L(6),L(6)+1,t);shU.position.y=2+1.8*big+.15*Math.sin(t*3);shU.scale.setScalar(1+.2*big);
    const qk=back(hit+.1,hit+.8,t);qm.visible=qk>.01;qm.scale.setScalar(Math.max(.01,qk)*2.2);qm.position.set(shU.position.x+1,14+Math.sin(t*3)*.6,shU.position.z);qm.rotation.y=.9+Math.sin(t*2)*.35;
    // 이름표
    const win=(a,b)=>sm(a,a+.4,t)*(1-sm(b,b+.4,t));
    K.lab('k','우리나라',kr[0]-5,4,kr[2]-1,Math.max(win(.4,L(1)+1.8),win(L(2)+1,L(2)+2.8),win(X(3)-1.2,L(4)-.5),win(L(5)+3,X(5)+.3)));
    const au=P(-21,130);K.lab('a','호주',au[0],3,au[2],win(L(0)+.8,L(2)));
    const ca=P(60,-122);K.lab('c','캐나다',ca[0],3,ca[2],win(L(2)+.4,L(4)-.5));
    const us=P(45,-119);K.lab('u','미국',us[0],4,us[2],win(L(4)+.4,X(5)+.3));
    const gs=P(38,-99);K.lab('g','가스',gs[0],9,gs[2],win(L(4)+1.8,L(5)));
    const ld=P(42,-101);K.lab('l','커다란 땅',ld[0],9,ld[2],sm(L(6)+1,L(6)+1.4,t));
  }}
export const cues=(L,X,DUR)=>[[.2,'whoosh',.2,1.4,200,900],[L(0)+1.6,'rise',.12,2.6,300,700],[L(0)+4.2,'horn',.14,130,1.2],
  [L(1),'pop',.25,600],[L(1)+2.2,'bell',.12,880,1.2],[L(1)+2.6,'wind',.07,4,900,.5,1],
  [L(2)+.2,'pop',.22,500],[L(2)+1,'rise',.12,3.5,260,620],[L(3)+.3,'whoosh',.22,1.6,200,800],[L(3)+.6,'pop',.16,420],[L(3)+2.1,'pop',.16,480],[L(3)+3.6,'pop',.16,540],
  [L(4)+.2,'bell',.15,660,1],...[0,1,2].map(i=>[L(4)+.8+i*.55,'pop',.18,340+i*70]),[L(4)+3.4,'tick',.2,900],
  [L(5)+.5,'horn',.2,100,1.5],[L(5)+2.4,'whoosh',.2,1.8,200,700],
  [L(6)+.2,'thud',.4,60,.8],[L(6)+.3,'rise',.12,1,120,320],[L(6)+3,'thud',.35,110,.3],[L(6)+3.2,'pop',.3,700]];
