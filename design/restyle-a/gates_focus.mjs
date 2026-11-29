// Keyboard focus ring against the surface around it (3:1 needed): every page, and inside the photo viewer.
// Usage: node design/restyle-a/gates_focus.mjs <dist>
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';
import { serve } from './gates_serve.mjs';

const dir = process.argv[2];
const pages = fs.readdirSync(dir).filter((f) => f.endsWith('.html')).map((f) => (f === 'index.html' ? '/' : '/' + f.slice(0, -5))).sort();
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, timeout: 150000, protocolTimeout: 240000 });
const site = await serve(dir);
const found = new Map();
let checked = 0;

const ring = () => {
  const el = document.activeElement;
  if (!el || el === document.body || !el.getClientRects().length) return null;
  const c = getComputedStyle(el);
  if (c.outlineStyle === 'none' || parseFloat(c.outlineWidth) === 0) return null;
  const rgb = (s) => s.match(/[\d.]+/g).map(Number);
  const lum = (x) => x.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
  // the ring sits outside the element, so the surface is the first opaque background above it
  let bg = null;
  for (let e = el.parentElement; e && !bg; e = e.parentElement) { const k = rgb(getComputedStyle(e).backgroundColor); if (k[3] === undefined || k[3] > 0.9) bg = k; }
  const [a, b] = [lum(rgb(c.outlineColor)), lum(bg || [255, 255, 255])].sort((x, y) => y - x);
  const box = el.closest('.foot, .photo-viewer, .dark, .cta-bar, .menu, header, main');
  return { ratio: (a + 0.05) / (b + 0.05), where: box ? String(box.className || box.tagName).split(' ')[0] : 'body', what: el.tagName.toLowerCase() + '.' + el.className };
};

const tabThrough = async (page, label, max) => {
  for (let i = 0; i < max; i += 1) {
    await page.keyboard.press('Tab');
    const r = await page.evaluate(ring);
    if (!r) continue;
    checked += 1;
    if (r.ratio < 3) { const k = r.where + ' ' + r.what + ' ' + r.ratio.toFixed(2); if (!found.has(k)) found.set(k, new Set()); found.get(k).add(label); }
  }
};

let viewers = 0;
for (const p of pages) for (const w of [390, 1280]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: 900 });
  await page.setRequestInterception(true);
  page.on('request', (r) => (r.url().startsWith(site.url) || r.url().startsWith('data:') ? r.continue() : r.abort()));
  await page.goto(site.url + p, { waitUntil: 'load' });
  await tabThrough(page, p + '@' + w, 140);
  const opened = await page.evaluate(() => {
    const v = document.querySelector('dialog.photo-viewer');
    if (!v) return false;
    v.showModal();
    return true;
  });
  if (opened) { viewers += 1; await tabThrough(page, p + '@' + w + ' viewer', 8); }
  await page.close();
}
await browser.close();
site.close();
console.log('pages', pages.length, '| widths 390, 1280 | viewers opened', viewers, '| rings checked', checked, '| distinct faint rings', found.size);
for (const [k, v] of found) console.log(k, '|', v.size, 'views, e.g.', [...v].slice(0, 3).join(' '));
