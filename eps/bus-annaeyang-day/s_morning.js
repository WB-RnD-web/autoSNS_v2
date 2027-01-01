import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
const st=K.stage('city',{sky:[[0,'gold'],[L(2),'day',12]],open:60,cars:false});
const std=(c,o={})=>K.std(c,.7,{emissive:c,emissiveIntensity:.18,...o});
// 인도와 옛 가게들
K.box(150,.12,6,std(0xb9aa98),15,0,5.2);
for(let i=0;i<60;i++){const s=K.add(new T.SphereGeometry(.3+R()*.5,8,6),std(0xf4f6fa),-45+R()*120,.1,7.2+R()*.9);s.scale.y=.3}
const names=['국밥','다방','이발','약국','양복점','분식','사진관','철물','만화','쌀집'];
for(let i=0;i<17;i++){const x=-52+i*8.6,h=5+R()*4;K.box(8,h,5,std([0xc98f6b,0xd8c7a0,0x9fb3a8,0xb9786a,0xd9b06a][i%5]),x,0,-13);K.box(8.4,.4,5.6,std(0x5a4a44),x,h,-13);K.box(8.2,.5,5.4,std(0xf4f6fa),x,h+.4,-13);
 const q=K.sign(names[i%10],5,1.2,['#b8402f','#24588a','#2f7a50','#8a5a20'][i%4],'#fff',128);q.position.set(x,3.6,-10.4);S.add(q);
 for(let j=-1;j<2;j++){K.box(1.8,2.2,.1,std(0x6b4a36),x+j*2.4,0,-10.45);K.box(1.5,1.3,.12,std(0xffe3a8,{emissiveIntensity:.6}),x+j*2.4,.7,-10.42);if(h>6)K.box(1.5,1.2,.12,std(0x6d8aa6),x+j*2.4,4.6,-10.45)}}
// 정류장 표지
K.cyl(.09,.09,3.4,0x555a66,-11.8,0,2.5,S,8);{const q=K.sign('정류장',1.9,.8,'#f2c230','#222',128);q.position.set(-11.8,3.6,2.5);S.add(q)}
// 모퉁이 건물
K.box(8,5,2,std(0xb0685a),30,0,6);K.box(8.5,.4,2.5,std(0xf4f6fa),30,5,6);
for(let i=0;i<3;i++){const x=27.5+i*2.5;K.box(1.9,2.4,.08,std(0x6b3f36),x,.6,7.02);K.box(1.5,2,.1,std(0xffe6b0,{emissiveIntensity:.4}),x,.8,7.05);K.box(.1,2,.12,std(0x6b3f36),x,.8,7.07)}
{const q=K.sign('모퉁이 다방',6,1.2,'#2f5a48','#fff',128);q.position.set(30,4.1,7.12);S.add(q)}
// 버스
const bus=K.grp(0,0,0),green=0x2f8f62,cream=0xf3e7c0;
const side=[],sm_=c=>{const m=std(c,{transparent:true});side.push(m);return m};
const gm=sm_(green),cm=sm_(cream),rm=sm_(0xd9483a);
K.box(12,.2,2.9,std(0x6b5646),0,.6,0,bus);
for(const[a,b] of[[-6,1.4],[3.6,6]]){K.box(b-a,1.2,.12,gm,(a+b)/2,.7,1.45,bus);K.box(b-a,.18,.15,rm,(a+b)/2,1.72,1.46,bus)}
for(const x of[-5.9,-4.45,-3,-1.55,-.1,1.35,3.65,4.8,5.9])K.box(.14,1.3,.14,cm,x,1.9,1.43,bus);
K.box(12,.45,.14,cm,0,3.15,1.43,bus);
K.rbox(12.2,.35,3.1,.15,std(cream),0,3.6,0,bus);
K.box(12,1.25,.12,std(green),0,.7,-1.45,bus);K.box(12,.45,.12,std(cream),0,3.15,-1.45,bus);
for(let i=0;i<9;i++)K.box(.14,1.3,.12,std(cream),-5.9+i*1.475,1.9,-1.45,bus);
for(const x of[-5.95,5.95]){K.box(.14,1.3,2.9,std(green),x,.7,0,bus);K.box(.14,.4,2.9,std(cream),x,3.2,0,bus);for(const z of[-1.38,0,1.38])K.box(.16,1.3,.14,std(cream),x,1.9,z,bus)}
for(const z of[-.9,.9]){K.add(new T.SphereGeometry(.2,10,8),std(0xfff2b0,{emissiveIntensity:1}),6.03,1.25,z,bus)}
K.box(2,.15,.5,std(0x444048),2.5,.4,1.45,bus);
for(const x of[1.45,3.55])K.cyl(.06,.06,2.1,std(0xffd23a,{emissiveIntensity:.5}),x,.9,1.55,bus,8);
const wheels=[];for(const x of[-4,4.8])for(const z of[-1.4,1.45]){const w=K.grp(x,.65,z,bus);K.add(new T.CylinderGeometry(.65,.65,.4,20).rotateX(Math.PI/2),K.std(0x23232a,.9),0,0,0,w);K.add(new T.BoxGeometry(.6,.14,.44),std(0xcfd3d8),0,0,0,w);wheels.push(w)}
const door=K.grp(0,0,0,bus);for(const x of[2,3]){K.box(.96,1.3,.12,std(green),x,.6,1.55,door);K.box(.96,.18,.14,std(0xd9483a),x,1.72,1.57,door);K.box(.96,1.25,.08,std(0x4f7fa6),x,1.9,1.55,door);K.box(.1,.6,.1,std(0xffd23a,{emissiveIntensity:.8}),x+(x<2.5?.3:-.3),1.5,1.66,door);K.box(.08,2.6,.16,std(cream),x-.48,.6,1.55,door);K.box(.08,2.6,.16,std(cream),x+.48,.6,1.55,door);K.box(.96,.12,.16,std(cream),x,3.1,1.55,door)}
// 닫힌 문을 알려 주는 노란 테두리
const fm=new T.MeshBasicMaterial({color:0xffe13a}),frame=K.grp(2.5,0,1.72,bus);
for(const x of[-1.08,1.08])K.box(.13,2.8,.08,fm,x,.5,0,frame);for(const y of[.45,3.27])K.box(2.29,.13,.08,fm,0,y,0,frame);
// 승객 51명 (48~50은 마지막 세 사람)
const N=51,pal=[0x8a5a44,0x5b6b7a,0xa8483c,0x6d7f4a,0x4a4a55,0xb58a4a,0x7a5a86,0x3f6f70];
const col=i=>i>=48?[0xe8412f,0xf2b21c,0xa044c0][i-48]:pal[(i*3+(i/7|0))%8];
const mk=(g,m,n,f)=>{const q=K.inst(g,m,n,(o,c,i)=>{c.set(f(i))});q.frustumCulled=false;return q};
const body=mk(new T.CylinderGeometry(.17,.31,1.1,10).translate(0,.55,0),K.std(0xffffff,.7,{emissive:0x222222}),N,col);
const head=mk(new T.SphereGeometry(.25,12,10).translate(0,1.34,0),K.std(0xffffff,.6,{emissive:0x3a2414}),N,()=>0xe8bd8a);
const bag=mk(new T.BoxGeometry(.42,.34,.22),std(0xffffff),N,i=>[0x6b3f24,0x2b2b33][i%2]);
const bun=mk(new T.SphereGeometry(.3,10,8),std(0xffffff),N,i=>[0xe56a8a,0x3f9fc0,0xe0892a][i%3]);
const puff=K.inst(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}),N,()=>{});puff.frustumCulled=false;
const o=new T.Object3D(),put=(q,i,x,y,z,s=1,sy=s)=>{o.position.set(x,y,z);o.scale.set(s,sy,s);o.updateMatrix();q.setMatrixAt(i,o.matrix)};
const P=[...Array(8)].map((_,j)=>L(3)+.6+j*.78),Q=[0,1,2].map(k=>L(4)+3+k*.95);
const last=[[-.1,4.3],[1.3,5],[-1.5,5.1]],wait=[[9.6,3],[10.6,3.8],[9,4.2]];
// 안내양
const navy=0x24386e,her=K.doll({color:navy,hat:0x182650,k:1});
const am=std(navy,{emissiveIntensity:.4}),arm=[0,1].map(()=>({a:K.add(new T.CylinderGeometry(.09,.09,1,8),am,0,0,0,S),h:K.add(new T.SphereGeometry(.13,10,8),std(0xe8bd8a),0,0,0,S)}));
const up=new T.Vector3(0,1,0),A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3();
const limb=(q,a,b)=>{D.subVectors(b,a);const l=D.length();q.a.position.copy(a).addScaledVector(D,.5);q.a.scale.set(1,l,1);q.a.quaternion.setFromUnitVectors(up,D.normalize());q.h.position.copy(b)};
const taps=[L(5)+5.1,L(5)+5.75];
const rings=[...Array(4)].map(()=>K.add(new T.TorusGeometry(1,.07,8,40),new T.MeshBasicMaterial({color:0xfff2a0,transparent:true,depthWrite:false}),0,0,0,S));
const lin=(p,t)=>{if(t<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(t<p[i][0])return mix(p[i-1][1],p[i][1],(t-p[i-1][0])/(p[i][0]-p[i-1][0]));return p[p.length-1][1]};
const go=[[L(6),0],[L(6)+1.2,1.2],[L(6)+2.4,4.5],[X(6),11],[L(7)-.4,27.5],[L(7)+.8,40],[L(7)+3.5,45],[DUR,58]];
const cam=[[0,-8,2.5,10.5,-1,1.1,4],[X(0),5,8,19,-3,1.2,2],[L(1)+1,-7,5,16,0,1.6,1],[X(1),9,4.5,13,1.5,1.7,1],[L(2)+1.3,-1.2,3,10,-1.4,1.8,0],[X(2),-3.6,2.8,8.8,-2.6,1.8,0],[L(3)+1,7,3.8,10.5,1.5,1.6,1],[X(3),-1,5,12.5,-.5,1.7,0],[L(4)+1.3,-1.4,2.7,10.6,0,1.2,4],[L(4)+4.5,-.5,3.3,11,2,1.5,2],[L(5)+1,4,2.8,10,2.6,1.8,1],[L(5)+5.2,6.5,2.6,10,3.2,1.8,1],[L(6),8,4,16,3,1.8,0],[X(6),21,4.5,23,21,1.9,0],[L(7)-.4,31,4,20,31,1.9,0],[L(7)+.9,43.6,2.7,10.8,42.6,2,1],[L(7)+3.5,48.6,2.7,10.5,47.5,2,1],[DUR,62,3,12,60.3,1.9,1]];
return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('아침 7시 반','',1);K.note('',0);
 const arr=clamp((t-(L(1)-.8))/2.3,0,1),bx=t<L(6)?-55*Math.pow(1-arr,2):lin(go,t);
 let shake=0;Q.forEach(q=>{const u=t-q-.8;if(u>0&&u<.8)shake+=Math.sin(u*18)*(1-u/.8)});
 bus.position.set(bx,Math.abs(shake)*.08+(t>L(6)?.03*Math.sin(t*11):0),0);bus.rotation.z=shake*.012;wheels.forEach(w=>w.rotation.z=-bx/.65);
 const xr=sm(L(2),L(2)+1,t)*(1-sm(L(5)-.3,L(5)+.8,t));side.forEach(m=>{m.opacity=1-.9*xr;m.depthWrite=xr<.1});
 const shut=bx>27.5;door.visible=shut;
 frame.visible=shut&&t>L(7)+.6&&(t>L(7)+2.6||Math.sin((t-L(7))*11)>-.3);
 let d=.95;P.forEach(p=>d-=.034*back(p+.3,p+.75,t));
 for(let i=0;i<N;i++){const row=i%4,cl=i/4|0,isL=i>=48;
  const mv=isL?sm(L(4)-.5,L(4)+.8,t):0;
  let ax=isL?mix(wait[i-48][0],last[i-48][0],mv):1.8-(i/3|0)*.72+.15*Math.sin(i*7),az=isL?mix(wait[i-48][1],last[i-48][1],mv):3.4+(i%3)*1.05;
  if(i>=40&&!isL){const k=sm(L(1)+1.5,L(1)+4,t);ax=mix(ax,4.8+(i-40)*.6,k);az=mix(az,2.6+(i%2)*.45,k)}
  const b=isL?Q[i-48]:i<40?L(1)+1.6+i*.11:P[i-40],u=sm(b,b+(isL?1.1:1),t);
  let sx=-5.3+cl*d,sz=[-.95,-.35,.25,.8][row],sy=.75;
  if(isL){sx=[1.95,3.05,2.5][i-48];sz=[1.1,1.1,.95][i-48]}
  else P.forEach(p=>{const q=t-p-.35-(11-cl)*.045;if(q>0&&q<.35)sx-=.22*Math.sin(q/.35*Math.PI)});
  const mz=i>=40&&!isL?1.9:2.3;
  let x,y,z;if(u<.4){const k=u/.4;x=mix(ax,2.5,k);y=.12;z=mix(az,mz,k)}else if(u<.65){const k=(u-.4)/.25;x=2.5;y=mix(.12,.75,k);z=mix(mz,1,k)}else{const k=(u-.65)/.35;x=mix(2.5,sx,k);y=mix(.75,sy,k);z=mix(1,sz,k)}
  if(u>0&&u<1)y+=Math.abs(Math.sin(u*16))*.18;
  if(isL&&u<=0)y+=Math.abs(Math.sin(t*5+i*2))*.25*sm(L(4),L(4)+.5,t);
  if(u>=1){x+=bx;y+=bus.position.y}
  const a=back(-.5+i*.1,-.1+i*.1,t),s=Math.max(.001,isL?1.1*a:a);
  put(body,i,x,y,z,s);put(head,i,x,y,z,s);
  put(bag,i,x+.32,y+.7,z+.15,i%4==1?s:.001);put(bun,i,x,y+1.75*s,z,i%5==3||i==49?s:.001,i%5==3||i==49?s*.75:.001);
  const ph=(t*.65+i*.37)%1,br=u<=0&&a>.9?Math.sin(ph*Math.PI)*(.07+ph*.2):.001;put(puff,i,x+.2+ph*.3,y+1.35+ph*.8,z+.25,br)}
 [body,head,bag,bun,puff].forEach(q=>q.instanceMatrix.needsUpdate=true);
 // 안내양의 자리
 const out=sm(L(1)+.8,L(1)+1.6,t),toD=sm(L(3)-.6,L(3)+.3,t),aside=sm(L(4)-.2,L(4)+.6,t),hold=sm(L(5),L(5)+1,t);
 let hx=mix(mix(4.2,2.45,toD),4.4,aside),hz=mix(mix(2.1,2.9,toD),2.5,aside),hy=.12,push=0;
 P.forEach(p=>{const q=t-p;if(q>0&&q<.7)push=Math.sin(q/.7*Math.PI)});hz-=push*.65;
 hx=mix(hx,2.5,hold);hz=mix(hz,1.8,hold);hy=mix(hy,.55,hold)+Math.sin(hold*Math.PI)*.5;
 hx+=bx;hy+=bus.position.y;
 her.visible=out>.01&&!shut;her.scale.setScalar(Math.max(.01,out));her.position.set(hx,hy,hz);her.rotation.y=mix(-Math.PI/2,Math.PI/2,Math.max(toD*(1-aside),hold));
 let tap=0;taps.forEach(p=>{const q=t-p+.22;if(q>0&&q<.44)tap=Math.sin(q/.44*Math.PI)});
 arm.forEach((q,n)=>{const s=n?1:-1;q.a.visible=q.h.visible=her.visible;A.set(hx+s*.27,hy+1.15,hz);B.set(hx+s*.42,hy+.55,hz+.05);
  const reach=Math.max(push,toD*(1-aside)*.4);B.lerp(D.set(hx+s*.25,hy+1.2,hz-.75),reach);B.lerp(D.set(bx+2.5+s*1.03,1.95+bus.position.y,1.6),hold);
  if(n&&tap>0)B.lerp(D.set(bx+4.35,1.55,1.62),tap);limb(q,A,B)});
 rings.forEach((r,i)=>{const q=t-taps[i>>1]-(i%2)*.18,on=q>0&&q<1.1;r.visible=on;if(on){r.position.set(bx+4.35,1.6,1.8+i*.02);r.scale.setScalar(.2+q*2.2);r.material.opacity=1-q/1.1}});
 K.lab('three','아직 세 사람!',0,3.2,4.6,sm(L(4)+1,L(4)+1.4,t)*(1-sm(Q[0],Q[0]+.4,t)));
 K.lab('go','오라이!',bx+4.6,4.6,1.6,sm(L(5)+6.2,L(5)+6.5,t)*(1-sm(L(6)+.6,L(6)+1,t)));
 K.lab('q','어? 닫혔네',bx+2.5,4.2,1.7,sm(L(7)+1,L(7)+1.4,t))}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,500,.8,1],...[...Array(9)].map((_,i)=>[L(0)+.2+i*.4,'pop',.1,320+i*30]),
[L(1)-.5,'whoosh',.2,1.6,150,700],[L(1)+.7,'horn',.18,160,.7],...[...Array(10)].map((_,i)=>[L(1)+1.8+i*.42,'thud',.1,150,.15]),
[L(2),'whoosh',.14,.8,400,1800],...[...Array(8)].map((_,j)=>[L(3)+.9+j*.78,'thud',.24,100,.25]),
...[0,1,2].map(k=>[L(4)+3.8+k*.95,'pop',.28,260+k*90]),[L(5)+.8,'clang',.12],[L(5)+5.1,'clang',.3],[L(5)+5.75,'clang',.3],
[L(6)+.2,'horn',.2,120,1],[L(6)+.8,'whoosh',.18,2,120,600],[L(7)+.7,'bell',.2,700,1.2],[L(7)+1,'pop',.2,500]];
