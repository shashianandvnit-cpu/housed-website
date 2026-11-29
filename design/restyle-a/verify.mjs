// Phase 2 check: the new build against a build of 2b73c3a. Usage: node design/restyle-a/verify.mjs <baseDist> <outDir>
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';

const BASE = path.resolve(process.argv[2]), NEW = path.resolve('dist'), OUT = path.resolve(process.argv[3]);
const pages = fs.readdirSync(NEW).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)).sort();
const TYPE = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', woff2: 'font/woff2', avif: 'image/avif', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', ico: 'image/x-icon', svg: 'image/svg+xml', json: 'application/json' };
// Everything that must not change: the page without style blocks, the theme colour and the font preloads.
const words = (h) => h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<link rel="stylesheet"[^>]*>/g, '').replace(/<meta name="theme-color"[^>]*>/, '').replace(/<link rel="preload" href="\/fonts\/[^>]*>/g, '').replace(/\/_astro\/[\w.-]+/g, '/_astro/x').replace(/ data-astro-[\w-]+(="[^"]*")?/g, '').replace(/>\s+</g, '><').trim();
const changedHtml = pages.filter((p) => words(fs.readFileSync(path.join(BASE, `${p}.html`), 'utf8')) !== words(fs.readFileSync(path.join(NEW, `${p}.html`), 'utf8')));

const serve = (root) => new Promise((ok) => { const s = http.createServer((req, res) => {
  let u = decodeURIComponent(req.url.split('?')[0]); if (u === '/') u = '/index.html'; else if (!path.extname(u)) u += '.html';
  const f = path.join(root, path.normalize(u));
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPE[path.extname(f).slice(1)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}); s.listen(0, '127.0.0.1', () => ok({ s, url: `http://127.0.0.1:${s.address().port}`, root })); });
const sites = { base: await serve(BASE), new: await serve(NEW) };
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, protocolTimeout: 120000 });
const SHOT = ['index', 'pg-in-kharadi', 'girls-pg-in-viman-nagar'], PROPERTY = SHOT.slice(1);
const VIEW = (w) => (w < 1024 ? { width: w, height: w === 360 ? 800 : w === 390 ? 844 : 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: w, height: 900, deviceScaleFactor: 1 });
const rows = [];
fs.mkdirSync(path.join(OUT, 'png'), { recursive: true });
for (const [k, site] of Object.entries(sites)) for (const p of pages) for (const w of PROPERTY.includes(p) ? [360, 390, 412, 414, 1440] : [390, 1440]) {
  const page = await browser.newPage();
  await page.setViewport(VIEW(w));
  await page.setRequestInterception(true);
  const outside = new Set(), fonts = new Set();
  page.on('request', (r) => { if (r.url().startsWith(site.url) || r.url().startsWith('data:')) { if (r.url().endsWith('.woff2')) fonts.add(new URL(r.url()).pathname); return r.continue(); } outside.add(new URL(r.url()).host); return r.abort(); });
  await page.goto(`${site.url}/${p === 'index' ? '' : p}`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  const m = await page.evaluate(() => {
    const seen = (el) => { const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.top >= 0 && r.bottom <= innerHeight) || getComputedStyle(el).visibility === 'hidden') return false;
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return el === hit || el.contains(hit); };
    const photo = document.querySelector('.gallery, .hero-photo, .pcard img');
    return { cta: [...document.querySelectorAll('a[href*="wa.me"], a[href^="tel:"]')].filter(seen).length, sideways: document.documentElement.scrollWidth - innerWidth, photoTop: photo ? Math.round(photo.getBoundingClientRect().top) : null };
  });
  rows.push({ site: k, page: p, width: w, ...m, fontFiles: fonts.size, fontBytes: [...fonts].reduce((n, f) => n + fs.statSync(path.join(site.root, f)).size, 0), outside: [...outside].sort() });
  if (SHOT.includes(p) && (w === 390 || w === 1440)) {
    await page.screenshot({ path: path.join(OUT, 'png', `${k}-${p}-${w}.png`) });
    const height = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), w === 390 ? 7000 : 5500);
    await page.setViewport({ ...VIEW(w), height, deviceScaleFactor: 1 });
    await new Promise((ok) => setTimeout(ok, 700));
    await page.screenshot({ path: path.join(OUT, 'png', `${k}-${p}-${w}-long.png`) });
  }
  await page.close();
}
await browser.close(); for (const s of Object.values(sites)) s.s.close();
fs.writeFileSync(path.join(OUT, 'verify.json'), JSON.stringify({ at: new Date().toISOString(), pages: pages.length, changedHtml, rows }, null, 1));

const get = (k, r) => rows.find((x) => x.site === k && x.page === r.page && x.width === r.width);
const now = rows.filter((r) => r.site === 'new');
console.log('pages', pages.length, '| views', now.length, '| html differing beyond styles/preloads/theme colour:', changedHtml.join(',') || 'none');
console.log('no first-screen WhatsApp/Call:', now.filter((r) => !r.cta).map((r) => `${r.page}@${r.width}(base ${get('base', r).cta})`).join(' ') || 'none');
console.log('fewer first-screen buttons than base:', now.filter((r) => r.cta < get('base', r).cta).map((r) => `${r.page}@${r.width} ${get('base', r).cta}->${r.cta}`).join(' ') || 'none');
console.log('sideways scroll:', now.filter((r) => r.sideways > 0).map((r) => `${r.page}@${r.width}:${r.sideways}`).join(' ') || 'none');
console.log('photo top base->new (property pages):'); for (const r of now.filter((x) => PROPERTY.includes(x.page))) console.log(`  ${r.page}@${r.width}: ${get('base', r).photoTop} -> ${r.photoTop} (${r.photoTop - get('base', r).photoTop >= 0 ? '+' : ''}${r.photoTop - get('base', r).photoTop})`);
console.log('home photo:', now.filter((r) => r.page === 'index').map((r) => `@${r.width} ${get('base', r).photoTop}->${r.photoTop}`).join(' '));
console.log('font bytes per page: base', [...new Set(rows.filter((r) => r.site === 'base').map((r) => r.fontBytes))].join('/'), '| new', [...new Set(now.map((r) => r.fontBytes))].join('/'));
console.log('outside hosts new but not base:', now.flatMap((r) => r.outside.filter((h) => !get('base', r).outside.includes(h))).join(' ') || 'none');
