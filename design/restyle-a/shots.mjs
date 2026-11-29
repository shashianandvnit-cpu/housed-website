// Phase 1 shortlist: dist/ + one theme's override stylesheet, served locally, screenshot at 390 and 1440. Usage: node design/restyle-a/shots.mjs <outDir>
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname), OUT = path.resolve(process.argv[2]);
const meta = JSON.parse(fs.readFileSync(path.join(HERE, 'themes.json'), 'utf8'));
const THEMES = ['current', ...Object.keys(meta)];
const PAGES = { home: '/', kharadi: '/pg-in-kharadi' };
const VIEWS = { 390: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 1440: { width: 1440, height: 900, deviceScaleFactor: 1 } };
const TYPE = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', woff2: 'font/woff2', avif: 'image/avif', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', ico: 'image/x-icon', json: 'application/json', svg: 'image/svg+xml' };

for (const t of THEMES) {
  const dir = path.join(OUT, 'sites', t);
  fs.cpSync('dist', dir, { recursive: true });
  if (t === 'current') continue;
  fs.cpSync(path.join(HERE, 'fonts'), path.join(dir, 'fonts', 'restyle'), { recursive: true });
  fs.copyFileSync(path.join(HERE, 'themes', `${t}.css`), path.join(dir, 'restyle.css'));
  const preload = meta[t].preload.map((f) => `<link rel="preload" href="/fonts/restyle/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('');
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.html'))) {
    const p = path.join(dir, f);
    const html = fs.readFileSync(p, 'utf8').replace(/<link rel="preload" href="\/fonts\/(manrope|newsreader-400)\.woff2"[^>]*>/g, '')
      .replace('</head>', `${preload}<link rel="stylesheet" href="/restyle.css"></head>`);
    fs.writeFileSync(p, html);
  }
}

let root = '';
const server = http.createServer((req, res) => {
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/') u = '/index.html'; else if (!path.extname(u)) u += '.html';
  const f = path.join(root, path.normalize(u));
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPE[path.extname(f).slice(1)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });
const probe = [];
fs.mkdirSync(path.join(OUT, 'png'), { recursive: true });
for (const t of THEMES) {
  root = path.join(OUT, 'sites', t);
  for (const [name, url] of Object.entries(PAGES)) for (const [w, vp] of Object.entries(VIEWS)) {
    const page = await browser.newPage();
    await page.setViewport(vp);
    // No request leaves the machine: maps embeds and analytics are refused.
    await page.setRequestInterception(true);
    const outside = [], fonts = new Set();
    page.on('request', (r) => (r.url().endsWith('.woff2') && fonts.add(new URL(r.url()).pathname), r.url().startsWith(base) || r.url().startsWith('data:') ? r.continue() : (outside.push(new URL(r.url()).host), r.abort())));
    await page.goto(base + url, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(() => {
      const seen = (el) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && s.visibility !== 'hidden' && r.top >= 0 && r.bottom <= innerHeight; };
      const photo = document.querySelector('.gallery, .hero-photo, .pcard img');
      return { cta: [...document.querySelectorAll('a[href*="wa.me"], a[href^="tel:"]')].filter(seen).length, sideways: document.documentElement.scrollWidth - innerWidth,
        photoTop: photo ? Math.round(photo.getBoundingClientRect().top) : null, h1Font: getComputedStyle(document.querySelector('h1')).fontFamily.split(',')[0] };
    });
    const first = [...fonts];
    await page.screenshot({ path: path.join(OUT, 'png', `${t}-${name}-${w}.png`) });
    const height = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), w === '390' ? 5200 : 4200);
    await page.setViewport({ ...vp, height, deviceScaleFactor: 1 });
    await new Promise((ok) => setTimeout(ok, 700));
    await page.screenshot({ path: path.join(OUT, 'png', `${t}-${name}-${w}-long.png`) });
    probe.push({ fontFiles: first.length, fontBytes: first.reduce((n, f) => n + fs.statSync(path.join(root, f)).size, 0), theme: t, page: name, width: Number(w), ...m, blockedHosts: [...new Set(outside)] });
    await page.close();
  }
}
await browser.close(); server.close();
fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify({ at: new Date().toISOString(), probe }, null, 1));
console.table(probe.map((p) => ({ ...p, blockedHosts: p.blockedHosts.join(' ') })));
