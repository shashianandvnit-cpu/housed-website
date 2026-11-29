// First photo top at every phone width, before and after. Usage: node design/restyle-a/sweep.mjs <beforeDist> <afterDist>
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';
import { serve } from './gates_serve.mjs';

const [beforeDir, afterDir] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, timeout: 150000, protocolTimeout: 240000 });
const sites = [await serve(beforeDir), await serve(afterDir)];
// every page that has a photo in its main content
const PAGES = fs.readdirSync(afterDir).filter((f) => f.endsWith('.html') && /<main[\s\S]*<img /.test(fs.readFileSync(afterDir + '/' + f, 'utf8'))).map((f) => (f === 'index.html' ? '/' : '/' + f.slice(0, -5))).sort();
for (const p of PAGES) {
  const tops = [];
  for (const site of sites) {
    const page = await browser.newPage();
    await page.setViewport({ width: 320, height: 800, isMobile: true, hasTouch: true });
    await page.goto(site.url + p, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const t = {};
    for (let w = 320; w <= 430; w += 1) {
      await page.setViewport({ width: w, height: 800, isMobile: true, hasTouch: true });
      t[w] = await page.evaluate(() => Math.round((document.querySelector('.gallery') || document.querySelector('main img')).getBoundingClientRect().top + scrollY));
    }
    tops.push(t);
    await page.close();
  }
  const [b, a] = tops;
  const lower = Object.keys(a).filter((w) => a[w] - b[w] > 3);
  const diff = Object.keys(a).map((w) => a[w] - b[w]);
  console.log(p, '| widths', diff.length, '| change min', Math.min(...diff), 'max', Math.max(...diff), '| lower by more than 3 px at:', lower.map((w) => w + ':+' + (a[w] - b[w])).join(' ') || 'none');
}
await browser.close();
sites.forEach((s) => s.close());
