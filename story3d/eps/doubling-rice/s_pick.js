import {sm,mix,path,back,clamp} from './lib.js';
// 이 편에 되풀이해 나오는 물건: 쌀알, 밥그릇, 쌀 더미, 쌀가마, 옆집 아저씨(초록 옷에 밀짚모자)
const kit=K=>{const {T,S}=K,PI=Math.PI;let sd=771;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;const H={R};
  H.gG=new T.SphereGeometry(.5,10,7);H.gG.scale(1,.46,.4);H.gM=K.std(0xfffaf0,.5,{emissive:0xfff0d2,emissiveIntensity:.16});
  const grains=(bg,cs,sh,n,a,b)=>K.tex(512,512,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){x.save();x.translate(R()*w,R()*h);x.rotate(R()*6.28);x.fillStyle=sh;x.beginPath();x.ellipse(2,3,a+1,b+1,0,0,7);x.fill();x.fillStyle=cs[i%cs.length];x.beginPath();x.ellipse(0,0,a,b,0,0,7);x.fill();x.restore()}});
  const rawT=grains('#e2d3b2',['#fffaf0','#f6ecd8','#fdf5e4'],'rgba(140,110,70,.35)',1500,14,6),ckT=grains('#f4efe6',['#ffffff','#fbf8f2','#fffdf8'],'rgba(150,140,130,.28)',900,19,11);
  const mat=(t,rep,e)=>{const q=t.clone();q.repeat.set(rep,rep);q.needsUpdate=true;return K.std(0xffffff,.85,{map:q,side:T.DoubleSide,emissive:0xfff2da,emissiveIntensity:e})};
  // 더미: 바닥 반지름 1, 높이 1 짜리를 늘려 쓴다. ck 면 지은 밥
  const hg=ck=>{const N=12,M=36,p=[],u=[],ix=[];for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){const q=j/N,a=i%M/M*PI*2,y=(ck?Math.pow(Math.max(0,Math.cos(q*PI/2)),.8):(1.02-Math.sqrt(q*q+.03))/.847)+(1-q)*q*.16*Math.sin(a*5+q*9)*Math.sin(a*3-q*12),r=q*(1+.05*Math.sin(a*4+1)*q*(ck?0:1));p.push(Math.cos(a)*r,y,Math.sin(a)*r);u.push(.5+Math.cos(a)*r/2,.5+Math.sin(a)*r/2)}for(let j=0;j<N;j++)for(let i=0;i<M;i++){const a=j*(M+1)+i,b=a+M+1;ix.push(a,a+1,b+1,a,b+1,b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g};
  const HG=[hg(0),hg(1)];H.heap=(rep=2,ck=false,p=S)=>{const m=K.add(HG[ck?1:0],mat(ck?ckT:rawT,rep,ck?.2:.12),0,0,0,p);m.set=(r,h)=>{m.visible=r>.004;m.scale.set(Math.max(.004,r),Math.max(.003,h),Math.max(.004,r))};return m};
  // 밥그릇: 반지름 r. g.rice(k) 로 지은 밥이 찬다(1이면 소복이)
  const IN=[[0,.1],[.42,.12],[.65,.22],[.85,.42],[.94,.68]];H.inY=q=>{for(let i=0;i<4;i++)if(q<=IN[i+1][0])return IN[i][1]+(IN[i+1][1]-IN[i][1])*(q-IN[i][0])/(IN[i+1][0]-IN[i][0]);return .68};
  const bw=new T.LatheGeometry([[0,.03],[.4,.03],[.42,0],[.47,0],[.48,.07],[.7,.19],[.9,.41],[1,.7],[.985,.73],[.955,.72],...IN.slice().reverse()].map(q=>new T.Vector2(...q)),40),bm=K.std(0xfbfdff,.22,{side:T.DoubleSide,emissive:0xdfe9f5,emissiveIntensity:.12}),bb=new T.TorusGeometry(.985,.02,6,40);bb.rotateX(PI/2);const blue=K.std(0x2f5fb0,.4);
  H.bowl=(r=.6,x=0,y=0,z=0,p=S)=>{const g=K.grp(x,y,z,p);g.scale.setScalar(r);K.add(bw,bm,0,0,0,g);K.add(bb,blue,0,.62,0,g);const c=H.heap(1.3,true,g);g.rice=k=>{c.visible=k>.01;const q=.3+.62*Math.min(1,k*1.05);c.position.y=H.inY(q)-.02;c.scale.set(q,Math.max(.01,.06+.4*k*k),q)};g.rice(0);return g};
  // 쌀가마(짚으로 짠 것)
  const stT=K.tex(256,256,(x,w,h)=>{x.fillStyle='#c79c57';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=['#dcb673','#b98a45','#e6c587','#a87a3a'][i%4];x.globalAlpha=.55;x.fillRect(R()*w,R()*h,18+R()*34,2.4)}x.globalAlpha=.4;x.fillStyle='#7a5424';for(let i=0;i<10;i++)x.fillRect(i*25.6,0,3,h)},2,2);
  const sg=new T.LatheGeometry([[0,-.53],[.17,-.525],[.25,-.49],[.285,-.42],[.298,-.3],[.305,-.13],[.305,.13],[.298,.3],[.285,.42],[.25,.49],[.17,.525],[0,.53]].map(q=>new T.Vector2(...q)),22);sg.rotateZ(PI/2);sg.scale(1,.86,1);sg.translate(0,.258,0);const rg=new T.TorusGeometry(.306,.02,6,22);rg.rotateY(PI/2);rg.scale(1,.86,1);rg.translate(0,.258,0);const sm0=K.std(0xffffff,.95,{map:stT}),rm=K.std(0x8a5f2a,.9);
  H.sack=(x=0,y=0,z=0,p=S)=>{const g=K.grp(x,y,z,p);K.add(sg,sm0,0,0,0,g);for(const q of[-.27,0,.27])K.add(rg,rm,q,0,0,g);return g};
  H.sacks=(n,p=S)=>{const a=new T.InstancedMesh(sg,sm0,n),b=new T.InstancedMesh(rg,rm,n*3),o=new T.Object3D(),v=new T.Vector3();for(const q of[a,b]){q.castShadow=q.receiveShadow=true;q.frustumCulled=false;p.add(q)}const Q={up:()=>{a.instanceMatrix.needsUpdate=b.instanceMatrix.needsUpdate=true},at:(i,x,y,z,ry=0,k=1)=>{o.rotation.set(0,ry,0);o.scale.setScalar(Math.max(.001,k));o.position.set(x,y,z);o.updateMatrix();a.setMatrixAt(i,o.matrix);for(let j=0;j<3;j++){v.set((j-1)*.27*k,0,0).applyEuler(o.rotation);o.position.set(x+v.x,y,z+v.z);o.updateMatrix();b.setMatrixAt(i*3+j,o.matrix)}}};return Q};
  // 한 톨 밑에 까는 그늘(흰 그릇에서 쌀알이 보이게)
  H.shade=(p=S)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x2c4a80,map:K.glowT,transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-PI/2;p.add(m);m.set=(x,y,z,s,a)=>{m.visible=a>.01;m.position.set(x,y,z);m.scale.setScalar(s);m.material.opacity=a};return m};
  H.man=(p=S)=>K.doll({color:0x2a8f7a,hat:0xe0bd6a},p);
  // 하루 한 장 뜯는 달력
  H.cal=(x,y,z,k=1,p=S)=>{const g=K.grp(x,y,z,p);g.scale.setScalar(k);K.rbox(.62,.84,.06,.02,0x8a5a34,0,0,-.05,g);K.rbox(.56,.1,.09,.02,0xc4352a,0,.71,.0,g);const tx=[...Array(31)].map((_,d)=>d?K.tex(200,250,(c,w,h)=>{c.fillStyle='#fffdf4';c.fillRect(0,0,w,h);c.fillStyle=d%7==0?'#d8261c':'#1b2440';c.textAlign='center';c.font='800 150px P';c.fillText(d,w/2,170);c.font='800 34px P';c.fillText('일째',w/2,226)}):null);const m=[0,1].map(i=>{const q=new T.Mesh(new T.PlaneGeometry(.54,.68),new T.MeshBasicMaterial({map:tx[1],side:T.DoubleSide}));q.geometry.translate(0,-.34,0);q.position.set(0,.71,i*.006+.0);g.add(q);return q});
    g.day=d=>{const a=Math.min(30,Math.max(1,Math.floor(d))),f=d-a;m[0].material.map=tx[Math.min(30,a+(f>0?1:0))];m[1].material.map=tx[a];m[1].visible=f<.98;m[1].rotation.x=-f*2.6;m[1].position.z=.006+f*.05};g.day(1);return g};
  return H};
export default function(K,L,X,DUR){const {T,S,C}=K;const H=kit(K);C.near=.1;C.updateProjectionMatrix();
  const st=K.stage('city',{sky:'day',open:30,roadZ:-24,ext:9,near:140,far:2000});
  // 장터 평상과 파라솔
  const wd=K.std(0xb9834c,.75),Y=.5;for(let i=0;i<9;i++)K.rbox(3.9,.09,.27,.02,wd,0,Y-.09,-1.16+i*.29);K.box(3.9,.14,.1,0x8a5a30,0,Y-.24,1.26);K.box(3.9,.14,.1,0x8a5a30,0,Y-.24,-1.26);for(const x of[-1.7,1.7])for(const z of[-1,1])K.box(.16,.42,.16,0x8a5a30,x,0,z);
  const par=K.grp(-2.5,0,-1.7);K.cyl(.05,.05,3.7,0xe9e4d8,0,0,0,par,10);for(let i=0;i<10;i++)K.add(new T.ConeGeometry(2.3,.8,2,1,true,i*Math.PI/5,Math.PI/5),K.std(i%2?0xffffff:0xe2553f,.7,{side:T.DoubleSide}),0,3.6,0,par);
  // 뒤쪽 장터 좌판: 채소 바구니
  for(let j=0;j<5;j++){const g=K.grp(-5.4+j*2.5,0,-4.6);K.box(2.1,.75,1.1,0x9a6b3e,0,0,0,g);for(let i=0;i<3;i++)K.cyl(.3,.24,.24,0xd9b06a,-.65+i*.65,.75,0,g,14);K.inst(new T.SphereGeometry(.13,9,7),K.std(0xffffff,.6),24,(o,c,i)=>{o.position.set(-.65+(i%3)*.65+(H.R()-.5)*.36,1.02+H.R()*.12,(H.R()-.5)*.34);c.setHex([0xe0542f,0xf0a21c,0x5fa04a,0x8a3f7a,0xf2ede0][(j+i%3)%5])},g)}
  // 쌀 한 톨(그림이라 조금 크게)과 접시
  const P=[-.78,Y,.42],dish=K.grp(...P);K.cyl(.2,.13,.03,K.std(0x3f6fb8,.3),0,0,0,dish,36);K.cyl(.165,.165,.004,K.std(0x2c4f8f,.35),0,.029,0,dish,36);
  const gr=[...Array(4)].map(()=>K.add(H.gG,H.gM,0,0,0,dish)),GP=[[0,0,.3],[.055,.03,1.2],[-.05,.035,2.2],[.01,-.055,.1]];
  const sack=H.sack(),man=H.man(),jg=K.grp(0,0,0,man);for(const s of[-1,1]){const q=K.cyl(.035,.045,1.9,0x7a5230,-.5,-.05,s*.3,jg,8);q.rotation.z=-.16;const e=K.cyl(.03,.03,.62,0x7a5230,-.42,.72,s*.3,jg,8);e.rotation.z=1.35}
  const cal=H.cal(-1.42,Y,-.15,.62);cal.rotation.y=.28;
  const dust=[-1,1].map(s=>K.smoke(9,{color:0xe9d6b0})),gl=K.glow(0xfff0c0,.5,P[0],Y+.06,P[2],S,0);gl.material.depthTest=false;
  const a0=.36,tq=[mix(L(2),X(2),.52),mix(L(2),X(2),.82)],go=L(4)-.5,up=L(4)+1.1,walk=L(4)+1.7;
  const cu=(Math.round((X(3)+.35)*24)+.3)/24;
  const cam=[[0,-.5,.86,1.75,-.12,.78,0],[X(0)+.3,-.3,.92,1.95,-.1,.72,0],[L(1)+1.6,.5,1.25,2.5,.05,.72,0],[X(1)-.3,-.72,.78,1.0,P[0],Y+.05,P[2]],[X(2)+.2,-.76,.76,.86,P[0],Y+.03,P[2]],[L(3)+1.3,-1.0,1.12,1.6,-1.12,.6,.1],[cu,-1.05,1.1,1.5,-1.12,.6,.1],[cu+.01,.2,1.8,4.8,.85,.85,0],[L(4)+1.4,.5,1.75,5.0,1.0,.85,0],[X(4)+.9,1.2,1.6,5.1,1.9,.9,0],[L(5)+1.8,-.9,1.12,1.85,-1.0,.62,.1],[mix(L(5),X(5),.62),-.85,.92,1.4,-.86,.55,.38],[DUR,-.78,.74,.8,P[0],Y+.02,P[2]]];
  return t=>{const c=path(cam,t),k=clamp((t-.05)/(a0-.05)),sh=t>a0?.035*Math.exp(-(t-a0)*6)*Math.sin(t*55):0;K.cam([c[0],c[1]+sh,c[2]],c.slice(3,6),42);st.up(t);
    // 가마가 쿵 떨어지면 쌀알이 톡 튄다
    const jx=t<up?.42:0,h1=.09*Math.abs(Math.sin((t-L(1))*5))*sm(L(1),L(1)+.2,t)*(1-sm(L(1)+1.5,L(1)+1.8,t));
    const mx=t<walk?mix(5.4,1.75,sm(go-1.1,L(4)+.5,t)):1.75+(t-walk)*1.75,st2=sm(up,up+.55,t),wk=t<L(4)+.5&&t>go-1.1||t>walk;man.visible=t>go-1.2;man.position.set(mx,wk?.07*Math.abs(Math.sin(t*8)):0,.25);man.rotation.y=t<up?Math.PI:Math.PI*(1-sm(walk-.5,walk,t));man.rotation.z=t>walk?-.12:0;
    const f=man.rotation.y,bx=mx-Math.cos(f)*.6,by=man.position.y+.92;sack.position.set(mix(jx,bx,st2),mix(Y+mix(3.6,0,k*k)+h1,by,st2)+.5*Math.sin(st2*Math.PI),mix(-.12,.25,st2));sack.rotation.set(0,mix(.25,Math.PI/2,st2),0);sack.scale.setScalar(1);
    dust.forEach((q,i)=>q(Math.max(0,t-a0)*1.0,.42+(i?.5:-.5),Y,.1,{rise:.35,size:.6,speed:.9,wind:(i?1:-1)*.7,spread:.3,a:.55*sm(a0,a0+.08,t)*(1-sm(a0+.5,a0+1.1,t))}));
    const n=t<tq[0]?1:t<tq[1]?2:t<go+.6?4:1;gr.forEach((g,i)=>{const b=i<1?1:back(i<2?tq[0]:tq[1],(i<2?tq[0]:tq[1])+.35,t)*(1-sm(go,go+.5,t));const hop=i?.12*(1-b)*b:0,j=t-a0,jy=j>0&&j<.62&&!i?.62*j*(.62-j)*4.4:0,wig=!i?.018*Math.abs(Math.sin((t-L(1))*6))*sm(L(1)+2.1,L(1)+2.4,t)*(1-sm(X(1)+.1,X(1)+.4,t)):0;g.visible=b>.01;g.scale.setScalar(.052*Math.max(.01,b));g.position.set(GP[i][0]*(n>1||i?1:1),.045+hop+jy+wig,GP[i][1]);g.rotation.set(jy*9,GP[i][2],jy*5)});
    gl.material.opacity=.35*sm(L(1)+1.8,L(1)+2.6,t)*(1-sm(L(3)-.4,L(3),t))+.4*sm(L(5)+1.2,L(5)+2,t);
    cal.day(t<L(3)+.5?1:t<go+.8?1+29*sm(L(3)+.5,X(3)-.1,t):1);
    K.hud('','',0);K.note('',0);
    K.lab('a','한 가마 80kg',jx+.1,1.32,-.1,sm(.75,1.0,t)*(1-sm(L(1)+1.7,L(1)+2,t)));K.lab('b','한 톨',P[0],Y+.16,P[2],sm(1.0,1.3,t)*(1-sm(X(0)+.2,X(0)+.6,t)));
    K.lab('c',t<tq[1]?'내일':'모레',P[0],Y+.17,P[2],sm(tq[0],tq[0]+.2,t)*(1-sm(X(2)+.3,X(2)+.6,t)))}}
export const cues=(L,X,DUR)=>{const q=[mix(L(2),X(2),.52),mix(L(2),X(2),.82)];return [[.3,'thud',.6,62,.8],[.42,'pop',.3,900],[.95,'tick',.3],[L(1)+.2,'thud',.2,90,.3],[L(1)+.8,'thud',.2,90,.3],[L(1)+2.2,'pop',.16,1000],[q[0],'pop',.35,760],[q[1],'pop',.35,860],[q[1]+.12,'pop',.3,940],...[...Array(14)].map((_,i)=>[mix(L(3)+.6,X(3)-.2,i/13),'flap',.22]),[L(4)-1,'tick',.2],[L(4)+1.1,'whoosh',.2,.5,200,1200],[L(4)+1.6,'thud',.22,80,.3],[L(4)+2.1,'tick',.25],[L(4)+2.5,'tick',.25],[L(4)+2.9,'tick',.2],[L(5)+1.9,'bell',.14,1200,1.2]].filter(c=>c[0]<DUR)};
