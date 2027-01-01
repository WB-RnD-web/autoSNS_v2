import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const V=(a)=>new T.Vector3(a[0],a[1],a[2]);
  const T1=3.2,T2=L(1)-.1,T3=L(2)-.45;

  // ── 아침 골목과 우리 집
  const A=K.grp(0,0,0);
  K.box(500,1,500,0xb9ad98,0,-1,0,A);
  K.box(120,.06,13,0x8d8a86,0,0,6,A);
  const wall=K.std(0xf2dcb8,.9,{emissive:0x4a3c28,emissiveIntensity:.35}),wood=K.std(0x7a4a2c,.7),roof=K.std(0xb4533c,.8);
  K.box(14,1.2,.4,wall,0,0,0,A);K.box(3.5,4.3,.4,wall,-5.25,1.2,0,A);K.box(3.5,4.3,.4,wall,5.25,1.2,0,A);K.box(14,1,.4,wall,0,5.5,0,A);
  for(const x of[-7,7])K.box(.4,6.5,7,wall,x,0,-3.5,A);
  K.box(14,6.5,.4,K.std(0xffe6b8,.9,{emissive:0xb0803c,emissiveIntensity:.45}),0,0,-7,A);
  K.box(13.6,.3,6.6,K.std(0xd69a52,.6,{emissive:0x4a2c10,emissiveIntensity:.4}),0,0,-3.5,A);
  for(const x of[-3.5,3.5])K.box(.25,4.3,.5,wood,x,1.2,.05,A);
  K.box(7.4,.25,.9,wood,0,1.05,.2,A);K.box(7.4,.25,.5,wood,0,5.45,.05,A);
  for(const [z,y,r] of[[-1.35,7.75,.527],[-5.65,7.75,-.527]]){const m=K.box(15.6,.35,5,roof,0,y,z,A);m.position.set(0,y,z);m.rotation.x=r}
  K.box(15.8,.4,.7,0x8a3b2c,0,8.9,-3.5,A);
  for(const x of[-7,7]){const s=new T.Shape();s.moveTo(-3.5,0);s.lineTo(3.5,0);s.lineTo(0,2.4);const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}),wall);m.rotation.y=Math.PI/2;m.position.set(x-.15,6.5,-3.5);A.add(m)}
  K.glow(0xffc870,6,0,4.6,-5,A,.5);
  // 계량기 통
  K.cyl(1.15,1.25,.3,0x6c747c,6,0,2.6,A,24);K.cyl(.95,.95,.12,0x3f78b0,6,.3,2.6,A,24);K.box(.8,.16,.18,0xdfe6ea,6,.42,2.6,A);
  // 이웃집, 아파트, 나무
  const cols=[0xe9e2d0,0xd9c6a8,0xc9d6d9,0xeed3bd],rfs=[0x3f6f9a,0x5a8a64,0x9a5240,0x6a6f7c];
  [[-18,-2],[18,-3],[-33,-6],[34,-8],[-24,-24],[-7,-25],[11,-23],[28,-26],[-44,-28],[46,-30]].forEach(([x,z],i)=>A.add(K.house({w:11,d:7,h:5,rh:2.8,wall:cols[i%4],roof:rfs[(i+1)%4],x,z})));
  [[-6,-70],[18,-76],[44,-66]].forEach(([x,z])=>A.add(K.apt({w:18,d:9,floors:10,x,z})));
  K.round(10,i=>[(i%2?1:-1)*(10+(i>>1)*8),-13-(i%3)*2,2.2,0],[0x5d8a4a,0x7a9a50],A);
  for(const x of[-11,23]){K.cyl(.18,.24,11,0x5a5048,x,0,-7,A,8);K.box(2,.2,.2,0x5a5048,x,10.4,-7,A)}
  const sun=K.grp(-45,20,-105,A);K.add(new T.SphereGeometry(6,24,16),new T.MeshBasicMaterial({color:0xfff0b0,fog:false}),0,0,0,sun);K.glow(0xffd070,42,0,0,1,sun,.8);
  const birds=K.birds(7,0x333944);
  // 밥상
  K.cyl(2.5,2.5,.22,K.std(0x9a5a30,.45),0,1.28,-2.8,A,40);for(const [x,z] of[[-1.5,-1.6],[1.5,-1.6],[-1.5,-4],[1.5,-4]])K.cyl(.14,.11,1.05,0x6e3d20,x,.3,z,A,8);
  const bowl=(x,z,r,col,soup)=>{const pts=[[0,0],[r*.55,0],[r*.9,r*.25],[r,r*.65],[r*.92,r*.65],[r*.82,r*.3],[0,r*.15]].map(p=>new T.Vector2(p[0],p[1]));K.add(new T.LatheGeometry(pts,32),K.std(col,.35,{side:T.DoubleSide}),x,1.5,z,A);K.cyl(r*.89,r*.83,.08,soup,x,1.5+r*.48,z,A,32)};
  bowl(.55,-2.3,1.05,0x3a3438,0xd9702a);bowl(-1.25,-2.2,.7,0xf6f3ea,0xfffdf4);
  K.add(new T.SphereGeometry(.56,20,10,0,7,0,1.57),K.std(0xfffdf4,.9),-1.25,1.86,-2.2,A);
  for(let i=0;i<5;i++)K.box(.34,.2,.34,0xfff6dc,.55+Math.cos(i*1.3)*.48,2,-2.3+Math.sin(i*1.3)*.45,A);
  for(let i=0;i<9;i++)K.box(.24,.08,.09,0x4f9a3a,.55+(R()-.5)*1.3,2.17,-2.3+(R()-.5)*1.1,A).rotation.y=R()*3;
  [[-1,-4,0xc8382a],[.2,-4.3,0x4f8a3a],[1.35,-3.9,0xe0b040]].forEach(([x,z,c])=>{bowl(x,z,.48,0xf6f3ea,c)});
  K.box(.12,.07,1.8,0xcfd4d8,1.9,1.52,-2.3,A);K.cyl(.24,.24,.07,0xcfd4d8,1.9,1.52,-1.4,A,16);K.box(.07,.07,1.9,0xcfd4d8,2.15,1.52,-2.5,A);
  const st1=K.smoke(10,{color:0xffffff}),st2=K.smoke(6,{color:0xffffff});

  // ── 지구본
  const GX=1500,RG=50,gl=K.globe(RG,{hl:{'South Korea':'#ff9a3c'}});gl.position.set(GX,0,0);
  const at=(la,lo,h)=>V(gl.at(la,((lo+540)%360)-180,h));
  {const p=[],id=[],n=30,m=8;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const v=at(-6+12*j/m,190+50*i/n,.6);p.push(v.x,v.y,v.z)}
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;id.push(a,a+1,b,a+1,b+1,b)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);gl.add(new T.Mesh(g,new T.MeshBasicMaterial({color:0xff3a24,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false})))}
  const way=[[0,215],[5,195],[10,170],[14,148],[15,130],[23,126],[30,126],[36.5,127.8]],pts=[];
  for(let i=0;i<way.length-1;i++)for(let k=0;k<8;k++){const u=k/8;pts.push(at(mix(way[i][0],way[i+1][0],u),mix(way[i][1],way[i+1][1],u),2))}
  pts.push(at(36.5,127.8,2));
  const curve=new T.CatmullRomCurve3(pts),tg=new T.TubeGeometry(curve,200,.65,8);gl.add(new T.Mesh(tg,new T.MeshBasicMaterial({color:0xffe25a})));
  const spark=[...Array(6)].map(()=>K.glow(0xfff2a0,6,0,0,0,gl,.9));
  const gh=K.house({w:8,d:7,h:5,rh:3.5,wall:0xfff1d8,roof:0xd8452f});gl.add(gh);
  const kn=at(36.5,127.8,0).normalize();gh.position.copy(at(36.5,127.8,.4));gh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),kn);gh.wm.emissiveIntensity=2;
  const ghl=K.glow(0xffd070,12,...at(36.5,127.8,4).toArray(),gl,.8);

  // ── 한반도 지도
  const MX=-1500,mp=K.map({lon:[120,136],lat:[31,42],w:80,hl:{'South Korea':'#ffd88a'},sea:'#59b4e4'});mp.position.set(MX,0,0);
  const spots=[[37.55,126.98],[35.16,129.05],[35.87,128.6],[36.35,127.38],[35.15,126.85],[37.45,126.6],[37.88,127.73],[37.75,128.88],[35.54,129.31],[35.82,127.15],[36.64,127.49],[36.57,128.73],[34.8,126.45],[34.95,127.7],[33.45,126.55],[36.0,129.36],[37.34,127.95],[36.8,126.7]];
  const homes=spots.map(([la,lo],i)=>{const g=K.grp(...mp.at(la,lo,1.2),mp);const h=K.house({w:1.7,d:1.4,h:1.1,rh:.9,wall:0xfff6e6,roof:[0xd8452f,0x3f6f9a,0x5a8a64][i%3]});g.add(h);g.h=h;g.li=K.glow(0xffc040,5,0,1.2,.8,g,0);
    g.say=K.grp(0,3.8,0,g);K.rbox(2.4,1.3,.4,.3,0xffffff,0,0,0,g.say);for(const x of[-.6,0,.6])K.box(.28,.28,.1,0x44505e,x,.5,.25,g.say);g.say.rotation.x=-.6;return g});
  const c=mp.at(36,127.8,0),cx=MX+c[0],cz=c[2];
  const hot=K.grp(cx-19,6,cz-1);K.add(new T.SphereGeometry(3,24,16),K.std(0xffb02a,.5,{emissive:0xff8a10,emissiveIntensity:.8}),0,0,0,hot);
  const rays=K.grp(0,0,0,hot);for(let i=0;i<10;i++){const a=i*Math.PI/5,m=K.add(new T.BoxGeometry(.6,1.9,.6),K.std(0xffc83a,.5,{emissive:0xffa000,emissiveIntensity:.7}),Math.sin(a)*4.6,Math.cos(a)*4.6,0,rays);m.rotation.z=-a}
  const cold=K.grp(cx+19,6,cz-1),ice=K.std(0xe8f6ff,.3,{emissive:0x5a9ad0,emissiveIntensity:.5});
  for(let i=0;i<6;i++){const g=K.grp(0,0,0,cold);g.rotation.z=i*Math.PI/3;K.add(new T.BoxGeometry(.7,5.2,.7),ice,0,2.6,0,g);for(const s of[-1,1])K.add(new T.BoxGeometry(.5,1.8,.5),ice,s*.6,3.7,0,g).rotation.z=-s*.8}

  const cam1=[[0,10,4,11.5,4,1,0],[1.3,12,7,21,2,3,-4],[2.3,10,34,40,0,3,-8],[T1,2,150,80,0,0,-12]];
  const cam3=[[T3,18,30,44,0,3,-4],[L(2)+1.6,-1,6.4,10,0,1.2,-2.6],[X(2),1.5,7.2,11.5,0,1.2,-2.6],[DUR,7,22,44,0,2,-4]];
  return t=>{const s=t<T1?0:t<T2?1:t<T3?2:3,al=s===0||s===3;
    A.visible=al;gl.visible=s===1;mp.visible=hot.visible=cold.visible=s===2;K.hud('','',0);K.note('',0);
    if(al){const p=path(s?cam3:cam1,t);K.cam(p.slice(0,3),p.slice(3,6),44);K.env('gold','day',s?.7:.3,120,600,40,0,0,-3);
      sun.position.y=mix(17,31,sm(0,3,t));}
    birds(t,-14,17,-35,12,al?1.2:.001);
    const sa=s===3?.5:0;st1(t,.55,2.2,-2.3,{rise:2.6,size:.75,wind:.3,spread:.3,a:sa});st2(t+3,-1.25,2.4,-2.2,{rise:1.8,size:.45,wind:.2,spread:.2,a:sa});
    if(s!==1){K.lab('p','저 빨간 바다',0,0,0,0);K.lab('h','우리 집',0,0,0,0)}
    if(s!==2){K.lab('w','포근해요?',0,0,0,0);K.lab('c','추워요?',0,0,0,0)}
    if(s===1){const u=sm(T1,T2,t),p=sm(T1,T1+1.2,t);gl.face(mix(30,16,p),mix(140,172,p),0);
      K.cam([GX,mix(8,0,p),mix(105,182,p)-u*8],[GX,mix(10,-9,p),0],44);K.env('day','day',0,500,1200,60,GX,0,0);
      const k=sm(T1+.2,L(0)+4,t);tg.setDrawRange(0,Math.floor(k*200)*48);
      spark.forEach((q,i)=>{const v=((t*.35+i/6)%1)*k;q.position.copy(curve.getPointAt(clamp(v,0,1)));q.material.opacity=k>.05?.95:0});
      const hk=back(L(0)+1.6,L(0)+2.2,t);gh.scale.setScalar(.55*(1+.3*Math.max(0,hk)));ghl.material.opacity=.5+.4*Math.sin(t*5);
      gl.updateMatrixWorld(true);const a=gl.localToWorld(at(-7,215,2)),b=gl.localToWorld(at(40,127.8,6));
      K.lab('p','저 빨간 바다',a.x,a.y,a.z,sm(T1+.7,T1+1.1,t));K.lab('h','우리 집',b.x,b.y,b.z,sm(L(0)+1.8,L(0)+2.2,t))}
    if(s===2){const u=sm(T2,T3,t);K.cam([cx+mix(-4,4,u),mix(44,37,u),cz+mix(39,33,u)],[cx,0,cz+3.5],44);K.env('day','day',0,300,900,60,cx,0,cz);
      homes.forEach((g,i)=>{const a=L(1)+.2+i*.17,k=back(a,a+.4,t);g.visible=k>.01;g.scale.setScalar(1.05*Math.max(.01,k));const on=sm(a+.35,a+.7,t);g.h.wm.emissiveIntensity=on*2.2;g.li.material.opacity=on*(.7+.15*Math.sin(t*4+i));
        const b=L(1)+4.9+(i*7%18)*.14,q=i%3==0?back(b,b+.4,t):0;g.say.visible=q>.01;g.say.scale.setScalar(Math.max(.01,q));g.say.position.y=3.6+.25*Math.sin(t*3+i)});
      const h=back(L(1)+2.3,L(1)+2.9,t),d=back(L(1)+3.5,L(1)+4.1,t);
      hot.visible=h>.01;hot.scale.setScalar(Math.max(.01,h)*(1+.06*Math.sin(t*4)));rays.rotation.z=t*.5;
      cold.visible=d>.01;cold.scale.setScalar(Math.max(.01,d)*(1-.06*Math.sin(t*4)));cold.rotation.z=t*.4;
      K.lab('w','포근해요?',cx-19,12.5,cz-1,sm(L(1)+2.7,L(1)+3,t));K.lab('c','추워요?',cx+19,12.5,cz-1,sm(L(1)+3.9,L(1)+4.2,t))}
  }}
export const cues=(L,X,DUR)=>[[.2,'bell',.14,660,1.4],[1.2,'whoosh',.25,1.8,200,1800],[3.4,'rise',.12,2,300,900],[L(0)+1.7,'pop',.25,520],[L(0)+3.9,'bell',.15,880,1],
  ...[...Array(9)].map((_,i)=>[L(1)+.3+i*.34,'pop',.13,360+i*35]),[L(1)+2.3,'bell',.14,700,1],[L(1)+3.5,'bell',.12,1050,1],[L(1)+5,'pop',.2,620],[L(1)+5.6,'pop',.18,700],
  [L(2)-.4,'whoosh',.18,1.4,900,250],[L(2)+2,'drip',.14,700],[L(2)+3.2,'tick',.12],[X(2)+.4,'bell',.14,523,2.2],[X(2)+1.2,'bell',.1,659,2]];
