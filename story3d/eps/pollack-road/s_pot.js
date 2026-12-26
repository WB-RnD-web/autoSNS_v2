import {sm,mix,path,back,clamp} from './lib.js';
// 명태 한 마리의 모양: 길이 1, 머리가 +x, 등이 +y. hi 면 곱게(가까이 볼 것), 아니면 성기게(무더기). dry 면 말린 것(색은 재질 색으로 준다)
function codGeo(K,hi=1,dry=0){const {T}=K,P=[],C=[],I=[],V=(x,y,z,c)=>{P.push(x,y,z);C.push(...c);return P.length/3-1};
  let pr=[[.5,.006,.005,-.014],[.465,.03,.022,-.01],[.41,.054,.038,-.004],[.33,.076,.05,0],[.21,.093,.056,0],[.07,.09,.051,-.004],[-.09,.072,.04,-.002],[-.22,.049,.028,0],[-.33,.03,.017,.002],[-.41,.02,.01,.004],[-.45,.021,.006,.004]];
  if(hi){const q=[];pr.forEach((a,i)=>{q.push(a);const b=pr[i+1];if(b)q.push(a.map((v,j)=>(v+b[j])/2+(j==1||j==2?.0015:0)))});pr=q}
  const m=hi?16:7,bk=dry?[.6,.57,.55]:[.3,.29,.22],sd=dry?[.84,.82,.8]:[.6,.57,.46],be=dry?[1,1,1]:[.95,.94,.9],fn=dry?[.62,.58,.54]:[.33,.3,.23];
  pr.forEach(([x,h,w,y],i)=>{for(let j=0;j<=m;j++){const a=j/m*6.2832,s=Math.sin(a),k=s>.3?0:s>-.25?1:2,sp=k<2&&Math.sin(x*61+j*2.1)*Math.sin(x*33-j*1.3)>.22?.72:1;V(x,y+s*h,Math.cos(a)*w,(k==0?bk:k==1?sd:be).map(v=>v*sp))}});
  for(let i=0;i<pr.length-1;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,b,a+1,b,b+1,a+1)}
  const tri=(a,b,c,k=fn)=>I.push(V(...a,k),V(...b,k),V(...c,k)),fin=(x0,x1,y,yt)=>{tri([x0,y,0],[x0-(x0-x1)*.42,yt,0],[x1,y*.8,0]);tri([x0-(x0-x1)*.42,yt,0],[x1-.012,yt*.8,0],[x1,y*.8,0])};
  fin(.2,.06,.08,.165);fin(.01,-.17,.075,.135);fin(-.2,-.33,.045,.09);fin(.03,-.16,-.08,-.13);fin(-.19,-.33,-.045,-.085);
  tri([-.43,.022,0],[-.56,.095,0],[-.525,0,0]);tri([-.43,.022,0],[-.525,0,0],[-.43,-.014,0]);tri([-.43,-.014,0],[-.525,0,0],[-.56,-.09,0]);
  for(const s of[-1,1]){tri([.2,.0,s*.055],[.075,-.045,s*.12],[.07,.012,s*.1]);const ball=(r,x,z,c)=>{const g=new (hi?T.IcosahedronGeometry:T.OctahedronGeometry)(r,hi?2:0),p=g.attributes.position,b=P.length/3;for(let i=0;i<p.count;i++)V(x+p.getX(i),.022+p.getY(i),z+p.getZ(i),c);for(let i=0;i<p.count;i++)I.push(b+i)};ball(.02,.392,s*.031,dry?[.75,.7,.62]:[.96,.93,.8]);ball(.013,.395,s*.0435,[.04,.04,.05]);if(hi)tri([.497,-.016,s*.007],[.43,-.034,s*.0365],[.435,-.022,s*.0375],[.12,.08,.07])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
const codMat=(K,c=0xffffff,o={})=>K.std(c,.5,{vertexColors:true,side:K.T.DoubleSide,...o});
// 움직이는 명태. wag(각도, 세기)로 몸을 흔든다. scarf 면 빨간 목도리(우리 동태), ice 면 살얼음
function cod(K,{len=2,color=0xffffff,scarf=0,ice=0,dry=0,em=0,p}={}){const {T}=K,g=K.grp(0,0,0,p||K.S),b=K.grp(0,0,0,g),ge=codGeo(K,1,dry),m=new T.Mesh(ge,codMat(K,color,em?{emissive:color,emissiveIntensity:em}:{}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;b.add(m);b.scale.setScalar(len);g.m=m;
  const A=ge.attributes.position,X=A.array.slice();g.wag=(ph,k=1)=>{for(let i=0;i<A.count;i++){const x=X[i*3],w=Math.max(0,.3-x);A.array[i*3+2]=X[i*3+2]+k*.32*Math.pow(w,1.35)*Math.sin(ph+x*5)}A.needsUpdate=true};
  if(scarf){const r=K.std(0xe0302a,.9,{emissive:0x5a0c08,emissiveIntensity:.5}),r2=K.std(0xc41f1c,.9,{emissive:0x4a0806,emissiveIntensity:.5}),wh=K.std(0xfff4e0,.9,{emissive:0x6a5a40,emissiveIntensity:.35});[.212,.24,.268].forEach((x,i)=>{const q=K.add(new T.TorusGeometry(.081,.021,10,26),i==1?r2:r,x,0,0,b);q.rotation.set(0,Math.PI/2,(i-1)*.1);q.scale.set(.76,1.13,1)});
    // 매듭과 뒤로 나부끼는 두 자락(흰 줄, 술)
    const e=K.grp(.236,.012,.074,b);K.add(new T.SphereGeometry(.036,14,10),r2,0,0,.004,e).scale.set(1,1,.75);[[.34,.27,0],[-.1,.21,.012]].forEach(([a,l,z])=>{const g2=K.grp(0,0,z,e);g2.rotation.z=a;K.rbox(l,.062,.016,.007,r,-l/2-.012,-.031,0,g2);for(const u of[.6,.78])K.box(.018,.064,.019,wh,-l*u-.012,-.032,0,g2);for(let k=0;k<5;k++)K.box(.034,.007,.008,wh,-l-.026,-.03+k*.0132,0,g2)});g.tail=e}
  if(ice){const im=K.std(0xe8f7ff,.15,{transparent:true,opacity:.85,emissive:0x9fd8ff,emissiveIntensity:.35});[[.33,.075,.02],[.12,.09,-.02],[.02,.085,.022],[-.08,.07,0],[-.2,.045,.01],[.28,-.02,.052],[.1,.02,.052],[-.05,-.01,.043],[-.18,.01,.03],[.4,.05,.01]].forEach(([x,y,z],i)=>{const q=K.add(new T.OctahedronGeometry(.017+.008*(i%3),0),im,x,y,z,b);q.rotation.set(i,i*2,i*3);q.castShadow=false})}
  return g}
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S}=K,PI=Math.PI;const st=K.stage('room',{night:true,sky:'dusk',wall:'#ead9b8'});
  // 밥상
  const wd=K.std(0x7a3f22,.45),TY=1.1;K.rbox(8.4,.2,3.6,.09,wd,0,TY-.2,.3);K.rbox(7.8,.22,3.1,.05,K.std(0x5a2c18,.6),0,TY-.42,.3);for(const x of[-3.7,3.7])for(const z of[-1.1,1.7])K.cyl(.16,.1,TY-.4,wd,x,0,z,S,10);
  // 가스불과 양은 냄비
  const px=-1.9,pz=.2,py=TY+.34;K.rbox(2,.26,1.8,.08,K.std(0x3a4048,.5,{metalness:.3}),px,TY,pz);const fl=[...Array(12)].map((_,i)=>K.glow(0x4f9aff,.55,px+Math.cos(i/12*6.28)*.8,TY+.34,pz+Math.sin(i/12*6.28)*.8,S,.9));
  const gold=K.std(0xe8b84a,.32,{metalness:.45,emissive:0x5a3a08,emissiveIntensity:.35,side:T.DoubleSide}),pr=[[.02,0],[.95,0],[1.08,.12],[1.14,.5],[1.16,.98],[1.24,1.02],[1.24,1.06],[1.12,1.05],[1.09,.5],[1.0,.1]].map(a=>new T.Vector2(...a));K.add(new T.LatheGeometry(pr,48),gold,px,py,pz);
  for(const s of[-1,1]){const h=K.add(new T.TorusGeometry(.22,.055,8,18,PI),gold,px+s*1.16,py+.8,pz);h.rotation.set(PI/2,0,s*-PI/2)}
  const soup=K.add(new T.CylinderGeometry(1.1,1.08,.1,40),K.std(0xc8401c,.25,{emissive:0x7a1a06,emissiveIntensity:.5}),px,py+.72,pz);
  const bits=[...Array(26)].map((_,i)=>{const a=i*2.4,r=.95*Math.sqrt((i+.5)/26),k=i%4;const q=k==0?K.rbox(.26,.16,.24,.03,0xfff7e4,0,0,0):k==1?K.cyl(.17,.17,.08,0xf3ecd0,0,0,0,S,16):k==2?K.cyl(.09,.09,.09,0x5fae3a,0,0,0,S,10):K.cyl(.07,.07,.07,0xd8281a,0,0,0,S,8);q.q=[px+Math.cos(a)*r,pz+Math.sin(a)*r,i];return q});
  const lid=K.grp();{const q=K.add(new T.SphereGeometry(1.7,40,14,0,6.2832,0,.72),gold,0,-1.28,0,lid);q.scale.y=1;K.cyl(.05,.05,.14,0x2a2320,0,.4,0,lid,10);K.add(new T.SphereGeometry(.13,14,10),K.std(0x2a2320,.4),0,.6,0,lid)}
  const steam=K.smoke(16,{color:0xfff4e4}),dr=[...Array(34)].map(()=>[R()*6.28,1.2+R()*2.6,2.4+R()*3,.04+R()*.06]),DR=K.inst(new T.SphereGeometry(1,8,6),K.std(0xe05a24,.3,{emissive:0x8a2408,emissiveIntensity:.5}),34,()=>{}),ob=new T.Object3D();
  // 밥과 반찬
  const bowl=(x,z,r,c,f)=>{K.cyl(r,r*.62,r*.62,K.std(c,.4),x,TY,z,S,26);K.add(new T.SphereGeometry(r*.9,20,10,0,6.3,0,1.57),K.std(f,.9),x,TY+r*.55,z).scale.y=.45};bowl(-3.55,1.2,.42,0xf4f1ea,0xfffdf4);bowl(-.35,-.85,.36,0xf4f1ea,0xd8452f);bowl(.55,-1.0,.34,0xe9efe9,0x5f9a3a);bowl(3.6,1.35,.42,0xf4f1ea,0xfffdf4);for(const x of[-2.95,3.0]){K.rbox(.09,.04,1.1,.02,K.std(0xc9ced6,.3,{metalness:.7}),x,TY,1.35);const s=K.add(new T.SphereGeometry(.15,14,8),K.std(0xc9ced6,.3,{metalness:.7}),x,TY+.05,.75);s.scale.set(1,.3,1.3)}
  const wl=new T.PointLight(0xffc070,30,14,1.5);wl.position.set(.5,4.2,4.4);S.add(wl);
  // 창밖 눈
  const sn=[...Array(26)].map(()=>[R(),R(),.03+R()*.03]),SN=K.inst(new T.SphereGeometry(1,6,5),new T.MeshBasicMaterial({color:0xffffff}),26,()=>{});SN.castShadow=false;const pn=K.box(3,2.2,.02,new T.MeshBasicMaterial({color:0x274a86}),2.88,1.5,-4.3);pn.castShadow=false;K.glow(0xdfe8ff,1.0,3.6,3.2,-4.22,S,.9);
  // 지구본
  const gx=2.55,gz=-.35,gy=TY+1.62,gg=K.grp(gx,TY,gz),RG=1.18;K.cyl(.55,.7,.14,0x6b3a20,0,0,0,gg,28);K.cyl(.09,.12,.42,0x6b3a20,0,.1,0,gg,12);const arc=K.add(new T.TorusGeometry(1.3,.045,10,40,PI*1.05),K.std(0xd9a53a,.35,{metalness:.6}),0,1.62,-.05,gg);arc.rotation.set(0,.0,PI*.98);
  const gl=K.globe(RG,{sea:'#2f7fc4',land:'#a9c97c',hl:{'South Korea':'#ff5a3c'}},gg);gl.position.y=1.62;gl.children[1].visible=false;const pin=(la,lo,c)=>{const p=gl.at(la,lo,0),g=K.grp(...p,gl);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...p).normalize());K.cyl(.012,.012,.22,0xf4f1ea,0,0,0,g,8);K.add(new T.SphereGeometry(.06,14,10),K.std(c,.3,{emissive:c,emissiveIntensity:.5}),0,.25,0,g);g.gl=K.glow(c,.5,0,.25,0,g,.8);return g};
  const p1=pin(38.6,130.5,0xff3b2a),p2=pin(54,151,0xffd23c),rt=K.route([[54,151],[50,148.5],[46.4,144.3],[45.7,142],[44,139.6],[41,135.5],[38.8,131.2]].map(a=>gl.at(a[0],a[1],.035)),{color:0xffe14a,w:.016},gl);
  // 이름 꼬리표를 줄에 매달았다
  const NM=['생태','노가리','백태','동태','북어','먹태','황태','코다리','깡태','파태','노랑태','더덕북어'],yy=x=>4.0+.036*x*x-.3;const tg=NM.map((s,i)=>{const x=-3.95+i*.72,g=K.grp(x,yy(x),-.9+(i%2)*.02);const w=s.length>3?.86:s.length>2?.72:.6;K.rbox(w,.36,.03,.05,K.std(0xfff3d2,.8),0,-.6-(i%2)*.34,0,g);const q=K.sign(s,w*.94,.31,'#fff3d2','#5a2c18',120);q.position.set(0,-.42-(i%2)*.34,.035);g.add(q);K.box(.015,.24+(i%2)*.34,.015,0x8a5a34,0,-.25-(i%2)*.34,0,g);g.q=i;return g});
  const line=K.add(new T.TubeGeometry(new T.CatmullRomCurve3([...Array(9)].map((_,i)=>{const x=-6+i*1.5;return new T.Vector3(x,yy(x),-.9)})),40,.018,6),K.std(0x8a5a34,.8));
  const me=cod(K,{len:2.5,color:0xa4ccf4,scarf:1,ice:1,em:.1}),he=cod(K,{len:2.4,color:0xf2e6a8,em:.05});
  const J=L(0)+(X(0)-L(0))*.52,HY=TY+.22,hop=(t,n)=>Math.abs(Math.sin(t*PI*n));
  const cm=[[0,-3.0,3.7,4.7,-1.9,2.35,.2],[J-.1,-2.7,3.5,5.4,-1.75,2.35,.2],[J+1.1,-.5,3.0,6.4,-.4,2.1,.3],[L(1)+.4,.6,2.6,5.6,.5,1.65,.6],[X(1),1.3,2.3,5.4,1.0,1.35,.6],[L(2)+1.2,2.0,2.8,6.2,1.7,1.75,.1],[X(2),2.4,3.0,5.4,2.0,1.95,-.1],[L(3)+1,2.4,3.4,4.0,2.4,2.4,-.2],[X(3),2.2,3.5,4.1,2.4,2.4,-.2],[L(4)+1.6,.3,2.4,6.2,.1,1.55,.5],[L(4)+5.2,.0,2.5,6.0,-.1,1.6,.6],[X(4)-1,.1,2.5,7.0,.0,1.95,.4],[L(5)+.6,1.2,2.6,6.6,1.2,1.75,.2],[X(5)-.6,2.3,3.1,4.4,2.3,2.45,-.2],[DUR,2.52,3.3,2.2,2.55,2.75,-.3]];
  return t=>{const c=path(cm,t);K.cam(c.slice(0,3),c.slice(3,6),42);st.up(t);K.hud('','',0);K.note('',0);
    fl.forEach((g,i)=>g.scale.setScalar(.5+.12*Math.sin(t*23+i*2)));soup.position.y=py+.72+.015*Math.sin(t*9);bits.forEach(q=>q.position.set(q.q[0]+.03*Math.sin(t*3+q.q[2]),py+.74+.05*Math.sin(t*7+q.q[2]*1.7),q.q[1]+.03*Math.cos(t*2.6+q.q[2])));
    const o=sm(J-.05,J+.6,t);steam(t,px,py+.9,pz,{rise:2.8,size:1.5,speed:.34,wind:.5,spread:.45,a:.3+.45*o});
    // 뚜껑: 들썩이다가 날아가 상 왼쪽에 내려앉는다
    const f=clamp((t-J)/1.15),rk=(1-f)*(t<J?1:0);const w=t*15;lid.position.set(px-.1*rk-f*1.75,py+1.06+rk*(.16+.13*Math.abs(Math.sin(w)))+3.4*f*(1-f)*4*.55-f*(py+1.06-TY-.12),pz-.15*rk+f*-1.0);lid.rotation.set(rk*.12*Math.sin(w*.7)+f*6.28,0,rk*(.24+.12*Math.sin(w))+f*(1-f)*2);
    for(let i=0;i<34;i++){const d=dr[i],u=t-J-.02-(i%5)*.03,k=u>0&&u<1.3?1:0;ob.position.set(px+Math.cos(d[0])*(.5+d[1]*u*.7),py+.9+d[2]*u*1.6-4.6*u*u,pz+Math.sin(d[0])*(.4+d[1]*u*.5));ob.scale.setScalar(Math.max(.001,d[3]*k));ob.updateMatrix();DR.setMatrixAt(i,ob.matrix)}DR.instanceMatrix.needsUpdate=true;
    for(let i=0;i<26;i++){const q=sn[i];ob.position.set(1.5+q[0]*2.75+.1*Math.sin(t+i),3.62-((q[1]+t*.11)%1)*2.05,-4.2);ob.scale.setScalar(q[2]);ob.updateMatrix();SN.setMatrixAt(i,ob.matrix)}SN.instanceMatrix.needsUpdate=true;
    // 우리 동태
    const h1=clamp((t-L(1)-.3)/(X(1)-L(1)-.3)),bk=sm(L(4)-.5,L(4)+.5,t);let x,y,z=pz,rz=0,ry=0,s=1,wa=.7;
    if(t<J-.22){x=px+.25;y=py+1.05+.12*Math.sin(t*12)+.1*sm(0,.5,t);rz=-PI/2+.35+.12*Math.sin(t*14);wa=1.5}
    else if(t<J){x=px;y=py+.1;rz=PI/2}
    else{const u=clamp((t-J)/1.15);x=mix(px,0,u);z=mix(pz,1.15,u);y=mix(py+.6,HY,u)+2.0*4*u*(1-u);rz=mix(1.35,-.5,u)*(1-sm(.9,1,u));ry=-.0;wa=1.6*(1-u)+.6;
      const lk=t>L(2)?.12*Math.sin(t*3)*(1-sm(L(4)-.4,L(4),t)):0;x+=1.05*h1-(.35)*bk*1;y+=.38*hop(h1,4)*(h1<1?1:0);rz+=.22*Math.cos(h1*PI*8)*(h1>0&&h1<1?1:0);ry+=.42*sm(L(1),L(1)+.6,t)*(1-bk)+lk;y+=t>X(0)&&!h1?.05*Math.abs(Math.sin(t*6)):0;
      const v=clamp((t-L(5)-(X(5)-L(5))*.55)/1.1),q0=new T.Vector3(.7,HY,1.15);if(t>L(5)){const a=clamp((t-L(5))/((X(5)-L(5))*.55));y+=.3*hop(a,3)*(a<1?1:0)}if(v>0){const e=new T.Vector3();p1.getWorldPosition(e);const ee=v*v*(3-2*v);x=mix(q0.x,e.x,ee);z=mix(q0.z,e.z+.1,ee);y=mix(q0.y,e.y,ee)+1.1*4*v*(1-v)*.6;rz=mix(.9,-1.1,v);s=mix(1,.04,Math.pow(v,1.6));wa=1.6}}
    me.position.set(x,y,z);me.rotation.set(0,ry,rz);me.scale.setScalar(s);me.visible=s>.05&&!(t>=J-.22&&t<J);me.wag(t*(wa>1?16:7),wa);me.tail.rotation.z=.25*Math.sin(t*6);
    const k=back(L(4)+(X(4)-L(4))*.51,L(4)+(X(4)-L(4))*.51+.5,t)*(1-sm(L(5)+.2,L(5)+.8,t));he.visible=k>.01;he.scale.setScalar(Math.max(.01,k));he.position.set(-1.8,HY+.05+.12*Math.abs(Math.sin(t*4)),1.75);he.rotation.y=.12;he.wag(t*9,.8);
    // 지구본
    const g=back(L(2)-.1,L(2)+.6,t)*(1-sm(L(4)-.1,L(4)+.5,t))+back(L(5)+.1,L(5)+.8,t);gg.visible=g>.01;gg.scale.setScalar(Math.max(.01,g));const no=sm(L(3)+.9,L(3)+2.2,t)*(1-sm(L(4)+1,L(5),t));gl.face(mix(34,44,no),mix(130,141,no),.06*Math.sin(t*.8)+(1-sm(L(2),L(2)+1.6,t))*-2.2);
    const pk=back(L(2)+(X(2)-L(2))*.6,L(2)+(X(2)-L(2))*.6+.4,t),pj=back(L(3)+1.6,L(3)+2.0,t);p1.visible=pk>.01;p1.scale.setScalar(Math.max(.01,pk));p2.visible=pj>.01;p2.scale.setScalar(Math.max(.01,pj*1.2));p1.gl.material.opacity=.5+.4*Math.sin(t*6);p2.gl.material.opacity=.6+.4*Math.sin(t*7);rt.set(sm(L(3)+2.0,X(3)+.4,t));rt.visible=t>L(3)+2;
    const p=new T.Vector3();p1.getWorldPosition(p);K.lab('e','동해',p.x,p.y+.27,p.z,pk*(1-sm(L(3)+.5,L(3)+.8,t)));
    // 이름 꼬리표
    const D0=L(4)+(X(4)-L(4))*.765;line.visible=t>D0-.3&&t<L(5)+1.6;tg.forEach((q,i)=>{const a=back(D0+i*.11,D0+.4+i*.11,t)*(1-sm(L(5)+.9,L(5)+1.5,t));q.visible=a>.01;q.scale.setScalar(Math.max(.01,a));q.rotation.z=.1*Math.sin(t*2.2+i*.9)});line.scale.y=1;
    const a4=L(4)+(X(4)-L(4))*.51;K.lab('m','동태',me.position.x+.2,HY+.5,1.15,sm(a4+1.6,a4+1.9,t)*(1-sm(D0+1.3,D0+1.6,t)));K.lab('h','생태',-1.8,HY+.42,1.75,sm(a4+.4,a4+.7,t)*(1-sm(D0+1.3,D0+1.6,t)))}}
export const cues=(L,X,DUR)=>{const J=L(0)+(X(0)-L(0))*.52,D0=L(4)+(X(4)-L(4))*.765;return[...[...Array(8)].map((_,i)=>[.05+i*.28,'tick',.3]),[.1,'clang',.12],[J-.8,'clang',.14],[J,'whoosh',.4,.9,300,2200],[J+.02,'pop',.35,300],[J+1.12,'thud',.35,110,.3],[J+1.2,'clang',.22],...[...Array(4)].map((_,i)=>[L(1)+.5+i*(X(1)-L(1)-.3)/4,'thud',.18,160,.15]),[L(2)-.05,'pop',.28,420],[L(2)+(X(2)-L(2))*.6,'pop',.25,620],[L(3)+1.6,'bell',.2,880,1.2],[L(3)+2,'rise',.12,1.6,300,700],[L(4)+(X(4)-L(4))*.51,'pop',.28,480],...[...Array(12)].map((_,i)=>[D0+i*.11,'pop',.12,500+i*40]),[L(5)+(X(5)-L(5))*.55,'whoosh',.35,1.0,300,1800],[L(5)+(X(5)-L(5))*.55+1.05,'drip',.35,900]]};
