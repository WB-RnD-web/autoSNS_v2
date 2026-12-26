const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const [,,sc,mode,a,b,fps,pr]=process.argv;const mt={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2'};
(async()=>{const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',mt[path.extname(f)]||'application/octet-stream');r.end(d)})}).listen(0);
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await br.newPage({viewport:{width:1280,height:720},deviceScaleFactor:+(pr||1)});p.on('pageerror',e=>console.log('오류',e.message));p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,300))});
await p.goto(`http://localhost:${srv.address().port}/ep.html?s=${sc}&pr=${pr||1}`);await p.waitForFunction(()=>window.ready,null,{timeout:30000});
if(mode=='still'){for(const t of a.split(',')){const s=Date.now();await p.evaluate(t=>window.draw(t),+t);await p.screenshot({path:`st/${sc}_${t}.jpg`,type:'jpeg',quality:88});console.log(t,Date.now()-s,'ms')}}
else{for(let i=+a;i<+b;i+=1){const f=`fr/${sc}/${String(i).padStart(4,'0')}.jpg`;if(fs.existsSync(f))continue;await p.evaluate(t=>window.draw(t),i/(+fps));await p.screenshot({path:f+'.tmp',type:'jpeg',quality:93});fs.renameSync(f+'.tmp',f)}}
await br.close();srv.close()})();
