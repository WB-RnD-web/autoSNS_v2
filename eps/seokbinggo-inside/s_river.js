import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const T1=L(1)-.35,T6=L(6)-.3,OX=3000;

  // ── 지도 (멀리 따로 둔다)
  const map=K.map({lon:[124,132],lat:[33.6,39],w:70,hl:{'South Korea':'#f2d58a'},sea:'#3f86b8'});map.position.set(OX,0,0);
  const at=(la,lo,up=0)=>{const p=map.at(la,lo,0);return [p[0]+OX,Math.max(p[1],1.2)+1.4+up,p[2]]};
  const GJ=at(35.85,129.22),SE=at(37.55,126.98);
  const go=K.route([GJ,at(36.4,128.6,4),at(37.1,127.7,4),SE].map(p=>[p[0],p[1]+.4,p[2]]),{color:0xff6a3c,w:.7});
  const ret=K.route([SE,at(37.1,127.9,6),at(36.3,128.8,6),GJ].map(p=>[p[0],p[1]+.6,p[2]]),{color:0x2fd0ff,w:.7});
  K.route([at(37.95,128.4),at(37.45,127.8),at(37.55,127.1),at(37.5,126.8),at(37.75,126.5)].map(p=>[p[0],p[1]+.15,p[2]]),{color:0x1f6fd0,w:.6}).set(1);
  const iceM=new T.MeshStandardMaterial({color:0xcfefff,roughness:.12,metalness:.1,emissive:0x3a7fb0,emissiveIntensity:.45});
  const cube=K.grp(0,0,0);K.rbox(2.6,2.2,2.6,.3,iceM,0,0,0,cube);K.glow(0xbfe8ff,7,0,1,0,cube,.45);
  const pin=(p,c)=>{const g=K.grp(p[0],p[1],p[2]);K.cyl(1.7,1.9,2,c,0,-1.8,0,g,24);return g};
  pin(GJ,0xd8452f);pin(SE,0x2456b8);
  // 서울 궁궐 지붕, 경주 얼음 언덕
  const pal=K.grp(SE[0]-2.5,SE[1],SE[2]-3);K.box(4.6,1.8,2.6,0xb8412f,0,0,0,pal);
  const roof=K.add(new T.ConeGeometry(3.8,1.8,4),K.std(0x35404e,.8),0,2.7,0,pal);roof.rotation.y=Math.PI/4;roof.scale.z=.65;
  const mound=K.grp(GJ[0]+5.8,GJ[1],GJ[2]-1);
  K.add(new T.SphereGeometry(3.2,28,14,0,Math.PI*2,0,Math.PI/2),K.std(0x6fae4c,.9),0,0,0,mound).scale.y=.7;
  K.box(1.5,1.4,.6,0x8d929a,0,0,3,mound);K.box(.8,1,.2,0x2a2420,0,0,3.35,mound);

  // ── 언 강
  const flat=(w,d,sx,sz,m,x,y,z)=>{const q=K.add(new T.PlaneGeometry(w,d,sx,sz),m,x,y,z);q.rotation.x=-Math.PI/2;q.receiveShadow=true;return q};
  const ice=new T.MeshStandardMaterial({roughness:.28,metalness:.15,color:0xaecbe6,emissive:0x1c3658,emissiveIntensity:.55,map:K.tex(512,512,(x,w,h)=>{x.fillStyle='#d5e6f4';x.fillRect(0,0,w,h);
    for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${.1+R()*.2})`;x.beginPath();x.ellipse(R()*w,R()*h,10+R()*50,5+R()*18,R()*3,0,7);x.fill()}
    x.strokeStyle='rgba(120,160,200,.7)';x.lineWidth=1.5;for(let i=0;i<22;i++){let a=R()*w,b=R()*h;x.beginPath();x.moveTo(a,b);for(let j=0;j<4;j++){a+=R()*70-35;b+=R()*70-35;x.lineTo(a,b)}x.stroke()}},10,2)});
  flat(800,116,60,12,ice,0,0,3);
  const snow=K.std(0xdfe8f6,.95,{emissive:0x26344c,emissiveIntensity:.5});
  flat(800,260,40,16,snow,0,.5,-185);K.box(800,.8,2,snow,0,-.2,-55);
  K.hills(30,270,420,35,95,0x8fa2c4);
  const moon=K.add(new T.SphereGeometry(9,24,16),new T.MeshBasicMaterial({color:0xfff4cf,fog:false}),-80,52,-270);
  const moonG=K.glow(0xcfdcff,70,-80,52,-268,S,.7);
  const east=K.glow(0xffa062,240,270,6,-230,S,0),east2=K.glow(0xffd9a0,110,250,4,-215,S,0);

  // 횃불과 사람
  const pos=[[-13,-3],[-7,-9],[1,-5],[9,-10],[15,-3],[-20,-12],[21,-13],[5,-17],[-3,-19]];
  const cols=[0xe9e2d0,0x4a6a9a,0xcfc4a8,0x7a5a48,0xdcd8cc];
  const men=pos.map(([x,z],i)=>K.doll({color:cols[i%5],k:1.7,x,z,ry:Math.PI/2*-1}));
  const flameM=new T.MeshBasicMaterial({color:0xffb23a}),coreM=new T.MeshBasicMaterial({color:0xfff0a0});
  const torch=pos.map(()=>{const g=K.grp(0,0,0);K.cyl(.11,.14,3.6,0x5a3a22,0,0,0,g,8);
    const f=K.grp(0,3.6,0,g);K.add(new T.ConeGeometry(.42,1.3,10),flameM,0,.65,0,f);K.add(new T.ConeGeometry(.22,.7,8),coreM,0,.4,.2,f);
    g.f=f;g.gl=K.glow(0xff9a3a,6.5,0,4.2,0,g,.8);
    const c=new T.Mesh(new T.CircleGeometry(4.5,24),new T.MeshBasicMaterial({map:K.glowT,color:0xff9a44,transparent:true,opacity:.4,blending:T.AdditiveBlending,depthWrite:false}));c.rotation.x=-Math.PI/2;c.position.y=.07;g.add(c);return g});
  const pl=[-12,3,15].map(x=>{const l=new T.PointLight(0xff9c48,0,40,1.5);l.position.set(x,6,-2);S.add(l);return l});

  // 잘라 낸 얼음 두께와 손바닥
  const cut=K.grp(0,0,8);
  const clear=new T.MeshStandardMaterial({color:0xd8f4ff,roughness:.08,metalness:.15,emissive:0x5aaad6,emissiveIntensity:.6});
  K.box(6,2.4,4,clear,-2.4,.03,0,cut);K.box(6.02,.12,4.02,0xffffff,-2.4,2.42,0,cut);
  for(let i=0;i<16;i++){const s=K.box(.3+R()*.8,.035,.02,0xffffff,-4.9+R()*5,.25+R()*1.9,2.02,cut);s.rotation.z=.7;s.castShadow=false}
  // 손바닥 그림: 손끝이 얼음 쪽, 네 손가락 폭(160px)이 1.6칸. half면 아래 반만 진하고 위는 점선
  const handT=half=>K.tex(560,240,(x)=>{
    const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
    const part=(a,b,w,h,r,c)=>{rr(a,b,w,h,r);x.fillStyle=c;x.fill();x.stroke()};
    const thumb=(a,b,c,d)=>{const dash=x.getLineDash();x.lineCap='round';for(const [col,w] of [['#7a3f22',48],['#ffc99c',35]]){x.setLineDash([]);x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}x.setLineDash(dash);x.strokeStyle='#7a3f22';x.lineWidth=7};
    const draw=()=>{x.strokeStyle='#7a3f22';x.lineWidth=7;
      part(170,83,220,154,40,'#ffc99c');
      [[40,83],[6,121.5],[28,160],[88,198.5]].forEach(([a,b])=>part(a,b,218-a,38.5,19,'#ffd6ae'));
      part(405,92,150,136,14,'#4f7fd0');part(392,86,34,148,10,'#e8eef8');
      if(half)thumb(345,108,240,30);else thumb(362,205,250,160)};
    if(!half){draw();return}
    x.save();x.beginPath();x.rect(0,160,560,80);x.clip();draw();x.restore();
    x.strokeStyle='#7a3f22';x.lineWidth=7;x.beginPath();x.moveTo(8,163);x.lineTo(555,163);x.stroke()});
  const hand=(half,y)=>K.add(new T.PlaneGeometry(5.6,2.4),new T.MeshBasicMaterial({map:handT(half),transparent:true,depthWrite:false,fog:false}),3.9,y+1.2,half?2.08:2.1,cut);
  const h1=hand(false,.02),h2=hand(true,1.62);
  const gold=new T.MeshBasicMaterial({color:0xffd84a});
  const marks=[.02,2.42].map(y=>K.box(.8,.09,.09,gold,.95,y-.03,2.15,cut));
  marks.push(K.box(.12,2.44,.12,gold,.85,0,2.15,cut));
  const hole0=flat(6.4,4.4,4,4,new T.MeshStandardMaterial({color:0x07182c,roughness:.1,metalness:.4}),-2.4,.04,2.6);

  // 새끼줄
  const ropes=[-1,11,-7].map((z,n)=>{const g=K.grp(0,0,z);g.parts=[0,Math.PI].map((ph,j)=>{const pts=[...Array(321)].map((_,i)=>{const x=-26+i*52/320,a=x*4.2+ph;return new T.Vector3(x,.32+.15*Math.sin(a),.15*Math.cos(a)+.5*Math.sin(x*.17+n))});
      const m=K.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),640,.17,6),K.std(j?0xc79a56:0x9a6c34,.95,{emissive:j?0x5a3f1c:0x3a260e,emissiveIntensity:.6}),0,0,0,g);return m});
    const coil=K.grp(0,0,0,g);for(let i=0;i<3;i++)K.add(new T.TorusGeometry(.75-i*.08,.17,8,20),K.std(0xb4874a,.95,{emissive:0x4a3216,emissiveIntensity:.6}),0,.8,i*.28-.28,coil);g.coil=coil;g.n=n;return g});

  // 물구멍과 얼음덩이
  const pit=K.grp(7,0,4);
  const water=new T.MeshStandardMaterial({color:0x0a2440,roughness:.08,metalness:.5,emissive:0x061a30});
  const pw=flat(9,6,6,4,water,7,.04,4);
  for(const [w,d,x,z] of [[9.6,.4,0,-3.1],[9.6,.4,0,3.1],[.4,6,-4.6,0],[.4,6,4.6,0]])K.box(w,.22,d,0xeef7ff,x,0,z,pit);
  const rings=[0,1,2].map(()=>{const r=K.add(new T.TorusGeometry(1.5,.07,6,32),new T.MeshBasicMaterial({color:0x9fd4ff,transparent:true}),7,.1,4);r.rotation.x=Math.PI/2;return r});
  const blocks=[...Array(8)].map(()=>{const g=K.grp(0,0,0);K.rbox(3.5,1.9,2.6,.15,clear,0,0,0,g);return g});
  const workers=[[1,2],[1,7],[13,1]].map(([x,z],i)=>K.doll({color:cols[i+1],k:1.7,x,z,ry:i<2?0:Math.PI}));
  const poles=workers.map(w=>{const p=K.cyl(.09,.09,5,0x8a6238,0,0,0,S,8);return p});

  // 강가 창고
  const barns=[[-13,-68],[13,-70]].map(([x,z])=>{const g=K.grp(x,.5,z);K.house({w:21,d:10,h:6,rh:4.5,wall:0xc9b391,roof:0x3d4654,x:0,z:0}).position.set(x,.5,z);
    const door=K.box(3.6,4.2,.4,new T.MeshStandardMaterial({color:0x3a2a1a,emissive:0xffb050,emissiveIntensity:.3}),0,0,5.2,g);return g});
  const out=[...Array(10)].map(()=>{const g=K.grp(0,0,0);K.rbox(2.6,1.7,2,.15,clear,0,.7,0,g);K.box(3,.35,2.4,0x6a4426,0,.35,0,g);
    for(const x of[-1,1])for(const z of[-1.2,1.2]){const w=K.add(new T.CylinderGeometry(.45,.45,.2,12),K.std(0x3a2a1c,.9),x,.45,z,g);w.rotation.x=Math.PI/2}g.scale.setScalar(1.5);return g});
  const trees=(cs)=>{const g=K.grp(0,0,0);let k=0;const P=[...Array(70)].map((_,i)=>{const side=i%2?1:-1;return i<34?[side*(27+R()*55),-58-R()*40,1.3+R()*.9]:[-80+R()*160,-84-R()*35,1.3+R()*1.1]});
    K.round(70,i=>[P[i][0],P[i][1],P[i][2],.5],cs,g);return g};
  const treeSeed=[trees([0xc8d4e4,0xaebdd0]),trees([0xffb7cc,0xa8d86a,0xffd0dc]),trees([0xd8452f,0xef8a1c,0xe8b82a])];

  const flakes=K.fall(260,[90,40,80],new T.SphereGeometry(.07,5,4),new T.MeshBasicMaterial({color:0xffffff}));

  const camA=[[0,GJ[0]+6,28,GJ[2]+30,GJ[0],0,GJ[2]+1],[L(0)+4.2,GJ[0]+1,24,GJ[2]+25,GJ[0],0,GJ[2]+1],[L(0)+7.4,SE[0]+4,30,SE[2]+34,SE[0],0,SE[2]+1],[T1,SE[0],16,SE[2]+18,SE[0],0,SE[2]]];
  const camB=[[T1,-6,12,35,-2,3.5,-10],[L(1)+3,-3,10,29,-1,3,-9],[X(1),7,6,18,-1,2.2,-6],
    [L(2)+1,2,4.6,21.5,0,1,10],[L(2)+4,.8,3.8,20,.2,1,10],[X(2),-.8,3.6,19.6,.3,1,10],
    [L(3)+1.2,-17,8,23,-4,.5,2],[X(3),-6,7.5,25,3,.8,2],
    [L(4)+.8,-2,9,22,10,.5,2],[X(4),3,9.5,26,13,1.5,3],
    [L(5)+1.6,15,13,-27,0,3,-65],[X(5),-12,11,-31,0,3,-66],[T6,-10,12,-28,0,3,-66]];
  const camC=[[T6,SE[0]+3,34,SE[2]+40,SE[0],0,SE[2]+3],[L(6)+3.2,GJ[0]+6,28,GJ[2]+32,GJ[0],0,GJ[2]],[DUR,GJ[0]+6,13,GJ[2]+17,GJ[0]+2.5,1.5,GJ[2]]];
  const col=(a,b,c,k1,k2,m)=>m.color.set(a).lerp(new T.Color(b),k1).lerp(new T.Color(c),k2);

  return t=>{const inMap=t<T1||t>=T6;
    const c=path(t<T1?camA:t<T6?camB:camC,t);K.cam([c[0],c[1],c[2]],[c[3],c[4],c[5]],46);K.note('',0);

    // 지도
    const kgo=t<T6?sm(L(0)+4.2,L(0)+7.6,t):1,kr=sm(L(6)+.2,L(6)+3.4,t);
    go.set(t<T6?kgo:0);ret.set(kr);
    const q=t<T6?go.pt(kgo):ret.pt(kr),cp=Array.isArray(q)?q:[q.x,q.y,q.z],pop=back(.3,1,t);
    cube.position.set(cp[0],cp[1]+.3+Math.abs(Math.sin(t*3))*.6,cp[2]);cube.rotation.y=t*.8;cube.scale.setScalar(Math.max(.01,pop));
    const pk=back(L(0)+7.2,L(0)+8,t);pal.visible=pk>.01;pal.scale.setScalar(Math.max(.01,pk));
    const mk=back(L(6)+3,L(6)+3.8,t);mound.visible=mk>.01;mound.scale.setScalar(Math.max(.01,mk)*1.25);
    K.lab('g','경주',GJ[0],GJ[1]+5,GJ[2],inMap?(t<T1?sm(L(0)+4.1,L(0)+4.5,t)*(1-sm(L(0)+5,L(0)+5.6,t)):sm(L(6)+2.4,L(6)+3,t)):0);
    K.lab('s','서울',SE[0],SE[1]+6,SE[2],t<T1?sm(L(0)+6.8,L(0)+7.4,t):0);
    K.lab('q','얼음은 어디서?',cp[0],cp[1]+4.5,cp[2],t<L(0)+4?sm(1,1.5,t)*(1-sm(L(0)+3.5,L(0)+4,t)):0);

    // 계절
    const dawn=sm(L(4),X(4)+1,t),spr=sm(L(5)-.5,L(5)+1.5,t),aut=sm(L(5)+4,L(5)+6.2,t);
    if(inMap)K.env('day','day',0,300,900,60,OX,0,0);
    else if(t<L(5)-.5)K.env('night','dusk',dawn*.55,130,750,45,0,0,0);
    else if(t<L(5)+4)K.env('dusk','day',spr,150,800,70,0,0,-60);
    else K.env('day','gold',aut,150,800,70,0,0,-60);
    east.material.opacity=.8*dawn*(1-spr);east2.material.opacity=.9*dawn*(1-spr);
    moon.visible=t<L(5);moonG.material.opacity=.7*(1-dawn*.5)*(1-spr);
    col(0xaecbe6,0x4a93c8,0x3f7ea8,spr,aut,ice);ice.emissiveIntensity=.55*(1-spr*.8);
    col(0xdfe8f6,0x8fc25c,0xc49a48,spr,aut,snow);snow.emissiveIntensity=.5*(1-spr);
    treeSeed[0].visible=spr<.5;treeSeed[1].visible=spr>=.5&&aut<.5;treeSeed[2].visible=aut>=.5;
    flakes(t,.07,0,0,0,!inMap&&t<L(4)?.8:0);

    // 횃불
    const showT=t<L(5)-.3,cutOn=t>L(2)-.2&&t<L(3)-.4;
    torch.forEach((g,i)=>{const a=L(1)+.5+i*.55,k=back(a,a+.4,t),[x,z]=pos[i];g.position.set(x+1.3,0,z+.3);g.visible=showT;
      g.f.visible=k>.01;g.f.scale.set(Math.max(.01,k)*(1+.1*Math.sin(t*13+i)),Math.max(.01,k)*(1+.22*Math.sin(t*9+i*2)),Math.max(.01,k));
      g.gl.material.opacity=clamp(k,0,1)*(.7+.12*Math.sin(t*11+i))*(1-dawn*.4);g.children.at(-1).material.opacity=.4*clamp(k,0,1)});
    pl.forEach((l,i)=>l.intensity=showT?(30+4*Math.sin(t*10+i*2))*sm(L(1)+.5+i,L(1)+2+i,t)*(t>L(2)-.3&&t<L(3)?.5:1):0);

    // 사람: 처음엔 서 있고, 3번 줄에는 새끼줄 위를 걷는다
    const walking=t>=L(3)-.4&&t<L(4)-.3;
    men.forEach((g,i)=>{const g1=torch[i],clearView=!(cutOn&&pos[i][1]>-8);g.visible=showT&&clearView;g1.visible=showT&&clearView;
      if(walking&&i<5){const x=-15+i*6+(t-L(3))*1.4,z=(i%2?11:-1)+.5*Math.sin(x*.17+(i%2));g.position.set(x,.45+Math.abs(Math.sin(t*5+i))*.22,z);g.rotation.y=0;g.rotation.z=.05*Math.sin(t*5+i);g1.position.set(x+.6,.3,z-1)}
      else{g.position.set(pos[i][0],0,pos[i][1]);g.rotation.y=-Math.PI/2;g.rotation.z=0}});

    // 두께
    const ck=back(L(2)-.2,L(2)+.7,t),con=t>L(2)-.2&&t<L(3)-.4;
    cut.visible=con;hole0.visible=con;cut.position.y=mix(-2.6,0,ck);
    const a1=back(L(2)+.3,L(2)+1.1,t),a2=back(L(2)+2.8,L(2)+3.5,t);
    h1.visible=t>L(2)+.3;h1.position.x=3.9+mix(8,0,a1);h2.visible=t>L(2)+2.8;h2.position.x=3.9+mix(8,0,a2);
    marks.forEach((m,i)=>m.visible=t>L(2)+.8+i*.2);
    K.lab('t','네 치 ≈ 12cm',-2.4,3.7,10,con?sm(L(2)+1.4,L(2)+1.9,t):0);
    K.lab('h','손바닥 폭의 1.5배',3.4,3.6,10,con?sm(L(2)+4.6,L(2)+5.1,t):0);

    // 새끼줄
    ropes.forEach(g=>{const k=sm(L(3)-.2+g.n*.5,L(3)+2.6+g.n*.5,t);g.visible=k>.001&&t<L(5)-.3;
      g.parts.forEach(m=>m.geometry.setDrawRange(0,Math.floor(k*640)*36));
      const x=-26+52*k;g.coil.visible=k<.995;g.coil.position.set(x,0,.5*Math.sin(x*.17+g.n));g.coil.children.forEach(q=>q.rotation.z=-x*1.3)});
    K.lab('r','칡 새끼줄',1,2.6,11,walking?sm(L(3)+2.8,L(3)+3.3,t)*(1-sm(X(3)-.3,X(3),t)):0);

    // 얼음 뜨기
    const work=t>L(4)-.6&&t<L(5)-.3;pit.visible=work;pw.visible=work;
    rings.forEach((r,i)=>{const k=((t*.7+i/3)%1);r.visible=work;r.scale.setScalar(.4+k*1.6);r.material.opacity=.8*(1-k)});
    blocks.forEach((g,i)=>{const a=L(4)-.2+i*.62,up=sm(a,a+.7,t),mv=sm(a+.75,a+1.5,t);g.visible=work&&t>a;
      const tx=12.6+(i%3)*3.7,ty=(i/3|0)*1.95,tz=8;
      g.position.set(mix(7,tx,mv),mix(mix(-2,.5,up),ty,mv)+Math.sin(mv*Math.PI)*3.5,mix(4,tz,mv));g.rotation.y=.25*(1-mv)});
    workers.forEach((w,i)=>{w.visible=work;const lean=Math.sin(t*5+i*2);w.rotation.z=(i<2?-1:1)*(.1+.08*lean);const p=poles[i];p.visible=work;
      const dx=i<2?1:-1;p.position.set(w.position.x+dx*.6,2.6,w.position.z);p.rotation.z=-dx*(1.9+.12*lean)});

    // 창고와 내어 가는 얼음
    out.forEach((g,i)=>{const a=L(5)+.8+i*.65,p=(t-a)/5,b=i%2;g.visible=p>0&&p<1.4&&t<T6;
      const k=clamp(p,0,1.4);g.position.set(barns[b].position.x+(b?1:-1)*Math.max(0,k-.35)*26,.5,-63+Math.min(k,.35)*28)});
    barns.forEach(b=>{b.visible=t>=L(5)-.5&&t<T6;b.children.at(-1).material.emissiveIntensity=.3+.9*sm(L(5),L(5)+.8,t)});
    K.lab('w','서울 얼음 창고',0,15,-68,!inMap?sm(L(5)+1.4,L(5)+2,t):0);

    if(t>=L(1)&&t<L(2)-.3)K.hud('새벽 2시','음력 섣달 · 정월',sm(L(1),L(1)+.6,t));
    else if(t>=L(5)&&t<T6)K.hud(t<L(5)+4.4?'춘분':'상강',t<L(5)+4.4?'창고를 처음 열어요':'가을까지 내줘요',sm(L(5),L(5)+.5,t));
    else K.hud('','',0);
  }}
export const cues=(L,X,DUR)=>[[.4,'pop',.25,520],[L(0)+4.2,'whoosh',.18,1.6,300,1400],[L(0)+7.5,'bell',.14,660,1],[L(1)-.35,'wind',.07,L(5)-L(1),420,.8,1],
  ...[...Array(9)].map((_,i)=>[L(1)+.5+i*.55,'pop',.13,240+i*22]),
  [L(2),'thud',.3,90,.5],[L(2)+.5,'pop',.22,480],[L(2)+3,'pop',.22,620],
  [L(3),'whoosh',.14,2.4,200,800],...[...Array(8)].map((_,i)=>[L(3)+2.6+i*.55,'tick',.09,500]),
  ...[...Array(8)].flatMap((_,i)=>[[L(4)-.2+i*.62,'drip',.16,500+i*30],[L(4)+1.25+i*.62,'thud',.14,130,.2]]),
  [L(5),'bell',.14,520,1.4],[L(5)+4.2,'bell',.14,400,1.4],[L(6),'whoosh',.18,1.8,300,1400],[L(6)+3.1,'pop',.25,420]];
