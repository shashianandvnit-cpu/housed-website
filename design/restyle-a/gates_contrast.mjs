// Contrast on every built page: axe color-contrast, and every link and button again in hover and focus.
// Usage: node design/restyle-a/gates_contrast.mjs <dist>
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';
import { serve } from './gates_serve.mjs';

const dir = process.argv[2];
const AXE = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const pages = fs.readdirSync(dir).filter((f) => f.endsWith('.html')).map((f) => (f === 'index.html' ? '/' : '/' + f.slice(0, -5))).sort();
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, timeout: 150000, protocolTimeout: 240000 });
const site = await serve(dir);
const found = new Map();
let checked = 0;
let textChecks = 0;
const note = (key, where) => { if (!found.has(key)) found.set(key, []); found.get(key).push(where); };

const axeContrast = async () => (await axe.run(document, { runOnly: ['color-contrast'] })).violations.flatMap((v) => v.nodes.map((n) => {
  const m = n.any[0]?.message.match(/contrast of ([\d.]+) \(foreground color: (#\w+), background color: (#\w+)/);
  return n.target.join(' ') + ' :: ' + (m ? m.slice(1).join(' ') : '');
}));

// text colour against the first opaque background behind the control; image backgrounds are left to axe
const ratioOf = (el) => {
  const rgb = (s) => s.match(/[\d.]+/g).map(Number);
  const lum = (c) => c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
  let bg = null;
  for (let e = el; e && !bg; e = e.parentElement) {
    if (getComputedStyle(e).backgroundImage !== 'none') return null;
    const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] === undefined || c[3] > 0.9) bg = c;
  }
  const fg = rgb(getComputedStyle(el).color);
  const [a, b] = [lum(fg), lum(bg || [255, 255, 255])].sort((x, y) => y - x);
  return { ratio: (a + 0.05) / (b + 0.05), fg: fg.slice(0, 3).join(), bg: (bg || []).slice(0, 3).join(), cls: el.tagName.toLowerCase() + '.' + el.className, text: el.innerText.trim().slice(0, 30) };
};

for (const p of pages) for (const w of [390, 768, 1440]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: 900 });
  await page.setBypassCSP(true);
  await page.setRequestInterception(true);
  page.on('request', (r) => (r.url().startsWith(site.url) || r.url().startsWith('data:') ? r.continue() : r.abort()));
  await page.goto(site.url + p, { waitUntil: 'load' });
  await page.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  await page.addScriptTag({ content: AXE });
  for (const b of await page.evaluate(axeContrast)) note('rest ' + b, p + '@' + w);
  // every element with its own text, against its ancestors' background (3:1 for large text)
  for (const el of await page.$$('body *')) {
    const info = await el.evaluate((e) => {
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!own || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden' || /^(SCRIPT|STYLE|OPTION)$/.test(e.tagName)) return null;
      const c = getComputedStyle(e), s = parseFloat(c.fontSize);
      return { large: s >= 24 || (s >= 18.66 && Number(c.fontWeight) >= 700) };
    });
    if (!info) continue;
    const r = await el.evaluate(ratioOf);
    textChecks += 1;
    if (r && r.ratio < (info.large ? 3 : 4.5)) note('text ' + r.cls + ' "' + r.text + '" :: ' + r.ratio.toFixed(2) + ' fg ' + r.fg + ' bg ' + r.bg, p + '@' + w);
  }
  for (const h of await page.$$('a[href], button, summary')) {
    const visible = await h.evaluate((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && e.innerText.trim().length > 0);
    if (!visible) continue;
    for (const state of ['hover', 'focus']) {
      try { if (state === 'hover') await h.hover(); else await h.evaluate((e) => e.focus({ focusVisible: true })); } catch { continue; }
      const r = await h.evaluate(ratioOf);
      checked += 1;
      if (r && r.ratio < 4.5) note(state + ' ' + r.cls + ' "' + r.text + '" :: ' + r.ratio.toFixed(2) + ' fg ' + r.fg + ' bg ' + r.bg, p + '@' + w);
    }
    await page.mouse.move(0, 0);
  }
  await page.close();
}
await browser.close();
site.close();
console.log('pages', pages.length, '| views', pages.length * 3, '| text checks', textChecks, '| hover/focus checks', checked, '| distinct findings', found.size);
for (const [k, v] of found) console.log(k, '|', v.length, 'views, e.g.', v.slice(0, 3).join(' '));
