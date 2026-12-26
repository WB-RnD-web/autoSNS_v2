import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
// 길을 따라 흐르는 찬바람 줄기. ph 가 늘면 앞으로, 줄면 거꾸로 흐른다
function gust(K,pts,n,o={}){const {T,R,C}=K,{side=6,hi=8,lo=1,len=5,w=.13,color=0xbfe6ff,op=.85,add=true,nf=[5,9]}=o;const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));const N=160,P=[],D=[];for(let i=0;i<=N;i++){P.push(cv.getPoint(i/N));D.push(cv.getTangent(i/N))}
  const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false,fog:false,blending:add?T.AdditiveBlending:T.NormalBlending}),a=[...Array(n)].map(()=>[R(),(R()+R()-1)*side,lo+R()*(hi-lo),.7+R()*.6,.5+R(),R()*6.28]);
  const q=K.inst(new T.SphereGeometry(.5,6,4),mat,n,()=>{});q.castShadow=q.receiveShadow=false;const ob=new T.Object3D(),X=new T.Vector3(1,0,0),v=new T.Vector3();
  return(ph,k=1,wide=1)=>{q.visible=k>.01;mat.opacity=op*k;if(!q.visible)return;for(let i=0;i<n;i++){const e=a[i],u=(((e[0]+ph*e[3])%1)+1)%1,f=u*N,j=Math.min(N-1,f|0),m=f-j;ob.position.copy(P[j]).lerp(P[j+1],m);const d=D[j];v.set(-d.z,0,d.x).normalize();ob.position.addScaledVector(v,e[1]*wide);ob.position.y+=e[2]+Math.sin(u*14+e[5])*.7;ob.quaternion.setFromUnitVectors(X,d);const g=Math.max(.02,Math.min(1,u*7,(1-u)*9)*clamp((ob.position.distanceTo(C.position)-nf[0])/nf[1]));ob.scale.set(len*e[4]*1.6*g,w*2*g,w*2*g);ob.updateMatrix();q.setMatrixAt(i,ob.matrix)}q.instanceMatrix.needsUpdate=true}}
export default function(K,L,X,DUR){const {T,R,S}=K;
  const m=K.map({lon:[92,148],lat:[28,68],w:185,land:0xc9c39a,sea:0x2f78b8,hl:{'South Korea':0xf0a04a,Russia:0xe9f1f8,Mongolia:0xd9cfae,China:0xc2c98e}});
  const H=m.at(36.6,127.8),hx=H[0],hz=H[2],hy=1.8;
  // 우리 집
  const h=K.grp(hx,hy,hz),ho=K.house({w:7,d:5,h:3.7,rh:2.4,roof:0x35568a,door:0x7a4a2c},h);ho.wm.emissiveIntensity=1.5;
  const lamp=new T.PointLight(0xffc873,26,26,1.6);lamp.position.set(hx,hy+2.6,hz+6);S.add(lamp);
  const sh=[];for(const sx of[-1,1])for(const s of[-1,1]){const p=K.grp(sx*7*.28+s*.74,1.2,2.64,h);K.box(.74,1.7,.09,0x3f8a6a,-s*.37*-1,0,0,p);K.box(.5,.1,.12,0x2f6a50,s*.37,.4,.02,p);K.box(.5,.1,.12,0x2f6a50,s*.37,1.1,.02,p);sh.push([p,s])}
  const tr=K.grp(hx-4.7,hy,hz-1.2);K.cyl(.16,.22,1.4,0x6b4a34,0,0,0,tr,7);const tp=[0,1,2].map(i=>K.cyl(0,1.5-i*.36,1.9,0x3f7a52,0,1.1+i*1.15,0,tr,8));
  const dl=K.doll({color:0x8a5a9c,k:1.25,x:hx+4.3,y:hy,z:hz+2.6});const hat=K.grp(0,0,0);K.cyl(.36,.4,.34,0xd8452f,0,0,0,hat,16);K.cyl(.62,.62,.07,0xd8452f,0,0,0,hat,20);hat.scale.setScalar(1.25);
  const tub=K.cyl(1.05,.8,.85,0xd8352f,0,0,0,S,22);
  // 바람이 온 길: 시베리아 → 몽골 → 중국 → 서해 → 우리 집
  const A=[[57,108],[52,107],[47,110],[42.5,116],[39,121],[37,124.6],[36.6,127.8]].map(a=>m.at(a[0],a[1],2.4));A.push([hx+16,2.6,hz+9]);
  const big=gust(K,A,330,{side:10,hi:9,lo:.4,len:6.5,w:.14}),near=gust(K,[[hx-30,3,hz-20],[hx-12,2.4,hz-6],[hx,2.4,hz+1.5],[hx+14,2.4,hz+7],[hx+30,3,hz+14]],130,{side:7,hi:8,lo:.2,len:5,w:.04,op:.75});
  // 서울에서 부산 길이만큼씩 여덟 토막
  const rt=K.route(A.slice(0,7).map(p=>[p[0],3.4,p[2]]),{color:0x7fd0ff,w:.4}),SG=[...Array(8)].map((_,i)=>{const p=[...Array(9)].map((_,j)=>{const q=rt.pt(1-(i+.06+j/8*.88)/8);return[q.x,4.1,q.z]});return K.route(p,{color:i%2?0xffffff:0xff6a3a,w:1.0})}),PN=[...Array(9)].map((_,i)=>{const q=rt.pt(1-i/8),g=K.grp(q.x,3.4,q.z);K.add(new T.SphereGeometry(1.75,16,12),K.std(i?0xffd23c:0xff3b2a,.4,{emissive:i?0x8a6000:0x7a1000}),0,1,0,g);return g});
  // 시베리아 눈 마을
  const vz=m.at(57,109),V=K.grp(vz[0],1.8,vz[2]);[[-7,-3],[0,-6],[8,-3],[-3,3],[6,4]].forEach(([x,z],i)=>{const g=K.house({x,z,w:5,d:4,h:2.6,rh:2,wall:0x8a5f3c,roof:0xf6fafd,ry:(i-2)*.2},V);g.wm.emissiveIntensity=.9});K.pine(26,i=>{const a=i/26*6.28;return[Math.cos(a)*(13+R()*6),Math.sin(a)*(10+R()*5),3.4+R()*2.6]},0x5f8f86,V);
  const puff=K.clouds(16,1,0,0,1,.55).map(q=>{q.material.color.set(0xbfe2ff);return[q,R()*6.28,R(),7+R()*7]});
  // 옛날 어른 둘
  const old=[[.6,0xf4f1e8,0x25211e],[2.9,0xe8a0b4,null]].map(([x,c,ht])=>K.doll({color:c,hat:ht,k:1.5,x:hx+x,y:hy,z:hz+4.8}));K.add(new T.SphereGeometry(.17,12,10),K.std(0xe6e6ea,.8),0,1.66,-.32,old[1]);
  const cm=[[0,hx+6.5,5.6,hz+12.5,hx+.4,4.2,hz],[L(1)-.2,hx+3,4.6,hz+11,hx+.9,3.9,hz],[X(1)-1.3,hx+5.6,4.0,hz+9.5,hx+3,3.5,hz+1.6],[L(2)+1.3,hx+5,8,hz+17,hx,4,hz-1],[L(3)+.2,hx-2,30,hz+34,hx-9,1,hz-6],[X(3)-.2,-22,58,38,-28,0,-10],[L(4)+1.4,-6,150,116,-6,0,26],[X(4)+.3,-6,152,113,-7,0,25],[X(5)-1,vz[0]+7,13,vz[2]+30,vz[0],4,vz[2]],[L(6)-.2,vz[0]+9,17,vz[2]+36,vz[0]+2,3.4,vz[2]+2],[L(6)+2.3,hx-24,34,hz+20,hx-16,4,hz-16],[L(6)+4.6,hx-3,9,hz+19,hx-1.4,3.6,hz+1],[DUR,hx-4,6.2,hz+15,hx-2,3.8,hz+2]];
  const lb=(id,s,la,lo,y,a,b,t)=>{const p=m.at(la,lo,y);K.lab(id,s,p[0],p[1],p[2],sm(a,a+.3,t)*(1-sm(b,b+.3,t)))};
  // 바람의 때: 앞으로 불다가 L2에서 멈칫하고 거꾸로 감긴다
  const sp=[[0,.17],[L(2)+.5,.17],[L(2)+1.3,0],[L(2)+2.2,-.42],[X(4),-.3],[L(6)+1.5,-.12],[L(6)+3,.2],[DUR,.2]],TB=[0];for(let i=1;i<=Math.ceil(DUR*20)+2;i++)TB.push(TB[i-1]+path(sp,i/20)[0]/20);const ph=t=>{const f=clamp(t,0,DUR)*20,i=f|0;return mix(TB[i],TB[i+1],f-i)};
  return t=>{const c=path(cm,t);K.cam(c.slice(0,3),c.slice(3,6),44);const dn=sm(L(2)+1.6,L(3)+2.4,t)*(1-sm(L(6)+1,L(6)+3.4,t));K.env('night','day',dn,140,760,46+50*dn,c[3],0,c[5]);K.hud('','',0);K.note('',0);
    const p=ph(t),f=p*30,bl=1-sm(L(2)+1,L(2)+2.4,t),sw=bl*(.6+.4*Math.sin(f*2.1));
    big(p*.62,mix(.2,.95,dn)*(1-.6*sm(L(4),L(4)+.8,t)*(1-sm(X(4),X(4)+.6,t)))*(1-.75*sm(L(6)-.4,L(6)+.6,t)*(1-sm(L(6)+3.6,L(6)+5,t))),1);near(p*1.1,.6*bl);
    h.rotation.z=.01*bl*Math.sin(f*3.1);h.position.x=hx+.03*bl*Math.sin(f*4.2);sh.forEach(([g,s],i)=>g.rotation.y=s*(-.15-(.95*bl+.1)*Math.abs(Math.sin(f*1.25+i*1.3))));tr.rotation.z=-.34*sw-.03;tp.forEach((q,i)=>q.position.x=.18*i*sw);
    const fly=sm(0,2.6,p<0?0:t<L(2)+.9?t:0),bk=sm(L(2)+1.2,L(2)+2.8,t);const u=clamp(t/3.2)*(1-bk);tub.position.set(hx-6+u*24,hy+.4+Math.abs(Math.sin(u*9))*2.6*(1-u*.3),hz+4.6+u*6);tub.rotation.set(u*5,0,-u*14);tub.visible=(u<.97||bk>0)&&t<L(4);dl.visible=t<L(5);hat.visible=t<L(5);
    const v=clamp((t-L(1)-1.2)/2.4)*(1-bk);dl.rotation.z=.05*Math.sin(t*30)*bl+.1*bl;dl.rotation.y=-.5;hat.position.set(hx+4.3+v*18,hy+2.1+Math.sin(v*3.1)*4.5,hz+2.6+v*3);hat.rotation.z=-v*9;
    rt.set(1);rt.visible=t>L(3)-.4&&t<L(6)+2;rt.material.opacity=1;
    const cut=sm(X(4)+.2,X(4)+.8,t);SG.forEach((g,i)=>{const k=sm(L(4)+.5+i*.32,L(4)+.8+i*.32,t)*(1-cut);g.set(k)});PN.forEach((g,i)=>{const k=back(L(4)+.4+i*.32,L(4)+.75+i*.32,t)*(1-cut);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*1.15)});
    puff.forEach(([q,a,r,s],i)=>{const w=a+t*.35;q.position.set(vz[0]+Math.cos(w)*(5+r*13),4+r*6,vz[2]+Math.sin(w)*(4+r*9));q.scale.set(s*1.5,s*.7,1);q.material.opacity=.5*sm(X(4)-.5,X(4)+1,t)*(1-sm(L(6)+1,L(6)+2.4,t));q.visible=q.material.opacity>.01});
    old.forEach((g,i)=>{const k=back(L(6)+4.7+i*.5,L(6)+5.2+i*.5,t);g.visible=k>.01;g.scale.setScalar(1.5*Math.max(.01,k));g.rotation.y=.12*Math.sin(t*1.1+i*2)});
    lb('w','서해',38.4,121.2,3,L(3)-.1,L(3)+1.0,t);lb('c','중국',43.5,123.5,3,L(3)+1.4,X(3)-.6,t);lb('mg','몽골',46.5,104,3,L(3)+2.8,X(3)+.7,t);
    lb('h','우리 집',38.6,133.5,4,L(4)+.6,X(4),t);lb('s','시베리아',59,103,5,L(4)+2.4,X(5)-.4,t)}}
export const cues=(L,X,DUR)=>[[0,'wind',.3,L(2)+1.4,420,.1,.7],[.15,'thud',.35,120,.25],[.55,'thud',.28,140,.2],[1.0,'thud',.32,115,.25],[1.7,'thud',.24,150,.2],[2.4,'clang',.1],[L(1)+1.3,'whoosh',.25,.8,300,1200],[L(2)+1.0,'whoosh',.35,1.5,1400,250],[L(3)+.2,'pop',.16,420],[L(3)+1.5,'pop',.16,480],[L(3)+2.9,'pop',.16,540],...[...Array(8)].map((_,i)=>[L(4)+.5+i*.32,'pop',.2,360+i*50]),[L(5)+.2,'wind',.12,X(5)-L(5)+1.5,300,.8,1],[L(6)+4.8,'bell',.16,660,1.6]];
