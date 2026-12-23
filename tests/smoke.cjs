// K-TAROT 연기 시험(smoke test): 실제 브라우저로 랜딩과 앱 화면을 모두 열어 보고
// 자바스크립트 오류, 보안 정책(CSP) 위반, 빈 화면이 하나라도 있으면 실패해요.
//   node tests/smoke.cjs          (playwright 가 설치돼 있어야 해요)
// vercel.json 의 보안 헤더를 그대로 붙여서 실제 배포와 같은 조건으로 돌려요. 서버(Supabase)는 가짜로 막아요.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const SITE = path.join(ROOT, 'site');
const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const HEADERS = vercel.headers.find(g => g.source === '/(.*)').headers;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  let f = path.join(SITE, p);
  if (!f.startsWith(SITE)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';   // cleanUrls
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  const h = { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', Date: new Date().toUTCString() };
  for (const x of HEADERS) if (x.key !== 'Strict-Transport-Security') h[x.key] = x.value.replace('upgrade-insecure-requests', '');
  res.writeHead(200, h); fs.createReadStream(f).pipe(res);
});

const PAGES = ['/', '/privacy', '/terms'];
const SCREENS = ['App1C_Peek', 'App19_Login', 'App2_Destiny', 'App24_Onboarding', 'App3_Home', 'App8_Collection',
  'App32_FindNumber', 'App20_MyPage', 'App36_Help', 'App99_NotBuilt'];

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' });
  await ctx.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  // 카카오 SDK(카톡 공유)는 가짜로 대신해요 (시험 환경에서는 바깥 서버에 못 나가요)
  await ctx.route(/kakaocdn\.net/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: 'window.Kakao={isInitialized:function(){return true},init:function(){},Share:{sendDefault:function(){}}};' }));
  await ctx.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + (e.blockedURI || e.sample || '')), true);
  });
  const fails = [];
  const page = await ctx.newPage();
  let errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.push(String(e).slice(0, 200)));

  async function visit(label, url, check) {
    errs = [];
    await page.goto(base + url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    const csp = await page.evaluate(() => window.__csp);
    const msg = await check();
    const all = [...errs, ...csp.map(c => 'CSP: ' + c), ...(msg ? [msg] : [])];
    console.log((all.length ? '✗ ' : '✓ ') + label + (all.length ? '\n    ' + [...new Set(all)].join('\n    ') : ''));
    if (all.length) fails.push(label);
  }

  for (const p of PAGES) await visit('랜딩 ' + p, p, async () => (await page.textContent('body')).trim().length < 50 ? '내용이 비었어요' : null);

  // 앱: 동의·운명 카드가 있는 상태로 각 화면을 열어요
  await page.goto(base + '/app/', { waitUntil: 'networkidle' });
  await page.evaluate(() => { localStorage.setItem('kt.consent', '1'); localStorage.setItem('kt.destiny', '7'); });
  for (const s of SCREENS) {
    await visit('앱 ' + s, '/app/#/' + s, async () => {
      const n = await page.evaluate(() => document.querySelector('#kt-screen').innerText.trim().length);
      return n < 5 ? '화면이 비었어요' : null;
    });
  }
  await browser.close(); server.close();
  if (fails.length) { console.log(`\n연기 시험 실패 ${fails.length}건`); process.exit(1); }
  console.log('\n연기 시험 통과 ✓');
})().catch(e => { console.error(e); process.exit(1); });
