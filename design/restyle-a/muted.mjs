// Every rendered text in the muted colour, with the background behind it. Needs `npm run build` first.
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';

const ROOT = path.resolve('dist'), pages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
const TYPE = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', woff2: 'font/woff2', svg: 'image/svg+xml' };
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });
const page = await browser.newPage();
await page.setRequestInterception(true);
page.on('request', (r) => {
  const u = new URL(r.url()); if (u.protocol === 'data:') return r.continue(); if (u.host !== 'site.test') return r.abort();
  let p = u.pathname === '/' ? '/index.html' : u.pathname; if (!path.extname(p)) p += '.html';
  const f = path.join(ROOT, path.normalize(p));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.respond({ status: 404 });
  r.respond({ status: 200, contentType: TYPE[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
});
const worst = {};
for (const w of [390, 1440]) for (const p of pages) {
  await page.setViewport({ width: w, height: 900 });
  await page.goto(`http://site.test/${p === 'index' ? '' : p}`, { waitUntil: 'networkidle0' });
  const found = await page.evaluate(() => {
    const rgb = (s) => s.match(/[\d.]+/g).map(Number);
    const lum = ([r, g, b]) => [r, g, b].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] !== 0) return c.slice(0, 3); } return [255, 255, 255]; };
    const muted = [63, 78, 61].join();
    return [...document.querySelectorAll('body *')].filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && el.getClientRects().length && rgb(getComputedStyle(el).color).slice(0, 3).join() === muted)
      .map((el) => { const bg = bgOf(el), [a, b] = [lum([63, 78, 61]), lum(bg)].sort((x, y) => y - x); return { bg: bg.join(), ratio: +((a + 0.05) / (b + 0.05)).toFixed(2), where: `${el.tagName.toLowerCase()}.${el.className}` }; });
  });
  for (const f of found) { const k = f.bg; worst[k] ??= { ratio: f.ratio, count: 0, example: `${p}@${w} ${f.where}` }; worst[k].count += 1; }
}
await browser.close();
console.log(JSON.stringify(worst, null, 1));
