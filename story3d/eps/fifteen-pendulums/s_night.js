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
export default function(K,L,X,DUR){const {T,R,S,C}=K;const st=K.stage('village',{open:26,sky:'night',ext:13,far:1900});
 S.children.forEach(o=>{if(o.isSprite)o.material.color.setHex(0x53618f)});       // 밤 구름은 어둡게
 const yd=K.ground(19,['#3a4668','#46537a','#323d5c'],7,'#3c4869');yd.position.y=.03;
 const hs=[K.house({x:3,z:-15,w:10,d:6,h:3.8,roof:0x3f5f8a,chim:false}),K.house({x:20,z:-7,w:9,d:6,h:3.6,ry:-1.2,roof:0x6b5a4a,chim:false}),K.house({x:24,z:9,w:9,d:6,h:3.6,ry:-1.9,roof:0xa8493a,chim:false})];hs.forEach(h=>h.wm.emissiveIntensity=1.5);
 const sp=new Float32Array(900*3);for(let i=0;i<900;i++){const u=.06+.94*R(),q=R()*2*PI,e=Math.sqrt(1-u*u);sp.set([Math.cos(q)*e*1500,u*1500,Math.sin(q)*e*1500],i*3)}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));const stars=new T.Points(sg,new T.PointsMaterial({color:0xe6eeff,size:15,map:K.glowT,transparent:true,opacity:.9,depthWrite:false,fog:false,blending:T.AdditiveBlending}));stars.frustumCulled=false;S.add(stars);
 const G=rig(K,S,{wood:0x6a4c3c,wo:{emissive:0x3a2a30,emissiveIntensity:.5},str:0xd8dcf0,so:{emissive:0x8a94b8,emissiveIntensity:.5},fence:0x7a80a0});
 G.F.visible=false;const LT=lights(K,G),TH=thread(K);
 const pl=[-1.8,0,1.8].map((x,i)=>{const l=new T.PointLight([0xff9a5a,0x9ae08a,0x8a9aff][i],5,9,1.6);l.position.set(x,1.1,.2);S.add(l);return l});
 const t0=L(4)+.7-60,cam=[[0,.5,6.8,1.6,.05,.62,.12,46],[X(0)-1.5,1.6,6.0,2.9,.1,.6,.1,46],[X(0)+3,1.9,3.3,4.6,.1,.85,.1,46],[L(1)+1.2,.4,1.55,5.0,0,1.05,0,46],[X(1)+1,-1.6,3.4,4.3,-.1,.8,.1,46],[L(2)+1.6,-1.7,5.7,2.6,-.1,.7,.1,46],[X(2)+3,-3.7,5.0,1.5,-.3,.72,.05,46],[L(3)+1,-5.4,3.5,.45,-.4,.75,.02,46],[L(4)-1,-6.0,2.3,.02,0,.72,0,46],[X(4)+1.5,-5.9,2.25,-.05,0,.72,0,46],[DUR,-5.5,2.5,-1.0,0,.72,0,46]];
 return t=>{const q=path(cam,t);K.cam(q.slice(0,3),q.slice(3,6),q[6]);st.up(t);K.hud('','',0);K.note('',0);stars.rotation.y=t*.004;const u=t-t0;G.up(u);
  LT(u,k=>back(.35+k*.09,.8+k*.09,t));TH(u,.6*sm(1.6,3,t)*(1-sm(X(0)+1.5,X(0)+5,t)));pl.forEach(l=>l.intensity=5*sm(.4,1.8,t))}}
export const cues=(L,X,DUR)=>{const t0=L(4)+.7-60;return[[0,'wind',.03,DUR,260,1.5,1.5],...bells(-t0,DUR-t0,t0,.34,[0,1,2,3,4].map(i=>[L(i),X(i)]))]};
