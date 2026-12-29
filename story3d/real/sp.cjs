// 자막 · 제목 · 이름표를 투명 그림으로. node sp.cjs 일.json
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright') } catch { pw = require(path.join(process.env.STORY_NODE_MODULES || path.join(__dirname, '../kit/node_modules'), 'playwright')) }
(async () => {
  const J = JSON.parse(fs.readFileSync(process.argv[2])), O = J.out;
  fs.mkdirSync(O, { recursive: true });
  for (const f of fs.readdirSync(O)) if (/^[tcp]\d*\.png$/.test(f)) fs.unlinkSync(path.join(O, f));
  const F = fs.readFileSync(path.join(__dirname, '../../pipeline/motion/assets/fonts/Pretendard-ExtraBold.woff2')).toString('base64');
  const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  const css = `@font-face{font-family:P;src:url(data:font/woff2;base64,${F})}body{margin:0;background:transparent;font-family:P;text-align:center;word-break:keep-all}
#t{position:absolute;left:0;right:0;top:84px;font:800 53px/1.15 P;letter-spacing:-2.1px;color:#fff;filter:drop-shadow(0 3px 5px #0008)}b{color:#ffe14a}
.k{color:#0a1020;-webkit-text-stroke:var(--w) #0a1020}.k b{color:#0a1020}.f{position:absolute;left:0;right:0;top:0}#t{--w:10px}#c{--w:9px}#p{--w:6px;position:relative}#p .f{padding:6px 10px 0}

#c{position:absolute;left:0;right:0;bottom:206px;font:800 42px/1.24 P;letter-spacing:-1.6px;color:#fff;filter:drop-shadow(0 3px 5px #0008)}
#p{display:inline-block;padding:6px 10px 0;font:800 29px/1.1 P;letter-spacing:-1px;color:#fff;white-space:nowrap}#p i{display:block;width:3px;height:30px;background:#fff;margin:6px auto 0;box-shadow:0 0 3px #000}#p u{display:block;width:10px;height:10px;border-radius:9px;background:#fff;margin:0 auto 3px;box-shadow:0 0 3px #000}`;
  const br = s => { const h = s.replaceAll('|', '<br>'); return `<div class=k>${h}</div><div class=f>${h}</div>`; };
  const go = async (n, h, el) => { await p.setContent(`<style>${css}</style>${h}`); await p.evaluate(() => document.fonts.ready); const o = { path: path.join(O, n + '.png'), omitBackground: true }; el ? await p.locator(el).screenshot(o) : await p.screenshot(o) };
  await go('t', `<div id=t>${br(J.head)}</div>`);
  for (const [i, c] of J.lines.entries()) await go('c' + i, `<div id=c>${br(c)}</div>`);
  for (const [i, t] of J.pins.entries()) await go('p' + i, `<span id=p>${br(t)}<i></i><u></u></span>`, '#p');
  await b.close();
})().catch(e => { console.error(String(e && e.stack || e)); process.exit(1) });
