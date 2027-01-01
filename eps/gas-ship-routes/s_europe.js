import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
const show=(o,k,s=1)=>{o.visible=k>.01;o.scale.setScalar(s*Math.max(.01,k))};
// ── 눈 내리는 유럽 도시
const city=K.grp(0,0,0);
K.cyl(330,330,1,0xaab8d0,0,-1,0,city,48);
const win=[0,1,2].map(()=>K.tex(128,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<4;i++){x.fillStyle=R()<.7?['#ffd070','#ffe3a0','#ffb95a'][R()*3|0]:'#141c30';x.fillRect(i*31+10,j*31+8,17,21);x.fillStyle='#000';x.fillRect(i*31+18,j*31+8,2,21)}}));
const tri=new T.Shape([new T.Vector2(-.5,0),new T.Vector2(.5,0),new T.Vector2(0,1)]);
const roofG=new T.ExtrudeGeometry(tri,{depth:1,bevelEnabled:false});roofG.translate(0,0,-.5);
const snowM=K.std(0xeef3ff,.9,{emissive:0x39486a,emissiveIntensity:.35});
const bld=(x,z,w,h,i)=>{const col=[0x9a5a4a,0xb8945e,0x5f7590,0x7d8a70,0xa86d74][i%5];
  K.box(w,h,8,new T.MeshStandardMaterial({color:col,roughness:.9,emissive:0xffffff,emissiveMap:win[i%3],emissiveIntensity:1}),x,0,z,city);
  const r=K.add(roofG,snowM,x,h,z,city);r.scale.set(w+.8,3+R()*3,8.6);K.box(1,3,1,0x6b4038,x+w*.25,h+.8,z,city)};
let n=0;for(const z of[-24,-42,-62,-84])for(let x=-80;x<=80;x+=9.4){if(Math.abs(x)<8&&z<-40)continue;bld(x+R()*2,z+R()*3,8.2,8+R()*8+(-z-24)*.12,n++)}
for(const s of[-1,1])for(let j=0;j<3;j++)bld(s*(27+j*3),-11+j*10,9,8+R()*5,n++);
// 시계탑
K.box(9,30,9,K.std(0xc9a474,.8,{emissive:0x6a4a20,emissiveIntensity:.6}),0,0,-52,city);
K.add(new T.ConeGeometry(7,13,4),snowM,0,36.5,-52,city).rotation.y=Math.PI/4;
K.add(new T.CircleGeometry(3.2,32),new T.MeshBasicMaterial({color:0xfff0c4}),0,25,-47.4,city);
const hand=[2.6,1.8].map(l=>{const g=K.grp(0,25,-47.3,city);K.box(.28,l,.1,0x222a38,0,0,0,g);return g});
K.glow(0xffd27a,14,0,25,-46,city,.6);
for(let i=0;i<12;i++){const x=-27.5+i*5,z=i%2?-15:-18;K.cyl(.12,.16,4.6,0x252d40,x,0,z,city,8);K.add(new T.SphereGeometry(.45,10,8),new T.MeshBasicMaterial({color:0xffe0a0}),x,4.9,z,city);K.glow(0xffb860,5,x,4.9,z,city,.7)}
K.pine(20,i=>[(i%2?1:-1)*(19+R()*5),-16+R()*30,3+R()*3,0],0x35685c,city);
const tram=K.grp(0,0,6,city);
for(let j=0;j<2;j++){const g=K.grp(j*11.4,0,0,tram);K.box(11,3.6,3,K.std(0xc4392f,.5,{emissive:0x501410,emissiveIntensity:.6}),0,.7,0,g);K.box(11.3,.5,3.2,snowM,0,4.3,0,g);for(let i=0;i<6;i++)K.box(1.3,1.5,3.06,new T.MeshBasicMaterial({color:0xffe6ad}),-4.3+i*1.72,2.2,0,g);for(const x of[-3.8,3.8])K.box(1.8,.8,2.6,0x1b2030,x,0,0,g)}
K.glow(0xffe8b0,6,17,1.8,0,tram,.9);
const lp=new T.PointLight(0xffc080,500,80,1.7);lp.position.set(0,16,14);city.add(lp);
const smk=[0,1,2,3].map(()=>K.smoke(8,{color:0xbac4d8}));
const snow=K.fall(1400,[90,45,80],new T.SphereGeometry(.13,5,4),new T.MeshBasicMaterial({color:0xffffff}));
// ── 둥근 가스 창고
const tank=K.grp(0,0,2,city),RR=9,CY=11.5;
const liqM=new T.MeshStandardMaterial({color:0x39c6ff,emissive:0x1183d0,emissiveIntensity:.9});
const slices=[...Array(36)].map((_,i)=>{const y=-RR+(i+.5)*RR/18,r=Math.sqrt(RR*RR-y*y)*.96;return K.cyl(r,r,RR/18+.02,liqM,0,CY+y-RR/36,0,tank,36)});
const top=K.add(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color:0xbdf0ff}),0,0,0,tank);top.rotation.x=-Math.PI/2;
const glass=K.add(new T.SphereGeometry(RR,40,28),new T.MeshStandardMaterial({color:0xdcecff,transparent:true,opacity:.16,depthWrite:false,roughness:.1}),0,CY,0,tank);glass.castShadow=false;
const steel=K.std(0xe8eef8,.4,{emissive:0x3a4660,emissiveIntensity:.6});
for(let i=0;i<4;i++)K.add(new T.TorusGeometry(RR+.05,.09,6,64),steel,0,CY,0,tank).rotation.y=i*Math.PI/4;
const half=K.add(new T.TorusGeometry(RR+.3,.3,8,72),new T.MeshBasicMaterial({color:0xffd23a}),0,CY,0,tank);half.rotation.x=Math.PI/2;
for(let i=0;i<8;i++){const a=i*Math.PI/4+.39;K.cyl(.35,.45,CY-3,steel,Math.cos(a)*7.6,0,Math.sin(a)*7.6,tank,8)}
K.glow(0x5ac8ff,30,0,CY-3,-3,tank,.35);
// ── 장터
const mk=K.grp(0,0,0);
K.cyl(200,200,1,0xb89a78,0,-1,0,mk,48);
for(let i=0;i<11;i++){const x=-35+i*7,g=K.grp(x,0,-15-(i%2)*2,mk);K.box(5,1.3,2.6,0x8a5a34,0,0,0,g);for(const q of[-2.5,2.5])K.cyl(.12,.12,4,0x5a3a24,q,0,0,g,8);for(let j=0;j<6;j++)K.box(.98,.3,3.6,j%2?0xfff1dc:[0xd8452f,0x2d6fc4,0x2a8f5a][i%3],-2.45+j*.98,4,0,g);for(let j=0;j<8;j++)K.add(new T.SphereGeometry(.42,10,8),K.std([0xe85a2c,0xf0b428,0x6aa83c][(i+j)%3],.7),-2+j*.57,1.7,.4,g);K.glow(0xffc870,3,0,3.4,.5,g,.6)}
for(let i=0;i<8;i++){const x=-42+i*12,h=7+i%3*2;K.box(10,h,7,[0xd9b98c,0xc98f72,0xa9b8a0][i%3],x,0,-28,mk);K.add(roofG,K.std(0x8a4a3a,.8),x,h,-28,mk).scale.set(11,3.5,7.6)}
K.box(11,.9,5,0x9a6a3c,0,0,-1.2,mk);
// 배추: 길쭉한 몸통, 흰 밑동, 벌어진 주름 겉잎
const cabG=new T.BufferGeometry();
{const pos=[],cl=[],ix=[],white=new T.Color(0xfffbe6),pale=new T.Color(0xcbe57a),deep=new T.Color(0x4f9a2c),q=new T.Color();
const pr=[[0,.22],[.08,.46],[.3,.6],[.65,.54],[.88,.4],[1,.04]];
const rad=v=>{let i=1;while(i<pr.length-1&&pr[i][0]<v)i++;return mix(pr[i-1][1],pr[i][1],clamp((v-pr[i-1][0])/(pr[i][0]-pr[i-1][0]),0,1))};
const surf=(nu,nv,fn)=>{const b=pos.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const[a,r,y]=fn(i/nu,j/nv);pos.push(Math.cos(a)*r,y-1.15,Math.sin(a)*r);cl.push(q.r,q.g,q.b)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=b+j*(nu+1)+i;ix.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2)}};
surf(48,18,(u,v)=>{const a=u*Math.PI*2;q.copy(white).lerp(pale,sm(.35,.8,v));if(Math.cos(a*9)>.6)q.lerp(white,.5*(1-v));return[a,rad(v)*(1+.04*Math.cos(a*9))+(v>.7?.07*Math.sin(a*7+v*24)*(1-v)*3:0),v*2.3]});
for(let n=0;n<5;n++){const h=1.75+(n%3)*.22;surf(16,18,(u,v)=>{const s=u*2-1,e=Math.abs(s),a=n*Math.PI*.4+s*.78*Math.sqrt(1-v*v*v*.8);
  const rib=e<.34*(1-v*.75);q.copy(white).lerp(pale,sm(.2,.6,v+e*.25)).lerp(deep,sm(.5,.95,v+e*.2));if(rib)q.lerp(white,.85*(1-v*.5));
  return[a,rad(Math.min(v*.8,.68))*1.09+.02*n+.3*Math.pow(Math.max(0,v-.6)/.4,2)+.09*Math.sin(v*26+n)*e*v+(rib?.04:0),v*h+.09*Math.sin(s*11+n)*v*v]})}
cabG.setIndex(ix);cabG.setAttribute('position',new T.Float32BufferAttribute(pos,3));cabG.setAttribute('color',new T.Float32BufferAttribute(cl,3));cabG.computeVertexNormals();cabG.rotateZ(-Math.PI/2)}
const cabM=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:T.DoubleSide,emissive:0x1c2410});
const stack=(layers,x0,y0,z0,par)=>{const p=[];layers.forEach(([a,b,h])=>{for(let i=0;i<a;i++)for(let j=0;j<b;j++)p.push([x0+(i-(a-1)/2)*2.5,y0+h*1.05,z0+(j-(b-1)/2)*1.35,(R()-.5)*.25,R()*6])});
  K.inst(cabG,cabM,p.length,(o,c,i)=>{const v=p[i];o.position.set(v[0],v[1],v[2]);o.rotation.set(v[4],-.3+v[3],.08,'YXZ');c.setRGB(1,1,1)},par)};
stack([[4,2,0],[3,1,1]],0,1.6,-1.2,mk);
// 배추를 싣고 온 파란 트럭
const tr=K.grp(1,0,-8,mk),blueM=K.std(0x2d6fc4,.5,{emissive:0x0c2a55,emissiveIntensity:.5});
K.box(9,.5,4.4,blueM,0,1.4,0,tr);K.box(9,.7,.25,blueM,0,1.9,-2.1,tr);K.box(9,.35,.25,blueM,0,1.9,2.1,tr);K.box(.25,.9,4.4,blueM,-4.4,1.9,0,tr);
K.box(3,3.8,4.4,blueM,6.2,1.1,0,tr);K.box(2.2,1.4,4.5,K.std(0xcdeeff,.2,{emissive:0x45606a}),6.5,3.1,0,tr);
for(const x of[-2.8,6])for(const z of[-2,2]){const g=new T.CylinderGeometry(1,1,.7,20);g.rotateX(Math.PI/2);K.add(g,K.std(0x20242c,.9),x,1,z,tr);const h=new T.CylinderGeometry(.45,.45,.74,14);h.rotateX(Math.PI/2);K.add(h,K.std(0xdde2ea,.4),x,1,z,tr)}
stack([[3,3,0],[3,2,1],[2,1,2]],-.4,2.55,0,tr);
const dd=[[0xe0567a,-6.8,3.4,0],[0x8a6ab8,7.8,.5,-9],[0xe0a21c,-9.2,.2,-9],[0x2a9a8a,8,3.8,2.4],[0x2f62d8,4.6,4.8,3.8]];
const dolls=dd.map(([c,x,z],i)=>{const g=K.doll({color:c,hat:i==4,k:i==4?2.4:2});mk.add(g);return g});
// 금화
const stool=K.grp(-4.2,0,5,mk);K.box(2,1,2,0x7a4e2c,0,0,0,stool);
const coinM=K.std(0xffcc33,.3,{metalness:.5,emissive:0x8a5a00,emissiveIntensity:.6});
const coins=[...Array(4)].map(()=>{const g=K.grp(0,0,0,stool);K.cyl(.72,.72,.25,coinM,0,0,0,g,28);K.cyl(.5,.5,.03,0xffe27a,0,.25,0,g,24);return g});
const cg=K.glow(0xffd860,5,0,2.5,.3,stool,0);
// ── 지도
const M=K.map({lon:[-105,140],lat:[-10,78],w:245,sea:'#2f6f9f',hl:{'Russia':'#e58a74','France':'#5fc29a','Germany':'#5fc29a','Belgium':'#5fc29a','Netherlands':'#5fc29a','Italy':'#5fc29a','Spain':'#5fc29a','Poland':'#5fc29a','Turkey':'#f0b84a','China':'#e8cf7a','South Korea':'#ff5a3c','United States of America':'#86aee8','Qatar':'#ffd23a'}});
const at=(a,o,h=0)=>M.at(a,o,h);
const poly=ll=>{const p=ll.map(([a,o])=>at(a,o,0)),d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][2]-p[i-1][2]));const len=d[d.length-1];
  return{len,pt(s){s=clamp(s,0,len);let i=1;while(i<p.length-1&&d[i]<s)i++;const k=(s-d[i-1])/(d[i]-d[i-1]||1);return[0,1,2].map(j=>mix(p[i-1][j],p[i][j],k))}}};
const route=(ll,color,w)=>K.route(ll.map(([a,o])=>at(a,o,.7)),{color,w});
// 마지막까지 남은 러시아 뱃길
const lastLL=[[72,73],[74,50],[72,25],[66,5],[59,2],[51.5,3]];
const lastDim=route(lastLL,0x56606e,.5),last=route(lastLL,0xff6a3a,1.2),lastP=poly(lastLL);
const dead=[route([[62,55],[55,37],[52,22],[52,12]],0x66707c,.5),route([[55,45],[49,32],[48,20],[47,12]],0x66707c,.5)];
const rA=[[72,73],[74,50],[72,25],[66,5],[59,2]],rOld=route([[59,2],[51.5,3]],0xff9a70,.6);
const west=[[59,2],[60,-8],[50,-13],[38,-12],[35.8,-6],[38,7],[34,18]];
const toT=[...west,[35,26],[36.5,29]],toA=[...west,[32,31],[28,33.5],[13,43],[12,55],[6,78],[5,96],[2,103],[10,110],[24,120],[32,124]];
const pT=poly([...rA,...toT.slice(1)]),pA=poly([...rA,...toA.slice(1)]),aLen=poly(rA).len;
const newR=[route(toA,0xff6a3a,.9),route(toT,0xffb03a,.9)];
const uA=[[27,-90],[24,-80],[30,-68],[33,-48]],uOldR=route([[33,-48],[14,-28],[-8,-10]],0x9ac4ff,.6);
const uB=[[33,-48],[43,-32],[49,-18],[49.7,-6],[50.5,0]],uNew=route(uB,0x4ab8ff,1),uP=poly([...uA,...uB.slice(1)]),uLen=poly(uA).len;
const mkShip=c=>{const g=K.ship({kind:'tanker',len:56,color:c});g.wake.visible=false;return g};
const red=[0,1,2,3].map(()=>mkShip(0xd8342a)),blue=[0,1,2,3].map(()=>mkShip(0x1f5fd0));
const place=(g,P,s,t,sc)=>{const a=P.pt(s),b=P.pt(Math.min(P.len,s+1.5)),c=P.pt(Math.max(0,s-1.5));g.position.set(a[0],a[1]+.5+.15*Math.sin(t*2+s),a[2]);g.rotation.y=Math.atan2(-(b[2]-c[2]),b[0]-c[0]);g.scale.setScalar(sc);g.visible=true};
const cal=K.sign('2027년 1월 1일',30,7,'#ffffff','#c0392b',256);S.add(cal);cal.position.set(...at(44,33,9));cal.rotation.x=-.7;
const gate=K.grp(...at(54,2,1));for(let i=0;i<6;i++)K.box(2,1.6,1.6,i%2?0xffffff:0xe0342a,-5+i*2,1.4,0,gate);for(const x of[-6,6])K.cyl(.6,.8,4.5,0xe0342a,x,0,0,gate,12);
// 끊긴 길
const stubA=route([[25.6,51.8],[26.8,53.2],[26.3,55.2]],0xffd23a,.5),stubB=route([[25.2,57.8],[22.5,62],[14,68],[8,77]],0x8a96a6,.4);
const hz=K.glow(0xffe680,7,...at(26,56.6,1.5),S,0);
const view=(tm,la,lo,d)=>{const p=at(la,lo,0);return[tm,p[0],d*.78,p[2]+d*.62,p[0],0,p[2]]};
const cm1=[view(L(1)-.4,54,30,130),view(L(1)+4,56,22,92),view(L(1)+7,53,8,68),view(L(2),52,6,62)];
const tw=L(5)+7.2,tu=L(5)+10.2;
const cm2=[view(L(5)-.4,40,-8,140),view(L(5)+5,30,6,165),view(tw+1,28,12,172),view(X(5),24,18,174),view(L(6)+2.4,23,57,62),view(DUR,23,56.5,36)];
const c0=[[0,-22,34,26,0,20,-45],[2.8,-18,12,38,2,9,-20],[L(1),16,11,42,-2,10,-30]];
const c2=[[L(2)-.4,-20,12,42,0,9,0],[L(2)+3,-6,14,43,0,9.5,0],[L(3),14,17,38,0,9.5,0]];
const c3=[[L(3)-.4,-6,11,21,0,2,.5],[L(3)+4,3,9.5,19.5,.3,2,1],[L(4)-.4,3,9,19,0,2,1.5],[L(4)+1.2,-7.5,6.5,16,-4.2,1.8,4],[L(5),-2.5,5.2,14.5,-4.5,1.8,4.5]];
const lb=(id,txt,p,a)=>K.lab(id,txt,p[0],p[1],p[2],a);
return t=>{
  const s0=t<L(1)-.4,m1=!s0&&t<L(2)-.4,s2=t>=L(2)-.4&&t<L(3)-.4,s3=t>=L(3)-.4&&t<L(5)-.4,m2=t>=L(5)-.4,isMap=m1||m2;
  const c=path(s0?c0:m1?cm1:s2?c2:s3?c3:cm2,t);K.cam(c.slice(0,3),c.slice(3,6),44);
  if(isMap)K.env('day','day',0,300,900,90);else if(s3)K.env('gold','gold',0,70,300,30);else K.env('night','night',0,80,330,55);
  K.hud('','',0);K.note(s2?'작년 12월 중순':'',s2?1:0);
  city.visible=s0||s2;mk.visible=s3;M.visible=isMap;
  snow(t,.09,0,0,0,s0||s2?1:0);
  smk.forEach((f,i)=>f(t+i*2,[-28,-9,19,38][i],19,-25,{rise:11,size:3.5,wind:4,a:s0||s2?.6:0}));
  hand[0].rotation.z=-t*1.2;hand[1].rotation.z=-t*.1-1;
  tram.visible=s0;tram.position.x=-30+t*6;
  // 창고
  const up=s2?back(L(2)-.2,L(2)+1.1,t):0;tank.visible=s2&&up>.08;tank.scale.set(1,Math.max(.01,up),1);
  const f=.57*sm(L(2)+1.2,L(2)+4.8,t),lv=-RR+2*RR*f;
  slices.forEach((q,i)=>q.visible=-RR+(i+1)*RR/18<=lv+.2);
  top.visible=f>.02;top.position.y=CY+lv+.08*Math.sin(t*3);top.scale.setScalar(Math.max(.01,Math.sqrt(Math.max(0,RR*RR-lv*lv))*.96));
  half.scale.setScalar(1+.015*Math.sin(t*4));
  lb('h','절반',[-9.6,CY,2],s2?sm(L(2)+2,L(2)+2.5,t):0);
  lb('o','절반 조금 넘게',[3,CY+lv+2.4,11],s2?sm(L(2)+4.8,L(2)+5.3,t):0);
  // 장터
  tr.position.x=mix(-30,1,sm(L(3)-.5,L(3)+1.2,t));
  dolls.forEach((g,i)=>{const[,x,z,d]=dd[i],a=d<0?-9:L(3)+d,k=sm(a,a+1.8,t),px=mix(x+(x<0?-10:12),x,k);g.position.set(px,Math.abs(Math.sin(t*9))*.5*(k>0&&k<1?1:0)+(i==0&&t>L(4)+2.7&&t<L(4)+3.8?Math.abs(Math.sin((t-L(4))*8))*.3:0),z);g.visible=k>0;g.rotation.y=Math.atan2(z+1.5,-px)});
  coins.forEach((g,i)=>{const a=L(4)+2.2,k=i<3?1:sm(a,a+.55,t),u=Math.max(0,t-a-.55);g.visible=i<3||t>a;g.position.set(0,1+i*.28+(i<3?0:3*(1-k*k)+.35*Math.abs(Math.sin(u*9))*Math.exp(-u*4)),0)});
  cg.material.opacity=.8*sm(L(4)+2.6,L(4)+2.9,t)*(1-.5*sm(L(4)+3.2,L(4)+4.5,t));
  const a3=s3&&t<L(4)-.4;
  lb('k','우리나라',[Math.max(-8.4,dolls[0].position.x),5,3.4],a3?sm(L(3)+1.3,L(3)+1.6,t):0);
  lb('n','사겠다는 집 하나 더',[4.6,6,4.8],a3?sm(L(3)+4.8,L(3)+5.3,t):0);
  lb('p','한 닢 더',[-4.2,3.6,5],s3&&!a3?sm(L(4)+2.8,L(4)+3.2,t):0);
  // 지도 1: 마지막 길이 꺼진다
  const off=sm(L(1)+5.8,L(1)+8.2,t);
  lastDim.set(m1?1:0);last.set(m1?sm(L(1)-.4,L(1)+1.8,t)*(1-off):0);
  dead.forEach(r=>r.set(m1?1:0));
  show(cal,m1?back(L(1)+1,L(1)+1.7,t):0);
  show(gate,m1?back(L(1)+6.6,L(1)+7.3,t):0);
  // 지도 2: 뱃머리를 돌린다
  const gone=sm(X(5),L(6),t),live=m2&&t<L(6)+.6;
  rOld.set(m2?1-sm(tw,tw+1,t):0);uOldR.set(m2?1-sm(tu,tu+1,t):0);
  newR.forEach(r=>r.set(m2?sm(tw,tw+3.5,t)*(1-gone):0));uNew.set(m2?sm(tu,tu+2,t)*(1-gone):0);
  red.forEach((g,i)=>{g.visible=false;
    if(m1&&i<2){const s=mix(14+i*20,lastP.len*.74-i*20,sm(L(1)-.4,L(1)+7,t));place(g,lastP,s,t,.22*Math.max(.05,1-sm(L(1)+7.6,L(1)+9,t)))}
    if(live){const P=i<2?pA:pT,sp=aLen-i*13,end=i<2?P.len-i*16:P.len-(i-2)*14;let s=sp-9*(1-sm(L(5),tw,t));s=mix(s,end,sm(tw+i*.2,tw+6,t));place(g,P,s,t,.2)}});
  blue.forEach((g,i)=>{g.visible=false;if(live){const sp=uLen-i*12;let s=sp-7*(1-sm(L(5),tu,t));s=mix(s,uP.len-i*13,sm(tu+i*.15,tu+4,t));place(g,uP,s,t,.2)}});
  const b1=m2&&t<tw,b2=m2&&t>=tw&&t<X(5);
  lb('r','러시아 배',at(66,30,8),b1?sm(L(5)+.5,L(5)+1,t):0);
  lb('u','미국 배',at(40,-62,6),b1?sm(L(5)+.8,L(5)+1.3,t):0);
  lb('i','이론으로는',at(18,15,6),b1?sm(L(5)+5.6,L(5)+6,t):0);
  lb('a','아시아로',at(16,108,6),b2?sm(tw+2.5,tw+3,t):0);
  lb('tk','튀르키예로',at(42,38,7),b2?sm(tw+1.6,tw+2.1,t):0);
  lb('eu','유럽으로',at(55,-28,6),b2?sm(tu+1.2,tu+1.7,t):0);
  // 끊긴 자리
  const e=m2?sm(X(5),L(6)+1,t):0;stubA.set(e);stubB.set(m2?sm(L(6)+.5,L(6)+2,t):0);
  hz.visible=m2;hz.material.opacity=e*(.55+.45*Math.sin(t*5));hz.scale.setScalar(5+2*Math.sin(t*5));
  lb('hz','호르무즈',at(28.5,56.6,2),m2?sm(L(6)+1.8,L(6)+2.4,t):0);
}}
export const cues=(L,X,DUR)=>[[0,'wind',.08,L(1),400,.8,.8],[.2,'bell',.18,392,2],[1.6,'bell',.14,392,2],[L(1)-.4,'whoosh',.2,.8,300,1500],[L(1)+1,'pop',.25,420],[L(1)+5.9,'sad',.14],[L(1)+6.8,'thud',.25,80,.4],
[L(2)-.3,'whoosh',.18,.8,200,1200],[L(2)+1.2,'rise',.1,3.4,200,520],[L(2)+4.8,'bell',.14,660,1],
[L(3)+.7,'pop',.2,360],[L(3)+2,'pop',.2,420],[L(3)+3.6,'pop',.3,520],[L(4)+2.75,'coin',.35],[L(4)+3,'bell',.1,880,.8],
[L(5)-.3,'whoosh',.18,.8,300,1500],[L(5)+7.2,'horn',.18,110,1.2],[L(5)+10.2,'horn',.16,140,1.2],[X(5),'whoosh',.18,1.8,200,900],[L(6)+1,'beep',.1,720],[L(6)+2.3,'beep',.1,720],[L(6)+3.6,'beep',.1,720]];
