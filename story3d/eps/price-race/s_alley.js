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
// ── 장면: 1975년 저녁 골목. 중국집, 목욕탕, 버스, 도시락, 쌀집을 차례로 지난다 ──
export default function(K,L,X,DUR){const {R,S}=K,O=-45;const st=K.stage('village',{open:78,sky:[[0,'gold'],[L(6)+.5,'dusk',7]]});
 const rd=K.add(new T.PlaneGeometry(170,15),K.std(0xffffff,1,{map:K.tex(512,128,(x,w,h)=>{x.fillStyle='#bfa88a';x.fillRect(0,0,w,h);for(let i=0;i<400;i++){x.globalAlpha=.16;x.fillStyle=['#a98f6e','#d6c3a6','#9c8463'][i%3];x.beginPath();x.ellipse(R()*w,R()*h,3+R()*16,2+R()*5,0,0,7);x.fill()}},10,1)}),0,.05,1);rd.rotation.x=-PI/2;rd.castShadow=false;
 const W0=K.std(0xf1e2c4,.9),WD=K.std(0x7a4a2c,.8);
 // 뒤쪽 낮은 집들과 전봇대
 const hs=[...Array(11)].map((_,i)=>K.house({x:-60+i*12.4,z:-21-(i%3)*2.5,w:10,d:7,h:3.8,rh:2.4,wall:[0xf4ead6,0xe6d3b0,0xeadfce][i%3],roof:[0x3f5f8a,0xa8493a,0x5a6a5a,0x6b5a4a][i%4],chim:false}));
 for(let i=0;i<8;i++){const x=-58+i*17;K.cyl(.14,.2,9.6,0x6b5136,x,0,-17,S,8);K.box(.14,.14,2.2,0x6b5136,x,8.7,-17);if(i<7)for(const z of[-17.8,-16.2])K.add(tube([[x,8.85,z],[x+8.5,8.0,z],[x+17,8.85,z]],.03,12),K.std(0x2a2a2a),0,0,0)}
 // 구멍가게들
 const shop=(n,x,c,w=7,z=-10)=>{const g=K.grp(x+O,0,z);K.box(w,4.2,6,W0,0,0,0,g);K.box(w+.6,.3,6.8,c,0,4.2,0,g);const s=K.sign(n,w*.7,1.05,'#'+new T.Color(c).getHexString(),'#fff');s.position.set(0,3.4,3.08);g.add(s);const gl=K.std(0xffd996,.4,{emissive:0xffb955,emissiveIntensity:.55});K.box(w*.42,1.9,.12,gl,-w*.2,.7,3.0,g);K.box(1.2,2.3,.12,WD,w*.26,0,3.02,g);return g};
 shop('이발소',33.5,0x2f6f8f,6.4);shop('양장점',41,0xa8497a,6.6);shop('만화방',48.6,0x4a7a3a,6.4);shop('사진관',-9.8,0x3f5f8a,6.4);shop('복덕방',59.6,0x8a5a2c,7.6,-12);shop('쌀집',76,0xa8371f,8.4);shop('연탄',86.5,0x444a55,7,-13);shop('세탁소',95.5,0x2a7f7a,7,-13);
 // 중국집(앞이 트여 있다)
 const c=K.grp(O,0,-10);K.box(10.4,.2,8.4,0x9a7a56,0,-.08,0,c);K.box(10.4,4.6,.3,0xf3d9a8,0,0,-4,c);for(const s of[-1,1])K.box(.3,4.6,8,0xf3d9a8,s*5.05,0,0,c);K.box(11.2,.4,9,0x8a2f22,0,4.6,0,c);K.box(10.4,.9,.3,0xc4301f,0,3.75,4.1,c);const cs=K.sign('중국집',4.6,1.3,'#c4301f','#ffe27a');cs.position.set(0,5.75,4.3);c.add(cs);K.box(4.9,1.5,.2,0x7a1c12,0,5.0,4.15,c);for(const s of[-1,1]){const q=K.add(new T.SphereGeometry(.62,18,14),K.std(0xe5402e,.5,{emissive:0xd8301c,emissiveIntensity:.9}),s*4.2,3.0,4.7,c);q.scale.y=.85;K.cyl(.2,.2,.14,0xf2c23a,s*4.2,3.5,4.7,c);K.glow(0xff8a4a,3.4,s*4.2,3,4.9,c,.6)}
 const il=new T.PointLight(0xffd9a0,34,16,1.5);S.add(il);
 // 밥상과 식구
 const tb=K.grp(O,0,-8.6);K.cyl(2.0,2.0,.14,K.std(0xb5602c,.4),0,.86,0,tb,40);K.cyl(.22,.3,.86,WD,0,0,0,tb,12);
 const pa=K.doll({color:0x6f8299,hat:0x8a6a48,k:1.12,x:-2.55,z:.35},tb),kd=[[2.5,.45,0xe0567a],[.95,-2.1,0x3f8fc9],[-1.0,-2.1,0xe0a21c]].map(([x,z,c],i)=>K.doll({color:c,k:.86-.07*i,x,z,y:.16},tb));
 const BP=[[1.35,.3],[.62,-1.15],[-.62,-1.12],[-1.3,.35]],bo=BP.map(([x,z],i)=>{const b=bowl(K,tb,false);b.scale.setScalar(.33);b.position.set(x,1.0,z);b.rotation.y=i;return b});const dm=K.cyl(.26,.2,.1,0xffffff,.1,1.0,.95,tb,20);K.inst(new T.CylinderGeometry(.09,.09,.04,14),K.std(0xffd52e,.5),7,(o,c,i)=>o.position.set(.1+cos(i)*.12*(i?1:0),1.11+.01*i,.95+sin(i)*.12),tb);
 const cp=K.grp(-1.35,1.02,.95,tb);for(const s of[-1,1])K.box(.62,.035,.045,0xc98f4a,0,0,s*.05,cp);
 const stm=[0,1].map(()=>K.smoke(8));
 // 목욕탕과 줄
 const ba=bath(K,S,false);ba.scale.setScalar(2.2);ba.position.set(20+O,0,-11.4);const bsm=K.smoke(16,{color:0xffffff}),bst=K.smoke(8);
 const Q=[...Array(17)].map((_,i)=>{const g=K.doll({color:[0x3f7fc4,0xd8452f,0xe0a21c,0x2a8f7a,0x7a4a8c,0xe9e4d8][i%6],k:[1,.95,.66,1.04,.6][i%5]});const w=K.grp(.1,.86,.46,g);K.cyl(.42,.3,.24,[0xffd23c,0x4fb0e0,0xf06a8a][i%3],0,0,0,w,20);K.box(.34,.1,.22,0xffffff,0,.2,0,w);return g});
 // 버스
 const bs=bus(K);bs.scale.setScalar(1.22);const an=K.doll({color:0x2f5fc0,hat:0x24488f,k:1.0});K.box(.5,.26,.2,0x5a3a20,0,.72,.36,an);const wt=[0,1,2,3].map(i=>K.doll({color:[0xd8452f,0x2a8f7a,0xe0a21c,0x7a4a8c][i],k:[1,.95,.7,1][i],x:46.4+O+i*1.3,z:3.6+(i%2)*.7}));const sp=K.grp(45+O,0,3.8);K.cyl(.08,.08,3.4,0xdadada,0,0,0,sp,8);const ss=K.sign('버스',1.5,.9,'#1f5a3a','#fff');ss.position.set(0,3.3,.12);sp.add(ss);const bd=K.smoke(10,{color:0xd9c3a0});
 // 널빤지 저울: 달걀과 버스
 const pf=K.grp(58+O,0,-1.4);K.box(14,.22,5.4,K.std(0xb98a52,.8),2.6,.62,0,pf);for(const x of[-3.6,2.6,8.8])for(const z of[-2.2,2.2])K.box(.4,.62,.4,WD,x,0,z,pf);for(let i=0;i<6;i++)K.box(14.02,.02,.05,0x8a6236,2.6,.84,-2.2+i*.88,pf);
 const sw=K.grp(-.6,1.75,0,pf);K.add(new T.ConeGeometry(.62,.95,4),K.std(0xd8452f,.6),-.6,1.3,0,pf);K.box(5.4,.16,1.3,K.std(0xe9c98a,.7),0,0,0,sw);const e1=egg(K,sw);e1.scale.setScalar(.52);const b1=bus(K,sw);b1.scale.setScalar(.36);b1.rotation.y=.5;
 // 도시락
 const lb=K.grp(6.2,.86,0,pf);const al=K.std(0xe3e7ea,.25,{metalness:.55,emissive:0x5a5a5a,emissiveIntensity:.35});K.rbox(4.6,.9,3.2,.3,al,0,0,0,lb);K.rbox(4.2,.3,2.8,.14,K.std(0xffffff,.8,{emissive:0x777777,emissiveIntensity:.4}),0,.74,0,lb);K.inst(new T.CapsuleGeometry(.06,.1,3,8),K.std(0xffffff,.7,{emissive:0x888888,emissiveIntensity:.35}),240,(o,c,i)=>{o.position.set(-.75+(R()-.5)*2.6,1.05,(R()-.5)*2.6);o.rotation.set(R()*3,R()*6,1.5)},lb);K.box(.1,.3,2.8,al,.72,.86,0,lb);K.inst(new RoundedBoxGeometry(.42,.12,.34,1,.05),K.std(0xd8402a,.45,{emissive:0x5a1408,emissiveIntensity:.4}),20,(o,c,i)=>{o.position.set(1.1+(i%3)*.36,1.08+(i%4)*.04,-1.0+(i/3|0)*.32);o.rotation.set(R(),R()*6,R()*.6)},lb);const lid=K.rbox(4.6,.24,3.2,.1,al,.2,1.0,-2.2,lb);lid.rotation.x=-1.15;
 const fe=K.grp(-.8,1.1,0,lb);{const s=new T.Shape();for(let i=0;i<=40;i++){const a=i/40*PI*2,r=1.02+.1*sin(a*3)+.07*sin(a*5+1);i?s.lineTo(cos(a)*r,sin(a)*r):s.moveTo(cos(a)*r,sin(a)*r)}const q=K.add(new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.06,bevelThickness:.05,bevelSegments:2}),K.std(0xfffdf4,.4,{emissive:0x888070,emissiveIntensity:.4}),0,0,0,fe);q.rotation.x=-PI/2;const y=K.add(new T.SphereGeometry(.43,24,14,0,6.3,0,PI/2),K.std(0xffa91c,.25,{emissive:0xb05a00,emissiveIntensity:.5}),.1,.1,.05,fe);y.scale.y=.75}
 const wst=K.smoke(8);
 // 쌀가마 둘과 월급봉투
 const r1=[0,1].map(i=>{const g=rice(K,S,false);g.scale.setScalar(1.05);return g}),ev=envl(K);ev.scale.setScalar(.72);ev.position.set(78.8+O,0,-3.2);const rdust=K.smoke(10,{color:0xd9c3a0});
 // 마지막에 나란히 선 다섯
 const A=[bath(K),bus(K),bowl(K),rice(K),egg(K)],AX=[84.5,89.6,93.8,97.6,101.2];const spot=K.glow(0xffe9a0,9,0,0,0,S,0);
 const V=[[0,9,5.2,13,1,3.6,-7],[L(0)+3,4,4.4,4.5,.4,2.0,-8.4],[X(0),2.2,3.9,-2.6,0,1.15,-8.7],[X(1)-1.6,1.6,3.6,-3.6,-.2,1.0,-8.7],[L(2)+.9,.9,2.35,-5.2,-1.6,1.2,-8.5],[X(2)+1.0,.4,2.15,-5.5,-1.75,1.25,-8.5],
  [L(3)+1.2,14,4.6,8,19.5,4.6,-8],[L(3)+4.4,17,3.6,7.5,23,3.6,-7.5],[X(3),24,4.4,10.5,27,3.0,-6],[L(4)+1.4,34,4.4,12,39,2.2,.5],[X(4)-1.2,38.6,4.6,14.2,42.2,2.3,.5],[L(5)+.2,55.5,3.9,8.4,57.4,1.9,-1.4],[L(5)+3.0,57.6,3.7,6.6,57.5,1.75,-1.4],[L(5)+4.4,63.2,5.4,4.0,63.6,1.4,-1.5],[X(5),64.4,5.0,3.4,63.7,1.4,-1.5],
  [L(6)+1.3,74.5,4.6,8.8,76.5,2.2,-3.4],[X(6)-1.4,77.6,4.3,8.4,77.4,2.3,-3.4],[L(7)+1.7,90.5,5.4,17.5,92.3,2.9,-1],[DUR,92.6,4.8,16.4,92.2,2.9,-1]].map(v=>[v[0],v[1]+O,v[2],v[3],v[4]+O,v[5],v[6]]);
 return t=>{const q=path(V,t);K.cam(q.slice(0,3),q.slice(3,6),44);st.up(t,{ext:26,at:[q[3],0,-4]});K.hud('','',0);K.note('',0);
  const dk=sm(L(5),L(6),t);hs.forEach((h,i)=>h.wm.emissiveIntensity=.35+1.1*dk);
  // 불빛 하나가 중국집, 도시락, 마지막 다섯을 따라간다
  if(t<L(4)){il.position.set(O+.4,3.9,-8);il.intensity=34}else if(t<L(6)-.3){il.position.set(O+63,5.2,3);il.intensity=46}else if(t<L(7)){il.position.set(O+77,5.4,3.6);il.intensity=70*sm(L(6),L(6)+1.5,t)}else{il.position.set(O+93,7,8);il.intensity=190*sm(L(7),L(7)+1.2,t);il.distance=30}
  if(t<L(7))il.distance=16;
  // 그릇이 밀려간다
  const mv=sm(L(1)+4.2,L(1)+5.6,t),nod=Math.max(0,sin((t-L(1)-3.6)*5))*sm(L(1)+3.4,L(1)+3.7,t)*(1-sm(L(1)+5,L(1)+5.4,t));bo[3].position.set(mix(-1.3,1.05,mv),1.0,mix(.35,1.28,mv)+.25*sin(PI*mv));pa.rotation.z=-.16*nod;pa.position.y=.03*sin(t*2);kd.forEach((g,i)=>{g.position.y=.16+.13*abs(sin(t*3.2+i))*(t<L(2)?1:.25);g.rotation.z=.05*sin(t*2+i)});
  stm.forEach((f,i)=>f(t,O+[.9,-.1][i],1.35,-8.6+[.4,-1.1][i],{rise:1.5,size:.8,wind:.2,speed:.35,spread:.2,a:t<L(3)?.5:0}));
  bsm(t,ba.position.x-2.5,16.2,ba.position.z-1.1,{rise:8,size:5,wind:7,speed:.3,spread:.5,a:.9});bst(t,16.6+O,2.6,-7.6,{rise:2.4,size:1.8,wind:.6,speed:.4,spread:.6,a:.5});
  const n=(t-L(3))/1.5,qi=Math.floor(n)+sm(.55,1,n-Math.floor(n));Q.forEach((g,i)=>{const u=i+4-qi,x=17.4+u*1.12,k=clamp(u+.8);g.visible=u>-.8;g.scale.setScalar(Math.max(.01,[1,.95,.66,1.04,.6][i%5]*k));g.position.set(x+O,.12*abs(sin((n%1)*PI*2))*(n%1>.55?1:.2),u<0?-6.2+u*2:-5.8+.12*sin(i*2))});
  // 버스: 들어와 서고, 탕탕, 떠난다
  const ar=1-Math.pow(1-clamp((t-L(4)+.9)/3.0),2.2),go=clamp((t-X(4)+.9)/2.6),bx=mix(8,40.5,ar)+44*go*go,mo=(ar<1||go>0)?1:.12,tp=[4.4,4.85].reduce((a,d)=>a+Math.max(0,1-abs(t-L(4)-d-.06)/.12),0);bs.visible=t>L(4)-.9&&t<L(5)+2.2;bs.position.set(bx+O,0,.6);bs.run(t,t*9,mo*.6);bs.rotation.z=.035*tp;an.visible=bs.visible;an.position.set(bx+O-1.4,.55+bs.bd.position.y*1.2,2.35-.22*tp);an.rotation.z=.16*tp;bd(t,bx+O-5,.4,.6,{rise:1.6,size:2.4,wind:-4,speed:.7,spread:.6,a:bs.visible&&mo>.5?.7:0});wt.forEach((g,i)=>g.position.y=.3*abs(sin(t*5+i*1.4))*sm(L(4)-.4,L(4)+.4,t));
  // 저울
  const b0=L(5)+.1,eh=back(b0+.2,b0+.7,t),bh=back(b0+1.5,b0+2.0,t),wob=Math.exp(-Math.max(0,t-b0-1.9)*1.5);sw.rotation.z=t<b0+1.75?mix(0,.22,sm(b0+.45,b0+.75,t)):.22*wob*cos((t-b0-1.75)*5);
  e1.visible=eh>.01;e1.position.set(-1.95,.16+(1-eh)*2.2,0);e1.run(t,0,0);b1.visible=bh>.01;b1.position.set(1.9,.16+(1-bh)*2.4,0);b1.run(t,t*8,.12);
  const f0=L(5)+4.75,fk=clamp((t-f0+.45)/.45);fe.visible=t>f0-.45;fe.position.y=1.12+(1-fk*fk)*2.6;const sq=Math.max(0,1-abs(t-f0-.12)/.16);fe.scale.set(1+.14*sq,1-.4*sq,1+.14*sq);wst(t,62.4+O+1,2.3,-1.4,{rise:1.8,size:1.1,wind:.4,speed:.4,spread:.5,a:.5*sm(f0,f0+.5,t)*(1-sm(L(6),L(6)+.6,t))});
  // 쌀가마
  const F=[L(6)+.5,L(6)+3.4];r1.forEach((g,i)=>{const k=clamp((t-F[i]+.5)/.5);g.visible=t>F[i]-.5;g.position.set([73.6,75.9][i]+O,(1-k*k)*4.5,-3.4+i*.5);const s=Math.max(0,1-abs(t-F[i]-.12)/.16);g.scale.set(1.05*(1+.1*s),1.05*(1-.13*s),1.05*(1+.1*s))});rdust(t,74.7+O,.3,-2,{rise:1.2,size:2.2,wind:1.5,speed:.8,spread:.9,a:.7*F.reduce((a,f)=>a+sm(f,f+.1,t)*(1-sm(f+.3,f+1,t)),0)});
  const sl=sm(F[1]+1.3,F[1]+2.4,t);ev.fat(1-sl);ev.rotation.z=.05*sin(t*2)*(1-sl)-.1*sl;ev.rotation.y=-.45+.25*sin(t*.7);ev.position.y=.1*abs(sin(t*3))*(1-sl);
  // 다섯
  A.forEach((g,i)=>{const w=(t-L(7)-1.2)/.62-i,h=Math.max(0,sin(PI*clamp(w%5<0?w%5+5:w%5)))*(t>L(7)+1.2?1:0);pop(g,back(L(7)-.05+i*.16,L(7)+.5+i*.16,t));g.position.set(AX[i]+O,h*.9+.08*abs(sin(t*4+i)),0);g.rotation.y=-PI/2+.35;g.run(t,g==A[4]?.1*sin(t*3):0,0)});const si=(((t-L(7)-1.2)/.62)%5+5)%5|0;spot.material.opacity=.5*sm(L(7)+1.1,L(7)+1.6,t);spot.position.set(AX[si]+O,3,-1.6);}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,260,1,1],[L(0)+3.4,'clang',.08],[L(0)+4.2,'clang',.06],[L(1)+4.2,'whoosh',.16,1.4,400,1500],[L(2)+.3,'bell',.08,660,1.8],[L(3)+.6,'drip',.2,700],[L(3)+1.5,'drip',.18,820],[L(3)+3.8,'drip',.18,760],...[0,1,2,3].map(i=>[L(3)+1.2+i*1.5,'pop',.1,260+i*20]),[L(4)-.2,'horn',.18,310,.5],[L(4)+2.2,'whoosh',.14,.9,200,900],[L(4)+4.4,'thud',.42,190,.16],[L(4)+4.85,'thud',.42,190,.16],[X(4)-.8,'rise',.12,1.6,90,220],[L(5)+.75,'pop',.22,520],[L(5)+2.0,'thud',.25,130,.25],[L(5)+4.75,'pop',.3,300],[L(5)+4.8,'drip',.2,500],[L(6)+.5,'thud',.45,64,.6],[L(6)+3.4,'thud',.45,60,.6],[L(6)+4.8,'whoosh',.18,1.1,250,900],[L(6)+5.6,'sad',.09],...[...Array(8)].map((_,i)=>[L(7)+1.25+i*.62,'pop',.18,340+(i%5)*55])];
