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
export default function(K,L,X,DUR){const {T,R,S,C}=K;const PR=60;
 // 못가: 물 위와, 거꾸로 비친 모습(위아래를 뒤집은 똑같은 것)
 const UP=K.grp(0,0,0),DN=K.grp(0,0,0);DN.scale.y=-1;const G=rig(K,UP),M=rig(K,DN);G.F.visible=M.F.visible=false;
 const H=[...Array(26)].map((_,i)=>{const b=i%2;return[(i-12.5)*(b?30:24)+R()*14,b?-190-R()*40:-300-R()*40,(b?18:34)+R()*(b?14:26),R()*6,b]}),TR=[...Array(60)].map(()=>{const a=PI+.12+R()*(PI-.24),d=PR+3+R()*26;return[Math.cos(a)*d*1.1,Math.sin(a)*d,5+R()*6]}),RD=[...Array(230)].map((_,i)=>{const a=PI+.05+R()*(PI-.1),d=PR-1.5+R()*2;return[Math.cos(a)*d,Math.sin(a)*d,1.4+R()*1.3,(R()-.5)*.3]});
 for(const p of[UP,DN]){const hm=[K.std(0xa58fb4,1,{flatShading:true}),K.std(0x6f6f9c,1,{flatShading:true})];H.forEach(([x,z,h,r,b])=>{const q=new T.Mesh(new T.ConeGeometry(h*2.1,h,9,2),hm[b]);q.position.set(x,h/2-2,z);q.rotation.y=r;p.add(q)});K.pine(60,i=>[TR[i][0],TR[i][1],TR[i][2],0],0x47647a,p);
  K.inst(new T.CylinderGeometry(.012,.035,1,5).translate(0,.5,0),K.std(0xc79a5a,1),230,(o,c,i)=>{const q=RD[i];o.position.set(q[0],0,q[1]);o.scale.set(1.6,q[2],1.6);o.rotation.z=q[3]},p);
}
 const bank=new T.Mesh(new T.RingGeometry(PR,1500,64),K.std(0x9a8c68,1));bank.rotation.x=-PI/2;bank.position.y=.02;S.add(bank);
 // 물빛: 먼 데는 하늘빛이 비치고 발밑은 깊은 파랑
 const wg=K.tex(8,512,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(120,96,160,.10)');q.addColorStop(.44,'rgba(84,92,170,.26)');q.addColorStop(.6,'rgba(38,66,150,.55)');q.addColorStop(1,'rgba(18,40,110,.75)');x.fillStyle=q;x.fillRect(0,0,w,h)});
 const wt=K.tex(512,512,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<70;i++){x.globalAlpha=.08+R()*.22;x.fillStyle='#fff';x.beginPath();x.ellipse(R()*w,R()*h,20+R()*50,.7+R()*1.1,0,0,7);x.fill()}},9,9);
 const wa=new T.Mesh(new T.PlaneGeometry(PR*2.2,PR*2),new T.MeshBasicMaterial({map:wg,transparent:true,fog:false,depthWrite:false}));wa.rotation.x=-PI/2;wa.renderOrder=3;S.add(wa);const wv=new T.Mesh(new T.CircleGeometry(PR+.5,64),new T.MeshBasicMaterial({map:wt,color:0xffd9b8,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false}));wv.rotation.x=-PI/2;wv.position.y=.02;wv.renderOrder=4;S.add(wv);
 // 산 위로 막 올라온 해와 물에 비친 해
 const SD=[Math.sin(.52),-Math.cos(.52)],sx=SD[0]*480,sz=SD[1]*480;for(const s of[1,-1])[[s>0?0xffb070:0xff7a3a,s>0?190:150,1,.6],[s>0?0xfff0c0:0xffa860,s>0?64:52,.99,1],[s>0?0xfff0c0:0xffb878,s>0?46:36,.98,1]].forEach(([c,w,f,o])=>K.glow(c,w,sx*f,s*88*f,sz*f,S,o).renderOrder=s>0?0:4);const sk=new T.Mesh(new T.PlaneGeometry(5,60),new T.MeshBasicMaterial({map:K.glowT,color:0xffb880,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false,fog:false}));sk.rotation.set(-PI/2,0,-.52);sk.renderOrder=5;S.add(sk);
 // 종이배 다섯: 큰 배 둘은 남고, 작은 배 셋은 저마다 제 길로
 const bg=new T.BufferGeometry(),V=[[-1,.42,0],[1,.42,0],[0,.3,.4],[0,.3,-.4],[-.5,0,0],[.5,0,0],[-.45,.2,0],[.45,.2,0],[0,.98,0]],tri=[[0,2,4],[2,5,4],[2,1,5],[0,4,3],[3,4,5],[3,5,1],[6,8,7]];bg.setAttribute('position',new T.Float32BufferAttribute(tri.flat().flatMap(i=>V[i]),3));bg.computeVertexNormals();
 const BT=[[2.7,2.7,.95,0,0,.3,0xffffff],[4.7,2.4,.88,0,0,-.25,0xfff3dc],[2.6,3.9,.5,-6.2,.8,.4,0xffb7a8],[3.85,3.9,.5,1.1,2.7,2.0,0xa9d8ff],[5.1,3.6,.5,5.6,-1.2,-.2,0xffe58a]].map(([x,z,k,dx,dz,ry,c])=>{const m=new T.MeshStandardMaterial({color:c,roughness:.8,side:T.DoubleSide,flatShading:true,emissive:c,emissiveIntensity:.34});return{x,z,k,dx,dz,ry,g:[UP,DN].map(p=>{const q=new T.Mesh(bg,m);q.scale.setScalar(k);p.add(q);return q})}});
 const LT=lights(K,G,1,0);
 const T0=L(1)-76.97,cam=[[0,-5.0,1.8,4.9,-.5,.6,0,46],[L(0)+3,-3.0,1.45,7.3,.1,.55,0,46],[L(1)-1.2,1.0,1.9,9.4,1.3,.45,.6,46],[L(1)+3.5,2.6,3.0,10.4,2.1,.3,1.5,46],[X(1)+2.2,2.3,2.9,10.1,1.9,.35,1.35,46],[L(2)+2.0,-1.95,1.65,3.75,-1.95,1.12,0,46],[L(2)+4.0,-1.85,1.65,3.75,-1.85,1.12,0,46],[X(2)+2.0,.4,1.9,6.9,.4,1.0,0,46],[DUR,.7,1.9,7.0,.5,1.0,0,46]];
 return t=>{const q=path(cam,t);K.cam(q.slice(0,3),q.slice(3,6),q[6]);K.env('dusk','gold',.6,120,1100,13,0,0,0);K.hud('','',0);K.note('',0);const u=t-T0;G.up(u);M.up(u);LT(u,()=>1,.5);M.b.forEach((b,k)=>b.m.emissiveIntensity=G.b[k].m.emissiveIntensity);
  DN.position.x=.012*Math.sin(t*1.7);wt.offset.set(t*.006,t*.011);
  sk.position.set(q[0]+SD[0]*30,.03,q[2]+SD[1]*30);const go=sm(L(1)+.4,L(1)+9.5,t);BT.forEach((b,i)=>{const w=b.dx||b.dz?go:0,x=b.x+b.dx*w,z=b.z+b.dz*w;b.g.forEach(m=>{m.position.set(x,.01+.015*Math.sin(t*1.8+i*2),z);m.rotation.set(.04*Math.sin(t*1.5+i),b.ry+.12*Math.sin(t*.7+i*1.7),.05*Math.sin(t*1.9+i*1.3))})});
  const la=(id,k,s,y,a)=>K.lab(id,s,PX(k),y,0,a),o=1-sm(X(2)-1.9,X(2)-1.4,t);la('a',0,'40번',1.35,sm(L(2)+1.5,L(2)+1.8,t)*o);la('b',1,'41번',1.45,sm(L(2)+2.2,L(2)+2.5,t)*o);la('c',2,'42번',1.55,sm(L(2)+2.9,L(2)+3.2,t)*o);la('d',14,'54번',TOP+.12,sm(X(2)+.1,X(2)+.5,t)*(1-sm(DUR-.9,DUR-.6,t)))}}
export const cues=(L,X,DUR)=>{const t0=L(1)-76.97;return[[0,'wind',.03,DUR,300,1.5,1.5],[L(1)+.6,'whoosh',.08,3,200,900],...[0,1,2].map(i=>[L(2)+1.7+i*.7,'pop',.16,360+i*50]),[X(2)+.2,'pop',.16,560],...bells(-t0,DUR-t0,t0,.34,[0,1,2].map(i=>[L(i),X(i)]))]};
