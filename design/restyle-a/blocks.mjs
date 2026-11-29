// Heights of the title-block parts above the photo, base vs new. Usage: node design/restyle-a/blocks.mjs <baseDist> <page> <width>...
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';
const [baseDist, slug, ...widths] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });
for (const [k, root] of [['base', path.resolve(baseDist)], ['new', path.resolve('dist')]]) {
  const s = http.createServer((req, res) => { let u = req.url.split('?')[0]; if (!path.extname(u)) u += '.html'; const f = path.join(root, path.normalize(u));
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.css') ? 'text/css' : 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  for (const w of widths) {
    const p = await browser.newPage(); await p.setViewport({ width: Number(w), height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await p.setRequestInterception(true); p.on('request', (r) => (r.url().startsWith('http://127.0.0.1') || r.url().startsWith('data:') ? r.continue() : r.abort()));
    await p.goto(`http://127.0.0.1:${s.address().port}/${slug}`, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
    console.log(k, w, await p.evaluate(() => [...document.querySelectorAll('.hd, .title h1, .title .rating, .title .lede, .title .answer, .title > p, .title .glance, .gallery')]
      .map((e) => { const r = e.getBoundingClientRect(); return `${(e.className || e.tagName).toString().split(' ')[0] || e.tagName}:${Math.round(r.top)}+${Math.round(r.height)}`; }).join('  ')));
    await p.close();
  }
  s.close();
}
await browser.close();
