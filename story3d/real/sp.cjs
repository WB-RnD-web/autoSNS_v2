// 자막 · 제목 · 이름표를 투명 그림으로
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const O='sp',F=require('path').join(__dirname,'../../pipeline/motion/assets/fonts/Pretendard-ExtraBold.woff2');fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O);const tm=JSON.parse(fs.readFileSync('w_dam/timing.json'))[0];
const b=await chromium.launch();const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
const css=`@font-face{font-family:P;src:url(data:font/woff2;base64,${fs.readFileSync(F).toString('base64')})}body{margin:0;background:transparent;font-family:P;text-align:center}
#t{position:absolute;left:0;right:0;top:84px;font:800 53px/1.15 P;letter-spacing:-2.1px;color:#fff;-webkit-text-stroke:10px #0a1020;paint-order:stroke fill;filter:drop-shadow(0 3px 5px #0008)}b{color:#ffe14a}
#c{position:absolute;left:0;right:0;bottom:206px;font:800 42px/1.24 P;letter-spacing:-1.6px;color:#fff;-webkit-text-stroke:9px #0a1020;paint-order:stroke fill;filter:drop-shadow(0 3px 5px #0008)}
#p{display:inline-block;padding:6px 10px 0;font:800 29px/1 P;letter-spacing:-1px;color:#fff;-webkit-text-stroke:6px #0a1020;paint-order:stroke fill;white-space:nowrap}#p i{display:block;width:3px;height:30px;background:#fff;margin:6px auto 0;box-shadow:0 0 3px #000}#p u{display:block;width:10px;height:10px;border-radius:9px;background:#fff;margin:0 auto 3px;box-shadow:0 0 3px #000}`;
const go=async(n,h,el)=>{await p.setContent(`<style>${css}</style>${h}`);await p.evaluate(()=>document.fonts.ready);el?await p.locator(el).screenshot({path:`${O}/${n}.png`,omitBackground:true}):await p.screenshot({path:`${O}/${n}.png`,omitBackground:true})};
await go('t','<div id=t>그때 낸 성금 600억<br><b>다 어디로 갔을까요?</b></div>');
for(const [i,l] of tm.L.entries())await go('c'+i,`<div id=c>${l.c.replace('|','<br>')}</div>`);
for(const [n,t] of [['p63','63빌딩'],['pfull','다 차면 여기까지'],['pnow','지금은 여기']])await go(n,`<span id=p>${t}<i></i><u></u></span>`,'#p');
await b.close()})()
