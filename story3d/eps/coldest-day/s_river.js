import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('sea',{sky:[[0,'day'],[L(6)-.8,'dusk',3]],wave:.28,color:0x2f7fb4,ext:58});
  S.traverse(o=>{if(o.isMesh&&o.geometry.type=='ConeGeometry')o.material.color.set(0xd5e0ee)});
  const snw=K.std(0xf1f6fc,.95),YI=.75,BX=66,SX0=-31.2,SX1=-6.8,SZ0=-4,SZ1=8,BZ=-26;
  // 강둑
  for(const s of[-1,1]){K.box(400,4.4,900,snw,s*(BX+200),-1.4,-250);K.rbox(9,3.4,900,1.5,snw,s*BX,-1.2,-250);K.pine(26,i=>[s*(BX+10+(i%4)*7+R()*5),-150+i*8.4,6+R()*7],0x86aaa4)}
  S.traverse(o=>{if(o.isInstancedMesh&&(o.geometry.type=='ConeGeometry'||o.geometry.type=='CylinderGeometry')&&!o.up1){o.position.y+=2.6;o.up1=1}});
  // 얼음판. 네모난 자리 하나만 따로 떼어 둔다
  const IG=K.grp(0,0,0),im=K.std(0xbcd8ee,.3,{metalness:.05,emissive:0x8fc0e8,emissiveIntensity:.12}),sl=(x0,x1,z0,z1)=>{const q=K.box(x1-x0,.5,z1-z0,im,(x0+x1)/2,YI-.5,(z0+z1)/2,IG);return q};sl(-BX,BX,SZ1,140);sl(-BX,BX,-420,SZ0);sl(-BX,SX0,SZ0,SZ1);sl(SX1,BX,SZ0,SZ1);
  K.inst(new T.CircleGeometry(1,22).rotateX(-1.57),K.std(0xffffff,.9),110,(o,c,i)=>{let x,z;do{x=(R()-.5)*124;z=70-R()*200}while(x>SX0-9&&x<SX1+9&&z>SZ0-6&&z<SZ1+6);o.position.set(x,YI+.05+i*.002,z);o.scale.set(3+R()*7,1,1.4+R()*3);c.setHex([0xffffff,0xd3e6f5,0xf6fafd][i%3])},IG);
  const NT=12,TI=K.inst(new T.BoxGeometry(1,.5,1),im,NT*6,()=>{},IG),ob=new T.Object3D(),tw=(SX1-SX0)/NT,td=(SZ1-SZ0)/6,to=[...Array(NT*6)].map(()=>R());
  // 다리: 기둥 여덟, 아치 셋
  const MD=K.grp(0,0,0),bc=K.std(0x8fa3b4,.7),pm=[],PX=i=>-45+i*13;K.box(170,1.5,9,bc,0,10,BZ,MD);K.box(170,.1,7.6,0x3f4852,0,11.5,BZ,MD);for(const q of[-1,1])K.box(170,.9,.3,K.std(0xdfe7ee,.6),0,11.5,BZ+q*4.2,MD);
  for(let i=0;i<8;i++){const m=K.std(0xb4bfc9,.8,{emissive:0xff5a1a,emissiveIntensity:0});pm.push(m);K.box(3,11.2,8,m,PX(i),-1,BZ,MD);K.box(4.4,1.6,10,m,PX(i),-1,BZ,MD)}
  for(const [a,b] of[[1,3],[3,5],[5,7]])for(const q of[-1,1]){const P=[];for(let i=0;i<=14;i++){const u=i/14;P.push(new T.Vector3(mix(PX(a),PX(b),u),11.4+7.5*Math.sin(Math.PI*u),BZ+q*4.2))}K.add(new T.TubeGeometry(new T.CatmullRomCurve3(P),28,.42,8),K.std(0x5f86a8,.5),0,0,0,MD);K.inst(new T.CylinderGeometry(.13,.13,1,6),K.std(0x5f86a8,.5),6,(o,c,i)=>{const u=(i+1)/7,h=7.5*Math.sin(Math.PI*u);o.position.set(mix(PX(a),PX(b),u),11.4+h/2,BZ+q*4.2);o.scale.y=h},MD)}
  const cars=[0xd33c33,0xf2f2ee,0x2d5fa8,0xe0a21c,0x1f7a5a].map((c,i)=>{const s=i%2?1:-1,g=K.car({color:c,ry:s>0?0:Math.PI});MD.add(g);return[g,s,i*37]});
  {const hs=[...Array(34)].map((_,i)=>{const s=i%2?1:-1;return[s*(BX+13+(i%5)*11+R()*4),-60-(i>>1)*9-R()*5,8+R()*6,8+R()*5,9+R()*19]});K.inst(new T.BoxGeometry(1,1,1).translate(0,.5,0),K.std(0xffffff,.8),34,(o,c,i)=>{const e=hs[i];o.position.set(e[0],2.6,e[1]);o.scale.set(e[2],e[4],e[3]);c.setHex([0xe8dccb,0xd3dde6,0xf1efe9,0xcfb9a6][i%4])},MD);K.inst(new T.BoxGeometry(1,1,1),K.std(0x5d7690,.4,{emissive:0xffc66a,emissiveIntensity:.35}),34*9,(o,c,i)=>{const e=hs[i/9|0],k=i%9;o.position.set(e[0]+(k%3-1)*e[2]*.28,2.6+e[4]*(.25+(k/3|0)*.26),e[1]+e[3]/2+.05);o.scale.set(e[2]*.17,e[4]*.13,.2)},MD);K.inst(new T.BoxGeometry(1,1,1),snw,34,(o,c,i)=>{const e=hs[i];o.position.set(e[0],2.9+e[4],e[1]);o.scale.set(e[2]+.6,.7,e[3]+.6)},MD)}
  // 초가집(옛날 나루)
  const OL=K.grp(0,2.4,0);[[-77,-34,.3],[-84,-58,.1],[77,-40,-.3],[86,-62,-.1],[-79,-84,.2],[79,-90,-.2]].forEach(([x,z,ry],i)=>{const g=K.house({x,z,ry:ry+(x<0?1:-1)*.7,w:12,d:8,h:4.6,rh:4,wall:0xd9b98c,roof:0xc99a52,chim:false},OL);g.wm.emissiveIntensity=1.5});
  // 사람들
  const PL=(c,k,p=S)=>{const g=K.doll({color:c,k},p);K.add(new T.SphereGeometry(.33,16,10,0,6.283,0,1.5),K.std(c,.9),0,1.55,0,g);K.add(new T.SphereGeometry(.1,10,8),snw,0,1.92,0,g);const s=K.add(new T.TorusGeometry(.27,.085,10,20),K.std(0xfff2d8,.9),0,1.27,0,g);s.rotation.x=1.57;return g},CL=[0xd8452f,0x3f77c9,0xe0a21c,0x2a8f7a,0xe0567a,0x7a4a8c],wdm=K.std(0x9a5a2c,.8);
  const sk=[...Array(9)].map((_,i)=>{const g=K.grp(0,YI,0),d=PL(CL[i%6],1.75+(i%3)*.22,g);d.position.y=.35;for(const s of[-1,1])K.box(.14,.34,1.3,K.std(0xc7d2dd,.25,{metalness:.6}),s*.3,0,0,g);return[g,d,-22+(i%5)*11+(i>4?5:0),26+(i>4?11:0)+R()*4,4+R()*3,.75+R()*.35,R()*6.28]});
  const sd=[0,1,2].map(i=>{const g=K.grp(0,YI,0);K.box(2.2,.24,2.8,wdm,0,.45,0,g);for(const s of[-1,1])K.box(.2,.45,3.1,0x5a3218,s*.8,0,0,g);const d=PL(CL[(i*2+1)%6],1.7,g);d.position.set(0,.05,-.2);const e=PL(CL[(i*2+4)%6],1.25,g);e.position.set(0,.4,.75);return g});
  // 보기 셋: 자, 올라가 보는 사람, 쳐다보는 사람
  const O1=K.grp(-14,YI,24),rule=K.grp(0,0,0,O1);K.box(1.5,11,.4,K.std(0xffd24a,.6,{emissive:0x8a5a00,emissiveIntensity:.35}),0,0,0,rule);for(let i=0;i<20;i++)K.box(i%5?.5:.95,.12,.06,0x26313f,i%5?.45:.24,.5+i*.52,.22,rule);const hole=K.add(new T.CylinderGeometry(1.7,1.7,.08,26),K.std(0x1c5a8a,.2),0,.05,0,O1);hole.castShadow=false;
  const O2=PL(0x2a8f7a,2.7),O3=PL(0xd8262a,2.7),cp=K.sign('기상청',1.5,.55,'#fff','#d8262a',160);cp.position.set(0,.78,.33);cp.scale.setScalar(.5);O3.add(cp);
  const eye=[...Array(12)].map(()=>{const m=K.add(new T.SphereGeometry(.42,12,9),K.std(0xffc93a,.4,{emissive:0xffa21a,emissiveIntensity:.9}));m.castShadow=false;return m}),sun=K.add(new T.SphereGeometry(5,24,18),new T.MeshBasicMaterial({color:0xffd45a,fog:false})),sgl=K.glow(0xffc24a,34,0,0,0,S,.8);sun.castShadow=false;
  const spot=K.glow(0xffe08a,13,0,0,0,S,0);
  // 자리 표시
  const fm=K.std(0xff4a1c,.4,{emissive:0xff3a10,emissiveIntensity:.8}),FR=[[0,1,SX0-.4,SX1+.4,SZ1+.4,SZ1+.4],[1,1,SX1+.4,SX1+.4,SZ1+.4,SZ0-.4],[2,1,SX1+.4,SX0-.4,SZ0-.4,SZ0-.4],[3,1,SX0-.4,SX0-.4,SZ0-.4,SZ1+.4]].map(([i,,x0,x1,z0,z1])=>{const l=Math.hypot(x1-x0,z1-z0)+.8,g=K.grp(x0,YI+.15,z0);g.rotation.y=Math.atan2(-(z1-z0),x1-x0);const b=K.box(l,.5,.8,fm,l/2-.4,0,0,g);return g}),arrow=K.grp(-19,YI+.3,BZ+5);{const y=K.std(0xffc93a,.4,{emissive:0xc07a00,emissiveIntensity:.7});K.box(1,.4,13.4,y,0,0,6.7,arrow);const h=K.add(new T.ConeGeometry(1.7,2.8,4),y,0,.2,14.2,arrow);h.rotation.x=1.57}
  const spk=K.inst(new T.OctahedronGeometry(.3,0),new T.MeshBasicMaterial({color:0xffffff}),26,()=>{}),sp=[...Array(26)].map(()=>[mix(SX0+1,SX1-1,R()),mix(SZ0+1,SZ1-1,R()),R()*6.28,1.5+R()*2]);
  // 나룻배
  const bt=K.grp(0,0,0),hs=new T.Shape();hs.moveTo(-8.2,2.3);hs.quadraticCurveTo(-6.6,0,-4.4,0);hs.lineTo(4.4,0);hs.quadraticCurveTo(6.6,0,8.2,2.3);hs.lineTo(7.4,2.3);hs.quadraticCurveTo(5.8,.7,4.2,.7);hs.lineTo(-4.2,.7);hs.quadraticCurveTo(-5.8,.7,-7.4,2.3);K.add(new T.ExtrudeGeometry(hs,{depth:5,bevelEnabled:false}),wdm,0,-.6,-2.5,bt);for(const s of[-1,1])K.box(11.4,1.35,.3,K.std(0xb06a34,.8),0,-.1,s*2.5,bt);[-3.6,-1.7,.2,2.1,4.0].forEach((x,i)=>{const d=K.doll({color:[0xf4efe2,0x3f77c9,0xf4efe2,0xe0567a,0xd8a23a][i],hat:i%2?null:0x20242e,k:1.9},bt);d.position.set(x,.1,(i%2?-.8:.7))});const mn=K.doll({color:0x8a6a4a,hat:0xd9b46a,k:2.05},bt);mn.position.set(-6.0,.9,0);const pole=K.cyl(.11,.11,13,0xc99a5a,-6.9,-4.4,1.0,bt,8);pole.rotation.z=.2;
  const snow=K.fall(260,[120,50,60],new T.SphereGeometry(.13,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  const A=X(1)+3.3,E1=L(1)+3.2,E2=L(1)+5.0,E3=L(1)+6.2,OX=-57,OZ=14;
  const cam=[[0,-16,7,58,-2,3.4,24],[X(0),12,9,55,1,3.2,22],[L(1)+2.4,2,11,54,0,3.6,20],[X(1),-4,10.4,51,0,3.8,20],[A,2,10.2,49,2,3.8,20],[A+1.3,9,6.4,37,13.2,3.8,20],[X(1)+4.9,10.5,6.2,36,13.4,3.8,20],[L(2)+.6,-44,13,47,-55,7,2],[X(2),-39,14,46,-53,7,0],[L(3)+1.8,-14,27,46,-18,3,-12],[X(3),-20,30,42,-18,1.6,-8],[L(4)+1.6,-14,22,34,-18,.6,0],[X(4),-23,20,33,-18.6,.6,0],[L(5)+1.6,-8,36,62,-8,0,-6],[X(5),-1,39,64,-6,0,-8],[L(6)+2.2,8,11,48,-2,4.6,0],[DUR,-6,9.6,43,3,4.4,2]];
  const say=t=>t>=L(1)-.3&&t<L(2)+.2;
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);snow(t,.1,c[3],-2,c[2]-48,1);
    // 스케이트와 썰매. 보기가 나오면 양옆으로 물러난다
    const aw=sm(L(1)+.5,L(1)+3.4,t);sk.forEach(([g,d,x,z,r,w,p],i)=>{const a=t*w+p,s=x<0?-1:1;g.visible=aw<.99;g.position.set(x+Math.cos(a)*r+s*aw*aw*70,YI,z+Math.sin(a)*r*.6);g.rotation.y=-a;d.rotation.x=.16;d.rotation.z=.2*Math.sin(t*4+i)});
    sd.forEach((g,i)=>{const s=i%2?1:-1,u=((t*(.13+.02*i)+i*.34)%1);g.visible=aw<.99;g.position.set(s*mix(-46,46,u)+s*aw*60,YI,[33,41,24][i]);g.rotation.y=s*Math.PI/2;g.rotation.x=.03*Math.sin(t*9+i)});
    // 자로 재기, 올라가 보기, 쳐다보기
    const no=sm(A,A+.5,t),q1=back(E1-.5,E1,t)*(1-no),q2=back(E2-.5,E2,t)*(1-no),q3=back(E3-.5,E3,t);O1.visible=q1>.01;O1.scale.setScalar(Math.max(.01,q1));rule.position.y=-3.4+1.5*Math.sin((t-E1)*3.2);O2.visible=q2>.01;O2.scale.setScalar(2.7*Math.max(.01,q2));O2.position.set(0,YI+1.5*Math.abs(Math.sin((t-E2)*3.6)),24);
    // 기상청 사람: 날마다 강가로 나와서 본다
    const bank=t>L(2)-.55,day=(t-L(2)+.5)/2.0,dk=day-Math.floor(day),go=t<X(2)+.3?sm(0,.28,dk)*(1-sm(.86,1,dk)):1,late=t>L(6)-1.2;O3.visible=q3>.01&&!late;const hopA=t>A&&t<X(1)+4.6?.9*Math.abs(Math.sin((t-A)*5))*(1-sm(A+.8,A+1.3,t)):0;
    if(!bank){O3.scale.setScalar(2.7*Math.max(.01,q3)*(1+.18*no));O3.position.set(14,YI+hopA,24);O3.rotation.set(.12*sm(A+1,A+1.6,t),-.25+.5*Math.sin(t*1.4)*sm(A+1.2,A+2,t),0)}else{O3.scale.setScalar(3.4);O3.position.set(mix(-72,OX-5,go),2.9+.5*Math.abs(Math.sin(t*11))*(go>.02&&go<.98?1:0),OZ);O3.rotation.set(0,1.15,0);O3.rotation.z=-.1*sm(.35,.5,dk)}
    spot.material.opacity=.75*no*(bank?0:1);spot.position.set(14,5,23);
    const sv=bank&&t<X(2)+.6;sun.visible=sgl.visible=sv;if(sv){const a=Math.PI*(1-dk);sun.position.set(-62+Math.cos(a)*52,4+Math.sin(a)*24,-44);sgl.position.copy(sun.position);sgl.position.z+=6}
    const see=bank?(t<L(3)-.2?sm(.3,.42,dk)*(1-sm(.8,.88,dk)):0)+sm(L(4)+.2,L(4)+.6,t)*(1-sm(L(5)+4.4,L(5)+5,t)):0;eye.forEach((m,i)=>{const k=((i+t*2.4)%12)/12;m.visible=see>.01;m.scale.setScalar(Math.max(.01,see*(.7+.5*k)));m.position.set(mix(OX-3.6,SX0+6,k),mix(7.6,YI+.8,k),mix(OZ-.6,3,k))});
    // 두 번째와 네 번째 기둥
    [[1,L(3)+1.4],[3,L(3)+2.3]].forEach(([i,a])=>{const k=back(a,a+.4,t)*(1-sm(X(5),X(5)+.6,t));pm[i].emissiveIntensity=k*(.75+.25*Math.sin(t*6))});
    const pl=(1-sm(X(3)+.1,X(3)+.4,t));K.lab('p2','두 번째',PX(1),14,BZ+5,sm(L(3)+1.5,L(3)+1.8,t)*pl);K.lab('p4','네 번째',PX(3),14,BZ+5,sm(L(3)+2.4,L(3)+2.7,t)*pl);
    const ak=back(L(3)+3.6,L(3)+4.4,t)*(1-sm(X(3)+.2,X(3)+.7,t));arrow.visible=ak>.01;arrow.scale.set(1,1,Math.max(.01,ak));K.lab('m','위로 100미터',-19,YI+1.4,-9,sm(L(3)+4.2,L(3)+4.5,t)*pl);
    const fo=1-sm(X(5)+.1,X(5)+.7,t);FR.forEach((g,i)=>{const a=L(3)+4.5+i*.2,k=sm(a,a+.25,t)*fo;g.visible=k>.01;g.scale.set(Math.max(.01,k),Math.max(.01,fo),Math.max(.01,fo))});
    // 그 자리에 얼음이 덮였다가 다시 물이 보인다
    for(let i=0;i<NT*6;i++){const x=SX0+tw*(i%NT+.5),z=SZ0+td*((i/NT|0)+.5),r=to[i],k=(1-sm(L(3)+4.3+r*.5,L(3)+4.8+r*.5,t))+sm(L(4)+.8+r*1.6,L(4)+1.2+r*1.6,t)*(1-sm(L(5)+1.6+r*1.0,L(5)+2.1+r*1.0,t));ob.position.set(x,YI-.25-(1-k)*.9,z);ob.scale.set(tw*Math.max(.01,k)*1.002,1,td*Math.max(.01,k)*1.002);ob.updateMatrix();TI.setMatrixAt(i,ob.matrix)}TI.instanceMatrix.needsUpdate=true;
    const wk=sm(L(3)+4.8,L(3)+5.3,t)*(1-sm(L(4)+1.4,L(4)+2,t))+sm(L(5)+2.4,L(5)+3,t)*(1-sm(X(5),X(5)+.5,t));spk.visible=wk>.01;sp.forEach((e,i)=>{ob.position.set(e[0],YI+.25,e[1]);ob.rotation.set(0,t+e[2],0);ob.scale.setScalar(Math.max(.001,wk*Math.max(0,Math.sin(t*e[3]+e[2]))));ob.updateMatrix();spk.setMatrixAt(i,ob.matrix)});ob.rotation.set(0,0,0);spk.instanceMatrix.needsUpdate=true;
    K.lab('ok','언 거예요',-19,YI+1.6,2,sm(L(4)+2.8,L(4)+3.1,t)*(1-sm(X(4),X(4)+.3,t)));K.lab('no','아직 물',-19,YI+1.6,2,sm(L(5)+2.7,L(5)+3.0,t)*(1-sm(X(5),X(5)+.3,t)));
    // 다리와 건물이 가라앉고 나룻배가 건넌다
    const sink=sm(L(6)-.2,L(6)+2.4,t);MD.visible=sink<.995;MD.position.y=-44*sink;IG.position.y=-4*sm(L(6)-.4,L(6)+1.4,t);IG.visible=IG.position.y>-3.9;const ok=back(L(6)+1.4,L(6)+2.6,t);OL.visible=ok>.01;OL.scale.y=Math.max(.01,ok);
    const bx=mix(-24,17,clamp((t-L(6)-.6)/(DUR-L(6)-.6)));bt.visible=t>L(6)+.3;bt.position.set(bx,st.h(bx,14,t)+.5-3*(1-sm(L(6)+.3,L(6)+1.4,t)),14);bt.rotation.set(.03*Math.sin(t*1.6),.12,.035*Math.sin(t*1.9));pole.rotation.z=.2+.16*Math.sin(t*2.2);
    cars.forEach(([g,s,p])=>{const u=((p+15*t)%170+170)%170-85;g.position.set(s*u,11.6,BZ+s*1.9)});
    K.ask(['두께를 잰다','올라가 본다','쳐다본다'],sm(E1-.6,E1,t)*(1-sm(X(1)+4.6,X(1)+5.1,t)),t>A+.4?2:-1);K.timer(1-(t-X(1))/3.2,t>X(1)?1:0)}}
export const cues=(L,X,DUR)=>{const A=X(1)+3.3;return[[0,'wind',.06,DUR,340,.6,1],[.5,'whoosh',.12,.8,1200,2200],[2.3,'whoosh',.12,.8,1400,2400],[4.2,'whoosh',.12,.8,1100,2100],[6.0,'whoosh',.1,.8,1300,2300],[L(1)+2.8,'pop',.22,420],[L(1)+4.6,'pop',.22,520],[L(1)+5.8,'pop',.22,620],...[0,1,2,3,4,5].map(i=>[X(1)+.2+i*.52,'tick',.2]),[A+.4,'bell',.28,784,2],...[0,1,2].map(i=>[L(2)-.1+i*2,'thud',.16,150,.15]),...[0,1,2].map(i=>[L(2)+.4+i*2,'pop',.16,700]),[L(3)+1.4,'thud',.3,100,.4],[L(3)+2.3,'thud',.3,110,.4],[L(3)+3.7,'rise',.14,.7,300,600],[L(3)+4.6,'pop',.2,560],...[0,1,2,3,4].map(i=>[L(4)+.95+i*.34,'clang',.09]),[L(4)+2.8,'bell',.24,880,1.6],[L(5)+1.8,'drip',.2,900],[L(5)+2.2,'drip',.2,1100],[L(5)+2.6,'drip',.18,1000],[L(6)-.1,'whoosh',.24,2.4,500,120],[L(6)+3.2,'drip',.14,600],[L(6)+4.6,'drip',.14,640],[L(6)+6.0,'drip',.12,600]]};
