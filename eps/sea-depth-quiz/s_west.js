import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const HANG=22,BED=-44,ZF=40;
  // 울퉁불퉁한 바닥: 가운데는 평균 깊이 44m
  const bed=x=>BED+(24*Math.sin(x*.017+.6)+9*Math.sin(x*.053+2))*sm(115,220,Math.abs(x-10))+.8*Math.sin(x*.21)*sm(20,50,Math.abs(x+90));
  const flat=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.9,side:T.DoubleSide,...o});
  const floor=new T.PlaneGeometry(1600,240,400,8);floor.rotateX(-Math.PI/2);floor.translate(0,0,-80);
  {const p=floor.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,bed(x)+Math.sin(z*.08)*Math.sin(x*.04)*3*sm(10,70,-z))}floor.computeVertexNormals()}
  K.add(floor,flat(0xc2a878,{emissive:0x4a3a20,emissiveIntensity:.35}),0,0,0);
  const cut=(off,c,z)=>{const s=new T.Shape();s.moveTo(-800,-600);for(let x=-800;x<=800;x+=4)s.lineTo(x,bed(x)-off);s.lineTo(800,-600);K.add(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:c}),0,0,z)};
  cut(0,0x9a7a52,ZF);cut(7,0x7a5c3e,ZF+.1);cut(26,0x5e4634,ZF+.2);cut(60,0x46342a,ZF+.3);
  K.inst(new T.DodecahedronGeometry(1,0),K.std(0xb09a7c,1),220,(o,c,i)=>{const x=-500+R()*1000,d=4+R()*70;o.position.set(x,bed(x)-d,ZF+.4);o.scale.set(1+R()*2.5,.7+R()*1.4,.5);c.setRGB(.6+R()*.4,.55+R()*.3,.45+R()*.3)});
  K.inst(new T.DodecahedronGeometry(1,0),K.std(0x6d7668,1),90,(o,c,i)=>{let x=-450+R()*900;if(x>-125&&x<110)x+=x<0?-125:120;const s=1+R()*4;o.position.set(x,bed(x),-60+R()*92);o.scale.set(s,s*.7,s);c.setRGB(.8,.9,.8)});
  K.inst(new T.ConeGeometry(.7,9,5),K.std(0x2f8a5a,.8,{emissive:0x14402a}),160,(o,c,i)=>{let x=-420+R()*840;if(x>-125&&x<115)x+=x<0?-125:125;const h=.5+R()*.9;o.position.set(x,bed(x)+4*h,-90+R()*122);o.scale.set(1,h,1);o.rotation.z=(R()-.5)*.4;c.setRGB(.8+R()*.3,1,.8)});
  // 바다: 앞은 비치고 먼 곳은 꽉 찬 물
  const wg=new T.PlaneGeometry(1600,240,160,24);wg.rotateX(-Math.PI/2);wg.translate(0,0,-80);
  const wm=new T.MeshStandardMaterial({color:0x35a3c4,roughness:.25,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide});const top=K.add(wg,wm,0,0,0);top.renderOrder=2;
  const fm=new T.MeshBasicMaterial({color:0x2a8fbd,transparent:true,opacity:.97,depthWrite:false});
  {const s=new T.Shape();s.moveTo(-800,0);for(let x=-800;x<=800;x+=4)s.lineTo(x,bed(x));s.lineTo(800,0);K.add(new T.ShapeGeometry(s),fm,0,0,ZF+.6).renderOrder=3}
  K.add(new T.PlaneGeometry(1600,110),new T.MeshBasicMaterial({color:0x1d6a96}),0,-55,-200);
  const far=K.add(new T.PlaneGeometry(9000,3600),K.std(0x2f93b8,.45),0,-.3,-2000);far.rotation.x=-Math.PI/2;
  K.box(1600,1,.6,K.std(0xeaffff,.5,{emissive:0x88bbcc}),0,-.5,ZF+.8);
  for(let i=0;i<14;i++){const x=-1500+i*230+R()*90,h=30+R()*70,z=-1100-R()*700;K.add(new T.ConeGeometry(h*2.2,h,7),K.std(0x5f8f78,1),x,h/2-3,z)}
  K.clouds(26,1500,380,160,70,.9);
  // 63빌딩 (옥상까지, 250m)
  const b=K.grp(0,0,0);
  const gt=K.tex(256,1024,(x,w,h)=>{const q=x.createLinearGradient(0,0,w,0);q.addColorStop(0,'#c98a1e');q.addColorStop(.35,'#ffdf7a');q.addColorStop(.6,'#e5a830');q.addColorStop(1,'#b97a18');x.fillStyle=q;x.fillRect(0,0,w,h);x.fillStyle='rgba(90,50,10,.55)';for(let j=0;j<63;j++)x.fillRect(0,j*h/63,w,4);x.fillStyle='rgba(255,245,200,.5)';for(let i=0;i<=12;i++)x.fillRect(i*w/12-1,0,3,h)});
  const bg=new T.BoxGeometry(1,248,1,1,30,1);bg.translate(0,124,0);
  {const p=bg.attributes.position;for(let i=0;i<p.count;i++){const k=1-p.getY(i)/248;p.setX(i,p.getX(i)*(34+26*k*k));p.setZ(i,p.getZ(i)*(26+12*k*k))}bg.computeVertexNormals()}
  K.add(bg,new T.MeshStandardMaterial({map:gt,roughness:.35,metalness:.3,emissive:0xffffff,emissiveMap:gt,emissiveIntensity:.22}),0,0,0,b);
  K.box(36,2,28,0x8a6a3a,0,248,0,b);
  const rig=K.grp(0,0,0,b),rm=K.std(0x3a3f48,.6);
  const rope=(a,c,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...c),d=B.clone().sub(A),m=K.add(new T.CylinderGeometry(r,r,d.length(),6),rm,0,0,0,rig);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())};
  for(const x of[-16,16])for(const z of[-12,12])rope([x,250,z],[0,292,0],.8);
  rope([0,292,0],[0,1100,0],1.3);K.box(10,9,8,0xe8462f,0,288,0,rig);
  // 15층 아파트
  b.scale.set(1.35,1,1.25);
  const apt=K.apt({w:34,d:14,floors:15,x:78,z:14});
  // 배, 갈매기, 물고기
  const boat=K.ship({kind:'fishing',len:36});const gulls=K.birds(9,0xffffff),fish=[K.fish(30,{color:0xcfe4ee,size:2.2}),K.fish(24,{color:0xf0b45a,size:1.8})];
  // 평균 깊이 표시
  const ym=new T.MeshBasicMaterial({color:0xffe23a});const mark=K.grp(0,0,0);
  const ring=K.add(new T.TorusGeometry(55,2.2,8,64),ym,0,BED+1.5,0,mark);ring.rotation.x=Math.PI/2;ring.scale.y=.75;
  const ruler=K.grp(-62,0,ZF+1.5,mark);for(let i=0;i<6;i++)K.box(2.6,5,.4,ym,0,-7.2-i*7.33,0,ruler);K.box(12,1.8,.4,ym,0,-1.8,0,ruler);K.box(12,1.8,.4,ym,0,BED,0,ruler);
  const mg=K.glow(0xffe56a,22,-62,BED+2,ZF+2,mark,.8);
  // 물보라, 흙먼지
  const drop=[...Array(70)].map(()=>({a:R()*6.28,v:30+R()*45,s:.6+R()*1.6,o:8+R()*22}));
  const dm=K.std(0xf2fdff,.4,{emissive:0x99ccdd});const drops=drop.map(q=>K.add(new T.SphereGeometry(q.s,6,5),dm,0,0,0));
  const um=new T.MeshStandardMaterial({color:0xc9a772,emissive:0x5a4426,transparent:true,opacity:.8,depthWrite:false,roughness:1});
  const dust=[...Array(46)].map((_,i)=>({m:K.add(new T.IcosahedronGeometry(1,1),um,0,0,0),side:i%2?1:-1,d:R()*45,h:R()*18,s:3+R()*6,z:-14+R()*44}));
  // 진흙 속의 무언가 (매머드 어금니)
  const th=K.grp(-90,BED-1,30);const tm=K.std(0xd99a3e,.6,{emissive:0x8a4a10,emissiveIntensity:.6}),gm=K.std(0x4a2a14,.8);
  for(let i=0;i<6;i++){const x=(i-2.5)*1.75,h=7.2-Math.abs(i-1.5)*1.3;K.rbox(1.45,h,4.6,.6,tm,x,0,0,th);K.box(.35,h*.75,4,gm,x+.87,0,0,th)}
  th.rotation.set(0,-.35,.2);th.scale.setScalar(1.4);
  for(let i=0;i<14;i++){const a=i/14*6.28,m=K.add(new T.DodecahedronGeometry(2.2,0),K.std(0x7d6445,1),-90+Math.cos(a)*7.5,BED-.4,30+Math.sin(a)*4.5);m.scale.y=.45}
  const tg=K.glow(0xffe9a0,24,-90,BED+4,27,S,0);
  const bub=[...Array(16)].map(()=>K.add(new T.SphereGeometry(.35+R()*.35,8,6),new T.MeshBasicMaterial({color:0xdff8ff,transparent:true,opacity:.7}),0,0,0));
  const hit=L(4)-.15,go=L(3)+.8,wet=go+(hit-go)*Math.pow(HANG/(HANG-BED),1/1.5);
  const cam=[[0,40,15,590,0,160,0],[L(0)+3.8,-150,12,580,0,148,0],[L(1)+1.2,110,50,290,0,5,0],[X(1),-70,25,235,-15,-12,0],[L(2)+1.6,-90,40,725,0,116,0],[X(2)+2.8,60,40,705,0,113,0],[go+1,-170,35,290,0,15,0],[hit,-60,20,260,0,-10,0],[L(4)+1.3,50,6,235,0,-14,0],[L(4)+2.8,-60,4,560,0,70,0],[X(4)+.4,60,4,550,0,70,0],[L(5)+2,80,14,240,32,-6,0],[X(5),110,18,225,38,-8,0],[L(6)+.5,10,0,200,-35,-26,10],[L(6)+3.8,-74,-25,106,-90,-47,30],[DUR,-102,-29,82,-90,-46,30]];
  return t=>{const c=path(cam,t),sh=t>hit?Math.exp(-(t-hit)*4)*Math.sin((t-hit)*40)*5:0;
    K.cam([c[0],c[1]+sh,c[2]],[c[3],c[4]+sh,c[5]],44);K.env('day','day',0,800,4500,220,0,0,0);K.hud('','',0);K.note('',0);
    const open=sm(L(1),L(1)+1.6,t);fm.opacity=mix(mix(.96,.24,open),.08,sm(L(6),L(6)+2,t));wm.opacity=mix(.95,.48,open);
    {const p=wg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,(Math.sin(x*.07+t*1.4)+Math.sin(z*.09-t*1.1))*.6*sm(0,30,ZF-z))}p.needsUpdate=true;wg.computeVertexNormals()}
    // 건물
    const come=sm(0,L(0)+3.6,t),p=clamp((t-go)/(hit-go),0,1);
    const y=t<go?mix(330,mix(62,HANG,sm(L(1),X(1),t)),1-Math.pow(1-come,2.2))+Math.sin(t*1.3)*2:mix(HANG,BED,Math.pow(p,1.5));
    const bx=mix(75,0,sm(L(1)+1.2,X(1),t));b.position.set(bx,y,0);b.rotation.z=.025*Math.sin(t*1.1)*(1-sm(go-1,go+1,t));
    const off=sm(L(4)+.8,L(4)+2.8,t);rig.position.y=off*900;rig.visible=off<1;
    boat.position.set(-125+t*.5,Math.sin(t*1.5)*.8,8);boat.rotation.z=.025*Math.sin(t*1.2)+(t>wet?.18*Math.exp(-(t-wet))*Math.sin((t-wet)*5):0);
    gulls(t,-70,75+Math.sin(t*.4)*8,20,45,4.5);
    fish[0](t,-150,-24,0,30,8);fish[1](t,160,-28,-10,34,9);
    // 표시
    const mk=back(L(1)+2,L(1)+2.7,t);mark.visible=mk>.01&&t<L(6)+1;ruler.scale.y=Math.max(.01,mk);ring.scale.set(Math.max(.01,mk),Math.max(.01,mk)*.75,1);ring.visible=t<go;mg.material.opacity=.5+.4*Math.sin(t*4);
    const ak=back(L(5)+1.7,L(5)+2.7,t);apt.visible=ak>.01;apt.position.y=mix(BED-50,BED,ak);
    drops.forEach((m,i)=>{const q=drop[i],u=t-wet-(i%5)*.12,yy=q.v*u-32*u*u;m.visible=u>0&&yy>-2;m.position.set(bx+Math.cos(q.a)*(42+q.o*u),yy,Math.sin(q.a)*(24+q.o*u*.6))});
    const u=t-hit;um.opacity=.8*(1-sm(1,3.6,u));
    dust.forEach(q=>{const g=1-Math.exp(-Math.max(0,u)*2);q.m.visible=u>0&&u<3.6;q.m.position.set(q.side*(42+q.d*g),BED+2+q.h*g+u*1.5,q.z);q.m.scale.setScalar(Math.max(.01,q.s*(.3+g)))});
    const n=sm(L(6)+1.5,L(6)+3,t);tg.material.opacity=n*(.3+.2*Math.sin(t*4));
    th.position.y=BED-1.6+1.2*sm(L(6)+2.4,L(6)+4,t)+(t>L(6)+2.4&&t<L(6)+4?Math.sin(t*22)*.15:0);
    bub.forEach((m,i)=>{const k=((t*.45+i*.137)%1);m.visible=n>.1;m.position.set(-90+Math.sin(i*7+t*2)*1.2+(i%5-2)*1.8,BED+3+k*30,31+(i%3))});
    K.ask(['다 잠긴다','반쯤 잠긴다','거의 다 나온다'],sm(L(2)+1.4,L(2)+2,t)*(1-sm(L(5)-.8,L(5)-.2,t)),t>L(4)+2.6?2:-1);
    K.timer(clamp(1-(t-X(2))/3.5,0,1),t>X(2)&&t<X(2)+3.5?1:0);
    K.lab('avg','평균 깊이',-62,-20,ZF+2,sm(L(1)+2.6,L(1)+3,t)*(1-sm(L(2),L(2)+.4,t)));
    K.lab('d','깊이 44m',-62,-20,ZF+2,sm(L(5)+.4,L(5)+.9,t)*(1-sm(L(6),L(6)+.5,t)));
    K.lab('a','아파트 15층',78,12,14,sm(L(5)+2.8,L(5)+3.3,t)*(1-sm(L(6),L(6)+.5,t)))}}
export const cues=(L,X,DUR)=>{const hit=L(4)-.15,go=L(3)+.8;return[[0,'whoosh',.25,2,200,700],[.2,'horn',.18,100,1.2],[L(0)+3.4,'clang',.2],[L(1),'whoosh',.2,1.2,300,1200],[L(1)+2,'pop',.3,520],[L(2)+1.5,'pop',.25,400],[L(2)+1.8,'pop',.25,500],[L(2)+2.1,'pop',.25,600],...[0,1,2,3,4,5,6].map(i=>[X(2)+i*.5,'tick',.25]),[go,'rise',.15,hit-go,400,120],[go+1.5,'whoosh',.35,1,150,900],[hit,'thud',.55,55,.9],[L(4)+2.6,'bell',.3,740,1.4],[L(5)+1.7,'pop',.3,320],[L(5)+2.7,'thud',.2,110,.3],[L(6)+1.5,'rise',.1,2.5,200,600],[L(6)+2.6,'drip',.25,500],[L(6)+3.4,'drip',.2,700],[L(6)+4.2,'bell',.12,980,1.6]]};
