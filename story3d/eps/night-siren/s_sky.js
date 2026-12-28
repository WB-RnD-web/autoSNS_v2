import {sm,mix,path,back,clamp} from './lib.js';
const PI=Math.PI;
// 걷고 뛰는 나무 인형 무리
const folk=(K,n,cols)=>{const {T}=K,a=new T.CapsuleGeometry(.36,.62,5,10);a.translate(0,.68,0);const b=new T.SphereGeometry(.31,12,9);b.translate(0,1.56,0);
  const A=K.inst(a,K.std(0xffffff,.8),n,(o,c,i)=>c.setHex(cols[i%cols.length])),B=K.inst(b,K.std(0xffffff,.7,{emissive:0x6b543c,emissiveIntensity:.35}),n,(o,c,i)=>c.setHex([0xf0d0a8,0xf6dcc0,0xe2bd92][i%3])),o=new T.Object3D();
  return{set(i,x,z,ry=0,k=1,y=0,lean=0){o.position.set(x,y,z);o.rotation.set(0,ry,-lean,'YXZ');o.scale.setScalar(Math.max(.0001,k));o.updateMatrix();A.setMatrixAt(i,o.matrix);B.setMatrixAt(i,o.matrix)},up(){A.instanceMatrix.needsUpdate=B.instanceMatrix.needsUpdate=true}}};
// 빨간 모자
const redhat=K=>{const g=K.doll({color:0xe9dcc0,hat:0xf0281e,k:1.12});g.traverse(o=>{if(o.isMesh&&o.material.color.getHex()==0xf0281e){o.material.emissive.set(0xc01810);o.material.emissiveIntensity=.55;o.scale.setScalar(1.18)}});return g};
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const mp=K.map({lon:[112,142],lat:[20,44],w:100,sea:0x2a5f9e,land:0x5f8068,hl:{'South Korea':'#a3bf82'}}),A=(la,lo,y=1.82)=>mp.at(la,lo,y);
  const stars=K.inst(new T.SphereGeometry(2.4,6,5),new T.MeshBasicMaterial({color:0xe8f0ff,fog:false}),150,o=>{const a=R()*6.28,b=.03+R()*1.1;o.position.set(Math.cos(a)*Math.cos(b)*1500,Math.sin(b)*1500,Math.sin(a)*Math.cos(b)*1500);o.scale.setScalar(.5+R())});stars.castShadow=false;
  // 도시 불빛
  const CT=[[37.56,126.98,26,.22],[37.46,126.7,10,.12],[37.3,127.03,9,.13],[35.17,129.05,16,.14],[35.87,128.6,13,.14],[36.35,127.38,0,.1],[35.16,126.88,9,.12],[35.54,129.31,7,.1],[35.82,127.13,6,.1],[37.75,128.88,5,.08],[37.35,127.95,0,.07],[34.8,126.4,5,.07],[36.03,129.36,6,.08],[36.57,128.73,4,.07],[35.2,128.2,4,.08],[34.75,127.7,5,.08],[36.8,127.12,4,.07],[35.97,126.7,5,.07],[37.88,127.73,4,.07]];
  const dot=(L0,c,r)=>{const m=new T.MeshBasicMaterial({color:c,toneMapped:false,fog:false}),q=new T.InstancedMesh(new T.SphereGeometry(r,8,6),m,L0.length);q.frustumCulled=false;S.add(q);return q};
  const KR=[];CT.forEach(([a,b,n,s])=>{for(let i=0;i<n;i++){const u=R()*6.28,d=Math.sqrt(R())*s*1.5;KR.push(A(a+Math.sin(u)*d,b+Math.cos(u)*d*1.2,1.95))}});const kr=dot(KR,0xffd27a,.2);
  const OT=[];[[35.68,139.7,26,.35],[34.69,135.5,18,.25],[35.17,136.9,10,.2],[33.59,130.4,8,.14],[34.39,132.45,5,.1],[43.06,141.3,6,.15],[38.26,140.8,5,.12],[22.32,114.15,12,.14],[25.04,121.5,10,.18],[31.2,121.4,12,.25],[39.9,116.4,10,.25],[39.0,125.75,3,.1],[26.2,127.7,3,.08]].forEach(([a,b,n,s])=>{for(let i=0;i<n;i++){const u=R()*6.28,d=Math.sqrt(R())*s;OT.push(A(a+Math.sin(u)*d,b+Math.cos(u)*d*1.2,1.4))}});const ot=dot(OT,0xffe0a0,.2),ob=new T.Object3D();OT.forEach((p,i)=>{ob.position.set(...p);ob.updateMatrix();ot.setMatrixAt(i,ob.matrix)});
  const sg=K.glow(0xffc870,9,...A(37.5,127,3),S,.7);
  // 비행기와 길
  const r1=[[46,17,40],[26,14,17],[9,10.5,-3],[3.4,9,-13],[7.5,9,-19.5],[15,9.6,-18],[A(34.7,135.4)[0],5,A(34.7,135.4)[2]]],way=K.route(r1,{color:0xffd23c,w:.09}),pl=K.plane({len:11,color:0xe0482c}),pg=[K.glow(0xff5a40,2.4,-.6,0,5,pl,1),K.glow(0x60ff90,2.4,-.6,0,-5,pl,1),K.glow(0xffffff,3.6,5.6,0,0,pl,1)];
  const hk=K.route([[6.5,7,-15],[-2,11,-2],[-22,13,18],[A(22.3,114.2)[0],3,A(22.3,114.2)[2]]],{color:0xffa03c,w:.22});
  // 자물쇠
  const lk=K.grp(0,0,0),gm=K.std(0xf2b632,.35,{metalness:.35,emissive:0x6a4406,emissiveIntensity:.7}),sv=K.std(0xdfe4ea,.3,{metalness:.45,emissive:0x3a4048,emissiveIntensity:.6});K.rbox(9,7.4,3,.8,gm,0,0,0,lk);const shk=K.grp(0,7,0,lk);K.add(new T.TorusGeometry(2.9,.62,12,30,PI),sv,0,1.6,0,shk);for(const s of[-1,1])K.cyl(.62,.62,2.2,sv,s*2.9,-.5,0,shk,14);K.cyl(1,1,.2,0x2a2018,0,3.6,1.5,lk,20).rotation.x=PI/2;K.box(.75,2.2,.2,0x2a2018,0,1.6,1.52,lk);
  // 충청북도와 제주도
  const land=(P,c)=>{const sh=new T.Shape();P.forEach((p,i)=>{const q=A(...p);i?sh.lineTo(q[0],-q[2]):sh.moveTo(q[0],-q[2])});const g=new T.ExtrudeGeometry(sh,{depth:.34,bevelEnabled:false});g.rotateX(-PI/2);const m=K.std(c,.7,{emissive:c,emissiveIntensity:.0});const q=K.add(g,m,0,1.8,0);q.m=m;return q};
  const cb=land([[37.22,127.95],[37.24,128.35],[36.98,128.62],[36.78,128.2],[36.56,127.95],[36.3,127.9],[36.12,128.02],[36.0,127.75],[36.14,127.56],[36.36,127.5],[36.54,127.36],[36.78,127.36],[36.98,127.32],[37.06,127.52],[37.12,127.72]],0xffb648),
    jj=land([...Array(20)].map((_,i)=>[33.38+.2*Math.sin(i/20*6.283),126.55+.42*Math.cos(i/20*6.283)]),0xffb648);
  const g1=K.glow(0xffc050,12,...A(36.7,127.75,2.6),S,0),g2=K.glow(0xffc050,9,...A(33.38,126.55,2.6),S,0);
  for(const q of[g1,g2,sg])q.material.depthTest=false;
  const cal=['24','31'].map((n,i)=>{const g=K.grp(i?4.7:-4.7,2,-13),tx=K.tex(300,340,(c,w,h)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.fillStyle='#d8402e';c.fillRect(0,0,w,92);c.fillStyle='#fff';c.textAlign='center';c.font='800 66px P';c.fillText('12월',w/2,70);c.fillStyle='#22304e';c.font='800 210px P';c.fillText(n,w/2,302)});const gl=K.glow(0xffc870,17,0,3.6,-.6,g,.75);gl.material.depthTest=false;const q=new T.Mesh(new T.PlaneGeometry(6.4,7.2),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide,toneMapped:false,transparent:true}));q.position.y=3.6;q.renderOrder=3;g.add(q);return g});
  // 바닷가를 도는 파란 줄
  const cst=K.route([[37.75,126.4],[37.1,126.35],[36.6,126.15],[36.0,126.4],[35.4,126.2],[34.8,125.95],[34.25,126.3],[34.25,126.9],[34.45,127.5],[34.6,128.1],[34.75,128.7],[35.15,129.35],[35.7,129.65],[36.2,129.7],[36.8,129.6],[37.3,129.5],[37.8,129.1],[38.45,128.6]].map(p=>A(p[0],p[1],1.7)),{color:0x58c8ff,w:.16});
  // 충북 마을
  const vl=K.grp(...A(36.72,127.78,2.14)),hs=[[-1,-.5,.3],[-.1,-.95,-.2],[.75,-.4,.1],[-.75,.5,.2],[1.15,.55,-.3]].map(([x,z,ry],i)=>{const h=K.house({x:0,z:0,ry,w:8,d:6,h:4,rh:3,roof:[0xa8493a,0x4a6a8a,0x6b5a4a,0xa8493a,0x4a6a4a][i],chim:false},vl);h.position.set(x,0,z);h.scale.setScalar(.07);h.traverse(o=>{if(o.isMesh&&o.material.emissive&&o.material!==h.wm){o.material=o.material.clone();o.material.emissive.copy(o.material.color);o.material.emissiveIntensity=.22}});h.wm.emissiveIntensity=2.6;K.glow(0xffc870,1,x,.3,z+.3,vl,.6);return h});
  const wk=[0,1,2,3,4].map(i=>{const g=K.doll({color:[0xc23b52,0x3f7fc4,0xe0a21c,0x2a8f7a,0xe9dcc0][i],k:.17},vl);g.gl=K.glow(0xffe08a,2.4,.7,.9,.3,g,.95);K.box(.3,.45,.3,new T.MeshBasicMaterial({color:0xffe6a0}),.7,.6,.3,g);return g});
  K.inst(new T.ConeGeometry(.12,.42,7),K.std(0x3f6a4a,.95,{emissive:0x1a3020,emissiveIntensity:.7}),40,(o,c,i)=>{let x,z;do{x=(R()-.5)*4.4;z=(R()-.5)*3}while(Math.hypot(x,z*1.3)<1.5);o.position.set(x,.2,z)},vl);
  const snow=K.fall(420,[46,22,40],new T.SphereGeometry(.09,6,5),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9}));
  const vp=A(36.72,127.78,2.14);
  const cam=[[0,54,20.5,49,30,13,22],[X(0)-.6,33,20,34,8,8,-6],[L(1)+.3,24,28,26,6,5,-10],[L(1)+3.3,2,92,50,0,0,15],[X(1)+.9,2,90,49,0,0,14],[L(2)+1.7,8,26,16,0,5,-14],[X(2),-7,20,13,0,3.5,-14],[L(3)+.9,-2,22,13,1,1,-12],[X(3)+.4,2,20,12,1,1,-11],[L(4)+1.4,4,20,-2,1.6,1,-14.5],[X(4)-1.4,5.5,17,-6,2,1,-16],[L(5)+.8,vp[0]+.5,vp[1]+2.5,vp[2]+4.4,vp[0]+.1,vp[1]+.1,vp[2]],[X(5)+.6,vp[0]-1,vp[1]+1.9,vp[2]+3.7,vp[0]+.1,vp[1]+.15,vp[2]],[L(6),vp[0]-1.1,vp[1]+1.95,vp[2]+3.8,vp[0]+.1,vp[1]+.15,vp[2]]],cam2=[[L(6)-.02,1.5,12.5,3,0,4.2,-15],[DUR,-.5,13.5,6,0,4.6,-15]];
  return t=>{const c=path(t<L(6)-.02?cam:cam2,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,260,1500,95,0,0,-6);K.hemi.intensity=2.5;K.sun.intensity=1.7;K.hud('','',0);K.note('',0);K.film(.5);
    // 비행기: 우리나라 앞에서 크게 돌아선다
    const k=t<L(1)?.44*Math.pow(t/L(1),.9):.44+.56*sm(L(1)-.8,X(1)+1.4,t)*1,kk=clamp(t<L(1)-.8?.44*(t/L(1)):mix(.44*(t/L(1)),1,sm(L(1)-.8,X(1)+1.3,t))),p=way.pt(kk),d=way.dir(kk),d2=way.dir(Math.min(1,kk+.03));pl.visible=t<L(2)+.3;pl.position.copy(p);pl.rotation.order='YXZ';pl.rotation.y=Math.atan2(-d.z,d.x);pl.rotation.z=Math.asin(clamp(d.y,-1,1))*.6;const tn=d.x*d2.z-d.z*d2.x;pl.rotation.x=clamp(tn*3.2,-.7,.7);pl.scale.setScalar(mix(1,1.45,sm(L(1)+1,X(1)-.6,t)));pg.forEach((g,i)=>g.material.opacity=i<2?.45+.5*Math.sin(t*6+i*3):1);
    way.set(kk*(t<L(2)+.4?1:0));hk.set(sm(L(1)+1.2,X(1)+.4,t));hk.visible=hk.visible&&t<L(2)+.4;
    const n1=sm(L(1)+3,L(1)+3.4,t)*(1-sm(L(2)-.2,L(2)+.2,t));K.lab('jp','일본',...A(35.4,137.2,3),n1);K.lab('hk','홍콩',...A(22.6,114.8,3),n1);
    // 불이 다 꺼진다
    KR.forEach((q,i)=>{const o=L(2)+(i*37%KR.length)/KR.length*1.5,s=1-sm(o,o+.25,t);ob.position.set(...q);ob.scale.setScalar(Math.max(.001,s*(1+.15*Math.sin(t*3+i))));ob.updateMatrix();kr.setMatrixAt(i,ob.matrix)});kr.instanceMatrix.needsUpdate=true;sg.material.opacity=.7*(1-sm(L(2),L(2)+1.6,t));
    const dn=sm(L(2)+.5,L(2)+1.3,t),gone=sm(L(3)-.5,L(3)+.3,t);lk.visible=dn>0&&gone<1;lk.position.set(0,mix(30,3.2,dn)+gone*16,-13);lk.scale.setScalar(.92*(1-gone*.6));shk.position.y=7-1.1*sm(L(2)+1.35,L(2)+1.6,t);lk.rotation.y=.25*Math.sin(t*.9);
    // 통째로 안 잠근 두 도
    const a1=back(L(3)+.1,L(3)+.8,t),a2=back(L(3)+.75,L(3)+1.4,t),pu=1+.12*Math.sin(t*3);jj.visible=a1>.01;jj.scale.y=Math.max(.01,a1);jj.m.emissiveIntensity=.8;g2.material.opacity=.85*clamp(a1);g2.scale.setScalar(8*pu);const nr=sm(X(4)-1,L(5)+.6,t);cb.visible=a2>.01;cb.scale.y=Math.max(.01,a2);cb.m.emissiveIntensity=mix(.8,.12,nr);g1.material.opacity=.85*clamp(a2)*(1-nr);g1.scale.setScalar(10*pu);
    const n2=(1-sm(L(5)-1,L(5)-.4,t));K.lab('jj','제주도',...A(33.38,126.55,4),clamp(a1)*(1-sm(L(4)-.2,L(4)+.4,t)));K.lab('cb','충청북도',...A(36.9,127.9,4.4),clamp(a2)*n2);
    cst.set(sm(L(4)+.4,L(4)+3.4,t));cst.visible=cst.visible&&t<L(5)+.4;
    const v=sm(L(4)+2,L(4)+3,t);vl.visible=v>.01;vl.scale.setScalar(Math.max(.01,v));wk.forEach((g,i)=>{const a=t*(.22+.04*i)*(i%2?1:-1)+i*1.35,r=.62+.13*i;g.position.set(Math.cos(a)*r*1.35,.03*Math.abs(Math.sin(t*5+i)),Math.sin(a)*r*.8+.15)});
    cal.forEach((g,i)=>{const s=back(L(6)+1.5+i*.8,L(6)+2.2+i*.8,t);g.visible=s>.01;g.scale.setScalar(Math.max(.01,s));g.rotation.y=(i?-.16:.16)+.03*Math.sin(t*1.3+i);g.rotation.x=-.18});if(t>=L(6)-.02)vl.visible=false;
    snow(t,.09,0,1.8,-14,t<L(6)-.02?0:1);
  }}
export const cues=(L,X,DUR)=>[[0,'wind',.11,L(2),260,1,1.4],[L(1)-.3,'whoosh',.26,3.4,140,1100],...[...Array(10)].map((_,i)=>[L(2)+.1+i*.13,'tick',.22]),[L(2)+1.3,'clang',.32],[L(2)+1.35,'thud',.3,62,.7],[L(3)-.4,'whoosh',.16,.9,300,2400],[L(3)+.15,'bell',.24,880,1.6],[L(3)+.8,'bell',.24,1175,1.8],[L(4)+.5,'rise',.1,2.6,240,520],...[...Array(5)].map((_,i)=>[L(5)+.3+i*.42,'pop',.13,420+i*50]),[L(6)+1.55,'bell',.22,988,1.6],[L(6)+2.35,'bell',.22,1318,1.8],[L(6)-.2,'wind',.08,DUR-L(6),500,1,1]];
