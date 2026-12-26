const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const mt={'.html':'text/html','.js':'text/javascript'};
(async()=>{const srv=http.createServer((q,r)=>{fs.readFile(path.join(__dirname,decodeURIComponent(q.url.split('?')[0])),(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',mt[path.extname(q.url.split('?')[0])]||'application/octet-stream');r.end(d)})}).listen(0);
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await br.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('오류',e.message));
await p.goto(`http://localhost:${srv.address().port}/ep.html?s=money&pr=1`);await p.waitForFunction(()=>window.ready,null,{timeout:60000});
const T=JSON.parse(fs.readFileSync('timing.json')).find(e=>e.n=='money').L;
await p.evaluate(t=>{window.draw(t);K.cam([-3.5,8.2,31],[-1.5,7.4,0],40);RR.render(K.S,K.C);for(const e of document.querySelectorAll('#hud,#cap,#note,.lab'))e.style.display='none';
const d=document.createElement('div');d.innerHTML=`<style>.t{position:absolute;font-family:P;font-weight:800;letter-spacing:-6px;paint-order:stroke fill;line-height:1;white-space:nowrap}</style>
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,18,40,.0),rgba(10,18,40,0) 46%,rgba(10,18,40,0))"></div>
<div class="t" style="left:44px;top:34px;font-size:176px;color:#ffe100;-webkit-text-stroke:26px #111a2e">로또 14억</div>
<div class="t" style="left:48px;top:226px;font-size:112px;color:#fff;-webkit-text-stroke:22px #111a2e;letter-spacing:-4px">다 어디 갔을까?</div>`;document.body.appendChild(d)},T[10].s+3.1);
await p.screenshot({path:'thumb.png'});await br.close();srv.close()})();
