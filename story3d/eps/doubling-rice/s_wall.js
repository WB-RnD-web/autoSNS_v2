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
export default function(K,L,X,DUR){const {T,S,C}=K;const H=kit(K),PI=Math.PI;C.near=.15;C.updateProjectionMatrix();
  const st=K.stage('village',{sky:[[0,'gold'],[L(1)-.4,'dusk',3.5],[L(6)-1.4,'day',2.2]],open:34,ext:7,near:90,far:1500});
  // 담장, 툇마루, 장독대, 감나무
  const mud=K.std(0xd9bd92,1),stn=K.std(0x9a9288,1);K.box(18,1.3,.42,mud,0,0,-1.5);K.inst(new T.DodecahedronGeometry(.17,0),stn,110,(o,c,i)=>{o.position.set(-8.8+(i%55)*.33,.22+(i/55|0)*.34,-1.29);o.scale.set(1.1,.75,.5);o.rotation.set(H.R(),H.R()*6,0);const v=.8+H.R()*.4;c.setRGB(v,v,v)});
  const tile=K.std(0x3c444d,.7);for(const s of[-1,1]){const q=K.box(18,.07,.46,tile,0,1.36,-1.5+s*.17);q.rotation.x=s*.42}K.inst(new T.CylinderGeometry(.055,.055,.8,8),K.std(0x4a535d,.7),72,(o,c,i)=>{o.position.set(-8.9+i*.25,1.47,-1.5);o.rotation.x=PI/2});
  const wd=K.std(0xb9834c,.7),Y=.62;for(let i=0;i<5;i++)K.rbox(5.4,.08,.27,.02,wd,0,Y-.08,-.58+i*.29);for(const x of[-2.4,0,2.4])for(const z of[-.5,.5])K.box(.16,.54,.16,0x8a5a30,x,0,z);
  K.jars(5,i=>[-4.1-(i%3)*1.05,-.4+(i/3|0)*1.0-.2,.62+((i*3)%4)*.08]);const tr=K.grp(4.6,0,-2.9);K.cyl(.13,.2,2.6,0x5a4030,0,0,0,tr,8);for(let i=0;i<7;i++){const b=K.cyl(.035,.08,1.7,0x5a4030,0,2.1+i*.12,0,tr,6);b.rotation.set(Math.cos(i*2)*.9,0,Math.sin(i*2)*.9)}K.inst(new T.SphereGeometry(.12,10,8),K.std(0xf07a1c,.5,{emissive:0x8a3000,emissiveIntensity:.4}),24,(o,c,i)=>{const a=i*2.4,r=.5+H.R()*.9;o.position.set(Math.cos(a)*r,2.7+H.R()*1.1,Math.sin(a)*r)},tr);
  const hs=K.house({x:7.5,z:-13,w:9,d:6,h:3.6,roof:0x3f5f8a});
  const lt=new T.PointLight(0xffc27a,7,9,1.5);lt.position.set(-1.4,2.5,2.2);S.add(lt);
  // 보름달
  const moon=new T.Mesh(new T.CircleGeometry(15,48),new T.MeshBasicMaterial({color:0xf3d684,fog:false,transparent:true})),mg=K.glow(0xffd070,64,0,0,0,S,.2);moon.renderOrder=5;S.add(moon);
  // 밥그릇 넷과 네 식구
  const BX=[-1.35,-.45,.45,1.35],bw=BX.map(x=>H.bowl(.3,x,Y,.2)),FL=[.95,.95,.95,.3],fam=[0x3f77c9,0xe0567a,0xf2b52a,0x7a5ac4].map((c,i)=>{const g=K.doll({color:c,k:[.66,.62,.48,.42][i]});return g}),stm=K.smoke(8,{color:0xffffff});
  const spn=BX.map(x=>{const g=K.grp(x+.38,Y+.012,.36),m=K.std(0xe3e8ee,.2,{metalness:.5,emissive:0x8a949e,emissiveIntensity:.25});K.add(new T.SphereGeometry(.07,12,8),m,0,0,-.12,g).scale.set(.8,.25,1.15);K.box(.026,.014,.3,m,0,0,.1,g);return g});
  // 옆집 아저씨와 고봉밥
  const man=H.man();const big=H.bowl(.27,0,0,0);big.rice(1.3);const bs=K.smoke(7,{color:0xffffff});
  // 하룻밤마다 큰 그릇으로: 사발, 바가지, 양푼, 함지
  const ves=[[.32,0xfbfdff],[.40,0xc08a3e],[.51,0xe6bd4a],[.64,0x8a5a30]].map(([r,c],i)=>{const g=K.grp(0,Y,.15);const b=K.add(new T.LatheGeometry([[0,.02],[.5,0],[.82,.2],[1,.5],[.95,.5],[.78,.24],[0,.08]].map(q=>new T.Vector2(...q)),34),K.std(c,i==2?.3:.6,{side:T.DoubleSide,metalness:i==2?.35:0}),0,0,0,g);b.scale.setScalar(r);const h=H.heap(1.6+i*.35,false,g);h.position.y=r*.36;h.set(r*.88,r*.5);return g});
  // 쌀 한 포대
  const bag=K.grp(1.15,Y,.15);K.rbox(.74,1.0,.36,.1,0xf6f1e4,0,0,0,bag);K.rbox(.76,.2,.37,.08,0x2f8a4a,0,.06,0,bag);const sg=K.sign('쌀 10kg',.62,.24,'#f6f1e4','#c4302a',160);sg.position.set(0,.6,.187);bag.add(sg);K.box(.6,.05,.05,0xd8372c,0,.98,0,bag);
  const leaf=K.fall(26,[12,4.2,5],new T.PlaneGeometry(.12,.08),new T.MeshStandardMaterial({color:0xd98a3a,side:T.DoubleSide}));
  const d15=L(1)+.6,dv=[X(4)+.75,mix(L(5),X(5),.42),mix(L(5),X(5),.9),X(5)+.9],d20=L(6)-.15,nights=[L(1)-.05,d15,...dv,d20];
  const cam=[[0,.5,1.55,2.4,-.45,Y+.18,.1],[X(0),-.25,1.42,2.15,-.45,Y+.2,.1],[L(1)+1.4,-.9,1.15,4.1,-.7,1.42,-1],[X(1),-.7,1.2,4.3,-.55,1.38,-1],[L(2)+1.4,.1,2.15,3.5,0,Y+.18,-.1],[X(2),.75,2.0,3.2,.35,Y+.18,-.1],[L(3)+1.3,1.1,1.55,3.7,1.7,1.22,-.8],[X(3)+.5,1.7,1.45,3.4,2.0,1.3,-1],[L(4)+2,2.0,1.32,1.75,1.25,.84,0],[X(4)+.1,1.9,1.28,1.65,1.25,.84,0],[L(5)+.8,-.2,1.65,2.7,0,.82,.1],[X(5)+1,.25,1.65,2.9,0,.85,.1],[L(6)+1.6,-.2,1.5,3.4,-.2,.98,0],[X(6),.1,1.5,3.5,-.05,1.0,-.1],[L(7)+1.4,.6,1.6,3.7,.6,1.2,-.8],[DUR,.75,1.5,3.1,.85,1.25,-.9]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);let dn=0;nights.forEach(d=>dn=Math.max(dn,1-Math.min(1,Math.abs(t-d+.1)/.45)));K.sun.intensity*=1-.5*dn;K.hemi.intensity*=1-.4*dn;
    let day=t<L(1)-.05?13:t<d15?14:15;dv.forEach((d,i)=>{if(t>=d)day=16+i});if(t>=d20)day=20;K.hud(day+'일째',(1<<(day-1)).toLocaleString('ko')+'톨',1);K.note('',0);
    const mu=sm(L(1)-.3,L(1)+3.2,t),mx=-78+18*mu,my=6+48*mu,mo=mu*(1-sm(L(6)-1.6,L(6)-.4,t));moon.visible=mg.visible=mo>.01;moon.position.set(mx,my,-190);moon.lookAt(C.position);moon.material.opacity=mo;mg.position.set(mx,my,-191);mg.material.opacity=.08*mo;
    // 밥그릇
    const go=sm(X(4)+.2,X(4)+.7,t);bw.forEach((b,i)=>{const k=(i==1?back(0,.5,t+1):back(L(2)+.1+i*.16,L(2)+.6+i*.16,t))*(1-go);b.visible=k>.01;b.scale.setScalar(.3*Math.max(.01,k));b.rice(i==1?mix(.05,.86,sm(.7,X(0)-1.2,t))+.09*sm(L(2)+.6,L(2)+1,t):FL[i]*sm(L(2)+1.0+i*.5,L(2)+1.5+i*.5,t));spn[i].visible=t>L(2)+.4+i*.16&&go<.5});
    stm(t,-.45,Y+.36,.2,{rise:.8,size:.32,wind:.12,spread:.1,a:.5*sm(1.5,2.6,t)*(1-sm(X(1),X(1)+.6,t))});
    fam.forEach((g,i)=>{const k=back(L(2)+.9+i*.18,L(2)+1.4+i*.18,t)*(1-go);g.visible=k>.01;const s=[.66,.62,.48,.42][i];g.scale.setScalar(s*Math.max(.01,k));g.position.set(BX[i],[.3,.33,.5,.55][i]+.03*Math.abs(Math.sin(t*3+i)),-.92);g.rotation.z=i==3?.12*Math.sin(t*2.4):0});
    // 담 너머 아저씨: 웃으며 들썩이다가 멈춘다
    const mu2=back(L(3)-.5,L(3)+.1,t),lf=sm(L(3)+.2,L(3)+.6,t)*(1-sm(L(7)-.2,L(7)+.1,t)),tip=sm(L(7)+.5,L(7)+1.5,t);man.visible=mu2>.01;man.position.set(2.15-1.05*sm(L(6)+2,L(7)+.6,t),-1.75+1.75*mu2+.07*Math.abs(Math.sin(t*7.5))*lf*(.35+.65*(1-sm(X(3)+.4,X(3)+1,t)))+.42*tip,-2.15+.12*tip);man.rotation.set(.34*tip,0,.05*Math.sin(t*3.7)*lf);
    const bk=back(L(3)+.4,L(3)+.9,t)*(1-sm(L(7)-.3,L(7)+.2,t));big.visible=bk>.01;big.scale.setScalar(.27*Math.max(.01,bk));big.position.set(2.75,1.52,-1.5);bs(t,2.75,1.85,-1.5,{rise:.8,size:.3,wind:.1,spread:.1,a:.5*bk});
    ves.forEach((g,i)=>{const e=i<3?dv[i+1]:DUR+9,k=back(dv[i],dv[i]+.4,t)*(1-sm(e-.12,e,t));const m=i==3?1+.12*back(d20,d20+.4,t):1;g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*m);g.position.x=i==3?.3*sm(d20,d20+.8,t):0});
    const bg=back(L(6)+2.6,L(6)+3.2,t);bag.visible=bg>.01;bag.scale.setScalar(Math.max(.01,bg));bag.position.x=-.95;
    leaf(t,.16,0,0,-.6,sm(L(1),L(1)+1,t)*(1-sm(L(5),L(5)+.5,t)));hs.wm.emissiveIntensity=1.6*sm(L(1),L(1)+2,t)*(1-sm(L(6)-1,L(6),t));lt.intensity=8*sm(L(1),L(1)+2,t)*(1-sm(L(6)-1,L(6),t));
    K.lab('a','조금 모자라요',-.45,Y+.52,.2,sm(X(0)-1.6,X(0)-1.3,t)*(1-sm(X(0)+.3,X(0)+.6,t)));K.lab('b','10.5kg',.35,Y+.95,.15,sm(L(6)+1.4,L(6)+1.7,t)*(1-sm(X(6),X(6)+.3,t)))}}
export const cues=(L,X,DUR)=>{const dv=[X(4)+.75,mix(L(5),X(5),.42),mix(L(5),X(5),.9),X(5)+.9];return [[.8,'tick',.25],[1.6,'tick',.25],[2.4,'tick',.25],[L(1)+.2,'bell',.14,700,1.8],[L(1),'wind',.05,8,420,1.5,2],...[0,1,2,3].map(i=>[L(2)+.2+i*.16,'clang',.05]),...[0,1,2,3].map(i=>[L(2)+1.1+i*.5,'pop',.2,600-i*50]),[L(3)-.4,'pop',.3,420],...[...Array(7)].map((_,i)=>[L(3)+.7+i*.42,'thud',.1,190,.12]),[X(3)+.2,'sad',.12],...dv.map((d,i)=>[d,'pop',.36,640-i*90]),[L(6)-.1,'thud',.3,110,.4],[L(6)+2.7,'thud',.26,95,.35],[L(7)+.2,'beep',.05,700],[L(7)+.6,'rise',.08,1,240,520]]};
