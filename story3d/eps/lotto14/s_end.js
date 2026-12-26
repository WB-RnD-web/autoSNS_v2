import {build} from './city.js';import {sm,mix,path} from './lib.js';
export default function(K,L,X,DUR){const B=build(K,0),{TOP}=B,{T,S}=K;const card=new T.Mesh(new T.PlaneGeometry(52,36),new T.MeshStandardMaterial({map:K.ticket,side:T.DoubleSide,roughness:.7,emissive:0xffffff,emissiveMap:K.ticket,emissiveIntensity:.35}));S.add(card);const hl=K.glow(0xffd24a,1,0,0,0);
const y0=TOP-411,CK=[[0,2.6,760,-160,-400],[L(0)+3,1.4,300,-330,-411],[L(1),.7,150,-392,-409],[L(2),.55,132,-396,-407],[L(3),.45,170,-385,-405],[X(3),.1,520,-200,-380],[DUR,-.35,1050,60,-380]];
return t=>{B.setPile(TOP);B.flyAt(t,TOP,0);const [a,d,up,lk]=path(CK,t);K.cam([Math.sin(a)*d,TOP+up,Math.cos(a)*d],[0,TOP+lk,0],48);K.env('gold','dusk',sm(L(2),DUR,t)*.55,900,5600,520,0,TOP*.6,0);B.cloud(.75);B.goldAt(1-.75*sm(L(1)-1,L(1)+.5,t),t,a);
const o=sm(L(1)-1.6,L(1)+.8,t),bk=sm(X(3)-.6,X(3)+2.2,t);const r=mix(8,66,o)*(1-bk)+bk*8;card.visible=o>.01&&bk<.99;card.position.set(Math.sin(a)*r,y0+mix(0,13,o)+Math.sin(t*1.3)*1.2*o,Math.cos(a)*r);card.rotation.set(mix(-1.57,-.12,o)+Math.sin(t*1.1)*.06*o,a+Math.sin(t*.8)*.16*o,0,'YXZ');card.scale.setScalar(mix(1,.86,o)*(1-.6*bk));hl.position.copy(card.position).multiplyScalar(1);hl.position.x-=Math.sin(a)*6;hl.position.z-=Math.cos(a)*6;hl.scale.setScalar(130*o*(1-bk));hl.material.opacity=.55;
K.hud('','',0);K.note('',0)}}
// 소리: [시각, 이름, 크기, …]
export const cues=(L,X)=>[[L(1)-.9,'bell',.2,988],[X(3)+.4,'bell',.24]];
