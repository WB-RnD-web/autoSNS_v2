import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K,PI=Math.PI;
  const st=K.stage('port',{sky:'night',color:0x17406e,wave:.35});const emi=(c,i=1.4)=>K.std(c,.6,{emissive:c,emissiveIntensity:i});
  // 산비탈에 켜진 부산의 불빛
  const hy=x=>14+92*Math.exp(-(((x-150)/110)**2))+70*Math.exp(-(((x+170)/120)**2))+30*Math.exp(-((x/60)**2));
  const hs=new T.Shape();hs.moveTo(-520,0);for(let x=-520;x<=520;x+=10)hs.lineTo(x,hy(x)*(1-.8*sm(300,520,Math.abs(x))));hs.lineTo(520,0);K.add(new T.ExtrudeGeometry(hs,{depth:20,bevelEnabled:false}),K.std(0x1c3350,1),0,0,-330);
  const LC=[0xffd890,0xffc062,0xfff0cc,0xff9f6a,0xbfe0ff];const li=K.inst(new T.BoxGeometry(3,2.2,1),new T.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false}),620,(o,c,i)=>{const x=(R()+R()-1)*330,h=hy(x)*(1-.8*sm(300,520,Math.abs(x)));o.position.set(x,6+(h-10)*R()**1.3*.92,-309);o.scale.setScalar(.6+R()*.75);c.setHex(LC[i%5]).multiplyScalar(.55+R()*.6)});li.castShadow=li.receiveShadow=false;
  const wl=K.inst(new T.BoxGeometry(2.4,1.3,.4),new T.MeshBasicMaterial({color:0xffd58a,fog:false}),90,(o,c,i)=>{o.position.set(-176+(i%30)*12+(i%3),5+(i/30|0)*3.2,-92.6);c.setScalar(R()>.4?1:.15)});wl.castShadow=false;
  // 부두를 밝히는 등
  const PL=[[-52,-20],[46,-20]].map(([x,z])=>{K.cyl(.35,.5,30,0x8b95a0,x,1.6,z-14,S,8);K.box(5,1.2,1.2,emi(0xfff0c8,2.4),x,31,z-13.4);K.glow(0xffe2a8,26,x,31.6,z-12,S,.75);const l=new T.PointLight(0xffdca4,420,170,1.25);l.position.set(x,33,z+14);S.add(l);return l});
  const front=new T.PointLight(0xffe6c0,0,260,1.1);S.add(front);
  // 파란 배. 상자 자리 280칸에 넷 가운데 하나쯤만 찬다
  const pv=K.grp(-55,0,8),sh=K.ship({len:110,color:0x2f74d0},pv);sh.position.x=55;const G=sh.children[0];sh.boxes.visible=false;
  const dk=4.85,SL=[];for(let k=0;k<5;k++)for(let i=0;i<14;i++)for(let j=0;j<4;j++)SL.push([-18.6+i*3.15,dk+k*1.28+.64,(j-1.5)*2.3,k,(i*37+j*17+k*7)%53]);
  const ord=SL.filter(s=>s[3]<2).sort((a,b)=>a[3]-b[3]||a[4]-b[4]).slice(0,75);const bc=[0xf2ead8,0xe8842a,0x2a9d8f,0xd8452f,0xf2c14e,0x5b7fb5];
  const bx=K.inst(new T.BoxGeometry(3,1.2,2.2),K.std(0xffffff,.65),75,(o,c,i)=>{o.position.set(...ord[i]);c.setHex(bc[(i*7+(i>>2))%6])},G);
  const eg=new T.EdgesGeometry(new T.BoxGeometry(3,1.2,2.2)).attributes.position.array,P=new Float32Array(eg.length*SL.length);SL.forEach((s,n)=>{for(let i=0;i<eg.length;i+=3){P[n*eg.length+i]=eg[i]+s[0];P[n*eg.length+i+1]=eg[i+1]+s[1];P[n*eg.length+i+2]=eg[i+2]+s[2]}});const lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(P,3));const gh=new T.LineSegments(lg,new T.LineBasicMaterial({color:0xa9d6ff,transparent:true,opacity:0,fog:false}));gh.frustumCulled=false;G.add(gh);
  const wn=emi(0xffdf9a,1.5);for(const y of[1.1,2.3,4.3,5.3])K.box(y>3?5.5:6.5,.34,6.4,wn,-24.6,dk+y,0,G);K.box(4.8,.5,10.3,wn,-24.36,dk+6.55,0,G);for(const x of[-9,8,24]){K.cyl(.06,.09,8.4,0xe8e8e8,x,dk,4.6,G,6);K.glow(0xfff0c8,4,x,dk+8.6,4.6,G,.8)}
  // 63빌딩
  const tw=K.tower('63',{x:22,z:6,k:.519});const ring=K.add(new T.TorusGeometry(1,.09,8,50),K.std(0xdff2ff,.4),22,.6,6);ring.rotation.x=PI/2;
  // 문 열린 상자와 중고차, 화장품
  const cn=K.grp(34,1.62,-25);cn.rotation.y=.12;const cm0=K.std(0x2a9d8f,.6),dk0=K.std(0x1f7a70,.7);K.box(12,.14,2.9,0x6b5138,0,0,0,cn);K.box(12,2.9,.1,cm0,0,.1,-1.45,cn);K.box(12,.12,3,cm0,0,3,0,cn);K.box(.1,2.9,2.9,cm0,6,.1,0,cn);K.box(12,.5,.1,cm0,0,2.5,1.45,cn);K.box(12,.35,.1,cm0,0,.1,1.45,cn);for(let i=0;i<5;i++)K.box(.18,2.9,.16,dk0,-6+i*3,.1,1.46,cn);K.inst(new T.BoxGeometry(.14,2.7,.1),dk0,20,(o,c,i)=>o.position.set(-5.7+i*.6,1.5,-1.38),cn);
  const dr=[-1,1].map(s=>{const g=K.grp(-6.05,.12,s*1.46,cn);K.box(.1,2.8,1.42,cm0,0,0,-s*.72,g);for(const q of[.35,1.05])K.cyl(.05,.05,2.7,0xe6ebee,-.09,.05,-s*q,g,6);return g});
  const il=new T.PointLight(0xffe2b0,0,16,1.4);il.position.set(-1,2.5,.2);cn.add(il);
  const car=K.car({color:0xb9c2c9},cn);const dust=K.box(1.3,.05,.9,0xffe14a,1.3,1.21,0,car);dust.rotation.z=-.03;
  const lip=K.grp(0,0,0,cn);K.cyl(.52,.52,1.0,0x23212b,0,0,0,lip,26);K.cyl(.45,.45,.55,K.std(0xe2b04a,.25,{metalness:.7}),0,1,0,lip,26);const lt=K.cyl(.34,.36,.8,K.std(0xe0304f,.35),0,1.55,0,lip,24);const tp=K.add(new T.CylinderGeometry(.34,.34,.5,24),lt.material,0,2.35,0,lip);tp.rotation.z=.5;tp.scale.y=.7;
  const jar=K.grp(0,0,0,cn);K.cyl(.72,.66,.75,K.std(0xffd9e2,.3),0,0,0,jar,30);K.cyl(.76,.76,.36,K.std(0xffffff,.35),0,.75,0,jar,30);K.add(new T.TorusGeometry(.73,.04,8,30),K.std(0xe2b04a,.3,{metalness:.6}),0,.76,0,jar).rotation.x=PI/2;
  // 배에 오르는 사람들
  const gw=[[64,1.7,-20.4],[50,1.7,-19],[46,1.75,-16.6],[43,1.9,-14],[24,9.1,-3.2],[22,9.15,-2.0]].map(p=>new T.Vector3(...p)),cv=new T.CatmullRomCurve3(gw,false,'catmullrom',.15),CL=cv.getLength();
  const gg=K.grp(0,0,0);{const a=gw[3],b=gw[4],d=b.clone().sub(a),n=d.length(),g=K.grp(...a.clone().add(b).multiplyScalar(.5).toArray(),gg);g.rotation.order='YZX';g.rotation.y=-Math.atan2(d.z,d.x);g.rotation.z=Math.asin(d.y/n);K.box(n+2,.18,1.7,0xc7ccd2,0,-.3,0,g);for(const s of[-1,1]){K.box(n+2,.09,.09,0xf4c63a,0,1.05,s*.85,g);K.inst(new T.BoxGeometry(.09,1.2,.09),K.std(0xf4c63a,.6),13,(o,c,i)=>o.position.set(-n/2+i*n/12,.45,s*.85),g)}}
  const N=22,ba=new T.CapsuleGeometry(.36,.62,5,12);ba.translate(0,.68,0);const hd=new T.SphereGeometry(.3,14,10);hd.translate(0,1.54,0);const ha=new T.SphereGeometry(.35,14,8,0,6.3,0,1.6);ha.translate(0,1.62,0);const NV=11,cw=[0x2f5f9a,0x3b7a6c,0x5b6472,0x8a4b3c],M=[K.inst(ba,K.std(0xffffff,.8),N,(o,c,i)=>c.setHex(i==NV?0xff7a1f:cw[i%4])),K.inst(hd,K.std(0xffffff,.8),N,(o,c,i)=>c.setHex([0xe9c9a4,0xf0d4b4,0xdab890][i%3])),K.inst(ha,K.std(0xffffff,.45),N,(o,c,i)=>c.setHex(i==NV?0xffffff:0xf4c63a))],ob=new T.Object3D();
  // 항해사가 떠올리는 얼음 바다
  const th=K.grp(0,0,0);K.cyl(2.5,2.5,.18,K.std(0x2a5f96,.3),0,0,0,th,44);K.inst(new T.CylinderGeometry(.5,.55,.24,6),K.std(0xffffff,.6),26,(o,c,i)=>{const a=i*2.4,d=.75+1.65*Math.sqrt((i+.5)/26);o.position.set(Math.cos(a)*d*.98,.2,Math.sin(a)*d*.98);o.rotation.y=i;o.scale.setScalar(.55+.4*((i*7%5)/5))},th);const ib=K.ship({kind:'ferry',len:2.4,color:0xe05a2a,wake:false},th);ib.position.y=.3;const dots=[0,1,2].map(i=>K.add(new T.SphereGeometry(.1+i*.07,12,10),K.std(0xffffff,.6,{emissive:0xffffff,emissiveIntensity:.5}),0,0,0));
  const puff=K.smoke(12,{color:0xdfe6ee});
  const wave=[...Array(9)].map((_,i)=>K.doll({color:cw[i%4],hat:i%3?0xf4c63a:null,k:1.05,x:41.6+i*1.75+(i%2)*.5,y:1.6,z:-15.6-(i%2)*1.4}));
  const cm=[[0,104,15,58,22,15,4],[3.4,92,12,64,6,17,2],[L(1)-.5,78,14,84,-4,22,4],[L(1)+3,8,46,218,-6,46,6],[X(1)+.1,-6,42,206,-6,45,6],[L(2)+1.2,-26,42,92,-4,8,6],[L(2)+4,8,38,86,4,7,8],[X(2)-2.6,24,35,66,8,8,8],[X(2)-.9,25,27,26,20,6,-6],[X(2)+.7,20,8.6,-7,30,3.0,-24],[L(3)+1.4,20.6,5.6,-12.6,31,2.4,-25],[X(3)-.2,21.6,5.0,-13.6,31.5,2.4,-25],[X(3)+1.1,20,6.4,-17,33,4.4,-13],[L(4)+3,17.4,6.4,-20,33,6.2,-9],[X(4)-.2,16.4,6.8,-20.6,32,6.8,-8],[L(5)+1.4,34,5.0,-20.8,50,5.6,2],[X(5)-.6,35,4.6,-20.9,58,5.8,10],[DUR,35.4,4.6,-21,66,6.6,16]];
  return t=>{const c=path(cm,t);K.cam(c.slice(0,3),c.slice(3,6),45);st.up(t);K.hemi.intensity=1.5;K.sun.intensity=1.25;K.hud('','',0);K.note('',0);
    front.position.set(10,60,90);front.intensity=200;PL.forEach((l,i)=>l.intensity=320+20*Math.sin(t*2+i*3));
    // 벌떡 일어섰다가 도로 눕는다
    const up=back(L(1)+1.7,L(1)+3.4,t)*(1-sm(X(1)+.1,X(1)+1.6,t)),go=sm(L(5)+.9,DUR+3,t);
    pv.rotation.order='YZX';pv.rotation.z=up*PI/2;pv.position.set(-55+27*Math.min(1,up)+go*150,-1.2+st.h(0,8,t)*.12+up*1.2,8+go*go*70);pv.rotation.y=-.75*sm(.1,.8,go);sh.wake.visible=go>.02;sh.wake.material.opacity=.75*sm(.02,.2,go);
    const tk=back(L(1)+3.2,L(1)+4.3,t)*(1-sm(X(1)+.1,X(1)+1.2,t));tw.visible=tk>.01;tw.scale.set(.519,.519*Math.max(.01,tk),.519);const rg=clamp((t-L(1)-3.2)/1.8);ring.visible=rg>0&&rg<1;ring.scale.setScalar(18+34*rg);
    // 상자가 자리에 앉는다
    gh.material.opacity=.75*sm(L(2)+.5,L(2)+1.6,t)*(1-sm(X(2)+.1,X(2)+.6,t));gh.visible=gh.material.opacity>.01;const f=sm(L(2)+3.6,X(2)-1.6,t)*76;for(let i=0;i<75;i++){const a=clamp((f-i)/3),s=ord[i];ob.rotation.set(0,0,0);ob.position.set(s[0],s[1]+7*(1-a)**2,s[2]);ob.scale.setScalar(a>0?1:.001);ob.updateMatrix();bx.setMatrixAt(i,ob.matrix)}bx.instanceMatrix.needsUpdate=true;
    // 중고차와 화장품이 상자에 탄다
    const e=t-L(3),cx=mix(-17,3.4,sm(-1.0,1.7,e));car.position.set(cx,.14,0);car.wh.forEach(w=>w.rotation.y=-cx/.42);car.hl&&0;
    const hop=(g,s,x0,x1,a0)=>{const u=clamp((e-a0)/1.9),n=4,j=u*n,w=j%1,q=u>=1?1:(Math.floor(j)+sm(0,1,w))/n;g.position.set(mix(x0,x1,q),.14+(u>0&&u<1?1.1*Math.sin(w*PI):0),s);g.rotation.y=q*3;const z=u>0&&u<1?1+.12*Math.cos(w*2*PI):1;g.scale.set(1/Math.sqrt(z),z,1/Math.sqrt(z))};hop(lip,-.45,-13,-1.2,1.3);hop(jar,.35,-16.5,-3.2,1.9);
    const dq=sm(4.2,5.0,e);dr.forEach((g,i)=>g.rotation.y=(i?-1:1)*2.0*(1-dq));il.intensity=16*sm(-1.5,0,e)*(1-dq*.8);
    // 줄지어 배에 오른다
    const w=(t-L(4))*2.4+44+20*sm(X(4),L(5)+1,t);let nv=null;for(let i=0;i<N;i++){const s=clamp((w-i*1.5)/CL),p=cv.getPointAt(s),d=cv.getTangentAt(s);ob.position.copy(p);ob.position.y+=.12*Math.abs(Math.sin(t*6+i*1.3));ob.rotation.set(0,Math.atan2(-d.z,d.x),.05*Math.sin(t*6+i*1.3));ob.scale.setScalar(s<=0||s>=1?.001:1);ob.updateMatrix();M.forEach(m=>m.setMatrixAt(i,ob.matrix));if(i==NV)nv=p}M.forEach(m=>{m.instanceMatrix.needsUpdate=true;m.visible=t>L(4)-2.5&&t<L(5)+1.2});
    gg.position.y=14*sm(L(5)+.7,L(5)+1.5,t);gg.visible=t<L(5)+1.4;
    const k=back(L(4)+2.7,L(4)+3.4,t)*(1-sm(X(4)+.2,X(4)+.7,t));th.visible=k>.01;th.scale.setScalar(Math.max(.01,k));th.position.set(nv.x-.4,nv.y+4.0+.12*Math.sin(t*1.6),nv.z-1.2);th.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-.62,.55,-.56).normalize());ib.position.set(mix(-1.5,1.1,sm(L(4)+3,X(4)+.6,t)),.24+.08*Math.sin(t*4),0);ib.rotation.z=.1*Math.sin(t*4);dots.forEach((q,i)=>{q.visible=k>.3;q.position.set(nv.x-.1-i*.1,nv.y+2.2+i*.42,nv.z-.3-i*.25)});
    // 뱃고동과 배웅
    const hn=sm(L(5)+.1,L(5)+.4,t)*(1-sm(L(5)+3,L(5)+4.2,t)),v=new T.Vector3(-26.8,dk+10.4,0).applyMatrix4(G.matrixWorld);puff(t,v.x,v.y,v.z,{rise:20,size:13,speed:.45,wind:-8,spread:2,a:hn});
    wave.forEach((d,i)=>{const s=back(L(5)+.5+i*.05,L(5)+1.0+i*.05,t);d.visible=s>.01;d.scale.setScalar(1.05*Math.max(.01,s));d.rotation.z=.16*Math.sin(t*5+i*1.1);d.position.y=1.6+.22*Math.abs(Math.sin(t*4.4+i*.9))});
    const l=(id,s,x,y,z,a,b)=>K.lab(id,s,x,y,z,sm(a,a+.3,t)*(1-sm(b,b+.3,t)));
    l('p1','212m',-28,112,8,L(1)+3.6,X(1)-.1);l('p2','63빌딩',22,131,6,L(1)+4.4,X(1)-.1);
    const wp=new T.Vector3(cx,2.9,0).applyMatrix4(cn.matrixWorld);l('p3','중고차',wp.x,wp.y,wp.z,L(3)+.1,L(3)+1.2);const wq=new T.Vector3(lip.position.x,lip.position.y+2.8,-.45).applyMatrix4(cn.matrixWorld);l('p4','화장품',wq.x,wq.y,wq.z,L(3)+2.0,L(3)+3.0);
  }}
export const cues=(L,X,DUR)=>[[.4,'clang',.1],[2.2,'clang',.08],[3.2,'horn',.12,120,1.2],[L(1)+1.6,'rise',.18,1.8,160,420],[L(1)+3.4,'thud',.3,90],[L(1)+4.2,'thud',.32,70],[X(1)+.2,'whoosh',.2,1.4,200,600],[X(1)+1.6,'thud',.24,80],[L(2)+.6,'bell',.12,720],...[0,1,2,3,4,5,6].map(i=>[L(2)+3.9+i*.5,'clang',.09+.02*(i%2)]),[L(3)-.8,'whoosh',.14,1.8,160,380],[L(3)+1.4,'pop',.2,520],[L(3)+1.9,'pop',.2,600],[L(3)+2.4,'pop',.2,560],[L(3)+2.9,'pop',.2,640],[L(3)+5,'thud',.28,120],[L(4)+.2,'tick',.12],[L(4)+1,'tick',.12],[L(4)+2.8,'pop',.24,700],[L(4)+4,'thud',.16,140],[L(5)+.1,'horn',.4,98,2.6],[L(5)+3.4,'horn',.2,98,1.4]];
