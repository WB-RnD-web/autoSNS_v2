import {sm,mix,path,back,clamp} from './lib.js';
// ── 이 편에서 같이 쓰는 진자 ──
// 2분(120초) 동안 맨 긴 추는 40번, 그다음은 41번 … 맨 짧은 추는 54번 오간다. 그래서 60초에 두 줄, 120초에 다시 한 줄.
// 줄 길이는 진자 식에서 거꾸로 셈한다(크게 흔들릴 때 조금 느려지는 것까지 넣어서).
const PI=Math.PI,N=15,CY=120,N0=40,GR=9.8,SP=.36,TOP=2.72,AM=.62,BR=.135;
const LEN=[...Array(N)].map((_,k)=>{const P=CY/(N0+k);let l=GR*(P/2/PI)**2;for(let i=0;i<14;i++){const q=Math.asin(AM/l);l=GR*(P/(2*PI*(1+q*q/16+11*q**4/3072)))**2}return l});
const PX=k=>(k-(N-1)/2)*SP;
const ang=(k,u)=>Math.asin(AM/LEN[k])*(u<=0?1:Math.cos(2*PI*(N0+k)*u/CY));                // u = 놓은 뒤 몇 초
const pos=(k,a)=>[PX(k),TOP-LEN[k]*Math.cos(a),LEN[k]*Math.sin(a)];
const puls=(k,u)=>{if(u<0)return 0;const P=CY/(N0+k);return Math.exp(-(u%P)/.3)};           // 앞으로 다 왔을 때 소리가 나고 반짝
// 추마다 음이 하나씩(레 미 파# 라 시를 세 번 쌓았다). a~b초 사이 소리를 장면 시각으로
const TONE=[...Array(N)].map((_,k)=>293.66*[1,1.12246,1.25992,1.49831,1.68179][k%5]*2**(k/5|0));
const bells=(a,b,off,g=.15,hush=[])=>{const E=[];for(let k=0;k<N;k++)for(let m=0;m<=N0+k;m++){const u=m*CY/(N0+k);if(u>=a&&u<b)E.push([u,k])}
 E.sort((p,q)=>p[0]-q[0]);return E.map(([u,k])=>{const n=E.filter(q=>Math.abs(q[0]-u)<.11).length,t=u+off,q=hush.some(([x,y])=>t>x-.1&&t<y)?.55:1;return[+t.toFixed(3),'bell',+(g*q/Math.sqrt(.4+.6*n)).toFixed(3),TONE[k],1.6-.05*k]})};
function rig(K,p,o={}){const {T}=K,g=K.grp(0,0,0,p),wd=K.std(o.wood||0x8a5a34,.75,o.wo||{}),str=K.std(o.str||0xf6efe0,.8,o.so||{});
 const bar=(a,b,r,m,q)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),c=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),12),m);c.position.copy(A).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());c.castShadow=true;q.add(c);return c};g.bar=bar;
 bar([-3.25,TOP+.08,0],[3.25,TOP+.08,0],.085,wd,g);for(const s of[-1,1])for(const z of[-1,1])bar([s*3,TOP+.2,-z*.06],[s*3.3,-.1,z*2.05],.07,wd,g);
 const st=['#e23b2c','#f0802a','#f5bd2a','#5fb553','#25a0b8','#3f66cf','#9a4cc0'].map(c=>new T.Color(c)),cap=K.std(0xd8a441,.3,{metalness:.5});
 g.b=LEN.map((l,k)=>{const f=k/(N-1)*6,i=Math.min(5,f|0),col=st[i].clone().lerp(st[i+1],f-i),v=K.grp(PX(k),TOP,0,g),m=new T.MeshStandardMaterial({color:col,roughness:.28,metalness:.1,emissive:col,emissiveIntensity:.12});
  for(const s of[-1,1])bar([s*.13,0,0],[0,-l+BR+.02,0],o.sr||.0075,str,v);const c=K.cyl(.035,.05,.07,cap,0,-l+BR-.02,0,v,12),b=K.add(new T.SphereGeometry(BR,28,20),m,0,-l,0,v);return{v,m,col,b,l}});
 // 추를 밀어 올리고 붙잡는 울타리: 추마다 뒤에 널 하나씩. fence(자리 z, 누운 정도 0 섬~1 누움)
 const F=K.grp(0,0,0,g),fw=K.std(o.fence||0xefe2c8,.8,o.fo||{});for(let k=0;k<N;k++){const h=pos(k,ang(k,0))[1]+.2;K.box(.2,h,.05,fw,PX(k),0,0,F)}K.box(N*SP,.09,.05,fw,0,.12,-.05,F);
 const y0=pos(0,ang(0,0))[1],y1=pos(14,ang(14,0))[1],r2=K.box(Math.hypot(14*SP,y1-y0)+.25,.09,.05,fw,0,(y0+y1)/2-.1,-.05,F);r2.rotation.z=Math.atan2(y1-y0,14*SP);
 g.fence=(z,k=0)=>{F.position.set(0,.03,z);F.rotation.x=-k*PI/2*.995};g.fence(AM-BR-.03,1);g.F=F;
 g.set=(f)=>g.b.forEach((b,k)=>{b.v.rotation.x=-f(k)});g.up=u=>g.set(k=>ang(k,u));return g}
// 추와 추 사이를 잇는 가는 빛(물결 모양이 한눈에 보이게). up(놓은 뒤 초, 세기)
function thread(K,n=9){const {T,S}=K,M=(N-1)*n+1,m=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}),q=K.inst(new T.SphereGeometry(.021,8,6),m,M,()=>{}),o=new T.Object3D();q.castShadow=q.receiveShadow=false;
 return(u,a)=>{q.visible=a>.01;m.opacity=a;if(!q.visible)return;const w=u<60?u:u-CY;for(let i=0;i<M;i++){const f=i/n,k=Math.min(N-2,f|0),l=mix(LEN[k],LEN[k+1],f-k),e=Math.asin(AM/l)*(u<=0||u>=CY?1:Math.cos(2*PI*(N0*u+f*w)/CY));o.position.set(PX(f),TOP-l*Math.cos(e),l*Math.sin(e));o.updateMatrix();q.setMatrixAt(i,o.matrix)}q.instanceMatrix.needsUpdate=true}}
// 추에 켠 불: up(놓은 뒤 초, 켜진 정도 k=>0~1, 세기)
function lights(K,G,TR=7,fl=1){const {T,S}=K;const L=G.b.map(b=>{const c=b.col.clone().lerp(new T.Color(0xffffff),.1);const o={a:K.glow(c,1,0,0,0,S,0),h:K.glow(0xffffff,.34,0,0,0,S,0),tr:[...Array(TR)].map(()=>K.glow(c,.3,0,0,0,S,0))};if(fl){o.f=new T.Mesh(new T.CircleGeometry(.75,24),new T.MeshBasicMaterial({map:K.glowT,color:c,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));o.f.rotation.x=-PI/2;S.add(o.f)}return o});
 return(u,on,g=1)=>G.b.forEach((b,k)=>{const n=on(k),p=pos(k,ang(k,Math.min(u,CY))),z=u>=CY?Math.exp(-(u-CY)/1.2):puls(k,u),q=L[k];b.m.emissiveIntensity=.12+g*n*(1.0+.9*z);q.a.position.set(...p);q.a.scale.setScalar(.85+.55*z);q.a.material.opacity=g*n*(.48+.35*z);q.h.position.set(...p);q.h.material.opacity=g*n*(.22+.6*z);
  q.tr.forEach((s,j)=>{const r=pos(k,ang(k,Math.min(CY,u)-(j+1)*.055));s.position.set(...r);s.scale.setScalar(.42*(1-j/TR*.6));s.material.opacity=u>=CY?0:g*n*.42*(1-j/TR)});if(q.f){q.f.position.set(p[0],.06+k*.002,p[2]);q.f.material.opacity=g*n*(.34+.25*z)}})}
// 벽시계(앞은 +z, 폭 1.5 높이 3). c.set(추 각도, 시, 분, 태엽)
function wallClock(K,p){const {T}=K,g=K.grp(0,0,0,p),w=K.std(0x6d3f22,.45),w2=K.std(0x8a5530,.45),dk=K.std(0x2a1a12,.8),br=g.brass=new T.MeshStandardMaterial({color:0xf0b23a,roughness:.22,metalness:.65,emissive:0xb06e0c,emissiveIntensity:.6});
 K.box(1.5,2.75,.12,dk,0,.1,-.2,g);for(const s of[-1,1]){K.box(.2,2.7,.5,w,s*.68,.12,0,g);K.box(.1,1.3,.06,w2,s*.53,.2,.24,g)}K.box(1.7,.2,.6,w2,0,0,0,g);K.box(1.2,.14,.5,w,0,-.14,0,g);K.box(1.7,.16,.6,w2,0,2.78,0,g);
 const sh=new T.Shape();sh.moveTo(-.85,0);sh.quadraticCurveTo(-.4,.06,0,.42);sh.quadraticCurveTo(.4,.06,.85,0);K.add(new T.ExtrudeGeometry(sh,{depth:.4,bevelEnabled:false}),w,0,2.94,-.2,g);K.add(new T.SphereGeometry(.09,16,12),br,0,3.42,0,g);
 K.box(1.2,.12,.3,w2,0,1.5,.06,g);K.box(1.2,1.2,.4,w,0,1.56,0,g);
 const f=K.tex(512,512,(x,a)=>{x.fillStyle='#fdf6e2';x.beginPath();x.arc(256,256,250,0,7);x.fill();x.fillStyle='#2b2018';x.textAlign='center';x.textBaseline='middle';x.font='800 66px P';for(let i=1;i<=12;i++){const q=i/12*2*PI;x.fillText(i,256+Math.sin(q)*188,260-Math.cos(q)*188)}for(let i=0;i<60;i++){const q=i/60*2*PI;x.beginPath();x.arc(256+Math.sin(q)*236,256-Math.cos(q)*236,i%5?2.5:6,0,7);x.fill()}for(const s of[-1,1]){x.beginPath();x.arc(256+s*62,318,15,0,7);x.fill()}});
 const d=new T.Mesh(new T.CircleGeometry(.54,48),K.std(0xffffff,.6,{map:f,emissive:0xffffff,emissiveMap:f,emissiveIntensity:.18}));d.position.set(0,2.16,.215);g.add(d);const rg=K.add(new T.TorusGeometry(.55,.045,12,48),br,0,2.16,.22,g);
 const hand=(l,r)=>{const h=K.grp(0,2.16,.24,g);const m=K.box(r,l,.02,0x1c1410,0,-.05,0,h);m.castShadow=false;return h};g.h=hand(.3,.05);g.m=hand(.44,.034);g.m.position.z=.255;K.add(new T.SphereGeometry(.035,12,10),br,0,2.16,.26,g);
 g.key=K.grp(.131,2.03,.24,g);const ks=K.cyl(.018,.018,.16,br,0,0,.08,g.key,10);ks.rotation.x=PI/2;ks.position.set(0,0,.08);for(const s of[-1,1])K.add(new T.TorusGeometry(.05,.016,8,18),br,s*.05,0,.17,g.key);g.key.visible=false;
 g.pen=K.grp(0,1.52,.08,g);pend(K,g.pen,1.0,br);g.set=(a,H=7,M=0)=>{g.pen.rotation.z=a;g.m.rotation.z=-M/60*2*PI;g.h.rotation.z=-(H+M/60)/12*2*PI};return g}
function pend(K,p,l,br){const {T}=K;K.cyl(.016,.016,l,br,0,-l,0,p,10);const d=K.add(new T.CylinderGeometry(.23,.23,.05,40),br,0,-l,0,p);d.rotation.x=PI/2;K.add(new T.TorusGeometry(.17,.012,8,40),br,0,-l,.028,p);return d}
export default function(K,L,X,DUR){const {T,R,S,C}=K;K.ground(2600,['#dfe8f3','#ffffff','#e8eff8'],80,'#eef3fa');K.hills(20,240,620,40,130,0xb4c3da);
 const P=[];while(P.length<130){const a=R()*2*PI,d=24+R()*120,x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(z)<13&&x>4&&x<34)continue;P.push([x,z,5+R()*8])}K.pine(130,i=>P[i],0xa9c0c8);
 const nb=[[27,-19,-2.0],[31,15,-1.3],[10,-27,-.4],[14,27,2.9],[46,-3,-1.6]].map(([x,z,ry],i)=>{const h=K.house({x,z,ry,w:9,d:6,h:3.4,wall:0xe4dccb,roof:0xf2f6fc,chim:false});h.li=K.glow(0xffc36a,9,x-3,2.2,z,S,0);return h});
 // 불 켜진 집(앞은 -x). 미닫이 속에 벽시계와 밥상, 댓돌 앞에 신발
 const HX=11.4,h=K.grp(HX,0,0);h.rotation.y=-PI/2;const wd=K.std(0x6d4630,.8),wall=K.std(0xe9dcc0,.95),st=K.std(0xa9adb6,.95),sn=K.std(0xf6f9ff,.95);
 K.box(8.4,.6,4.9,st,0,0,-.3,h);K.box(7.6,.12,1.0,K.std(0xa8764a,.7),0,.62,2.35,h);K.box(7.2,.1,4,K.std(0xd9b05c,.6),0,.6,-.1,h);K.box(7.2,2.7,.15,K.std(0xf3e3c2,.95,{emissive:0xffb050,emissiveIntensity:.25}),0,.65,-2.1,h);for(const s of[-1,1])K.box(.15,2.7,4,wall,s*3.55,.65,-.1,h);for(const x of[-3.55,-1.5,1.5,3.55])K.box(.2,2.7,.2,wd,x,.65,1.88,h);K.box(7.3,.24,.24,wd,0,3.2,1.88,h);
 const s=new T.Shape();s.moveTo(-3.5,0);s.lineTo(0,2.0);s.lineTo(3.7,0);s.lineTo(3.7,.28);s.lineTo(0,2.42);s.lineTo(-3.5,.28);const rg=new T.ExtrudeGeometry(s,{depth:9.2,bevelEnabled:false});rg.rotateY(-PI/2);K.add(rg,sn,4.6,3.34,-.1,h);K.box(9.0,.14,7.0,wd,0,3.3,-.0,h);
 const pt=K.tex(256,384,(x,a,b)=>{x.fillStyle='#fff';x.fillRect(0,0,a,b);x.fillStyle='#5a3a24';for(const r of[[0,0,a,14],[0,b-14,a,14],[0,0,14,b],[a-14,0,14,b]])x.fillRect(...r);for(let i=1;i<6;i++)x.fillRect(i*a/6-3,0,6,b);for(const y of[.14,.2,.46,.52,.8,.86])x.fillRect(0,y*b,a,5)}),pm=new T.MeshStandardMaterial({color:0xffffff,map:pt,emissive:0xffb55a,emissiveMap:pt,emissiveIntensity:.35,roughness:.9});
 const pan=(x,z)=>{const m=new T.Mesh(new T.BoxGeometry(1.52,2.5,.05),pm);m.position.set(x,1.93,z);m.castShadow=true;h.add(m);return m};pan(-2.52,1.9);pan(2.52,1.9);pan(-2.5,1.86);const D=[pan(-.75,1.82),pan(.75,1.82)];
 const ck=wallClock(K,h);ck.scale.setScalar(.6);ck.position.set(0,1.02,-1.88);
 // 식구들과 밥상
 K.cyl(.85,.8,.08,K.std(0x8a3a24,.4),0,1.0,-.1,h,28);K.cyl(.5,.6,.35,K.std(0x7a3220,.5),0,.68,-.1,h,16);[[0,0],[.5,.1],[-.5,.1],[.2,-.45],[-.25,.45],[-.3,-.4]].forEach(([x,z],i)=>K.cyl(i?.13:.22,i?.09:.15,i?.1:.16,K.std(0xf8f6ee,.4),x,1.08,z-.1,h,18));
 const fam=[[-1.5,-.3,0xe0567a,.62],[1.5,-.3,0x3f77c9,.66],[-1.05,-1.15,0x2f8f6a,.6],[1.1,-1.15,0xe8b23a,.6],[-1.65,.75,0x9a6ab8,.46],[1.6,.75,0xd8552f,.44],[-.66,-1.5,0xf0ede4,.6],[.68,-1.5,0x7a4a8c,.58]].map(([x,z,c,k])=>{const d=K.doll({color:c,k:k*1.15,x,z,y:.68},h);const q=K.add(new T.SphereGeometry(.32,16,10,0,2*PI,0,PI*.5),K.std(0x2a221e,.9),0,1.55,-.02,d);return d});
 const il=new T.PointLight(0xffb860,6,11,1.5);il.position.set(0,2.7,.2);h.add(il);const ol=new T.PointLight(0xffb060,0,12,1.6);ol.position.set(0,1.7,3.4);h.add(ol);const spill=new T.Mesh(new T.PlaneGeometry(5,8),new T.MeshBasicMaterial({map:K.glowT,color:0xffb050,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));spill.rotation.x=-PI/2;spill.position.set(0,.05,4.9);h.add(spill);
 // 댓돌과 신발 여덟 켤레
 K.box(5.2,.26,1.0,st,0,0,3.45,h);const sg=new T.SphereGeometry(1,18,12);const shoe=(x,z,k,c)=>{const m=K.std(c,.55),dk=K.std(0x2a2420,.95);for(const q of[-1,1]){const g=K.grp(x+q*.115*k,.26,z,h);g.scale.setScalar(k);const b=K.add(sg,m,0,.05,0,g);b.scale.set(.092,.085,.2);const t=K.add(sg,m,0,.045,.13,g);t.scale.set(.08,.06,.1);const i=K.add(sg,dk,0,.105,-.05,g);i.scale.set(.062,.04,.115)}};
 [[0xffffff,1.25],[0x2a2a30,1.35],[0xd8452f,1.1],[0xf2e6cf,1.2],[0x3f66cf,1.15],[0x6a4630,1.35],[0xf5bd2a,.85],[0xe87aa0,.8]].forEach(([c,k],i)=>shoe(-2.1+i*.6,3.5,k,c));
 const G=rig(K,S,{wood:0x7a5236,fence:0xf0dfbe,fo:{emissive:0x8a6a48,emissiveIntensity:.35}}),LT=lights(K,G),TH=thread(K);K.box(6.4,.07,.2,sn,0,TOP+.13,0,G);
 const f1=K.fall(420,[13,12,22],new T.SphereGeometry(.035,6,5),new T.MeshBasicMaterial({color:0xffffff})),f2=K.fall(460,[70,30,86],new T.SphereGeometry(.09,5,4),new T.MeshBasicMaterial({color:0xe8f0ff}));
 const T0=L(2)-.08-CY,E=L(2)-.08,cam=[[0,-3.2,3.0,5.8,.2,1.0,0,46],[L(0)+3,-4.2,3.0,5.2,.1,1.0,0,46],[X(0)+4.5,-5.6,3.3,3.4,.2,.95,0,46],[L(1)+2,-6.1,2.8,1.4,.4,1.0,0,46],[E-2.4,-6.2,2.2,.5,1,.95,.2,46],[E+3.4,-6.0,2.15,.6,1,.95,.25,46],[L(3)-.4,-5.0,2.5,2.6,.6,1.1,.2,46],[X(3)-.5,-1.6,2.6,5.6,1.8,1.1,.2,46],[L(4)+2.4,3.9,2.2,3.5,7.6,.75,.2,46],[X(4)-.5,5.1,1.52,.3,7.9,.55,0,46],[L(5)+4.4,6.0,1.95,-.05,11,1.6,0,44],[DUR,8.0,2.15,0,13,1.95,0,42]];
 return t=>{const q=path(cam,t);K.cam(q.slice(0,3),q.slice(3,6),q[6]);K.env('night','gray',.36,26,420,15,3,0,0);K.hud('','',0);K.note('',0);const u=t-T0;
  G.up(Math.min(u,CY));TH(u,.5*sm(1.2,3,t)*(1-sm(E+1,E+3,t)));LT(u,()=>1,.5);
  // 울타리가 뒤에서 일어나 모이는 순간에 딱 받친다
  const r=clamp((t-E+.42)/.42);G.fence(AM-BR-.03,1-r*r*(3-2*r)*1);
  const on=sm(E,E+.6,t);nb.forEach((n,i)=>{const k=sm(E+.15+i*.22,E+.5+i*.22,t);n.wm.emissiveIntensity=.1+1.5*k;n.li.material.opacity=.5*k});pm.emissiveIntensity=.3+.75*on;il.intensity=5+16*on;ol.intensity=7*on;spill.material.opacity=.55*on;const op=sm(E+.3,E+1.6,t);D[0].position.x=-.75-1.42*op;D[1].position.x=.75+1.42*op;
  ck.set(.2*Math.cos(PI*t),7,30+t/6);fam.forEach((d,i)=>d.position.y=.68+.05*Math.abs(Math.sin(t*2.2+i*1.3))*on);const dx=q[3]-q[0],dz=q[5]-q[2],dl=Math.hypot(dx,dz),sa=1-sm(L(5)+.2,L(5)+2,t);f1(t,.085,q[0]+dx/dl*11,0,q[2]+dz/dl*11,sa);f2(t,.05,q[0]+dx/dl*46,0,q[2]+dz/dl*46,sa)}}
export const cues=(L,X,DUR)=>{const E=L(2)-.08,t0=E-CY,o=[[0,'wind',.035,DUR,240,2,2],[E-.02,'thud',.2,150,.25],[E+.35,'whoosh',.1,1.2,200,900],...nbq(E)];for(let i=0;L(4)+i<DUR-.4;i++)o.push([L(4)+i,i%2?'tick':'pop',(i%2?.34:.1)*sm(L(4),L(5),L(4)+i),...(i%2?[]:[190])]);return o.concat(bells(-t0,CY+.001,t0,.34,[0,1].map(i=>[L(i),X(i)])),TONE.map((f,k)=>[E+.02+k*.012,'bell',.1,f,2.8]))};
const nbq=E=>[0,1,2,3,4].map(i=>[E+.25+i*.22,'pop',.1,420+i*40]);
