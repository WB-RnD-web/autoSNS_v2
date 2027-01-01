// 줄: 0 "제일 깊은 데는 백두산 높이보다 더 깊어요" 1 "몇 개 맞히셨어요?" 2 "따뜻한 국물에 밥 챙겨 드세요. 또 올게요"
import {sm,mix,path,back} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const st=K.stage('sea',{sky:[[0,'dusk'],[2.5,'gold',6]],wave:.45,coast:false});
  // 해와 물 위의 햇살 길
  const sun=new T.Mesh(new T.SphereGeometry(85,40,24),new T.MeshBasicMaterial({color:0xff4a26,fog:false}));S.add(sun);
  const halo=K.glow(0xff8a3a,620,0,0,-1490,S,.75);
  const glint=[...Array(46)].map((_,i)=>{const m=K.box(1,.08,.7,new T.MeshBasicMaterial({color:0xffb45a,transparent:true,opacity:.75}),0,0,0,S);m.userData={z:-260+i*6,x:(R()-.5)*(6+i*.2),w:3+R()*9};return m});
  // 모래밭
  K.box(500,3,180,K.std(0xe8cc94,.95,{emissive:0x4a3820,emissiveIntensity:.35}),0,-2,110);
  const foam=K.box(500,.25,1.6,K.std(0xffffff,.8,{emissive:0x887766}),0,.85,20.4);
  K.inst(new T.DodecahedronGeometry(.45),K.std(0xb59a74,.9),260,(o,c)=>{o.position.set((R()-.5)*140,1,22+R()*80);o.scale.set(.3+R(),.2+R()*.5,.3+R());c.setRGB(.6+R()*.3,.5+R()*.25,.4+R()*.2)});
  K.pine(44,i=>[(i%2?1:-1)*(48+R()*45),26+R()*60,6+R()*6,1],0x2f5a46);
  // 등대와 고깃배
  K.inst(new T.DodecahedronGeometry(3),K.std(0x6a6260,.95),40,(o,c)=>{o.position.set(-36+(R()-.5)*14,R()*1.2,8+(R()-.5)*16);o.scale.setScalar(.6+R()*.8);o.rotation.set(R()*3,R()*3,0);c.setRGB(.42,.39,.38)});
  const lh=K.lighthouse({h:17,x:-36,z:8});lh.position.y=2.5;
  const boat=K.ship({kind:'fishing',len:20,color:0x2a6fb0});
  // 막대 둘: 백두산 높이와 바다 깊이 (1칸 = 100m)
  const bar=(x,h,col,snow)=>{const g=K.grp(x,4,0),body=snow?h-5:h;K.cyl(3,3.3,body,K.std(col,.55,{emissive:col,emissiveIntensity:.3}),0,0,0,g,28);
    for(let y=5;y<body;y+=5)K.cyl(3.4,3.4,.16,0xffffff,0,y,0,g,28);
    if(snow){const w=K.std(0xffffff,.6,{emissive:0x667080});K.cyl(1.3,4.6,5,w,0,body,0,g,11);for(let i=0;i<6;i++)K.cyl(.05,.55,1.1,w,Math.cos(i*1.05)*.9,h-.2,Math.sin(i*1.05)*.9,g,6)}else K.cyl(3.15,3.15,.6,0xbfefff,0,h-.5,0,g,28);return g};
  const bm=bar(-12,27.44,0x8a6a55,true),bd=bar(12,29.85,0x1668c8,false);
  const mark=[...Array(15)].map((_,i)=>K.box(1,.3,.3,new T.MeshBasicMaterial({color:0xfff06a}),-8+i*1.75,31.44,0,S));
  // 모형 셋
  const tower=K.grp(-11,1,40),wide=K.grp(0,0,0,tower);wide.scale.set(2.7,1,2.7);wide.add(K.tower('63',{x:0,z:0,k:.037}));
  const tooth=K.grp(0,1,40);const ivory=K.std(0xdcc49a,.6,{emissive:0x5a4426,emissiveIntensity:.35}),dark=K.std(0x6e4c30,.7,{emissive:0x22140a});
  for(const [x,h] of [[-1.8,3],[0,3.2],[1.8,2.8]]){const r=K.cyl(1,.2,h,K.std(0xb08a58,.8,{emissive:0x3a2812}),x,0,0,tooth,10);r.rotation.z=x*.14}
  const ball=new T.SphereGeometry(1,20,14);
  for(let i=0;i<13;i++){const e=i%2,u=(i-6)/6,s=1-.28*u*u,m=K.add(ball,e?dark:ivory,(i-6)*.5,4.3+.35*Math.cos(u*2),0,tooth);m.scale.set(e?.34:.62,(e?2.05:2.25)*s,(e?2.12:2.05)*s);m.rotation.z=-u*.22}
  for(let i=0;i<7;i++){const u=(i-3)/3;for(const z of[-.9,0,.9]){const b=K.add(ball,ivory,(i-3)*1,6.45-.55*u*u,z,tooth);b.scale.set(.36,.38,.46)}}
  tooth.rotation.y=-.3;
  const mt=K.grp(11.5,1,40);
  K.cyl(1.9,6.6,6.6,K.std(0x6f6460,.95,{emissive:0x2a2220,emissiveIntensity:.4}),0,0,0,mt,13);
  const sn=K.std(0xf6f8ff,.7,{emissive:0x55606e,emissiveIntensity:.4});
  K.cyl(1.95,3.5,2.3,sn,0,4.4,0,mt,13);K.cyl(1.45,1.45,.15,0x1f6fc0,0,6.7,0,mt,20);
  for(let i=0;i<7;i++){const a=i/7*6.283;K.cyl(.05,.65,.8+R()*.9,sn,Math.cos(a)*1.65,6.4,Math.sin(a)*1.65,mt,6)}
  const models=[tower,tooth,mt],when=[L(1)+.2,L(1)+1.5,L(1)+2.8];
  const nums=['1','2','3'].map((n,i)=>{const q=K.sign(n,2.2,2.2,['#d8452f','#e08a1c','#2463a8'][i],'#fff',128);S.add(q);return q});
  const dust=models.map(()=>[...Array(16)].map(()=>K.add(new T.SphereGeometry(.45,8,6),K.std(0xf0dcae,1),0,0,0,S)));
  // 밥상: 따끈한 국과 밥
  const tb=K.grp(0,1,49);K.cyl(3.8,3.8,.35,0x8a4a22,0,.9,0,tb,32);
  for(const [x,z] of [[-2.4,-1.6],[2.4,-1.6],[-2.4,1.6],[2.4,1.6]])K.cyl(.25,.2,.9,0x6a3416,x,0,z,tb,8);
  K.cyl(1.55,1.1,1.1,0x2e2420,1.3,1.25,0,tb,24);K.cyl(1.38,1.38,.06,K.std(0xe0702a,.4,{emissive:0x6a2a08}),1.3,2.33,0,tb,24);
  for(let i=0;i<5;i++)K.rbox(.5,.3,.5,.08,i%2?0x3f8a3a:0xfff6e0,1.3+Math.cos(i*1.26)*.75,2.3,Math.sin(i*1.26)*.75,tb);
  K.cyl(1.25,.85,.95,0xf4f6fa,-1.6,1.25,0,tb,24);
  const rice=K.add(new T.SphereGeometry(1.12,24,12,0,6.283,0,1.57),K.std(0xffffff,.8,{emissive:0x555048}),-1.6,2.18,0,tb);rice.scale.y=.75;
  K.box(.22,.12,2.6,0xc9ced6,3.2,1.26,.3,tb);
  const steam=[K.smoke(9,{color:0xffffff}),K.smoke(7,{color:0xffffff})];
  const far=K.birds(7,0x40364a),gull=K.birds(8,0xffffff);
  const cam=[[0,-7,9,80,0,12,0],[L(0)+3,0,11,74,0,15,0],[L(1)-.7,5,12,69,0,16,0],[L(1)+.8,-6,11,73,0,6,40],[X(1),4,12,70,0,5.5,40],[L(2)+1.2,3,15,72,0,2.8,43],[X(2),-3,18,81,0,3,38],[DUR,-7,21,95,0,3.5,30]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);
    const sy=mix(-45,130,sm(0,9,t))+t*.6;sun.position.set(0,sy,-1500);halo.position.set(0,sy,-1400);
    glint.forEach((m,i)=>{const d=m.userData;m.position.set(d.x+Math.sin(t*1.3+i)*1.5,st.h(d.x,d.z,t)+.25,d.z);m.scale.x=d.w*sm(0,5,t)*(.6+.4*Math.sin(t*3+i*2.1))});
    foam.position.z=20.4+Math.sin(t*1.2)*.8;
    const bx=30-t*.5;boat.position.set(bx,st.h(bx,-4,t)*.6,-4);boat.rotation.y=Math.PI;boat.rotation.z=.03*Math.sin(t*1.4);
    lh.up(t);
    const out=1-sm(L(1)-.5,L(1)+.2,t);
    [[bm,L(0)+.4],[bd,L(0)+3.6]].forEach(([g,a])=>{const k=sm(a,a+2,t)*out;g.visible=k>.01;g.scale.set(Math.max(.01,out),Math.max(.01,k),Math.max(.01,out))});
    mark.forEach((m,i)=>m.visible=out>.5&&t>L(0)+5.7+i*.05);
    K.lab('b','백두산 2,744m',-12,35,0,sm(L(0)+2,L(0)+2.5,t)*out);
    K.lab('d','제일 깊은 곳 2,985m',12,37.5,0,sm(L(0)+5.4,L(0)+5.9,t)*out);
    models.forEach((g,i)=>{const a=when[i],f=sm(a,a+.45,t),hop=t>a+.45?Math.abs(Math.sin((t-a-.45)*9))*.7*Math.exp(-(t-a-.45)*5):0;
      g.visible=t>a;g.position.y=1+3*(1-f*f)+hop;g.scale.setScalar(Math.max(.01,back(a,a+.4,t)));
      dust[i].forEach((d,j)=>{const u=(t-a-.45)/.9,an=j/16*6.283;d.visible=u>0&&u<1;d.position.set(g.position.x+Math.cos(an)*(3.5+u*3),1.3+Math.sin(u*3.14)*1.2,40+Math.sin(an)*(2.5+u*2.5));d.scale.setScalar(Math.max(.01,1-u))});
      const q=nums[i],k=back(a+.6,a+1,t);q.visible=k>.01;q.scale.setScalar(Math.max(.01,k));q.position.set(g.position.x,12.3+Math.sin(t*2+i)*.3,40)});
    const s=back(L(2)+.4,L(2)+1,t);tb.visible=s>.01;tb.scale.setScalar(Math.max(.01,s));
    const a=sm(L(2)+.8,L(2)+1.6,t);
    steam[0](t,1.3,3.4,49,{rise:4,size:1.1,wind:.6,spread:.5,a:.55*a});steam[1](t+2,-1.6,3.9,49,{rise:3,size:.7,wind:.4,spread:.3,a:.45*a});
    far(t,-20,34,-90,22,1.3);
    const gk=sm(L(2)-.6,L(2)+1,t);gull(t,mix(-45,0,gk),12,42,15,Math.max(.01,1.7*sm(L(2)-.6,L(2),t)));
  }}
export const cues=(L,X,DUR)=>[[0,'wind',.06,DUR,450,.8,1.5],[.2,'rise',.08,4,180,420],[1.2,'horn',.12,120,1.4],[L(0)+.4,'whoosh',.18,1.6,300,1200],[L(0)+2.3,'bell',.14,520,1],[L(0)+3.6,'whoosh',.18,1.6,200,900],[L(0)+5.7,'bell',.2,780,1.4],
  [L(1)-.4,'whoosh',.15,.6,900,300],[L(1)+.65,'thud',.3,90,.4],[L(1)+.8,'pop',.18,420],[L(1)+1.95,'thud',.3,75,.4],[L(1)+2.1,'pop',.18,520],[L(1)+3.25,'thud',.32,60,.5],[L(1)+3.4,'pop',.18,640],
  [L(2)+.4,'pop',.22,360],[L(2)+1,'drip',.14,700],[L(2)+1.7,'drip',.1,880],[L(2)+2.6,'flap',.12],[L(2)+3.4,'flap',.1],[X(2),'bell',.16,660,2]];
