// Rendered bottom-bar check, 360 to 379 px one pixel at a time, with the web fonts and without them.
// 1. No label or icon in the three-button home bar reaches past its button (/, /contact, /faq, /404).
// 2. Every other page's bar keeps the button widths it has on the base build.
// Usage: node design/restyle-a/gates_bar.mjs <baseDist> <newDist>   (exit 1 on any failure)
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';
import { serve } from './gates_serve.mjs';

const HOME_BAR = ['/', '/contact', '/faq', '/404'];
const WIDTHS = Array.from({ length: 20 }, (_, i) => 360 + i);
const [baseDir, newDir] = process.argv.slice(2);
const pages = fs.readdirSync(newDir).filter((f) => f.endsWith('.html')).sort().map((f) => (f === 'index.html' ? '/' : `/${f.slice(0, -5)}`));
const sites = { base: await serve(baseDir), new: await serve(newDir) };
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, timeout: 150000, protocolTimeout: 240000 });

async function measure(site, path, webfonts) {
  const page = await browser.newPage();
  if (!webfonts) {
    await page.setRequestInterception(true);
    page.on('request', (r) => (r.url().endsWith('.woff2') ? r.abort() : r.continue()));
  }
  await page.setViewport({ width: 360, height: 640, isMobile: true, hasTouch: true });
  await page.goto(site.url + path, { waitUntil: 'load' });
  await page.reload({ waitUntil: 'load' }); // the body font is font-display: optional, so the second load has it
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(() => [...document.fonts].some((f) => f.family.includes('Hanken Grotesk') && f.status === 'loaded'));
  if (loaded !== webfonts) throw new Error(`${path}: expected web fonts ${webfonts ? 'loaded' : 'blocked'}`);
  const out = {};
  for (const w of WIDTHS) {
    await page.setViewport({ width: w, height: 640, isMobile: true, hasTouch: true });
    out[w] = await page.evaluate(() => [...document.querySelectorAll('.cta-bar a')].filter((a) => a.getClientRects().length).map((a) => {
      const box = a.getBoundingClientRect();
      const walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
      const rects = [...a.querySelectorAll('svg')].map((s) => s.getBoundingClientRect());
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        rects.push(...range.getClientRects());
      }
      const past = Math.max(a.scrollWidth - a.clientWidth - 1, ...rects.filter((r) => r.width).flatMap((r) => [box.left + 0.5 - r.left, r.right - box.right + 0.5]));
      return { label: a.innerText.trim(), width: Math.round(box.width * 10) / 10, past: past > 0 };
    }));
  }
  await page.close();
  return out;
}

const fails = [];
let homeViews = 0, otherViews = 0;
for (const webfonts of [true, false]) {
  const state = webfonts ? 'web fonts' : 'fonts blocked';
  for (const path of pages) {
    const now = await measure(sites.new, path, webfonts);
    if (HOME_BAR.includes(path)) {
      for (const w of WIDTHS) {
        homeViews += 1;
        if (now[w].length !== 3) fails.push(`${path}@${w} (${state}): ${now[w].length} buttons in the home bar, expected 3`);
        for (const b of now[w].filter((x) => x.past)) fails.push(`${path}@${w} (${state}): "${b.label}" reaches past its button`);
      }
    } else {
      const base = await measure(sites.base, path, webfonts);
      for (const w of WIDTHS) {
        otherViews += 1;
        const a = base[w].map((b) => b.width).join(' '), z = now[w].map((b) => b.width).join(' ');
        if (a !== z) fails.push(`${path}@${w} (${state}): bar widths changed, ${a} -> ${z}`);
      }
    }
  }
}
await browser.close();
Object.values(sites).forEach((s) => s.close());
console.log(`bar check: ${pages.length} pages | home-bar views ${homeViews} | other views compared with base ${otherViews} | failures ${fails.length}`);
for (const f of fails.slice(0, 12)) console.log(`  ${f}`);
if (fails.length > 12) console.log(`  ... and ${fails.length - 12} more`);
process.exit(fails.length ? 1 : 0);
