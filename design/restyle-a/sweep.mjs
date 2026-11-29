// Property photo top at every phone width, before and after. Usage: node design/restyle-a/sweep.mjs <beforeDist> <afterDist>
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';
import { serve } from './gates_serve.mjs';

const [beforeDir, afterDir] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, timeout: 150000, protocolTimeout: 240000 });
const sites = [await serve(beforeDir), await serve(afterDir)];
// every page that has a property photo (a map is not one)
const PAGES = fs.readdirSync(afterDir).filter((f) => f.endsWith('.html') && /class="(gallery|hero-photo|pcards)/.test(fs.readFileSync(afterDir + '/' + f, 'utf8'))).map((f) => (f === 'index.html' ? '/' : '/' + f.slice(0, -5))).sort();
// portrait: every width; landscape phones and the small tablet: the common widths; desktop reported apart (1024 up)
const WIDTHS = [...Array.from({ length: 111 }, (_, i) => 320 + i), 568, 640, 667, 700, 736, 740, 768, 812, 844, 896, 915, 926, 932, 1024, 1280, 1440];
for (const p of PAGES) {
  const tops = [];
  for (const site of sites) {
    const page = await browser.newPage();
    await page.setViewport({ width: 320, height: 800, isMobile: true, hasTouch: true });
    await page.goto(site.url + p, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const t = {};
    for (const w of WIDTHS) {
      await page.setViewport({ width: w, height: 800, isMobile: true, hasTouch: true });
      t[w] = await page.evaluate(() => Math.round([...document.querySelectorAll('.gallery, .hero-photo, .pcard img')].find((e) => e.getClientRects().length).getBoundingClientRect().top + scrollY));
    }
    tops.push(t);
    await page.close();
  }
  const [b, a] = tops;
  const list = (keys) => keys.filter((w) => a[w] - b[w] > 3).map((w) => w + ':+' + (a[w] - b[w])).join(' ') || 'none';
  const phone = Object.keys(a).filter((w) => w < 1024), desk = Object.keys(a).filter((w) => w >= 1024);
  const diff = phone.map((w) => a[w] - b[w]);
  console.log(p, '| below 1024:', phone.length, 'widths, change', Math.min(...diff), 'to', Math.max(...diff), ', lower by more than 3 px:', list(phone), '| 1024+:', desk.map((w) => w + ':' + (a[w] - b[w])).join(' '));
}
await browser.close();
sites.forEach((s) => s.close());
