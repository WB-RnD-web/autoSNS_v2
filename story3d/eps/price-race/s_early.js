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
// ── 장면: 1975년에서 2010년까지. 길가 집이 해가 갈수록 높아진다 ──
export default function(K,L,X,DUR){const {R,S}=K,U=6,X0=-88;const st=K.stage('village',{open:172});
 const tr=K.add(new T.PlaneGeometry(330,20),K.std(0xffffff,1,{map:K.tex(256,128,(x,w,h)=>{x.fillStyle='#c8694a';x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.globalAlpha=.2;x.fillStyle=i%2?'#a94f34':'#dd8a68';x.fillRect((i*37)%w,(i*71)%h,3,3)}},40,3)}),30,.06,0);tr.rotation.x=-PI/2;tr.castShadow=false;const wh=K.std(0xffffff,.9,{emissive:0x888888,emissiveIntensity:.3});for(const z of[-9.6,-5.2,-1.8,1.8,5.1,9.2])K.box(330,.03,.18,wh,30,.07,z);K.box(.8,.04,18.8,wh,X0+3,.08,-.2);const wk=K.box(330,.2,5,0xd9cfba,30,0,-13.4);wk.castShadow=false;
 // 길가: 낮은 기와집, 벽돌 건물, 아파트
 for(let i=0;i<8;i++){K.house({x:-118+i*11.5,z:-22-(i%2)*2,w:9,d:7,h:3.8,rh:2.5,wall:[0xf4ead6,0xe6d3b0][i%2],roof:[0x3f5f8a,0xa8493a,0x6b5a4a][i%3],chim:false});K.house({x:-120+i*12,z:42,ry:PI,w:9,d:7,h:3.8,rh:2.5,roof:[0xa8493a,0x4a6a4a,0x3f5f8a][i%3],chim:false})}
 const NM=['다방','서점','빵집','약국','학원','비디오','미용실','노래방'];for(let i=0;i<8;i++){const fl=3+(i*2%3)+(i>4?1:0),x=-20+i*13.6;K.apt({x,z:-24,w:11.6,d:10,floors:fl,color:['#b4644a','#d9c2a0','#a85a44','#e6dccb'][i%4]});const s=K.sign(NM[i],6.4,1.3,['#c4402f','#2f6f8f','#e08a1c','#2a8f5a'][i%4],'#fff');s.position.set(x,3.5,-18.7);S.add(s);K.apt({x:x+3,z:46,w:12,d:10,floors:fl,color:['#d9c2a0','#a85a44'][i%2]})}
 for(let i=0;i<9;i++)K.apt({x:26+i*20,z:-50-(i%2)*16,w:17,d:11,floors:11+(i*3%5),color:['#efe7da','#e4ecef','#f1e3cf'][i%3]});for(let i=0;i<5;i++)K.apt({x:92+i*21,z:-26,w:17,d:11,floors:12+(i%3)*2,color:['#e4ecef','#efe7da'][i%2]});
 K.round(22,i=>[-124+i*12.5,-15.6,3.1],[0x6aa84f,0x86b85c,0x5a9850]);
 // 몇 배 팻말
 [5,10,15,20,25,30].forEach(n=>{const g=K.grp(X0+(n-1)*U,0,-10.9);for(const s of[-1,1])K.cyl(.09,.09,2.6,0xf4f0e4,s*1.2,0,0,g,8);K.rbox(3.1,1.5,.2,.1,0x1f4f8a,0,2.3,0,g);const q=K.sign(n+'배',2.7,1.2,'#1f4f8a','#ffe14a');q.position.set(0,3.05,.13);g.add(q)});
 const cr=K.crowd(190,i=>[X0-22+i*1.2,-12.4-(i%2)*1.2-R()*.4,.9+R()*.2]);
 const A=[bath(K),bus(K),bowl(K),rice(K),egg(K)],[ba,bs,bw,ri,eg]=A,TB=[BA,BS,JJ,RI,EG],Z=[-7.3,-3.6,0,3.5,7.0];
 const smk=K.smoke(18,{color:0xf4f8fb}),du=[0,1,2].map(()=>K.smoke(8,{color:0xead2bd})),bang=K.smoke(12,{color:0xffffff}),kd=K.smoke(8,{color:0xe2c39a});
 const fl=K.doll({color:0xf4f0e4,hat:0x2f62b8,x:X0+7.4,z:-9.9,k:1.5}),fp=K.grp(.3,1.2,-.42,fl);K.cyl(.05,.05,2.6,0xe9e0c8,0,0,0,fp,8);const fq=K.box(1.7,1.1,.05,K.std(0xe5402e,.7,{side:T.DoubleSide}),.9,1.45,0,fp);
 const rn=[0,1,2,3].map(i=>K.doll({color:[0x3f7fc4,0xe0a21c,0x7a4a8c,0xd8452f][i],k:[1,.95,.75,1][i]}));
 const T0=L(0)+.35,YT=[[0,1975],[T0,1975],[T0+2.3,1981],[L(2)+.4,1989.1],[X(2)+.1,1989.95],[L(4)-.1,1997],[L(5),2002],[L(6)-.1,2010.05],[DUR+2,2010.95]],yr=t=>t<T0?1975:Math.max(1975,soft(YT,t,Math.min(.7,t-T0)));
 const mx=(i,t)=>X0+(lin(TB[i],yr(t))-1)*U;
 return t=>{const y=yr(t),P=TB.map((_,i)=>mx(i,t)),V=TB.map((_,i)=>(mx(i,t+.15)-mx(i,t-.15))/.3),[a0,b0,j0,r0,e0]=P;
  // 달걀은 한 번 옆길로 샌다
  const ez=9.5*sm(L(5)-.4,L(5)+2.0,t)*(1-sm(L(5)+3.2,X(5)+.4,t));
  const sh=t>L(4)-.1&&t<L(5)-.2?.07*sin(t*40)*Math.max(0,1-3*abs(sin(t*3.1))):0;
  const cut=L(6)-.12,seg=[
   [[0,X0+17,2.9,6.4,X0-1,2.9,-1.6,44],[T0+.5,X0+16,3.0,6.8,X0+1,2.8,-1.6,44],[L(1)-.2,j0+10,3.4,7.4,j0-3,2.2,-1.0,44],[L(1)+1.5,j0+7.6,3.5,7.4,j0-1.8,2.1,-.6,44],[L(1)+4.4,j0+7.6,4.8,8.6,mix(j0,b0,.45),1.8,-1.4,44],[L(2)-.2,j0+8,4.6,8.6,mix(j0,b0,.6),1.6,-1.8,44],[L(2)+1.6,j0+7.2,3.6,6.4,j0-4,2.0,-1.0,44],[X(2)-.6,j0+7.4,4.3,8.6,j0-9,1.8,-1.6,44],[L(3)+1.0,a0+10,5.6,7.6,a0-.5,4.3,-6.6,44],[L(4)-.1,a0+12.5,4.2,5.0,a0-.5,4.4,-6.4,44]],
   [[L(4)-.1,r0+9,2.8,10.5,r0-.5,2.1,3.3,44],[L(5)-.6,r0+5.5,3.6,12.6,r0-.6,2.2,3.6,44],[L(5)+1.8,e0+7,4.6,24,e0-.4,1.3,11,44],[X(5)+.6,e0+9,4.8,22,e0-.4,1.4,8.4,44]],
   [[cut,j0+13,3.0,6.2,j0-2,2.0,-1.4,44],[X(6)-.8,j0+10.5,4.2,8.6,j0-1,2.0,-1.6,44],[L(7)+1.2,j0+15,8.6,25,j0+8.4,3.2,-3,44],[X(7)-.3,j0+14,7.6,23,j0+8,3.2,-3,44],[L(8)+1.0,j0+13,5.4,4.6,j0-12,2.2,.8,44],[L(8)+2.0,j0+12.4,5.2,4.2,j0-24,1.8,2.2,36],[X(8)+.2,j0+12,5.4,4.0,e0,1.6,4.6,13],[DUR,j0+12,5.4,4.0,e0,1.6,4.6,12]]];
  const c=path(seg[t<L(4)-.1?0:t<cut?1:2],t);c[1]+=sh;K.cam(c.slice(0,3),c.slice(3,6),c[6]);st.up(t,{ext:44,at:[c[3],0,-2]});K.hud(Math.floor(y+.02)+'년','',sm(.3,.8,t));K.note('',0);
  A.forEach((g,i)=>{const a=t<T0?0:clamp(V[i]/5,.5,1);g.position.set(P[i],0,Z[i]+(g==eg?ez:0));if(g==eg){g.rotation.y=-.5*(sm(L(5)-.4,L(5)+.4,t)-sm(L(5)+1.4,L(5)+2.2,t))*1+.6*(sm(L(5)+2.9,L(5)+3.5,t)-sm(X(5)-.6,X(5)+.3,t));g.run(t,(P[4]-X0)/1.12+Math.max(0,t-T0)*2.2+ez*.7,t<T0?0:1)}else g.run(t,Math.max(0,t-T0)*[12,12.5,11.5,6.2][i]+i,a)});
  bw.wave(t,t<T0?0:.55+.6*clamp(V[2]/5));if(t<T0)A.forEach((g,i)=>g.position.y=.14*abs(sin(t*9+i)));
  smk(t,a0+ba.top[0],ba.top[1]+ba.bd.position.y-.95,Z[0]+ba.top[2],{rise:mix(5,8,sm(L(3),L(3)+1,t)),size:mix(3,5,sm(L(3),L(3)+1,t)),wind:-9,speed:.5,spread:.35,a:.95});
  [[a0-1.5,Z[0]],[b0-3,Z[1]],[j0-1.4,0]].forEach(([x,z],i)=>du[i](t,x,.2,z,{rise:1.3,size:1.9,wind:-4,speed:.9,spread:.5,a:t<T0?0:.6}));
  const kq=t*3.1,kh=Math.max(0,1-3*abs(sin(kq)));kd(t,r0,.2,Z[3]+.4,{rise:.9,size:2.0,wind:-1,speed:.9,spread:1,a:t>L(4)-.4&&t<L(5)?.35+.5*kh:0});
  bang(t-T0,X0+8,5.4,-8.6,{rise:2.4,size:2.6,wind:1,speed:.8,spread:.8,a:sm(T0-.1,T0,t)*(1-sm(T0+.5,T0+1.4,t))});
  fp.rotation.z=mix(-.1,1.5,back(T0-.12,T0+.1,t));fq.rotation.y=.2*sin(t*8);fl.position.y=.2*abs(sin(t*4));cr.hop(t,.3);
  rn.forEach((g,i)=>{const k=1-sm(L(2)+.2,L(2)+1.2,t);g.visible=k>.02&&t>T0;g.position.set(b0-5.2-i*1.5-10*(1-k),.45*abs(sin(t*8+i*1.3)),Z[1]+(i%2?.7:-.5));g.rotation.z=-.18});
  const s2=sm(L(2)+.3,L(2)+.8,t)*(1-sm(X(2)-.2,X(2)+.2,t)),s6=sm(L(6)+1.2,L(6)+1.6,t)*(1-sm(X(6)-.2,X(6)+.1,t)),s7=sm(L(7)+1.2,L(7)+1.6,t)*(1-sm(X(7)-.1,X(7)+.2,t)),s8=sm(L(8)+3.7,L(8)+4.1,t);
  K.lab('j','짜장면',j0,3.9,0,Math.max(s2,s6));K.lab('b','버스',b0+.4,3.9,Z[1],Math.max(s2,s6));K.lab('m','목욕탕',a0+1.2,5.4,Z[0],s7);K.lab('r','쌀가마',r0-.6,5.3,Z[3],s8);K.lab('e','달걀',e0+2.3,2.7,Z[4],s8)}}
export const cues=(L,X,DUR)=>[[L(0)+.33,'clang',.35],[L(0)+.35,'thud',.55,240,.25],[L(0)+.5,'whoosh',.2,1.2,300,2200],...[...Array(22)].map((_,i)=>[L(0)+1.2+i*.42,i%2?'thud':'pop',.08,i%2?115:230,.14]),[L(1)+3.4,'horn',.14,330,.5],[L(2)+.4,'bell',.14,990,.8],...[0,1,2,3,4].map(i=>[L(3)+.4+i*.9,'whoosh',.13,.6,300,1500]),...[...Array(5)].map((_,i)=>[L(4)+.35+i*1.013,'thud',.4,58,.45]),[L(5)-.2,'whoosh',.14,1.6,300,1200],[L(5)+.9,'beep',.1,880],[L(5)+1.3,'beep',.1,880],[L(6)+.1,'bell',.16,1180,.9],[L(6)+.3,'horn',.12,340,.4],...[...Array(16)].map((_,i)=>[L(6)+.6+i*.45,i%2?'thud':'pop',.07,i%2?115:240,.14]),[L(8)+.8,'whoosh',.16,1.4,250,1100],[L(8)+2.6,'sad',.13]];
