import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const A=X(2)+3.4,AZ=118*Math.PI/180,D=[Math.sin(AZ),-Math.cos(AZ)];          // 새해 첫날 해가 뜨는 쪽(남동쪽)
  const m=K.map({lon:[125.5,132.5],lat:[33.4,39.1],w:70,h:1,land:0xcfdadd,sea:0x2c78b8,hl:{'South Korea':0xe6eae6,'North Korea':0xe6eae6}});
  const P={hom:m.at(36.0775,129.569,1.5),gan:m.at(35.3592,129.3608,1.5),jeo:m.at(37.691,129.034,1.5)},pr=p=>p[0]*D[0]+p[2]*D[1];
  // 산과 솔숲
  const rg=[];for(let i=0;i<54;i++){const la=35.2+R()*3.2,lo=128.25+(la>36.7?.25*(la-36.7)*-1+.45:.1)+(R()-.5)*.9;rg.push([m.at(la,lo),.9+R()*1.7])}
  const cg=new T.ConeGeometry(1,1,7);cg.translate(0,.5,0);K.inst(cg,K.std(0x9fb0b8,1,{flatShading:true}),54,(o,c,i)=>{const [p,h]=rg[i];o.position.set(p[0]-1,1.4,p[2]);o.scale.set(h*.95,h*1.5,h*.95)});K.inst(cg,K.std(0xffffff,.9,{flatShading:true}),54,(o,c,i)=>{const [p,h]=rg[i];o.position.set(p[0]-1,1.45+h*.85,p[2]);o.scale.set(h*.45,h*.7,h*.45)});
  K.pine(70,i=>{const p=m.at(34.9+R()*3,127+R()*1.6);return[p[0],p[2],.9+R()*.9,1.45]},0x4f8a66);
  // 표시 셋: 등대, 커다란 우체통, 기차
  const ic={};let lh;{const g=ic.hom=K.grp(...P.hom);lh=K.lighthouse({h:6.2},g)}
  {const g=ic.gan=K.grp(...P.gan),r=K.std(0xe0352b,.45);K.box(2.9,.5,2.9,0xf1ece0,0,0,0,g);K.rbox(2.3,4,2.3,.25,r,0,.5,0,g);const q=K.add(new T.CylinderGeometry(1.15,1.15,2.3,24,1,false,0,Math.PI),r,0,4.5,0,g);q.rotation.set(Math.PI/2,0,Math.PI/2);K.box(1.6,.3,.1,0x2a1512,0,3.6,1.16,g);K.box(1.3,1.1,.1,0xfff6df,0,1.7,1.16,g)}
  {const g=ic.jeo=K.grp(...P.jeo);K.box(8.4,1.8,2.4,0xe6cf98,P.jeo[0]-1.6,0,P.jeo[2]);const t=K.train({kind:'steam',n:2,color:0x2f7f5a},g);t.scale.setScalar(.42);t.position.set(.3,.3,0)}
  const spot=Object.fromEntries(Object.keys(P).map(k=>{const q=K.glow(0xffc04a,13,P[k][0],3.4,P[k][2],S,0);q.renderOrder=12;q.material.depthTest=false;return[k,q]}));
  // 독도와 울릉도(이번에는 빠진다)
  const isl=[[37.5,130.87,2.6],[37.24,131.87,1.7]].map(([a,b,h])=>{const p=m.at(a,b,0),g=K.grp(p[0],0,p[2]);K.add(new T.ConeGeometry(h*.8,h*1.6,7),K.std(0x8a6f50,1,{flatShading:true}),0,h*.7,0,g);K.add(new T.ConeGeometry(h*.6,h*1.1,6),K.std(0x7a9a58,1,{flatShading:true}),h*.7,h*.4,.3,g);return g});
  // 남북으로 곧은 줄(셋 가운데 누가 제일 동쪽인가)
  const lm=new T.MeshBasicMaterial({color:0x7ff0ff,transparent:true,toneMapped:false,depthTest:false}),ln=K.box(.42,.42,74,lm,0,2,-1);ln.renderOrder=13;ln.castShadow=false;
  // 밤 그늘과 아침 금: 금은 해 뜨는 쪽과 직각이다
  const W=K.grp(0,1.6,0);W.rotation.y=-(AZ-Math.PI/2);const fl=(w,x,mt,o)=>{const q=new T.PlaneGeometry(w,320,1,1);q.rotateX(-Math.PI/2);const e=new T.Mesh(q,mt);e.position.x=x;e.renderOrder=o;W.add(e);return e},bm=(c,a,map,add)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:a,depthTest:false,depthWrite:false,fog:false,...(map?{map}:{}),...(add?{blending:T.AdditiveBlending}:{})});
  const gr=f=>(q=>{q.wrapS=q.wrapT=T.ClampToEdgeWrapping;return q})(K.tex(64,4,(x,w,h)=>{const q=x.createLinearGradient(0,0,w,0);f.forEach(([a,c])=>q.addColorStop(a,c));x.fillStyle=q;x.fillRect(0,0,w,h)})),NA=.56;
  fl(300,-153,bm(0x10286a,NA),10);fl(6,0,bm(0xffffff,NA,gr([[0,'rgba(16,40,106,1)'],[1,'rgba(16,40,106,0)']])),10);fl(5,1.2,bm(0xffffff,1,gr([[0,'rgba(255,150,30,0)'],[.4,'rgba(255,186,50,1)'],[1,'rgba(255,190,80,0)']])),11);fl(46,24,bm(0xffa040,.09,gr([[0,'rgba(255,255,255,1)'],[1,'rgba(255,255,255,0)']]),true),11);
  const rt=gr([[0,'rgba(255,240,190,1)'],[1,'rgba(255,200,110,0)']]),ray=[...Array(17)].map((_,i)=>{const q=new T.PlaneGeometry(1,.55);q.rotateX(-Math.PI/2);const e=new T.Mesh(q,bm(0xffffff,.75,rt));e.position.z=-46+i*5.6;e.renderOrder=11;W.add(e);return e});
  const bt=[[36.7,130.7],[35.2,130.4],[38.2,130]].map(([a,b])=>{const p=m.at(a,b,0),g=K.ship({kind:'fishing',len:4.2,wake:false});g.position.set(p[0],.2,p[2]);return g}),gu=K.birds(5);
  // 도시 불빛(해가 닿으면 꺼진다)
  const ct=[[37.56,126.98,4],[37.45,126.75,2.6],[37.3,127.05,2.4],[35.18,129.05,3.4],[35.87,128.6,3.2],[36.35,127.38,2.8],[35.16,126.88,2.8],[37.34,127.95,1.6],[37.88,127.73,1.6],[35.82,127.12,2],[34.8,126.42,1.5],[34.76,127.68,1.6],[35.22,128.65,2],[36.64,127.48,2],[36.57,128.73,1.4],[36.1,128.35,1.6],[38.2,128.55,1.3]].map(([a,b,k])=>{const p=m.at(a,b,2),g=K.glow(0xff8a1e,k*1.7,...p,S,0);g.renderOrder=12;g.material.depthTest=false;return{g,e:pr(p)}});
  const ts=new T.Mesh(new T.SphereGeometry(4.6,36,24),new T.MeshBasicMaterial({color:0xff7a24,toneMapped:false,fog:false}));S.add(ts);K.glow(0xff9a3a,22,0,0,0,ts,.6).material.depthTest=false;
  const G=pr(P.gan),H=pr(P.hom),J=pr(P.jeo);
  const edge=t=>{const q=[[0,G+46],[A-.2,G+30],[A+1.7,G-.6],[L(4)+.4,G-1.6],[L(4)+1.9,H-1.2],[L(4)+3,H-2.4],[X(4)-.9,J-1],[DUR,J-6]];let i=0;while(i<q.length-2&&t>q[i+1][0])i++;return mix(q[i][1],q[i+1][1],sm(q[i][0],q[i+1][0],t))};
  const cam=[[0,34,58,62,6,0,-6],[L(1),14,46,42,6,0,-5],[X(1),12,43,40,6.5,0,-4],[X(2),13,44,41,7,0,-5],[A+2,12,41,42,7,0,-2.6],[X(3),10,37,41,6.5,0,-1.4],[L(4)+3,10,40,40,6.5,0,-4],[X(4),9,40,40,6,0,-5],[L(5)+1.6,9,20,33,6.5,1,4.5],[DUR,14,17,30,6.8,1,5]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('gold','day',.45,300,900,60);K.hud('','',0);K.note('',0);lh.up(-.12+.12*Math.sin(t*.5),1-sm(L(4)+.6,L(4)+1.6,t));
    const e=edge(t);W.position.set(D[0]*e,1.6,D[1]*e);ts.position.set(D[0]*(e+25)+7,5.5,D[1]*(e+25)-7);ray.forEach((q,i)=>{const u=((t*.42+i*.37)%1);q.scale.x=9;q.position.x=5+16*(1-u);q.material.opacity=.75*Math.sin(u*Math.PI)});
    isl.forEach((g,i)=>{const k=sm(L(0)+1.1+i*.35,L(0)+2.1+i*.35,t);g.position.y=.5*Math.sin(t*2+i)*(1-k)*.4+1.1*Math.sin(k*Math.PI)-6*k*k;g.visible=k<.99});
    ['hom','gan','jeo'].forEach((n,i)=>{const b=L(1)+.35+i*1.45,k=back(b,b+.7,t),g=ic[n],hit=n=='gan'?A+1.6:n=='hom'?L(4)+1.4:X(4)-1.3,j=t>hit?Math.max(0,1-(t-hit)/1.6)*Math.abs(Math.sin((t-hit)*6)):0;g.visible=k>.01;g.scale.setScalar(Math.max(.01,k));g.position.y=1.5+j*2.2;spot[n].material.opacity=.75*sm(hit-.2,hit+.5,t)});
    const q=sm(L(2)+1.6,X(2)-1,t),lx=mix(m.at(36,131.3)[0],P.hom[0]+.7,q),la=sm(L(2)+1.2,L(2)+1.7,t)*(1-sm(X(2)+1.2,X(2)+2,t));ln.position.x=lx;ln.visible=la>.01;lm.opacity=la*.95;
    bt.forEach((g,i)=>{g.rotation.z=.06*Math.sin(t*1.7+i);g.position.y=.15+.12*Math.sin(t*1.4+i*2)});gu(t,20,9,-2,8,.7);ct.forEach(({g,e:q},i)=>g.material.opacity=(.8+.15*Math.sin(t*2+i*2))*clamp((e-q+1)/3));
    const n1=i=>sm(L(1)+.8+i*1.45,L(1)+1.1+i*1.45,t)*(1-sm(L(2)-.1,L(2)+.3,t)),y=1.5;
    const tg=sm(A+2.2,A+2.6,t)*(1-sm(DUR-.8,DUR-.5,t)),th=sm(L(4)+1.6,L(4)+2,t)*(1-sm(DUR-.8,DUR-.5,t)),z=t>L(5),tj=sm(X(4)-1.2,X(4)-.8,t)*(1-sm(L(5)+.5,L(5)+1,t));
    K.lab('h',t>L(3)&&!z?'7시 32분':'호미곶',P.hom[0]+(t>L(3)?2.4:0),y+7,P.hom[2],Math.max(n1(0),th));K.lab('g',t>L(3)&&!z?'7시 31분':'간절곶',P.gan[0]-(t>L(3)?1.6:0),y+6.2,P.gan[2],Math.max(n1(1),tg));K.lab('j',t>L(3)?'7시 39분':'정동진',P.jeo[0],y+3.4,P.jeo[2],Math.max(n1(2),tj));
    K.lab('d','독도',m.at(37.24,131.87)[0],3.6,m.at(37.24,131.87)[2],sm(.4,.8,t)*(1-sm(L(0)+1,L(0)+1.5,t)));
    K.ask(['호미곶','간절곶','정동진'],sm(L(2)+.2,L(2)+.9,t)*(1-sm(X(3)+.2,X(3)+.7,t)),t>A+1.7?1:-1);K.timer(1-(t-X(2))/3.2,t>X(2)?1:0)}}
export const cues=(L,X,DUR)=>{const A=X(2)+3.4;return[[0,'wind',.08,DUR,480,1,1],[L(0)+1.3,'drip',.25,420],[L(0)+1.7,'drip',.25,360],[L(1)+.4,'pop',.28,480],[L(1)+1.85,'pop',.28,560],[L(1)+3.3,'pop',.28,640],[L(1)+3.6,'horn',.1,330,.5],[L(2)+1.6,'rise',.14,2.4,240,420],[X(2)-.9,'bell',.2,700,1.2],...[0,1,2,3,4,5].map(i=>[X(2)+.15+i*.52,'tick',.2]),[A,'whoosh',.22,1.7,200,900],[A+1.6,'bell',.32,660,2.2],[A+1.8,'bell',.22,990,2],[L(4)+1.4,'bell',.2,587,1.6],[X(4)-1.3,'bell',.2,523,1.8],[X(4)-1,'horn',.1,330,.6],[L(5)+.2,'pop',.14,360]]};
