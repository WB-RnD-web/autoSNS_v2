import {sm,mix,path,key,back,clamp} from './lib.js';
// 옛날 온도계: 널판에 눈금, 빨간 줄. set(도)로 줄 끝을 맞춘다. y(도)는 그 눈금 높이
const THERMO=(K,p,o={})=>{const {T}=K,{H=16,W=4.8,lo=-50,hi=0,frame=0x9a5a2c}=o,ya=H*.17,yt=H*.075,g=K.grp(0,0,0,p),y=d=>ya+(clamp(d,lo-3,hi+3)-lo)/(hi-lo)*(H-ya-yt);
  K.rbox(W,H,H*.05,H*.025,K.std(frame,.6,{emissive:frame,emissiveIntensity:.22}),0,0,0,g);
  const cw=480,ch=Math.round(cw*H/W),tx=K.tex(cw,ch,(x,w,h)=>{x.fillStyle='#fff6df';x.fillRect(0,0,w,h);const Y=d=>h-(y(d)-H*.02)/(H*.96)*h;x.fillStyle='#26313f';x.textBaseline='middle';x.textAlign='right';for(let d=lo;d<=hi;d+=2){const b=d%10==0;x.fillRect(w*.60,Y(d)-(b?5:2),b?w*.30:w*.15,b?10:4);if(b){x.fillStyle=d<=-30?'#1450c8':'#26313f';x.font=`800 ${w*.21}px P`;x.fillText((d<0?'-':'')+Math.abs(d),w*.375,Y(d)+4);x.fillStyle='#26313f'}}});
  const f=new T.Mesh(new T.PlaneGeometry(W*.9,H*.96),new T.MeshStandardMaterial({map:tx,roughness:.9,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.42}));f.position.set(0,H*.5,H*.0265);g.add(f);
  const R1=H*.018,red=K.std(0xe01414,.45,{emissive:0xe00808,emissiveIntensity:.75}),z=H*.045;
  K.cyl(R1*1.5,R1*1.5,H-ya*.55-yt*.5,new T.MeshStandardMaterial({color:0xdff0ff,transparent:true,opacity:.16,roughness:.1,depthWrite:false}),0,ya*.55,z,g,18).castShadow=false;
  K.add(new T.SphereGeometry(H*.05,26,18),red,0,ya*.5,z,g);const c=K.cyl(R1,R1,1,red,0,0,0,g,16);c.geometry.translate(0,.5,0);c.position.set(0,ya*.5,z);
  g.y=y;g.set=d=>{c.scale.y=Math.max(.05,y(d)-ya*.5)};g.set(hi);return g};
// 마을을 눈으로 덮는다
const SNOW=K=>{const {S}=K,RF=[];S.traverse(o=>{if(!o.isMesh)return;const y=o.geometry.type;if(o.isInstancedMesh&&(y=='LatheGeometry'||y=='CylinderGeometry'&&o.geometry.parameters.radiusTop==.35)){o.position.y=.3;if(y!='LatheGeometry')o.material.color.set(0xf6faff)}else if(o.isInstancedMesh&&y=='BoxGeometry'&&o.geometry.parameters.height==.7)o.material.color.set(0xb7a684);else if(y=='ExtrudeGeometry')RF.push(o);else if(y=='IcosahedronGeometry')o.material.color.set(0xeaf1f8);else if(y=='ConeGeometry')o.material.color.set(o.isInstancedMesh?0x5f9488:0xb4c8e2)});RF.forEach(o=>{const c=o.clone();c.material=K.std(0xf8fbff,.9,{flatShading:true});c.scale.set(.74,.98,1.03);c.position.y+=.62;c.position.z-=.12;o.parent.add(c)});const g=K.ground(2600,['#b4c8de','#dbe6f2','#c3d3e6'],70,'#c6d6e8');g.position.y=.3;return g};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('village',{sky:[[0,'dusk'],[L(2)-1.5,'day',5]],open:30,ext:46,near:420});SNOW(K);
  const A=X(3)+3.3,G=.3,tb=L(1)+1.9;
  const th=THERMO(K,S),se=THERMO(K,S,{frame:0x3f77c9}),jk=THERMO(K,S,{frame:0x7a4a8c});
  // 얼어 터지는 병
  const bt=K.grp(-9.2,G,5),pf=[[0,0],[.95,0],[1.05,.2],[1.05,3.2],[.9,3.75],[.44,4.7],[.4,5.4],[.48,5.45],[.48,5.75],[0,5.75]],lat=(k,m,p)=>K.add(new T.LatheGeometry(pf.map(a=>new T.Vector2(a[0]*k,a[1])),30),m,0,0,0,p);
  const gls=new T.MeshStandardMaterial({color:0x9fdcf2,roughness:.06,metalness:.1,transparent:true,opacity:.62,emissive:0x4fb4dc,emissiveIntensity:.45}),ice=K.std(0xe4f4ff,.15,{emissive:0x86c4f0,emissiveIntensity:.45,flatShading:true}),bo=lat(1,gls,bt),bi=lat(.86,ice,bt);
  const lb=K.sign('소주',1.5,1.2,'#fffaf0','#1d5fa8',200);lb.position.set(0,1.9,1.12);bt.add(lb);const cap=K.cyl(.52,.52,.3,K.std(0xd9dee6,.3,{metalness:.5}),0,5.7,0,bt,18),plug=K.cyl(.34,.4,1.2,ice,0,5.0,0,bt,9);
  const fr=K.inst(new T.OctahedronGeometry(1,0),ice,16,(o,c,i)=>{const a=i*2.4;o.position.set(Math.cos(a)*.75,.4+i*.24,Math.sin(a)*.75);o.scale.set(.34,.55,.34);o.rotation.set(Math.sin(a)*.8,a,Math.cos(a)*-.8)},bt);
  const NS=46,sg=new T.TetrahedronGeometry(.42,0),sh=K.inst(sg,K.std(0x8fd8f4,.12,{emissive:0x3fa8dc,emissiveIntensity:.6,flatShading:true}),NS,()=>{}),sp=[...Array(NS)].map(()=>[R()*6.28,2+R()*5.5,3+R()*7,.5+R()*4.4,R()*6.28,.6+R()*.8]),ob=new T.Object3D();
  // 텔레비전 속 기자와 깨진 병
  const tv=K.tv({x:-3.0,y:G,z:6.6,k:1.85,ry:-.12});tv.screen.color.set(0x2c5a92);{const r=K.doll({color:0xe0a850,k:.62},tv);r.traverse(q=>{if(q.isMesh){q.material.emissive.copy(q.material.color);q.material.emissiveIntensity=.35}});r.position.set(-.75,.86,1.08);const a=K.add(new T.CapsuleGeometry(.045,.22,4,8),K.std(0xe0a850,.8,{emissive:0xe0a850,emissiveIntensity:.35}),-.43,1.4,1.22,tv);a.rotation.z=1.35;K.add(new T.SphereGeometry(.06,10,8),K.std(0xe9c9a4,.7),-.27,1.44,1.24,tv);const b=K.grp(-.05,.95,1.2,tv);b.scale.setScalar(.16);lat(.86,ice,b);K.cyl(1.06,1.0,1.7,K.std(0x7cc8ea,.2,{emissive:0x3a9ccc,emissiveIntensity:.5}),0,0,0,b,9);const s=K.sign('속보',.62,.26,'#d8262a','#fff',120);s.position.set(-.35,2.24,1.02);tv.add(s)}
  // 답 팻말
  const an=K.grp(0,0,0);K.rbox(7.6,2.3,.35,.17,K.std(0xffffff,.5,{emissive:0xffffff,emissiveIntensity:.25}),4.1,-1.15,-.1,an);{const s=K.sign('영하 32.6도',7.1,1.8,'#d8262a','#fff',256);s.position.set(4.1,0,.1);an.add(s);const p=K.add(new T.ConeGeometry(.7,1.2,4),K.std(0xd8262a,.5,{emissive:0xd8262a,emissiveIntensity:.35}),-.05,0,0,an);p.rotation.z=Math.PI/2}
  // 눈보라 가림막
  const pu=K.clouds(34,1,0,0,1,1).map((m,i)=>{m.renderOrder=4;return[m,(i%7-3)*1.25+(R()-.5)*.8,3.0+(i/7|0)*1.55+R()*.6,2.6+R()*1.4,5+R()*2.4,R()*6.28]});
  // 동네 사람들
  const NP=15,PP=[...Array(NP)].map((_,i)=>[-11+(i%8)*3.1+R()*.6,8.4-(i>>3)*2.6+R()*.8,1.55+R()*.35]),cr=[...Array(NP)].map((_,i)=>K.doll({color:[0xd8452f,0x3f77c9,0xe0a21c,0x2a8f7a,0x7a4a8c,0xe0567a][i%6],hat:i%3==1?0x6a5a48:null,k:PP[i][2]}));
  // 1981년 1월 달력
  const cal=K.grp(-4,G,3),CW=10.4,CH=9.4;K.rbox(CW+.5,CH+.5,.35,.12,K.std(0x8a5a34,.7),0,-.25,-.25,cal);const cx=i=>-CW/2+CW*(.5+i)/7,cy=r=>CH*(.72-(r+.5)*.72/5),ctx=K.tex(1040,940,(x,w,h)=>{x.fillStyle='#fffdf6';x.fillRect(0,0,w,h);x.fillStyle='#1f6fc8';x.fillRect(0,0,w,h*.17);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font='800 104px P';x.fillText('1981년 1월',w/2,h*.09);x.font='800 50px P';'일월화수목금토'.split('').forEach((s,i)=>{x.fillStyle=i?'#4a5564':'#d8262a';x.fillText(s,w*(.5+i)/7,h*.225)});x.font='800 88px P';for(let d=1;d<=31;d++){const q=d+3,i=q%7,r=q/7|0;x.fillStyle=i?'#26313f':'#d8262a';x.fillText(d,w*(.5+i)/7,h*(.28+(r+.5)*.144)+4)}});
  const cf=new T.Mesh(new T.PlaneGeometry(CW,CH),new T.MeshStandardMaterial({map:ctx,emissive:0xffffff,emissiveMap:ctx,emissiveIntensity:.25}));cf.position.y=CH/2;cal.add(cf);
  const mk=(d,c)=>{const q=d+3;return K.add(new T.TorusGeometry(.72,.13,10,34),K.std(c,.4,{emissive:c,emissiveIntensity:.5}),cx(q%7),cy(q/7|0),.12,cal)},r20=mk(20,0xf08a1c),r5=mk(5,0xe8261c);
  const snow=K.fall(300,[46,30,40],new T.SphereGeometry(.09,5,4),new T.MeshBasicMaterial({color:0xffffff})),gl=K.glow(0xff6a4a,5,0,8,1.5,S,0);
  const cam=[[0,3.4,13.2,9.6,.1,11.2,0],[1.6,2.6,10.8,10.0,.1,9.4,0],[X(0)-.6,-2.2,9.8,12.6,0,8.6,0],[L(1)+1.0,-6.6,5.0,18.4,-6.4,2.9,4],[X(1)-.4,-4.4,4.6,17.4,-4.9,2.3,4],[L(2)+2.2,9,8.6,36,1,6.0,0],[X(2),4,8.6,33,0,6.2,0],[L(3)+2,0,9.0,28,0,6.6,0],[A,-1.5,8.8,25,0,6.6,0],[A+1.8,3.6,8.2,19.5,0,6.4,0],[X(4)-.6,1.6,8.0,20.5,0,6.4,0],[L(5)+1.4,0,9.0,36,0,6.2,0],[X(5)-.4,1.5,8.8,34,0,6.2,0],[L(6)+1.6,1,8,32,2,6.2,0],[X(6)-.2,4,8,34,3.6,6.4,0],[L(7)+1.4,-3,6.6,21,-4,4.0,3],[DUR,-4.8,6.4,19.6,-4,4.0,3]];
  const dg=[[0,-9],[.95,-20],[2.2,-20.3],[X(0)-.3,-22],[L(3)+2,-22.4],[A-.3,-24],[A+.75,-33.6],[A+1.2,-32.4],[A+1.6,-32.6],[DUR,-32.6]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);snow(t,.13,c[3],-2,c[2]-27,1);
    // 가운데 온도계. 양평 분들이 따지면 옆으로 콩콩 옮겨 간다
    const d=key(dg,t)[0]+(t<A?.25*Math.sin(t*7):0);th.set(d);const mv=clamp((t-L(6)-4.9)/2.6),hp=mv>0&&mv<1?Math.abs(Math.sin(mv*Math.PI*3)):0;th.position.set(mix(0,12.5,mv),G-.3+1.3*hp,0);th.rotation.z=mv>0&&mv<1?.07*Math.sin(mv*Math.PI*6):t>A&&t<A+1.6?.02*Math.sin(t*40)*(1-sm(A+.6,A+1.6,t)):0;
    gl.material.opacity=.7*sm(A+.4,A+.9,t)*(1-sm(X(4),X(4)+.6,t));gl.position.y=th.y(d);
    const out=sm(L(6)-.5,L(6)+.3,t);[[se,-13,-23.1,L(5)-.2],[jk,13,-43,L(5)+2.7]].forEach(([g,x,v,a])=>{const k=back(a,a+.7,t)*(1-out);g.visible=k>.01;g.position.set(x,mix(-17,0,k),-.5);g.set(mix(-2,v,sm(a+.3,a+1.5,t)))});
    // 병이 터진다
    const gone=sm(L(2)-.6,L(2)+.2,t);bt.visible=gone<.99;bt.scale.setScalar(Math.max(.01,1-gone));bo.visible=lb.visible=t<tb;fr.visible=t>=tb;const pr=sm(L(1)+.2,tb,t);plug.position.y=5.6+1.1*pr;cap.position.y=5.85+1.1*pr+(t>tb?Math.max(-6.7,9*(t-tb)-11*(t-tb)**2):0);cap.position.x=t>tb?Math.min(1.8,(t-tb)*1.6):0;bt.rotation.z=t<tb?.05*Math.sin(t*38)*pr:0;
    sh.visible=t>tb&&gone<.99;if(sh.visible){const u=t-tb;sp.forEach((q,i)=>{const w=Math.min(u,(q[1]+Math.sqrt(q[1]*q[1]+2*13*q[3]))/13);ob.position.set(-9.2+Math.cos(q[0])*q[2]*w*.62,Math.max(G+.08,G+q[3]+q[1]*w-6.5*w*w),5+Math.sin(q[0])*q[2]*w*.62);ob.rotation.set(q[4]+w*7,q[4]+w*5,0);ob.scale.setScalar(q[5]*(1-gone)+.001);ob.updateMatrix();sh.setMatrixAt(i,ob.matrix)});sh.instanceMatrix.needsUpdate=true}
    const tk=back(L(1)+2.7,L(1)+3.3,t)*(1-gone);tv.visible=tk>.01;tv.scale.setScalar(1.85*Math.max(.01,tk));
    // 눈보라가 눈금을 가렸다가 걷힌다
    const pk=sm(L(3)-.8,L(3)+.7,t),bl=sm(A-.15,A+.9,t);pu.forEach(([m,x,y,z,s,r],i)=>{m.visible=pk>.01&&bl<.99;m.position.set(mix(-26,x,pk)+.5*Math.sin(t*1.3+r)+bl*(24+i%5*4),y+.25*Math.sin(t*1.7+r)+bl*3,z);m.scale.set(s*1.25,s,1);m.material.opacity=pk*(1-bl)});
    // 동네 사람들이 콩콩
    cr.forEach((g,i)=>{const k=back(L(6)-.1+i*.05,L(6)+.5+i*.05,t)*(1-sm(L(7)-.4,L(7)+.3,t));g.visible=k>.01;g.scale.setScalar(PP[i][2]*Math.max(.01,k));g.position.set(PP[i][0],G+.55*Math.abs(Math.sin(t*5.2+i*1.3))*(1-sm(X(6)-.5,X(6),t)),PP[i][1]);g.rotation.z=.08*Math.sin(t*5.2+i)});
    // 달력
    const ck=back(L(7)+.1,L(7)+.8,t);cal.visible=ck>.01;cal.scale.setScalar(Math.max(.01,ck));cal.rotation.y=.1*Math.sin(t*.8);[[r20,L(7)+1.9],[r5,L(7)+4.3]].forEach(([g,a])=>{const k=back(a,a+.45,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*(1+.06*Math.sin(t*6)))});
    cal.updateMatrixWorld();const p2=r20.getWorldPosition(new T.Vector3()),p1=r5.getWorldPosition(new T.Vector3());
    K.lab('dh','대한',p2.x+.1,p2.y+.95,p2.z,sm(L(7)+2.2,L(7)+2.5,t));K.lab('sh','소한',p1.x+.1,p1.y+.95,p1.z,sm(L(7)+4.6,L(7)+4.9,t));
    const ak=back(A+1.15,A+1.7,t)*(1-sm(L(5)-.6,L(5)-.2,t));an.visible=ak>.01;an.scale.setScalar(Math.max(.01,ak*(1+.02*Math.sin(t*5))));an.position.set(2.75,th.y(-32.6)-.3,1.2);K.lab('yp','양평 영하 32.6도',0,17.4,.8,sm(L(5)-.1,L(5)+.2,t)*(1-sm(X(5)+.1,X(5)+.4,t)));
    K.lab('ten','십 년쯤 뒤',th.position.x,17.2,.8,sm(L(6)+4.5,L(6)+4.8,t)*(1-sm(X(6)+.1,X(6)+.4,t)));K.lab('se','서울 영하 23도',-13,17.4,-.5,sm(L(5)+.7,L(5)+1,t)*(1-sm(X(5)+.1,X(5)+.4,t)));K.lab('jk','북한 중강진 영하 43도',13,17.4,-.5,sm(L(5)+3.6,L(5)+3.9,t)*(1-sm(X(5)+.1,X(5)+.4,t)));
    K.ask(['영하 23도','영하 32도','영하 43도'],sm(L(3)+2.3,L(3)+3.0,t)*(1-sm(X(4)-1.4,X(4)-.9,t)),t>A+1.3?1:-1);K.timer(1-(t-X(3))/3.2,t>X(3)?1:0)}}
export const cues=(L,X,DUR)=>{const A=X(3)+3.3,b=L(1)+1.9;return[[0,'whoosh',.3,1.5,900,160],[0,'wind',.09,DUR,300,.6,1.2],[.95,'thud',.2,120,.3],[3.0,'tick',.2],[3.8,'tick',.2],[4.6,'tick',.2],[5.4,'tick',.2],[L(1)+.4,'tick',.12],[L(1)+1.0,'tick',.16],[b,'clang',.32],[b+.02,'pop',.34,700],[b+.5,'drip',.14,1300],[b+.8,'drip',.12,1500],[L(1)+2.8,'pop',.24,420],[L(3)-.6,'whoosh',.2,1.8,200,600],[L(3)+2.5,'pop',.2,500],...[0,1,2,3,4,5].map(i=>[X(3)+.2+i*.52,'tick',.2]),[A-.1,'whoosh',.32,1.2,700,180],[A+.75,'thud',.34,90,.5],[A+1.3,'bell',.28,784,2],[L(5),'pop',.22,460],[L(5)+2.9,'pop',.22,330],[L(6)+.2,'pop',.16,520],[L(6)+.5,'pop',.16,600],...[0,1,2].map(i=>[L(6)+5.75+i*.87,'thud',.22,110,.25]),[L(7)+.3,'thud',.26,95,.4],[L(7)+2.0,'pop',.24,520],[L(7)+4.4,'bell',.24,880,1.6]]};
