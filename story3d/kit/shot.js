// 장면을 사진으로 찍는다. 편 폴더 + 부품 폴더 + 작업 폴더를 한 화면처럼 보여 주는 작은 서버를 띄운다.
//   node shot.js --ep 편폴더 --work 작업폴더 --scene city --mode still --t 1,2.5 --out 폴더
//   node shot.js … --mode video --from 0 --to 240 --fps 24 --pr 1.5 --out 폴더
//   node shot.js … --mode cues            (모든 장면의 소리 시간표를 JSON 으로)
//   node shot.js … --mode thumb --spec thumb.json --out thumb.png
// 바깥 인터넷은 막는다(장면 코드는 봇이 쓴다). 편 폴더의 js 와 정해 둔 것만 내준다.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const KIT = __dirname, EP = path.resolve(A.ep), WORK = path.resolve(A.work), FONTS = path.resolve(KIT, '../../pipeline/motion/assets/fonts');
const NM = process.env.STORY_NODE_MODULES || path.join(KIT, 'node_modules');
// GitHub 기계는 한 장에 10초 넘게 걸리고, 토막마다 첫 장은 재질을 짓느라 그 세 배가 든다. 기본값 30초로는 1/2 아침에 두 편이 첫 장에서 죽었다
const WAIT = 240000;
const MT = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
function find(u) {
  const n = path.posix.normalize(decodeURIComponent(u.split('?')[0])).replace(/^\/+/, '');
  if (n.includes('..') || !MT[path.extname(n)]) return null;
  if (n.startsWith('fonts/')) return path.join(FONTS, n.slice(6));
  if (/^node_modules\/(three|topojson-client|world-atlas)\//.test(n)) return path.join(NM, n.slice(13));
  if (n.includes('/')) return null;
  if (n === 'timing.json') return path.join(WORK, n);
  if (/^s_[a-z0-9_]+\.js$/.test(n)) return path.join(EP, n);
  return path.join(KIT, n);
}
(async () => {
  const srv = http.createServer((q, r) => { const f = find(q.url); if (!f) { r.statusCode = 404; return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', MT[path.extname(f)]); r.end(d); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${srv.address().port}`;
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await br.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +(A.pr || 1) });
  await ctx.route('**/*', rt => rt.request().url().startsWith(base + '/') ? rt.continue() : rt.abort());
  let bad = 0; const err = m => { bad++; console.log('오류 ' + String(m).slice(0, 500)); };
  // 풀을 어디에 심을지 정하려면 카메라가 지나는 길을 먼저 알아야 한다. 본 화면에서 훑으면 뒤 시각의 상태가 남는 장면이 있어(되감기가 안 된다) 딴 창에서 한 번 훑고 온다
  const LOOK = process.env.STORY_LOOK !== '0' && A.mode !== 'cues';
  const open = async sc => { const p = await ctx.newPage(); p.setDefaultTimeout(WAIT); if (LOOK) { const q = await ctx.newPage(); q.setDefaultTimeout(WAIT); q.on('pageerror', e => err(e.stack || e.message)); await q.goto(`${base}/ep.html?s=${sc}&real=0`); await q.waitForFunction(() => window.ready, null, { timeout: WAIT }).catch(() => err('장면이 4분 안에 준비되지 않았다')); const cam = await q.evaluate(() => window.PATH()); await q.close(); await p.addInitScript(c => { window.CAM = c; }, cam); } p.on('pageerror', e => err(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error') err(m.text()); }); await p.goto(`${base}/ep.html?s=${sc}&pr=${A.pr || 1}${LOOK ? '' : '&real=0'}`); await p.waitForFunction(() => window.ready, null, { timeout: WAIT }).catch(() => err('장면이 4분 안에 준비되지 않았다')); return p; };
  try {
    if (A.mode === 'still') {
      const p = await open(A.scene); fs.mkdirSync(A.out, { recursive: true });
      for (const t of A.t.split(',')) { const s = Date.now(); await p.evaluate(t => window.draw(t), +t); await p.screenshot({ path: path.join(A.out, `${A.scene}_${(+t).toFixed(2).padStart(7, '0')}.jpg`), type: 'jpeg', quality: 88 }); for (const w of await p.evaluate(() => window.QA())) console.log(`겹침 ${t}초 ${w}`); console.log(`장 ${t} ${Date.now() - s}`); }
    } else if (A.mode === 'video') {
      const p = await open(A.scene); fs.mkdirSync(A.out, { recursive: true });
      for (let i = +A.from; i < +A.to; i++) { const f = path.join(A.out, String(i).padStart(5, '0') + '.jpg'); if (fs.existsSync(f)) continue; await p.evaluate(t => window.draw(t), i / +A.fps); await p.screenshot({ path: f + '.tmp', type: 'jpeg', quality: 93 }); fs.renameSync(f + '.tmp', f); if (bad) break; }
    } else if (A.mode === 'cues') {
      const o = {}; for (const e of JSON.parse(fs.readFileSync(path.join(WORK, 'timing.json')))) { if (A.only && A.only !== e.n) continue; const p = await open(e.n); o[e.n] = await p.evaluate(() => window.CUES()); await p.close(); } fs.writeFileSync(A.out, JSON.stringify(o));
    } else if (A.mode === 'thumb') {
      const S = JSON.parse(fs.readFileSync(A.spec)); const p = await open(S.scene);
      const cam = await p.evaluate(S => {
        window.draw(S.t); if (S.cam) { K.cam(S.cam.slice(0, 3), S.cam.slice(3, 6), S.cam[6] || 45); window.paint(); }
        for (const e of document.querySelectorAll('#hud,#cap,#note,#fade,#ask,#tbar,.lab')) e.style.display = 'none';
        const mk = (txt, top, size, col, max, st) => { const d = document.createElement('div'); d.textContent = txt; d.style.cssText = `position:absolute;left:44px;top:${top}px;font:800 ${size}px/1.02 P;letter-spacing:-.03em;color:${col};-webkit-text-stroke:${Math.round(size * .15)}px ${st};paint-order:stroke fill;white-space:nowrap`; document.body.appendChild(d); let s = size; while (d.offsetWidth > max && s > 60) { s -= 4; d.style.fontSize = s + 'px'; d.style.webkitTextStrokeWidth = Math.round(s * .15) + 'px'; } return top + d.offsetHeight; };
        const [c1, c2, st] = S.colors || ['#ffe100', '#ffffff', '#111a2e']; const y = mk(S.big, S.top || 30, 176, c1, S.max || 1190, st); mk(S.small, y + 10, 112, c2, S.max || 1190, st);
        return K.now.map(x => Math.round(x * 100) / 100);
      }, S); fs.writeFileSync(path.join(WORK, 'thumb_cam.json'), JSON.stringify(cam)); await p.screenshot(A.out.endsWith('.jpg') ? { path: A.out, type: 'jpeg', quality: 93 } : { path: A.out });
    } else err('모르는 mode ' + A.mode);
  } catch (e) { err(e.stack || e); }
  await br.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
