import {T,RoundedBoxGeometry,sm,mix,path,back,clamp} from './lib.js';
// ── 다섯 선수(모든 장면에서 같은 모양). 앞은 +x, 발바닥은 y 0 ──
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs;
const tube=(P,r,seg=20)=>new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),seg,r,6);
const legs=(K,g,hip,dz,col,shoe,r=.2)=>{const m=K.std(col,.8),s=K.std(shoe,.6);return[-1,1].map(q=>{const l=K.grp(0,hip,q*dz,g);K.cyl(r,r*.92,hip-.2,m,0,-hip+.2,0,l,14);K.rbox(r*3.5,r*1.7,r*2.3,r*.7,s,r*.65,-hip,0,l);return l})};
// 발놀림: ph 는 발 구르는 만큼, a 는 세기. 다리는 길이가 늘지 않는다
const step=(g,ph,a,hip,up=.3,lean=.1)=>{g.lg.forEach((l,i)=>l.rotation.z=.75*a*sin(ph+i*PI));g.bd.position.y=hip-hip*(1-cos(.75*a*sin(ph)))+up*a*abs(cos(ph));g.lg.forEach(l=>l.position.y=g.bd.position.y);g.bd.rotation.z=-lean*a+.05*a*sin(ph*2)};
// 짜장면 그릇
const bowl=(K,p,run=true)=>{const g=K.grp(0,0,0,p),b=K.grp(0,run?.95:0,0,g);g.bd=b;const V=[[0,.02],[.72,.02],[.74,.16],[.7,.24],[1.2,.62],[1.52,1.14],[1.6,1.26],[1.54,1.29],[1.46,1.2],[1.1,.72],[0,.5]].map(q=>new T.Vector2(...q));
 const w=K.std(0xfffaf0,.28,{side:T.DoubleSide,emissive:0x4a4238,emissiveIntensity:.25});K.add(new T.LatheGeometry(V,40),w,0,0,0,b);
 for(const[r,y,c,k]of[[1.545,1.13,0xd8352a,.045],[1.41,.93,0x2d62b8,.028]]){const q=K.add(new T.TorusGeometry(r,k,8,48),K.std(c,.4),0,y,0,b);q.rotation.x=PI/2}
 const nm=K.std(0xf6c95a,.45,{emissive:0x7a5210,emissiveIntensity:.35}),sm2=K.std(0x2c1409,.16,{emissive:0x1a0a04,emissiveIntensity:.5});const s=K.add(new T.SphereGeometry(1.4,32,12,0,6.3,0,PI/2),sm2,0,1.02,0,b);s.scale.y=.24;
 for(let i=0;i<16;i++){const a=i*2.4,r=.55+(i%4)*.2,P=[];for(let j=0;j<7;j++){const u=a+j*.42;P.push([cos(u)*r*(1+.14*sin(j*2+i)),1.02+.35*Math.sqrt(Math.max(0,1-(r/1.42)**2))+.05*sin(j*1.7+i),sin(u)*r])}K.add(tube(P,.052,14),nm,0,0,0,b)}
 const top=K.add(new T.SphereGeometry(.72,24,10,0,6.3,0,PI/2),sm2,.05,1.28,0,b);top.scale.y=.42;
 K.inst(new RoundedBoxGeometry(.2,.17,.2,1,.05),K.std(0x7a4422,.5),12,(o,c,i)=>{const a=i*2.4,r=.18+(i%3)*.24;o.position.set(.05+cos(a)*r,1.6-r*.2,sin(a)*r);o.rotation.set(i,i*2,0)},b);
 K.inst(new T.BoxGeometry(.62,.05,.07),K.std(0x7cc94a,.5,{emissive:0x2c5a18,emissiveIntensity:.4}),11,(o,c,i)=>{o.position.set(.05+(i%4-1.5)*.1,1.66+(i%3)*.05,(i-5)*.075);o.rotation.set(0,(i%5-2)*.22,(i%3-1)*.15)},b);
 K.inst(new T.SphereGeometry(.085,10,8),K.std(0x5fae3a,.4),6,(o,c,i)=>o.position.set(.05+cos(i*1.05)*.5,1.55,sin(i*1.05)*.5),b);
 // 뒤로 휘날리는 면발
 g.nd=[-.62,-.2,.22,.64].map((z,i)=>{const q=K.grp(-1.28,1.24,z,b);K.add(tube([[.3,-.02,0],[-.05,.12,0],[-.5,.02,.05],[-1.0,.13,0],[-1.5+.2*(i%2),-.02,-.05],[-1.9+.3*(i%2),.1,0]],.055,26),nm,0,0,0,q);return q});g.wave=(t,k)=>g.nd.forEach((q,i)=>{q.visible=k>.02;q.scale.setScalar(Math.max(.01,k));q.rotation.z=.12*sin(t*9+i*1.3)-.06;q.rotation.y=.16*sin(t*6+i*2)});g.wave(0,0);
 if(run){g.lg=legs(K,g,.95,.55,0xf0cfa6,0x22314e,.19);g.run=(t,ph,a)=>{step(g,ph,a,.95);b.rotation.x=.26;g.wave(t,Math.max(0,a-.2)*1.1)}}return g};
// 목욕탕: 짧은 다리에 높은 굴뚝
const mark=K=>K.tex(256,256,x=>{x.strokeStyle='#fff';x.lineCap='round';x.lineWidth=20;x.beginPath();x.arc(128,150,80,-.25*PI,1.25*PI);x.stroke();x.lineWidth=16;for(const k of[-42,0,42]){x.beginPath();x.moveTo(128+k,150);x.bezierCurveTo(128+k-28,120,128+k+28,90,128+k,54);x.stroke()}});
const bath=(K,p,run=true)=>{const g=K.grp(0,0,0,p),b=K.grp(0,run?.95:0,0,g);g.bd=b;const tl=K.tex(256,256,(x,w,h)=>{x.fillStyle='#e9f5fb';x.fillRect(0,0,w,h);x.strokeStyle='#a9cfe2';x.lineWidth=5;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke()}},2,1.4);
 K.rbox(3.8,2.7,2.8,.12,K.std(0xffffff,.45,{map:tl}),0,0,0,b);K.box(4.1,.26,3.1,0x3c7fb0,0,2.66,0,b);const s=K.sign('목욕탕',2.7,.78,'#1f6fb0','#fff');s.position.set(-.3,2.18,1.43);b.add(s);const s2=s.clone();s2.position.set(1.93,2.18,0);s2.rotation.y=PI/2;s2.scale.set(.9,.9,1);b.add(s2);
 const mk=new T.Mesh(new T.PlaneGeometry(.78,.78),new T.MeshBasicMaterial({map:mark(K),transparent:true}));const pl=K.box(.82,.82,.04,0xd8352a,1.42,1.77,1.41,b);mk.position.set(1.42,2.18,1.45);b.add(mk);
 for(const[z,c,n]of[[-.95,0x2d62b8,'남'],[.75,0xd0406a,'여']]){K.box(.9,1.45,.08,0x6b4630,z,0,1.4,b);const q=K.sign(n,.8,.55,'#'+c.toString(16).padStart(6,'0'),'#fff');q.position.set(z,1.12,1.47);b.add(q)}
 const br=K.std(0xb9523a,.8,{emissive:0x4a1a10,emissiveIntensity:.35});K.cyl(.46,.6,4.4,br,-1.15,2.8,-.5,b,20);K.cyl(.56,.56,.34,0xf3ead8,-1.15,7.0,-.5,b,20);['목','욕','탕'].forEach((c,i)=>{const q=K.sign(c,.86,.86,'rgba(0,0,0,0)','#fff',128);q.material.transparent=true;q.position.set(-1.15,6.1-i*.95,.1);b.add(q);const q2=q.clone();q2.position.set(-.55,6.1-i*.95,-.5);q2.rotation.y=PI/2;b.add(q2)});
 g.top=[-1.15,8.4,-.5];if(run){g.lg=legs(K,g,.95,.75,0xf0cfa6,0x2f8fc0,.24);g.run=(t,ph,a)=>step(g,ph,a,.95,.22,.05)}return g};
// 버스
const bus=(K,p)=>{const g=K.grp(0,0,0,p);g.bd=K.bus({old:true,color:0x2f7d52},g);g.bd.scale.setScalar(.82);for(const s of[-1,1]){const l=K.add(new T.SphereGeometry(.2,12,10),K.std(0xfff3c4,.3,{emissive:0xffe08a,emissiveIntensity:.8}),4.0,1.02,s*.8,g.bd);l.scale.x=.5}const s=K.sign('시내버스',2.6,.5,'#f3ead2','#1f5a3a');s.position.set(-.2,2.98,1.28);g.bd.add(s);K.box(1.5,.3,2.2,0xe9e0c8,-.4,3.24,0,g.bd);g.run=(t,ph,a)=>{g.bd.position.y=.34*a*Math.max(0,sin(ph*.8));g.bd.rotation.z=.07*a*sin(ph*.8+.9);g.bd.rotation.x=.02*a*sin(ph*1.6)};return g};
// 쌀가마
const rice=(K,p,run=true)=>{const g=K.grp(0,0,0,p),b=K.grp(0,run?.8:0,0,g);g.bd=b;const st=K.tex(256,256,(x,w,h)=>{x.fillStyle='#dcb669';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.strokeStyle=['#c49a4c','#efd08c','#b88a3e'][i%3];x.globalAlpha=.5;x.lineWidth=2;const X=(i*73)%w,Y=(i*131)%h;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(i%5-2),Y+26);x.stroke()}});const m=K.std(0xffffff,.95,{map:st});
 K.add(new T.CapsuleGeometry(1.0,1.5,8,24),m,0,1.68,0,b).scale.set(1,1,.92);const rp=K.std(0x9a6d2e,1);for(const y of[.85,1.65,2.45]){const q=K.add(new T.TorusGeometry(1.0,.07,8,30),rp,0,y,0,b);q.rotation.x=PI/2;q.scale.set(1.02,.95,1)}const s=K.sign('쌀',1.0,1.0,'#fff6df','#a8371f');s.position.set(0,2.05,1.0);b.add(s);const s2=s.clone();s2.position.set(1.06,2.05,0);s2.rotation.y=PI/2;b.add(s2);
 if(run){g.lg=legs(K,g,.8,.5,0xf0cfa6,0x5a4634,.24);g.run=(t,ph,a)=>{const u=ph*.5,h=abs(sin(u));g.lg.forEach((l,i)=>l.rotation.z=.4*a*cos(u)*(sin(u)>0?1:-1));b.position.y=.8+.75*a*h;g.lg.forEach(l=>l.position.y=b.position.y);const q=a*.09*Math.max(0,1-h*3.2);b.scale.set(1+q,1-q,1+q);b.rotation.z=-.06*a}}return g};
// 달걀: 머리띠를 두르고 구른다. u 는 굴러간 만큼(라디안)
const egg=(K,p)=>{const g=K.grp(0,0,0,p),b=K.grp(0,1.1,0,g);g.bd=b;const e=K.add(new T.SphereGeometry(1,32,24),K.std(0xf3cfa4,.45,{emissive:0x6a4a2a,emissiveIntensity:.3}),0,0,0,b);const P=e.geometry.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i),k=1-.13*y;P.setXYZ(i,P.getX(i)*k*.98,y*1.32,P.getZ(i)*k*.98)}e.geometry.computeVertexNormals();const q=K.add(new T.TorusGeometry(1.0,.1,8,36),K.std(0xd8352a,.6),0,0,0,b);q.rotation.x=PI/2;q.scale.set(.99,.99,1.6);
 g.run=(t,u,a=1)=>{b.rotation.z=-u;b.position.y=Math.sqrt((1.32*cos(u))**2+(.99*sin(u))**2)+.12*a*abs(sin(u*.5))};return g};
// 별 도장: 자루 달린 큰 도장
const stamp=(K,p,r=2)=>{const g=K.grp(0,0,0,p);const w=K.std(0xb9793c,.5,{emissive:0x4a2a10,emissiveIntensity:.3}),d=K.std(0xd8352a,.6,{emissive:0x6a1208,emissiveIntensity:.4});K.cyl(r,r,r*.25,d,0,0,0,g,40);K.cyl(r*.9,r,r*.4,w,0,r*.25,0,g,40);K.cyl(r*.3,r*.5,r*.9,w,0,r*.62,0,g,24);K.add(new T.SphereGeometry(r*.42,24,18),w,0,r*1.75,0,g);return g};
const inkStar=(K,p,r=2)=>{const g=K.grp(0,0,0,p);const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({transparent:true,map:K.tex(512,512,x=>{x.strokeStyle=x.fillStyle='#3b3fb0';x.lineWidth=20;x.beginPath();x.arc(256,256,238,0,7);x.stroke();x.lineWidth=7;x.beginPath();x.arc(256,256,214,0,7);x.stroke();x.lineJoin='round';x.lineWidth=16;x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,d=i%2?36:74;x.lineTo(256+cos(a)*d,140+sin(a)*d)}x.closePath();x.fill();x.stroke();x.textAlign='center';x.font='800 104px P';x.fillText('참',256,308);x.fillText('잘했어요',256,402)})}));m.rotation.x=-PI/2;g.add(m);g.m=m;return g};
// 톡 나타나기
const pop=(g,k)=>{g.visible=k>.01;g.scale.setScalar(Math.max(.01,k))};
// 누런 월급봉투(글자 쪽이 +z). fat 은 두께 0~1
const envl=(K,p)=>{const g=K.grp(0,0,0,p);const t=K.tex(420,600,(x,w,h)=>{x.fillStyle='#e6b665';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.globalAlpha=.13;x.fillStyle=i%2?'#c98f3c':'#f6d596';x.fillRect((i*97)%w,(i*53)%h,26+i%30,2)}x.globalAlpha=1;x.strokeStyle='#5a3414';x.lineWidth=7;x.strokeRect(26,84,w-52,h-112);x.fillStyle='#5a3414';x.textAlign='center';x.font='800 104px P';['월','급','봉','투'].forEach((c,i)=>x.fillText(c,150,186+i*112));x.lineWidth=5;for(const y of[190,300,410,520]){x.beginPath();x.moveTo(250,y);x.lineTo(366,y);x.stroke()}x.font='800 34px P';x.fillText('성 명',306,150);x.fillText('금 액',306,372)});
 const m=K.std(0xffffff,.8,{map:t,emissive:0xb98a48,emissiveIntensity:.32}),s=K.std(0xd9a552,.85,{emissive:0x5a3a12,emissiveIntensity:.35});g.bx=K.add(new RoundedBoxGeometry(4.2,6,1.5,3,.12),s,0,3,0,g);g.f=new T.Mesh(new T.PlaneGeometry(4.0,5.8),m);g.f.position.set(0,3,.77);g.f.receiveShadow=true;g.add(g.f);g.fl=K.box(4.0,.16,1.4,0xb9822f,0,5.95,0,g);g.fat=k=>{const d=mix(.12,1,k);g.bx.scale.z=d;g.f.position.z=.75*d+.02;g.fl.scale.z=d};g.fat(1);return g};
// 해마다 몇 배였나(첫 값 1975년). 사이는 이어서 셈한다
const JJ=[[1975,1],[1980,2.6],[1989,9.2],[1990,10],[2000,17],[2008,23.5],[2010,24.6],[2014,30],[2019,33],[2021,36],[2022,41],[2023,46],[2025,50.5]],BS=[[1975,1],[1979,2.3],[1985,3.4],[1989,4.4],[1990,4.9],[1995,9.7],[2000,17],[2004,20.5],[2010,24.5],[2012,30],[2014.6,30],[2015.3,34.3],[2023,34.3],[2023.7,42.9],[2026,42.9]],BA=[[1975,1],[1985,5],[1989,7.5],[1992,11.5],[2000,19],[2010,27.9],[2015,36],[2019,42],[2022,48],[2025,63]],RI=[[1975,1],[1989,4.6],[2000,6.4],[2010,7],[2020,10],[2025,11.9]],EG=[[1975,1],[1989,3.2],[2000,5],[2010,7],[2020,8.4],[2025,11]];
const lin=(A,y)=>{if(y<=A[0][0])return A[0][1];for(let i=1;i<A.length;i++)if(y<=A[i][0])return mix(A[i-1][1],A[i][1],(y-A[i-1][0])/(A[i][0]-A[i-1][0]));return A[A.length-1][1]};
const soft=(A,t,w)=>{let s=0;for(let i=-3;i<=3;i++)s+=lin(A,t+i*w/3);return s/7};   // 꺾이는 데를 둥글린다
// ── 장면: 가을 운동회 날 운동장 ──
export default function(K,L,X,DUR){const {R,S}=K;const st=K.stage('village',{open:150});
 const dirt=K.add(new T.PlaneGeometry(250,64),K.std(0xffffff,1,{map:K.tex(512,256,(x,w,h)=>{x.fillStyle='#dcb888';x.fillRect(0,0,w,h);for(let i=0;i<700;i++){x.globalAlpha=.16;x.fillStyle=['#c79f6c','#efd2a6','#b98f5c'][i%3];x.beginPath();x.ellipse(R()*w,R()*h,4+R()*22,2+R()*8,0,0,7);x.fill()}},8,2)}),62,.05,2);dirt.rotation.x=-PI/2;dirt.castShadow=false;
 const wh=K.std(0xffffff,.9,{emissive:0x888888,emissiveIntensity:.3});for(const z of[-8.8,-5.1,-1.9,1.9,5.1,8.4])K.box(190,.03,.18,wh,68,.07,z);K.box(.7,.04,17.4,wh,1.2,.08,-.2);
 // 학교
 const sc=K.grp(66,0,-36);K.box(92,8.4,10,0xf3e6c8,0,0,0,sc);K.box(94,.6,11.4,0x8fa6b2,0,8.4,0,sc);K.box(92.1,1,10.1,0x7fa889,0,0,0,sc);K.inst(new T.BoxGeometry(3.1,1.9,.2),K.std(0x7fb0cf,.25,{metalness:.2}),44,(o,c,i)=>o.position.set(-43+(i%22)*4.1,i<22?2.7:6.3,5.05),sc);K.box(9,10.4,2,0xfaf1dc,0,0,5,sc);K.box(4,3.2,.3,0x6b4630,0,0,6.1,sc);const ck=K.cyl(1.35,1.35,.2,0xffffff,0,0,0,sc,28);ck.rotation.x=PI/2;ck.position.set(0,8.3,6.1);K.box(.14,.9,.1,0x222222,0,8.3,6.25,sc);K.box(.7,.14,.1,0x222222,.35,8.25,6.25,sc);
 K.round(16,i=>[8+i*8+(i%2)*2,-25-(i%3)*1.5,5.5],[0xd99a2e,0xc9722c,0x8aa83e]);
 // 만국기 자리(아무 나라도 아닌 알록달록한 깃발)
 const F=[];for(let k=0;k<9;k++){const x0=-24+k*20;K.cyl(.12,.16,9.4,0xe8e2d2,x0,0,-12.2,S,8);for(let i=1;i<14;i++){const u=i/14;F.push([x0+u*20,9.1-1.7*sin(PI*u),-12.2,i+k*3,0]);F.push([x0+u*13,9.1-1.2*sin(PI*u)+u*1.5,-12.2-u*22,i*2+k,1])}}
 const fg=K.inst(new T.PlaneGeometry(1.0,.72),new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.8}),F.length,(o,c,i)=>{const f=F[i];o.position.set(f[0],f[1]-.4,f[2]);c.setHex([0xe5402e,0xffd23c,0x2f7fd0,0xffffff,0x3fa65a,0xf08a2c][f[3]%6])});const fo=new T.Object3D();
 const cr=K.crowd(170,i=>[-26+i*1.02,-14.6-(i%3)*1.25-R()*.4,.92+R()*.2]);
 // 선수
 const bw=bowl(K),bs=bus(K),ba=bath(K),ri=rice(K),eg=egg(K),A=[ba,bs,bw,ri,eg],Z=[-7,-3.5,0,3.5,6.8],OF=[-15,-9.5,0,-15,-7.5];
 const smk=K.smoke(14,{color:0xf4f8fb}),du=[0,1,2].map(()=>K.smoke(9,{color:0xe2c39a}));
 // 도장과 흰 종이
 const pp=K.box(8,.06,8,0xfffdf4,9,.09,0),ink=inkStar(K,S,2.3);ink.position.set(9,.18,0);ink.rotation.y=PI/2-.25;const sp=stamp(K,S,2.3);
 // 땅에 쓴 몇 배
 const U=14,mk=[10,20,30,40,50,60].map((n,i)=>{const g=K.grp(i*U+U,.1,0);K.box(.35,.02,17,wh,0,0,-.2,g);const s=K.sign(n+'배',6.4,3.4,'rgba(0,0,0,0)','#ffffff');s.material.transparent=true;s.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(1,0,0),new T.Vector3(0,1,0)));s.position.set(2.5,.06,0);g.add(s);return g});
 // 박 터뜨리기: 트랙 끝에 매단 큰 박
 const bk=K.grp(102,0,0);for(const s of[-1,1])K.cyl(.16,.22,13,0xe8e2d2,0,0,s*7.5,bk,10);K.cyl(.1,.1,15,0xe8e2d2,0,12.7,0,bk,8).rotation.x=PI/2;bk.children[2].position.set(0,12.9,0);const hv=[-1,1].map(s=>{const g=K.grp(0,12.4,0,bk);const q=K.add(new T.SphereGeometry(2.7,28,20,s>0?0:PI,PI),K.std(s>0?0x2f6fd0:0xe5402e,.6,{side:T.DoubleSide,emissive:s>0?0x102a55:0x551208,emissiveIntensity:.5}),0,-2.6,0,g);return g});const bn=K.grp(0,11.6,0,bk);const bq=K.sign('2025년',3.1,1.5,'#fffdf4','#d8352a');bq.scale.set(1.5,1.5,1);bq.rotation.y=-PI/2;bq.position.y=-1.3;bn.add(bq);const cf=[0xffd23c,0xe5402e,0x3fa65a,0xffffff].map(c=>K.fall(60,[16,13,17],new T.PlaneGeometry(.5,.36),new T.MeshStandardMaterial({color:c,side:T.DoubleSide,emissive:c,emissiveIntensity:.35})));
 const xr=t=>39.75+6.6*t,A1=L(2)-.16,A2=L(3)-.15,A3=L(5)-.2;
 const c1=[[0,9.5,2.3,4.6,-1,2.1,0],[1.6,10.5,3.4,6.5,-2,2.2,0],[3.2,10.2,4.2,9.4,-3,2.2,-.4],[X(0)+1.4,3.4,5.8,17.5,-6,1.5,-1],[L(1)+3.4,-3.5,6.6,20,-7,1.3,-1],[A1,6,8.2,19,-8,1.3,-1]];
 const c2=[[A1,25,6.4,8.5,6,2.6,0],[A2,21,7.6,4.5,7,2.0,0]];
 const c3=[[A2,-17,5.6,3.4,2,1.6,.4],[L(3)+3.2,-19,7.6,3.4,6,1.0,.4],[X(3)-.3,-14,9.4,3,20,-1.0,.2],[L(4)+2.0,38,8.4,3.4,78,3,0],[L(4)+3.5,70,6.6,3.6,100,5.8,0],[A3,79,6.2,2.4,102,6.0,0]];
 const c4=[[A3,14,4.6,-7,-3,2.5,-1.4],[L(5)+2.2,13.6,4.4,0,-3,2.4,0],[DUR,16,5.4,8,-3,2.4,.4]];
 return t=>{const ph=t<A1?1:t<A2?2:t<A3?3:4,x0=xr(t);let c;if(ph==1){c=path(c1,t);c[0]+=x0;c[3]+=x0}else c=path(ph==2?c2:ph==3?c3:c4,t);
  K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t,{ext:46,at:[c[3],0,-2]});
  const yr=ph==3?sm(L(4)+.2,L(4)+2.8,t):0;K.hud(Math.round(1975+50*yr)+'년','',ph==3?sm(L(4)-.1,L(4)+.4,t):0);K.note('',0);
  A.forEach((g,i)=>{let x,a;if(ph==1){x=x0+OF[i]+1.2*sin(t*.9+i*2);a=1}else{x=-2.4;a=0}
   const hp=ph==4?Math.max(0,sin(PI*clamp((t-L(5)-.5-i*.78)/.5)))*1.1+.12*abs(sin(t*5+i)):ph==2?.35*abs(sin(t*4.4+i*1.3)):.25*abs(sin(t*4+i*1.2));
   g.position.set(x,ph==1?0:hp,Z[i]);if(g==eg)g.run(t,ph==1?x/1.12:.12*sin(t*3),ph==1?1:0);else g.run(t,ph==1?t*(i==0?11:i==3?12:13)+i:0,a)});
  bw.wave(t,ph==1?1.15:0);
  smk(t,ba.position.x+ba.top[0],ba.position.y+ba.top[1],Z[0]+ba.top[2],{rise:6,size:3.2,wind:ph==1?-9:1.5,speed:.4,spread:.3,a:.95});
  [[bw,-1.5],[ba,-1.5],[bs,-3]].forEach(([g,d],i)=>du[i](t,g.position.x+d,.2,g.position.z,{rise:1.5,size:2.2,wind:-5,speed:.9,spread:.5,a:ph==1?.75:0}));
  cr.hop(t,ph==1?.45:.2);F.forEach((f,i)=>{fo.position.set(f[0],f[1]-.4,f[2]);fo.rotation.set(.35*sin(t*3+i),f[4]?1.03:0,.12*sin(t*2.3+i*1.7));fo.updateMatrix();fg.setMatrixAt(i,fo.matrix)});fg.instanceMatrix.needsUpdate=true;
  const op=back(L(4)+2.8,L(4)+3.4,t);bk.visible=ph==3;hv.forEach((g,i)=>g.rotation.x=(i?-1:1)*.95*op);bn.visible=op>.02;bn.scale.set(1,Math.max(.01,op),1);bn.rotation.z=.06*sin(t*3)*op;cf.forEach((f,i)=>f(t+i*.7,.24,102,.3,0,ph==3?sm(L(4)+2.9,L(4)+3.3,t):0));
  // 도장: 통통 뛰며 인사하고, 높이 떴다가 꾹
  const s0=L(2)+4.5,on=ph==2;sp.visible=on;pp.visible=on;const up=sm(s0-1.1,s0-.25,t)*(1-sm(s0-.22,s0,t)*1),af=sm(s0+.55,s0+1.5,t);
  sp.position.set(9,.18+(t<s0-1.2?.9*abs(sin((t-A1)*4.6)):0)+up*4.6+af*3.2,af*-5.2);sp.rotation.z=t<s0-1.2?.12*sin((t-A1)*4.6):0;sp.rotation.x=-.45*af;ink.visible=on&&t>s0-.02;
  mk.forEach((g,i)=>{pop(g,ph==3?back(L(3)+3.5+i*.42,L(3)+4+i*.42,t):0);g.position.y=.1+.001*i});
  const N=['목욕탕','버스','짜장면','쌀가마','달걀'],H=[9.6,4.2,4.1,4.9,4.0];A.forEach((g,i)=>{const a=L(5)+.45+i*.78;K.lab('n'+i,N[i],g.position.x+(i?0:1.6),H[i]*(i==0?.56:1)+.2,Z[i]-(i?0:1.2),ph==4?sm(a,a+.15,t)*(1-sm(a+.62,a+.76,t)):0)})}}
export const cues=(L,X,DUR)=>[[0,'whoosh',.22,1.4,300,2200],...[...Array(26)].map((_,i)=>[.15+i*.48,i%2?'thud':'pop',i%2?.11:.07,i%2?120:240,.16]),[.9,'horn',.12,330,.5],[L(1)+3.2,'bell',.12,1180,.7],[L(2)+.1,'pop',.25,420],[L(2)+.8,'pop',.18,470],[L(2)+1.5,'pop',.18,520],[L(2)+3.4,'rise',.12,.9,300,900],[L(2)+4.48,'thud',.5,62,.6],[L(2)+4.6,'bell',.14,1560,1],...[...Array(6)].map((_,i)=>[L(3)+3.5+i*.42,'pop',.2,300+i*50]),[L(4)+.3,'whoosh',.18,2.4,250,1600],[L(4)+2.8,'thud',.3,150,.3],[L(4)+2.9,'bell',.16,1050,1],[L(4)+3.2,'bell',.13,1320,1],...[...Array(10)].map((_,i)=>[L(4)+.7+i*.4,'tick',.1]),...[...Array(5)].map((_,i)=>[L(5)+.45+i*.78,'pop',.24,340+i*55])];
