import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const H=z=>clamp((14-z)*.2,0,16),A=Math.atan(.2);
  // 눈 덮인 비탈과 얼음길
  const slope=(w,d,sx,sz,cz,lift,m)=>{const g=new T.PlaneGeometry(w,d,sx,sz);g.rotateX(-Math.PI/2);g.translate(0,0,cz);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(p.getZ(i))+lift);g.computeVertexNormals();const q=new T.Mesh(g,m);q.receiveShadow=true;S.add(q);return q};
  slope(240,240,60,120,0,0,K.std(0xeef3fa,.95));
  slope(6.8,76,4,38,-8,.04,K.std(0xa9cbe6,.14,{metalness:.35}));
  K.hills(26,130,200,24,55,0xdfe8f4);K.clouds(12,180,55,20,16,.8);
  const glint=[...Array(34)].map(()=>{const x=R()*6-3,z=-24+R()*36;return K.glow(0xffffff,.6,x,H(z)+.2,z,S,0)});
  // 담벼락, 집, 굴뚝
  const snowM=K.std(0xfafcff,.9),wallC=[0xb98e72,0xa9a197,0xc29a7c];
  for(const s of[-1,1])for(let i=0;i<20;i++){const z=12-i*2.5;if(s>0&&i<2)continue;if(s<0&&i==4){K.box(.2,2.2,2.4,0x2f7f86,-4.8,H(z)-.1,z);K.box(.7,.3,2.8,snowM,-4.8,H(z)+2.1,z);continue}
    K.box(.6,2.1,2.5,wallC[i%3],s*4.2,H(z)-.4,z);K.rbox(.85,.3,2.55,.12,snowM,s*4.2,H(z)+1.68,z)}
  const chim=[];
  for(const s of[-1,1])for(let i=0;i<7;i++){const z=9-i*7.2,x=s*(8.6+R()*1.2)+(s>0&&i==0?1.8:0),y=H(z-2);
    const h=K.house({w:5.5,d:5.4,h:3,rh:1.7,wall:[0xf0d9b5,0xd9a98a,0xc9d3c0,0xe8c9a0][(i+(s>0?1:0))%4],roof:0xf3f7ff,x,z,ry:s<0?0:Math.PI});h.position.y=y;
    K.box(5.8,4,5.8,0x8d8a86,x,y-4,z);K.cyl(.28,.34,2,0x8a4f3c,x-s*1.4,y+3.3,z-1,S,10);K.cyl(.38,.38,.18,snowM,x-s*1.4,y+5.3,z-1,S,10);chim.push([x-s*1.4,y+5.5,z-1])}
  const smk=chim.map(()=>K.smoke(8,{color:0xf2f0ee}));
  K.pine(40,i=>{const s=i%2?1:-1,z=12-R()*70;return[s*(14+R()*16),z,3+R()*3,H(z)]},0x3f6f5c);
  // 장독과 눈
  const jarM=K.std(0x8a4a2c,.35,{emissive:0x4a2412,emissiveIntensity:.6});
  for(const [x,z,k] of[[-3.45,10.2,.7],[-3.5,11.3,.55],[3.2,-16,.8],[3.3,-17.4,.65],[-3.3,-12,.75]]){const y=H(z);K.add(new T.SphereGeometry(.75*k,20,14),jarM,x,y+.75*k,z).scale.y=1.15;K.cyl(.42*k,.48*k,.3*k,jarM,x,y+1.5*k,z,S,18);K.cyl(.56*k,.56*k,.12*k,jarM,x,y+1.76*k,z,S,18);K.add(new T.SphereGeometry(.55*k,16,8),snowM,x,y+1.9*k,z).scale.y=.45}
  // 연탄재 (주인공은 주황 띠)
  const holes=K.tex(256,256,(x,w,h)=>{x.fillStyle='#e9e2d6';x.fillRect(0,0,w,h);x.fillStyle='#7d7268';const dot=(a,b)=>{x.beginPath();x.arc(a,b,13,0,7);x.fill()};for(const [n,r] of[[12,96],[7,56],[3,19]])for(let i=0;i<n;i++){const q=i/n*6.283;dot(128+Math.cos(q)*r,128+Math.sin(q)*r)}});
  const ashM=K.std(0xe9e2d6,.9,{emissive:0x4a453d,emissiveIntensity:.35}),orM=K.std(0xff7a14,.5,{emissive:0xd84e00,emissiveIntensity:.6});
  const coal=band=>{const g=K.grp(0,0,0);K.cyl(.55,.55,.95,ashM,0,0,0,g,28);const top=K.add(new T.CircleGeometry(.54,28),K.std(0xffffff,.9,{map:holes}),0,.956,0,g);top.rotation.x=-Math.PI/2;if(band)K.cyl(.575,.575,.24,orM,0,.34,0,g,28);return g};
  const hero=coal(true),halo=K.glow(0xff8a20,2.6,0,.5,0,hero,.35);
  for(const [x,z] of[[3.4,-9],[-3.4,-7]]){const c=coal(false);c.position.set(x,H(z),z);c.scale.setScalar(.85)}
  // 사람
  const person=(color,face=-Math.PI/2)=>{const g=K.grp(0,0,0),d=K.doll({color});d.rotation.y=face;g.add(d);g.d=d;return g};
  const slip=person(0x3f9a6a),arm=K.box(1.1,.16,.16,0x3f9a6a,-.6,1,0,slip);
  const B=person(0xe0567a);
  const nb=[person(0x3f77c9),person(0xd99a2b)],nc=[coal(false),coal(false)];
  // 할머니
  const gr=person(0x8a5aa8);gr.d.position.y=.16;
  const bun=K.add(new T.SphereGeometry(.25,12,10),K.std(0xd8d8dc,.8),0,1.78,-.32,gr);
  const cloth=K.std(0xd0507a,.85);K.rbox(.5,.38,.46,.14,cloth,.6,.62,.1,gr);for(const s of[-1,1]){const e=K.add(new T.ConeGeometry(.08,.28,8),cloth,.6+s*.1,1.08,.1,gr);e.rotation.z=-s*.8}
  K.add(new T.SphereGeometry(.38,18,10,0,Math.PI*2,0,Math.PI*.42),K.std(0xf1f1f4,.8),0,1.66,-.03,gr);
  K.cyl(.045,.045,.95,0x7a4a26,-.55,0,.25,gr,8);K.box(.24,.08,.08,0x7a4a26,-.49,.93,.25,gr);
  const boots=[-1,1].map(s=>K.rbox(.28,.22,.5,.09,0x3a2a22,s*.23,0,0,gr));
  // 깨진 조각, 가루
  const P=[[0,1.2,X(2)-.55],[.6,-7,L(3)+3.2],[-.5,-13,L(3)+4.4]];
  const chunks=P.map(([x,z],k)=>[...Array(9)].map((_,i)=>{const m=K.add(new T.DodecahedronGeometry(.18+R()*.14),ashM,0,0,0);const q=i*.7+R(),r=.3+R()*.8;return{m,x:x+Math.cos(q)*r,z:z+Math.sin(q)*r,r:R()*6}}));
  const spreadAt=(z,k)=>k==0?L(3)+2.3:P[k][2]+.3;
  const N=1500,dust=[...Array(N)].map((_,i)=>{const z=-18+R()*28,x=(R()+R()-1)*2.1;let k=0;P.forEach((p,j)=>{if(Math.abs(z-p[1])<Math.abs(z-P[k][1]))k=j});return{x,z,k,s:.5+R()*.9,t:spreadAt(z,k)+Math.abs(z-P[k][1])*.2+R()*.4}});
  const di=K.inst(new T.DodecahedronGeometry(.15),K.std(0xffffff,1),N,(o,c,i)=>{c.set([0xd9c8b0,0xc4b29c,0xe8ddcc,0xb9a48c][i%4])});di.frustumCulled=false;const o=new T.Object3D();
  const bitM=K.std(0xe27a2c,.95);
  const bits=[...Array(14)].map((_,i)=>{const m=K.rbox(.34,.11,.22,.04,bitM,0,0,0);const z=i==0?.2:-14+R()*22,x=i==0?.7:R()*4-2;let k=0;P.forEach((p,j)=>{if(Math.abs(z-p[1])<Math.abs(z-P[k][1]))k=j});if(k&&i>0)k=0;return{m,x,z,r:R()*6}});
  const puffs=P.map(()=>[...Array(12)].map((_,i)=>K.add(new T.SphereGeometry(.25,10,8),new T.MeshBasicMaterial({color:0xe6d9c4,transparent:true,depthWrite:false}),0,0,0)));
  // 빗자루 든 이웃들
  const sw=[[2.3,4,0x2f8f8a],[-2.4,-2,0xc95a3a],[2.2,-10,0x5a62b8]].map(([x,z,c])=>{const g=person(c,-Math.PI/2),b=K.grp(.4,1.25,.2,g);K.cyl(.06,.06,1.5,0x8a5a32,0,-1.1,0,b,8);K.box(.8,.28,.3,0xc99a4a,0,-1.25,0,b);return{g,b,x,z,fl:[...Array(9)].map(()=>K.add(new T.SphereGeometry(.12,8,6),snowM,0,0,0))}});
  // 길가 집의 열린 마루와 국 한 그릇 밥상
  K.box(2.8,1.45,3.6,0x8d8a86,5.4,-.2,10.8);K.box(2.9,.15,3.7,0xb07a45,5.4,1.25,10.8);
  K.box(.25,2.3,3.7,0xf0d9b5,6.75,1.4,10.8);K.box(2.8,2.3,.2,0xe3c49c,5.4,1.4,9.05);
  const paper=K.std(0xfff0cc,.9,{emissive:0xffc46a,emissiveIntensity:.45});
  for(const z of[10.2,11.4]){K.box(.08,1.7,1.05,paper,6.6,1.55,z);K.box(.1,.07,1.05,0x6e4a2a,6.58,2.4,z);K.box(.1,1.7,.07,0x6e4a2a,6.58,1.55,z)}
  for(const z of[9.15,12.5])K.box(.18,2.3,.18,0x6e4a2a,4.15,1.4,z);
  K.box(3.3,.18,4.1,0x6e4a2a,5.4,3.7,10.8);K.rbox(3.45,.34,4.25,.14,snowM,5.4,3.86,10.8);
  const tb=K.grp(5.1,1.4,10.9);K.box(2.2,.18,1.8,0x9a6a3c,0,.55,0,tb);for(const x of[-.9,.9])for(const z of[-.7,.7])K.box(.15,.6,.15,0x6e4a2a,x,0,z,tb);
  K.cyl(.62,.4,.45,0xf4f1ea,0,.73,0,tb,24);K.cyl(.56,.56,.03,0xc8842c,0,1.17,0,tb,24);for(let i=0;i<9;i++)K.box(.16,.06,.16,i%2?0x4c8a3a:0xfff6e0,Math.cos(i*2.4)*.35*(i%3+1)/3,1.19,Math.sin(i*2.4)*.35*(i%3+1)/3,tb);
  K.box(.12,.05,.9,0xd9dde2,.85,.73,0,tb);
  const steam=K.smoke(10,{color:0xffffff});
  const snow=K.fall(600,[34,18,46],new T.SphereGeometry(.08,6,4),new T.MeshBasicMaterial({color:0xffffff}));
  const cam=[[0,-.9,3.3,8.6,-2.7,1.9,6],[L(0)+2,-.4,3.8,10,-2.6,2,5.5],[X(0),1.5,6,15,-1,2.6,0],[L(1)+2.2,1.3,5.8,2.2,-1.3,3.8,-4.6],[X(1),.8,5.6,2,-2.4,3.8,-4],[L(2)+1.3,2.4,4.9,11,-2.6,2.3,4.6],[L(2)+4,3,5.2,8.6,-.2,2.7,1.6],[X(2)+1,2.2,4.8,6.4,0,2.5,1],[L(3)+2,2.8,5.2,7.6,0,2.6,0],[X(3),2.6,9.5,12,0,2.6,-5],[L(4)+.8,2,5.3,.8,-.2,3.8,-5.8],[L(4)+3.2,3,4.5,4.6,0,3.5,-2],[X(4),2.9,4.1,5.8,0,3.3,.4],[L(5)+1,-.8,4.3,9,1.8,2.7,3.6],[L(5)+3.5,-.4,4.4,8.2,1.8,2.8,3.4],[X(5),2.4,5.6,-.2,-1.8,3.5,-5.5],[L(6)+1.5,-.7,3.8,13.4,4.9,1.8,10.8],[X(6),-1.1,3.9,13.7,4.9,1.8,10.8],[DUR,0,23,32,0,3.5,-13]];
  const lerp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
  const go=(t,pts)=>{let p=[pts[0][1],pts[0][2]],mv=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(t>a[0]){const k=sm(a[0],b[0],t);p=lerp([a[1],a[2]],[b[1],b[2]],k);mv=t<b[0]?Math.sin(k*Math.PI):0}}return{x:p[0],z:p[1],y:H(p[1])+Math.abs(Math.sin(t*7))*.12*mv}};
  const put=(g,p)=>g.position.set(p.x,p.y,p.z);
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('day','day',0,70,340,32,0,3,0);K.hud('','',0);K.note('',0);
    snow(t,.07,0,0,-4,mix(.45,1,sm(L(1)-.5,L(1)+.5,t))*(1-.8*sm(X(1),L(2)+1,t))+.3*sm(X(6),DUR-2,t));
    chim.forEach((p,i)=>smk[i](t+i*1.7,p[0],p[1],p[2],{rise:5,size:1.4+.8*sm(X(6),DUR-2,t),wind:1.5,a:.8}));
    glint.forEach((g,i)=>g.material.opacity=Math.pow(Math.max(0,Math.sin(t*2.3+i*1.9)),10)*(.5+.5*sm(L(1)+2,L(1)+3,t))*(1-sm(L(3)+2,L(3)+5,t)));
    // 미끄덩
    const s0=L(1)+2.6,a=go(t,[[0,.6,-9],[L(1),.6,-9],[s0,.2,-4.5]]),sl=sm(s0,s0+.5,t),rec=sm(s0+1,s0+1.7,t),wall=sm(s0+.7,s0+1.6,t);
    a.x=mix(a.x,-2.9,wall);a.z+=sl*.9;a.y=H(a.z);put(slip,a);
    slip.rotation.set(-.65*sl*(1-rec),0,.3*wall+Math.sin(t*17)*.25*sl*(1-rec));arm.visible=wall>.3;
    // 이웃이 주인공을 들고 나와 톡
    const t0=L(2),tk=P[0][2]-.4,b=go(t,[[t0,-5.2,2],[t0+.8,-3.2,2.2],[t0+1.6,-3.3,5.2],[t0+2.3,-3.3,5.2],[tk-.5,-.9,.7],[L(3)+4,-.9,.7],[L(3)+5.6,-3.2,-.6]]);
    const stomp=t>L(3)+1.8&&t<L(3)+2.6?Math.sin((t-L(3)-1.8)/.8*Math.PI):0;b.y+=stomp*.8;put(B,b);B.visible=t>t0-.2;
    B.d.rotation.y=t<t0+1.6?-.6:t<t0+2.3?-.3:-Math.PI/4;
    const start={x:-2.7,y:H(6)+(1-sm(.15,.8,t))*1.8+Math.abs(Math.sin(sm(.8,1.5,t)*Math.PI))*.35,z:6};
    const pick=sm(t0+1.6,t0+2.3,t),hand={x:b.x+.6,y:b.y+.85+.6*sm(tk-.5,tk,t),z:b.z+.5};
    const fall=sm(tk,P[0][2],t);
    hero.position.set(mix(start.x,hand.x,pick),mix(start.y,hand.y,pick),mix(start.z,hand.z,pick));
    if(t>tk)hero.position.set(mix(b.x+.6,0,fall),mix(b.y+1.45,H(1.2),fall*fall),mix(b.z+.5,1.2,fall));
    hero.rotation.y=t*.25*(1-pick);hero.visible=t<P[0][2];halo.material.opacity=.3+.2*Math.sin(t*3);
    // 다른 이웃들
    nb.forEach((g,i)=>{const [px,pz,pt]=P[i+1],s=i?-1:1,p=go(t,[[t0+.8+i,s*3.2,pz-1],[t0+4+i,px+s*.9,pz-.5],[pt+1,px+s*.9,pz-.5],[pt+2.4,s*3,pz-1.5]]);put(g,p);g.visible=t>t0+.6+i;const f=sm(pt-.45,pt,t);
      nc[i].visible=g.visible&&t<pt;nc[i].position.set(mix(p.x-s*.6,px,f),mix(p.y+1,H(pz),f*f),mix(p.z+.4,pz,f))});
    P.forEach(([px,pz,pt],k)=>{const u=t-pt,cr=k==0?sm(L(3)+2.2,L(3)+2.8,t):sm(pt+.6,pt+1.4,t);
      chunks[k].forEach((q,i)=>{const f=sm(0,.45,u);q.m.visible=u>0&&cr<.95;q.m.position.set(mix(px,q.x,f),H(mix(pz,q.z,f))+.2+Math.sin(f*Math.PI)*.8,mix(pz,q.z,f));q.m.rotation.set(q.r*f,q.r,0);q.m.scale.setScalar(Math.max(.01,1-cr))});
      puffs[k].forEach((m,i)=>{const v=u>0&&u<1.4?u/1.4:-1,w=k==0&&v<0?(t-L(3)-2.2)/1.4:v;m.visible=w>0&&w<1;if(m.visible){const q=i*.52;m.position.set(px+Math.cos(q)*w*2,H(pz)+.3+w*(.4+(i%3)*.4),pz+Math.sin(q)*w*1.6);m.scale.setScalar(.5+w*1.8);m.material.opacity=.8*(1-w)}})});
    dust.forEach((d,i)=>{const f=sm(d.t,d.t+.6,t),x=mix(P[d.k][0],d.x,f),z=mix(P[d.k][1],d.z,f);o.position.set(x,H(z)+.09+Math.sin(f*Math.PI)*.5,z);o.rotation.set(A,i,0);o.scale.set(d.s,d.s*.35,d.s).multiplyScalar(f>0?1:.001);o.updateMatrix();di.setMatrixAt(i,o.matrix)});di.instanceMatrix.needsUpdate=true;
    bits.forEach((q,i)=>{const s=(i<6?P[0][2]:L(3)+2.3+Math.abs(q.z-1.2)*.2),f=sm(s,s+.6,t),x=mix(0,q.x,f),z=mix(1.2,q.z,f);q.m.visible=t>s;q.m.position.set(x,H(z)+.13+Math.sin(f*Math.PI)*1.2,z);q.m.rotation.set(A,q.r*(1+f),0);q.m.scale.setScalar(i?.45:.75)});
    // 할머니: 한 발, 또 한 발
    const g0=L(4)-2,D=.85,u=clamp((t-g0)/D,0,10.5),n=Math.floor(u),f=u-n,mv=sm(0,.7,f),gz=-9+(n+mv)*.95;
    gr.visible=t>L(3)+5;gr.position.set(-.15,H(gz)+.06,gz);gr.rotation.z=Math.sin((n+mv)*Math.PI)*.05;
    boots.forEach((m,i)=>{const walking=u<10.5,sw_=(n%2)==i&&walking;m.position.z=!walking?.14:sw_?mix(-.25,.35,mv):mix(.35,-.25,mv);m.position.y=(sw_?Math.sin(mv*Math.PI)*.3:0)-m.position.z*.2});
    // 눈 쓰는 이웃들
    sw.forEach((q,i)=>{const s=L(5)+i*1.2,k=back(s,s+.6,t),w=Math.sin(t*5+i);q.g.visible=k>.01;q.g.scale.setScalar(Math.max(.01,k));q.g.position.set(q.x+w*.15,H(q.z),q.z);q.b.rotation.z=w*.6;
      q.fl.forEach((m,j)=>{const v=(t*1.3+j/9+i*.3)%1;m.visible=k>.9;m.position.set(q.x+(q.x>0?1:-1)*v*1.6,H(q.z)+.2+Math.sin(v*Math.PI)*1.1,q.z+.6+(j%3-1)*.3);m.scale.setScalar(1.2*(1-v)+.2)})});
    const sk=back(L(6)+.6,L(6)+1.3,t);tb.visible=sk>.01;tb.scale.setScalar(.85*Math.max(.01,sk));if(sk>.5)steam(t,5.1,2.5,10.9,{rise:1,size:.45,wind:0,spread:.2,a:.65});
    K.lab('g','한 발, 또 한 발',-.15,H(gz)+2.5,gz,sm(L(4)+2.6,L(4)+3,t)*(1-sm(X(4),X(4)+.4,t)))}}
export const cues=(L,X,DUR)=>[[.8,'thud',.25,120,.25],[1,'bell',.1,660,1.2],[0,'wind',.05,DUR,420,1,1.5],[L(1)+2.6,'whoosh',.25,.6,300,1400],[L(1)+4.1,'thud',.2,100,.3],[L(2)+.2,'pop',.15,420],[L(2)+2,'pop',.18,520],
  [X(2)-.55,'thud',.4,110,.4],[X(2)-.5,'pop',.25,240],[L(3)+2.2,'thud',.35,80,.4],[L(3)+2.4,'whoosh',.2,1,200,900],[L(3)+3.2,'thud',.2,130,.25],[L(3)+4.4,'thud',.18,140,.25],
  ...[...Array(8)].map((_,i)=>[L(4)-2+.6+(i+2)*.85,'tick',.14,260]),[X(4)-.4,'bell',.15,720,1.4],
  ...[...Array(8)].map((_,i)=>[L(5)+.4+i*.8,'whoosh',.1,.35,800,2200]),[L(6)+.7,'pop',.25,600],[L(6)+1.6,'drip',.15,700],[X(6)+.8,'bell',.12,520,2]];
