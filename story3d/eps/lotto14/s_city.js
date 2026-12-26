import {build} from './city.js';import {sm,mix,path} from './lib.js';
export default function(K,L,X,DUR){const B=build(K,1),{TOP,N}=B;
// 높이: 말에 맞춘다 — 3번째 말에 아파트(42), 4번째에 63빌딩(249), 5번째에 롯데(555), 6번째에 끝
const HK=[[0,.02],[L(1)-.7,.02],[L(2)-.1,44],[L(3)-.1,254],[L(4)-.1,560],[L(5)+.2,TOP]];const h=t=>{let i=0;if(t>=HK[5][0])return TOP;while(i<HK.length-2&&t>HK[i+1][0])i++;const k=Math.min(1,Math.max(0,(t-HK[i][0])/(HK[i+1][0]-HK[i][0])));return i==1?mix(.02,44,k*k):i==4?mix(560,TOP,1-(1-k)**2):mix(HK[i][1],HK[i+1][1],k)};
const g=L(6);// 각도, 거리, 꼭대기에서 높이, 보는 곳
const CK=[[0,.42,52,36,0],[L(1),.22,84,46,0],[L(2),.02,165,36,-16],[L(3),-.12,300,50,-60],[L(4),-.24,430,64,-95],[L(5)+.6,-.05,480,120,-120],[g,.32,600,-40,-330],[g+2.8,.5,122,-384,-414],[L(7)+1,.62,104,-392,-414],[L(8),.9,190,-370,-414],[X(8)-1,1.4,430,-240,-390],[DUR,1.75,700,-40,-385]];
return t=>{const H=h(t);B.setPile(H);B.flyAt(t,H,sm(1.6,L(1)-.5,t)*(1-sm(L(5)-.4,L(5)+.4,t)));const [a,d,up,lk]=path(CK,t);K.cam([Math.sin(a)*d,Math.max(2,H+up),Math.cos(a)*d],[0,H+lk,0],48);
K.env('day','day',0,900,5200,mix(90,520,sm(L(2),L(4),t)),0,H*.6,0);const gk=sm(g-.6,g+.6,t);B.cloud(sm(L(5)+1.4,g,t)*(1-sm(L(8)+1,DUR,t)));B.goldAt(gk,t,a);
const ha=sm(L(1)-.5,L(1),t)*(1-sm(g-.7,g-.1,t));K.hud((H>=TOP-.5?N:Math.max(1,Math.round(H/TOP*N))).toLocaleString('ko-KR')+'장','높이 '+(H<10?H.toFixed(1):Math.min(814,Math.round(H)))+'m',ha);K.note('종이 두께는 0.1mm로 계산, 넓이는 보이게 키웠어요',ha);
K.lab('a','15층 아파트 42m',-74,44,-8,sm(L(2)-.5,L(2)-.1,t)*(1-sm(L(2)+2.2,L(2)+2.8,t)));K.lab('b','63빌딩 249m',-165,251,-80,sm(L(3)-.3,L(3)+.1,t)*(1-sm(L(3)+2.4,L(3)+3,t)));K.lab('c','롯데월드타워 555m',190,557,-190,sm(L(4)-.8,L(4)-.2,t)*(1-sm(L(4)+3,L(4)+3.6,t)))}}
// 소리: [시각, 이름, 크기, …]
export const cues=(L,X)=>{const o=[],a=L(0)+1.7,b=L(5)+.2;for(let x=a,i=0;x<b;i++){const k=(x-a)/(b-a);o.push([x,'flap',.10+.08*((i*37%11)/11)]);x+=.16-.09*k}
[[2,520],[3,620],[4,740]].forEach(([i,f])=>o.push([L(i)-.12,'pop',.3,f]));o.push([b,'thud',.55],[L(6)-.4,'whoosh',.16,2.6,200,1600],[L(6)+2,'bell',.3]);return o};
