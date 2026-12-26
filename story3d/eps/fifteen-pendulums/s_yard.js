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
export default function(K,L,X,DUR){const {T,R,S,C}=K;const st=K.stage('village',{open:26,sky:'gold',ext:13,far:1900});
 const yd=K.ground(19,['#d8bd8e','#e6cfa4','#cdb07e'],7,'#dcc398');yd.position.y=.03;
 // 뒤쪽에 집 한 채와 장독, 감나무
 K.house({x:3,z:-15,w:10,d:6,h:3.8,roof:0x3f5f8a,chim:false});K.jars(7,i=>[-5+(i%4)*1.5,-13.4-(i>>2)*1.4,.6+.12*(i%3)]);K.round(3,i=>[[-13,-9,5.5],[12.5,-10,6],[15,-4,5]][i],[0x86a84a,0xc98a3a]);
 const G=rig(K,S);
 // 그네 둘: 줄 3.9미터와 1.2미터. 흔들리는 박자도 진짜 식대로
 const SX=-10.6,wd=K.std(0x7a4f30,.8),rp=K.std(0xe9dcc0,.9);const sw=(x,h,l,a,c,k)=>{const g=K.grp(SX+x,0,-3);for(const z of[-1,1]){G.bar([0,h+.3,z*1.05],[0,-.1,z*1.05],h>3?.07:.045,wd,g);for(const s of[-1,1])G.bar([0,.75,z*1.05],[s*.55,-.05,z*1.05],.05,wd,g)}G.bar([0,h,-1.3],[0,h,1.3],.08,wd,g);const v=K.grp(0,h,0,g);for(const z of[-.36,.36])G.bar([0,0,z],[0,-l,z],.022,rp,v);K.box(.42,.07,.95,0xb07a44,0,-l-.07,0,v);const d=K.doll({color:c,k},v);d.position.y=-l;const hr=K.add(new T.SphereGeometry(.32,18,10,0,2*PI,0,PI*.5),K.std(0x2a221e,.9),0,1.55,0,d);hr.rotation.z=.3;for(const s of[-1,1]){const m=K.add(new T.CapsuleGeometry(.08,.34,4,8),K.std(c,.75),.02,1.18,s*.38,d);m.rotation.x=s*.5}const w=Math.sqrt(GR/l);v.up=t=>v.rotation.z=a*Math.cos(w*t+.4);return v};
 const s1=sw(-1.9,4.5,3.9,.42,0xe0567a,.95),s2=sw(2.7,1.95,1.25,.64,0x2f8f6a,.62);
 const t0=X(2)+.1,E=L(1)+.5,cam=[[0,SX+2.6,1.7,5.0,SX+.1,2.0,-3,46],[X(0)-3.8,SX+3.6,1.9,4.4,SX+.8,1.75,-3,46],[L(1)+2.7,-4.0,2.5,6.6,-.9,1.3,0,46],[X(1)-.6,-1.0,2.0,5.9,.3,1.35,0,46],[L(2)+1,-3.6,2.5,4.9,-.3,1.3,0,46],[t0,-4.9,2.6,4.3,-.5,1.15,.1,46],[t0+5,-5.6,3.1,2.6,-.6,1.0,.1,46],[L(3)+.6,-3.1,5.7,2.5,-.2,.8,.1,46],[DUR-2,.1,6.9,1.9,.05,.62,.12,46],[DUR,.4,6.8,1.7,.05,.62,.12,46]];
 return t=>{const q=path(cam,t);K.cam(q.slice(0,3),q.slice(3,6),q[6]);st.up(t);K.hud('','',0);K.note('',0);s1.up(t);s2.up(t);
  const push=sm(L(2)+.5,L(2)+2.3,t),u=t-t0,a=AM*push;
  // 울타리가 추를 밀고 나갔다가, 놓는 순간 뒤로 툭 눕는다
  const lie=clamp((u+.12)/.36);G.fence(push>0?a-BR-.03:mix(-.9,-BR-.03,sm(L(2)-.9,L(2)+.45,t)),u>-.12?lie*lie:1-sm(L(2)-1.3,L(2)-.5,t));
  G.set(k=>u>0?ang(k,u):Math.asin(a/LEN[k]));
  G.b.forEach((b,k)=>{const s=back(E+k*.27,E+.5+k*.27,t);b.v.visible=s>.02;b.v.scale.set(1,Math.max(.02,s),1);b.b.scale.setScalar(1+.16*puls(k,u));b.m.emissiveIntensity=.12+.7*puls(k,u)+.5*(t>E+k*.27?Math.exp(-(t-E-k*.27)/.3):0)*(u<0?1:0)})}}
export const cues=(L,X,DUR)=>{const t0=X(2)+.1,o=[[0,'wind',.04,DUR,420,1.5,1.5]];for(let i=0;i*1.98<L(1);i++)o.push([.6+i*1.98,'whoosh',.05,1.2,200,700]);for(let k=0;k<N;k++)o.push([L(1)+.55+k*.27,'bell',.12,TONE[k],1.1]);o.push([L(2)+.4,'thud',.12,110,.25],[t0+.22,'thud',.3,80,.5],[t0-.02,'pop',.2,240]);return o.concat(bells(-.01,DUR-t0,t0,.34,[[L(3),X(3)]]))};
