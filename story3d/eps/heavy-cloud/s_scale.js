import {sm,mix,path,back,clamp} from './lib.js';
// 코끼리(앞은 +x, 길이 6, 높이 3.8). 한 덩어리로 묶어서 여러 마리를 한꺼번에 찍는다. up=1 이면 코를 번쩍 든다
const ELE=(T,up=0,lo=0)=>{const G=[],add=(g,c,x,y,z,a=1,b=1,d=1,rx=0,ry=0,rz=0)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(a,b,d)));G.push([g,new T.Color(c)])};
  const s=(a,b)=>lo?new T.SphereGeometry(1,Math.max(6,a*.6|0),Math.max(4,b*.6|0)):new T.SphereGeometry(1,a,b),g1=0x9aa4b6,g2=0x7d879b;
  add(s(20,14),g1,-.45,2.2,0,2.1,1.38,1.28);add(s(18,12),g1,1.75,2.85,0,1.08,1.08,.98);
  for(const z of[-1,1]){add(s(16,10),g2,1.15,2.8,z*1.08,.95,1.12,.16,0,z*.42,0);add(s(8,6),0x20242e,2.42,3.15,z*.66,.13,.13,.13);add(new T.ConeGeometry(.15,1.15,lo?5:8),0xfff6e2,2.85,2.0,z*.46,1,1,1,0,0,-1.95);for(const x of[-1.75,.7])add(new T.CylinderGeometry(.46,.52,1.55,lo?7:12),g1,x,.77,z*.66)}
  add(new T.CylinderGeometry(.05,.1,1.3,5),g2,-2.62,2.0,0,1,1,1,0,0,-.3);
  const cv=new T.CatmullRomCurve3((up?[[2.5,2.7],[3.25,2.55],[3.75,3.25],[3.6,4.2],[4.0,4.8]]:[[2.5,2.7],[3.15,2.1],[3.3,1.2],[3.5,.55],[3.95,.4]]).map(p=>new T.Vector3(p[0],p[1],0))),n=lo?5:10,q=lo?6:10,tg=new T.TubeGeometry(cv,n,1,q),P=tg.attributes.position;
  for(let i=0;i<=n;i++){const c=cv.getPointAt(i/n),r=.44-.26*i/n;for(let j=0;j<=q;j++){const k=i*(q+1)+j;P.setXYZ(k,c.x+(P.getX(k)-c.x)*r,c.y+(P.getY(k)-c.y)*r,P.getZ(k)*r)}}add(tg,g1,0,0,0);
  const N=G.reduce((a,b)=>a+b[0].attributes.position.count,0),p=new Float32Array(N*3),m=new Float32Array(N*3),c=new Float32Array(N*3);let o=0;for(const [g,k] of G){const z=g.attributes.position.count;p.set(g.attributes.position.array,o*3);m.set(g.attributes.normal.array,o*3);for(let i=0;i<z;i++)c.set([k.r,k.g,k.b],(o+i)*3);o+=z}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(m,3));g.setAttribute('color',new T.BufferAttribute(c,3));return g};
const eleM=K=>K.std(0xffffff,.8,{vertexColors:true,emissive:0x4a5468,emissiveIntensity:.35});
// 커다란 윗접시저울. set(k): 1 이면 오른쪽이 내려가고 -1 이면 왼쪽이 내려간다. L, R 은 접시 위 자리
const SCALE=(K,o={})=>{const {T}=K,{A=17,rp=11,P=8,post=4,ang=.3,x=0,z=0,d=1}=o,g=K.grp(x,0,z),red=K.std(0xdd3a2c,.45,{emissive:0x6a1208,emissiveIntensity:.4}),gold=K.std(0xf4bd3c,.35,{metalness:.25,emissive:0x7a5208,emissiveIntensity:.45}),wh=K.std(0xfffaf0,.7,{emissive:0xfffaf0,emissiveIntensity:.25});
  K.rbox(A*1.5,P*.36,A*.62,A*.05,red,0,0,0,g);K.cyl(A*.1,A*.2,P*.72,red,0,P*.3,0,g,28);
  const b=K.grp(0,P,0,g);K.rbox(A*2.08,A*.075,A*.12,A*.03,gold,0,-A*.037,0,b);const h=K.cyl(A*.085,A*.085,A*.17,red,0,0,-A*.085,b,26);h.geometry.translate(0,-A*.085,0);h.position.set(0,0,0);h.rotation.x=Math.PI/2;
  const rd=A*.27,D=K.grp(0,P,A*.0,g),pl=K.add(new T.CylinderGeometry(rd,rd,A*.03,48,1,false,Math.PI/2,Math.PI),wh,0,0,-A*.075,D);pl.rotation.x=Math.PI/2;pl.rotation.z=0;
  const rim=K.add(new T.TorusGeometry(rd,A*.018,10,40,Math.PI),red,0,0,-A*.075,D);for(let i=-4;i<=4;i++){const a=i*.3,q=K.box(A*.012,A*(i?.035:.06),A*.01,i?0x33405c:0xd8261c,Math.sin(a)*rd*.86,Math.cos(a)*rd*.86,-A*.05,D);q.rotation.z=-a;q.castShadow=false}
  const nd=K.grp(0,0,A*.075,b);K.add(new T.ConeGeometry(A*.022,rd*.9,8),K.std(0x1f63d8,.5,{emissive:0x123a88,emissiveIntensity:.5}),0,rd*.45,0,nd);
  const sh=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.45:1;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const sg=new T.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:2});sg.translate(0,0,-.15);const st=K.add(sg,K.std(0xffd21f,.35,{emissive:0xffb400,emissiveIntensity:.6}),0,P+rd+A*.09,-A*.075,g);st.scale.setScalar(A*.085);
  const pan=()=>{const q=K.grp(0,0,0,g);K.cyl(A*.045,A*.06,post,gold,0,-post,0,q,16);K.cyl(rp,rp*.72,rp*.13,gold,0,-rp*.13,0,q,48);const t=K.add(new T.TorusGeometry(rp,rp*.035,10,56),red,0,0,0,q);t.rotation.x=Math.PI/2;const f=K.add(new T.CircleGeometry(rp*.97,48),K.std(0xfff0c8,.7),0,.03,0,q);f.rotation.x=-Math.PI/2;return q},L=pan(),R=pan();
  return{g,L,R,star:st,set:k=>{const a=ang*k,s=Math.sin(a)*A,c=Math.cos(a)*A;b.rotation.z=-a;L.position.set(-c,P+s+post,0);R.position.set(c,P-s+post,0);nd.rotation.z=-a*1.3}}};
// 뭉게구름 한 덩이(폭 w, 높이 h, 바닥 y 0). up(t, 눌린 만큼) 으로 몽글몽글 숨 쉰다
const PUF=[[0,.46,0,.42],[-.4,.36,0,.34],[.43,.38,-.02,.35],[-.76,.2,0,.23],[.8,.2,0,.22],[-.2,.66,-.04,.29],[.24,.7,0,.27],[0,.25,.32,.31],[-.36,.23,.3,.26],[.38,.24,.3,.27],[0,.28,-.32,.3],[-.36,.24,-.28,.26],[.38,.24,-.28,.26],[.62,.17,.22,.2],[-.6,.16,.22,.19],[.02,.5,.26,.24],[-.96,.1,.02,.13],[.99,.1,.02,.12],[.18,.16,.5,.19],[-.18,.15,.5,.18]];
const CLOUD=(K,w,h,p,o={})=>{const {T}=K,g=K.grp(0,0,0,p),k=w/2.12,m=K.std(o.col||0xffffff,1,{emissive:o.em||0xc4d6f0,emissiveIntensity:o.ei??.42,transparent:!!o.tr,opacity:o.op??1}),ob=new T.Object3D(),q=K.inst(new T.SphereGeometry(1,o.lo?12:22,o.lo?9:16),m,PUF.length,()=>{},g),v=h/1.0/k;
  g.m=m;g.q=q;g.up=(t,a=1)=>{PUF.forEach((e,i)=>{const r=e[3]*k*(1+.045*Math.sin(t*1.7+i*2.1));ob.position.set(e[0]*k*(1+.02*Math.sin(t+i)),e[1]*k*v,e[2]*k);ob.scale.set(r*1.08,r*Math.min(1.15,v+.15),r);ob.updateMatrix();q.setMatrixAt(i,ob.matrix)});q.instanceMatrix.needsUpdate=true};g.up(0);return g};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('village',{sky:'day',open:64,ext:46});const bal=SCALE(K);
  const A=X(4)+3.35,H0=.35,N=100;
  const cl=CLOUD(K,21,14.5,S);
  // 처음부터 나오는 코끼리
  const h1=K.add(ELE(T,1),eleM(K)),EK=1.15;h1.castShadow=true;
  // 와르르 쏟아질 아흔아홉 마리: 접시 위에 층층이 쌓일 자리
  const LY=[[24,9.3],[21,8.4],[17,7.3],[13,6.1],[10,4.9],[7,3.7],[5,2.5],[3,1.2]],sp=[];LY.forEach(([n,r],l)=>{for(let j=0;j<n;j++){const inn=l<4&&j%3==2,a=j/n*6.283+l*.7,q=inn?r*.42:r*(.93+.1*R());sp.push([Math.cos(a)*q,l*2.42,Math.sin(a)*q,a+(R()<.5?1.57:-1.57)+(R()-.5)*.9,(R()-.5)*.24,(R()-.5)*.2,l])}});sp.unshift();sp[0]=[0,0,0,0,0,0,0];
  const herd=K.inst(ELE(T,0,1),eleM(K),N-1,(o,c,i)=>{const v=.88+R()*.2;c.setRGB(v,v,v*1.03)}),ob=new T.Object3D(),land=i=>A+.45+3.0*Math.pow(i/(N-1),.82);
  // 구름 크기를 재는 자
  const ym=K.std(0xffd21f,.5,{emissive:0xff9a00,emissiveIntensity:.7}),bar=(ln,ax)=>{const g=K.grp(0,0,0);const b=K.box(ax?.35:ln,ax?ln:.35,.35,ym,0,0,0,g);for(const s of[0,1])K.box(ax?2:.35,ax?.35:2,.35,ym,ax?0:(s-.5)*ln,ax?s*ln-.17:-.82,0,g);return g},bw=bar(21,0),bh=bar(14.5,1);
  const dust=K.smoke(10,{color:0xf2ead8});
  const cam=[[0,-4,13,34,-6,13,0],[.7,-4,17,40,-6,18.5,0],[1.4,-4,18,40,-6,17.5,0],[X(0),-4,20,38,-6,15.5,0],[L(1)+.5,9,17,33,13,11.5,0],[X(1),13,15,30,16,11,0],[L(2)+1.2,0,20,49,0,16,0],[X(2)-.3,2,21,50,0,16,0],[L(3)+1,20,15,36,19,14.2,0],[X(3)-.2,16,17,37,18,14.2,0],[L(4)+1.4,6,19,50,.6,17.3,0],[A,-3,21.5,55,-.3,18,0],[A+2.6,2,28,66,0,22,0],[L(5)+.3,0,27,62,0,21,0],[L(5)+1.6,-15,20,41,-15,20,0],[X(5),-6,22,48,-4,18,0],[L(6)+.8,2,20,56,2,20,0],[X(6)-.6,10,30,50,9,43,-6],[DUR,13,40,46,12,53,-12]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);
    let n=1;for(let i=1;i<N;i++)if(t>land(i))n++;
    const u=t-H0,lv=L(6)+.35;let k=u<0?-1:Math.min(1.14,1-2*Math.exp(-8*u)*Math.cos(13*u));k+=.12*Math.exp(-2.2*Math.max(0,u-1.45))*Math.sin(Math.max(0,u-1.45)*11);
    const w=sm(45,100,n);if(t>A)k=1-w+(n<100?.03*Math.sin(t*22)*sm(5,60,n):0);const e5=t-land(N-1);if(e5>0)k=-.16*Math.exp(-1.3*e5)*Math.sin(e5*5.5);if(t>lv)k=mix(k,-1,sm(lv,lv+.5,t))-.12*Math.exp(-3*(t-lv))*Math.sin((t-lv)*10)*sm(lv+.4,lv+.5,t);
    bal.set(k);bal.star.rotation.y=t*1.2+6*sm(L(2),L(2)+1.6,t);bal.star.position.y=8+17*.27+1.6+.35*Math.abs(Math.sin(t*2));
    const PL=bal.L.position,PR=bal.R.position;
    // 코끼리가 붕 떠서 한 바퀴 돌고 도로 앉는다
    const v=clamp((u-.1)/1.35),fy=PL.y+4*9.5*v*(1-v),hop=t>L(2)&&t<X(2)?.9*Math.abs(Math.sin((t-L(2))*4.2)):0,sq=v>=1?1-.22*Math.exp(-6*(u-1.45))*Math.cos((u-1.45)*16):1;
    h1.position.set(PL.x+.4,fy+(v>0&&v<1?0:.05)+hop,1);h1.rotation.set(.12*Math.sin(t*2.1),.25,v<1?6.283*sm(0,1,v)+.0:.05*Math.sin(t*3));h1.scale.set(EK*(2-sq)*1,EK*sq,EK);
    if(v>0&&v<1){const cy=2.2*EK,a=h1.rotation.z;h1.position.x+=Math.sin(a)*cy;h1.position.y+=cy-Math.cos(a)*cy}
    for(let i=1;i<N;i++){const s=sp[i],tl=land(i),p=clamp((t-tl+.6)/.6),on=t>tl-.6,y=on?s[1]+30*(1-p*p):0,b=t>tl?.35*Math.exp(-5*(t-tl))*Math.abs(Math.sin((t-tl)*12)):0,jp=t>lv?1.6*Math.exp(-2*(t-lv))*Math.abs(Math.sin((t-lv)*6+i)):0;
      ob.position.set(PL.x+s[0],PL.y+y+b+jp,s[2]);ob.rotation.set(s[4]+(1-p)*2.2*(i%2?1:-1),-s[3],s[5]+(1-p)*1.6);ob.scale.setScalar(on?EK:.001);ob.updateMatrix();herd.setMatrixAt(i-1,ob.matrix)}herd.instanceMatrix.needsUpdate=true;herd.visible=t>A-.7;
    // 구름: 쿵 떨어져 앉았다가 마지막에 하늘로 간다
    const go=sm(lv-.2,DUR+1.2,t),cq=u<0?1:1-.38*Math.exp(-4.5*u)*Math.cos(u*13);cl.up(t);cl.scale.set(1+.45*(1-cq),cq,1+.45*(1-cq));
    if(u<0)cl.position.set(17,17+16*(1-(t/H0)**2),0);else cl.position.set(mix(PR.x,12,go),mix(PR.y-.6,58,go*go*(3-2*go)),mix(0,-14,go));cl.scale.multiplyScalar(1+.25*go);
    dust(t*1.6,17,8,4,{rise:4,size:7,wind:0,spread:9,a:.8*sm(H0,H0+.1,t)*(1-sm(H0+.4,H0+1.8,t))});
    const bk=back(L(3)+.35,L(3)+1.1,t)*(1-sm(X(3)+.1,X(3)+.5,t)),bj=back(L(3)+1.3,L(3)+2.0,t)*(1-sm(X(3)+.1,X(3)+.5,t));bw.visible=bk>.01;bw.scale.set(Math.max(.01,bk),1,1);bw.position.set(PR.x,PR.y+15.4,2);bh.visible=bj>.01;bh.scale.set(1,Math.max(.01,bj),1);bh.position.set(PR.x+13.2,PR.y,2);
    K.lab('w','1km',PR.x,PR.y+16,2,sm(L(3)+.9,L(3)+1.2,t)*(1-sm(X(3)-.05,X(3)+.2,t)));K.lab('h','1km',PR.x+15.8,PR.y+6.5,2,sm(L(3)+1.8,L(3)+2.1,t)*(1-sm(X(3)-.05,X(3)+.2,t)));
    K.lab('n',n+'마리',-30.5,19,0,sm(A+.4,A+.7,t)*(1-sm(L(5)+.1,L(5)+.4,t)));
    K.lab('q','물 500톤쯤',PR.x,PR.y+15.5,0,sm(X(5)-1.3,X(5)-.9,t)*(1-sm(X(5)+1.1,X(5)+1.5,t)));
    K.ask(['열 마리','서른 마리','백 마리'],sm(L(4)+1.2,L(4)+1.9,t)*(1-sm(L(5)+.9,L(5)+1.4,t)),n>=N?2:-1);K.timer(1-(t-X(4))/3.3,t>X(4)?1:0)}}
export const cues=(L,X,DUR)=>{const A=X(4)+3.35;return[[.3,'thud',.5,62,.9],[.42,'whoosh',.34,1.1,300,1500],[.5,'rise',.16,.9,300,900],[1.78,'thud',.34,96,.5],[2.0,'pop',.16,300],[0,'wind',.04,DUR,480,.6,1],[L(1)+.5,'pop',.16,620],[L(2)+.2,'bell',.2,784,1.6],[L(2)+.5,'bell',.14,1046,1.6],[L(3)+.4,'rise',.12,.6,400,800],[L(3)+1.4,'rise',.12,.6,500,1000],[L(4)+1.4,'pop',.22,520],[L(4)+1.6,'pop',.22,620],[L(4)+1.8,'pop',.22,720],...[0,1,2,3,4,5].map(i=>[X(4)+.2+i*.52,'tick',.2]),...[...Array(16)].map((_,i)=>[A+.45+3*Math.pow((i+1)/16,.82),'thud',.1+.012*i,150-i*4,.18]),[A+3.6,'bell',.34,660,2.2],[A+3.75,'bell',.24,990,2],[L(6)+.5,'thud',.4,70,.7],[L(6)+.4,'whoosh',.24,2.2,240,1000],[L(6)+1.4,'flap',.12]]};
