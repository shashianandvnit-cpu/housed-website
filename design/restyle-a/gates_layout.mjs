// Layout probe and axe, before and after. Usage: node design/restyle-a/gates_layout.mjs <beforeDist> <afterDist> <out.json>
// Nothing is clicked; outside requests are aborted.
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';
import { serve, PAGES } from './gates_serve.mjs';

const [beforeDir, afterDir, outFile] = process.argv.slice(2);
const AXE = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const VIEWS = { 320: 640, 360: 800, 390: 844, 412: 915, 414: 915, 768: 1024, 1024: 768, 1280: 800, 1440: 900 };
const AXE_AT = [390, 768, 1440];
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, timeout: 150000, protocolTimeout: 240000 });
const sites = { before: await serve(beforeDir), after: await serve(afterDir) };
const out = { started: new Date().toISOString(), browser: await browser.version(), views: [] };

const measure = () => {
  const vh = innerHeight, vw = document.documentElement.clientWidth;
  const shown = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const bar = document.querySelector('.cta-bar'); const barTop = bar && shown(bar) ? bar.getBoundingClientRect().top : vh;
  const contacts = [...document.querySelectorAll('a[href^="tel:"], a[href*="wa.me"]')].filter(shown).filter((a) => { const r = a.getBoundingClientRect(); return r.bottom > 0 && r.top < vh && (a.closest('.cta-bar') || r.bottom <= barTop + 1); }).length;
  const gal = [...document.querySelectorAll('.gallery, .hero-photo')].find(shown); const firstImg = [...document.querySelectorAll('main img')].find(shown);
  const links = [...document.querySelectorAll('.solo>a, .rating a, .btn, .cta-bar a')].filter(shown).map((a) => ({ t: a.innerText.trim().replace(/\s+/g, ' ').slice(0, 40), h: Math.round(a.getBoundingClientRect().height), clipped: a.scrollWidth > a.clientWidth + 1 }));
  const cpl = [...document.querySelectorAll('p, li')].filter(shown).filter((e) => e.innerText.trim().length > 120).map((e) => { const lines = Math.max(1, Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight))); return lines > 1 ? Math.round(e.innerText.trim().length / lines) : 0; });
  return { sideways: document.documentElement.scrollWidth - vw, docH: document.documentElement.scrollHeight, contacts, photoTop: gal ? Math.round(gal.getBoundingClientRect().top) : null, imgTop: firstImg ? Math.round(firstImg.getBoundingClientRect().top) : null, links, maxCpl: Math.max(0, ...cpl), body: parseFloat(getComputedStyle(document.body).fontSize) };
};
const footerEnd = () => {
  scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
  const bar = document.querySelector('.cta-bar'); if (!bar || !bar.getClientRects().length) return null;
  const items = [...document.querySelectorAll('footer a, footer p, footer div, footer span')].filter((e) => e.getClientRects().length && !e.children.length && e.innerText);
  return Math.round(bar.getBoundingClientRect().top - Math.max(...items.map((e) => e.getBoundingClientRect().bottom)));
};

for (const [state, site] of Object.entries(sites)) for (const p of PAGES) for (const [wStr, h] of Object.entries(VIEWS)) {
  const w = Number(wStr);
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, isMobile: w <= 414, hasTouch: w < 1024 });
  await page.setBypassCSP(true);
  await page.setRequestInterception(true);
  page.on('request', (r) => (r.url().startsWith(site.url) || r.url().startsWith('data:') ? r.continue() : r.abort()));
  await page.goto(site.url + p, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((ok) => setTimeout(ok, 400));
  const m = await page.evaluate(measure);
  if (AXE_AT.includes(w)) {
    // scroll through first so lazy images are in, then run the whole rule set
    const docH = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < docH + h; y += h / 2) { await page.evaluate((t) => scrollTo({ top: t, behavior: 'instant' }), y); await new Promise((ok) => setTimeout(ok, 30)); }
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await new Promise((ok) => setTimeout(ok, 300));
    await page.addScriptTag({ content: AXE });
    m.axe = await page.evaluate(async () => { const r = await axe.run(document, { resultTypes: ['violations', 'incomplete'] }); const flat = (list) => list.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => ({ target: n.target.join(' '), why: (n.any[0] || n.all[0] || n.none[0] || {}).message?.slice(0, 160) })) })); return { violations: flat(r.violations), incomplete: flat(r.incomplete.filter((v) => v.id === 'color-contrast')) }; });
  }
  m.footerGap = await page.evaluate(footerEnd);
  out.views.push({ state, page: p, width: w, height: h, ...m });
  await page.close();
}
await browser.close(); sites.before.close(); sites.after.close();
out.finished = new Date().toISOString();
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));

const after = out.views.filter((v) => v.state === 'after');
const was = (v) => out.views.find((x) => x.state === 'before' && x.page === v.page && x.width === v.width);
const at = (v) => `${v.page}@${v.width}`;
console.log('browser', out.browser, '| views per state', after.length);
console.log('sideways scroll:', after.filter((v) => v.sideways > 0).map((v) => `${at(v)}:${v.sideways}`).join(' ') || 'none');
console.log('no WhatsApp/Call in first screen:', after.filter((v) => !v.contacts).map(at).join(' ') || 'none');
console.log('fewer first-screen contacts than before:', after.filter((v) => v.contacts < was(v).contacts).map((v) => `${at(v)} ${was(v).contacts}->${v.contacts}`).join(' ') || 'none');
console.log('photo top (before>after):', after.filter((v) => v.photoTop !== null).map((v) => `${at(v)} ${was(v).photoTop}>${v.photoTop}`).join(' | '));
console.log('photo lower than before by more than 3 px:', after.filter((v) => v.photoTop !== null && v.photoTop - was(v).photoTop > 3).map((v) => `${at(v)} +${v.photoTop - was(v).photoTop}`).join(' ') || 'none');
console.log('photo below first screen (before / after):', after.filter((v) => v.photoTop !== null && (v.photoTop >= v.height || was(v).photoTop >= was(v).height)).map((v) => `${at(v)} ${was(v).photoTop >= v.height}/${v.photoTop >= v.height}`).join(' ') || 'none');
console.log('first image, / :', after.filter((v) => v.page === '/').map((v) => `@${v.width} ${was(v).imgTop}>${v.imgTop}`).join(' '));
const small = (v) => v.links.filter((l) => l.h < 44).length, clip = (v) => v.links.filter((l) => l.clipped).length;
console.log('more buttons/solo links under 44 px than before:', after.filter((v) => small(v) > small(was(v))).map((v) => `${at(v)} ${small(was(v))}->${small(v)} ${JSON.stringify(v.links.filter((l) => l.h < 44).slice(0, 3))}`).join(' ') || 'none');
console.log('clipped buttons:', after.filter((v) => clip(v) > 0).map((v) => `${at(v)} ${clip(v)} (before ${clip(was(v))}) ${v.links.filter((l) => l.clipped).map((l) => l.t).join(';')}`).join(' ') || 'none');
console.log('footer under the bar (gap<0):', after.filter((v) => v.footerGap !== null && v.footerGap < 0).map((v) => `${at(v)} ${v.footerGap} (before ${was(v).footerGap})`).join(' ') || 'none');
console.log('max chars per line, before/after by width:', [768, 1024, 1280, 1440].map((w) => `@${w} ${Math.max(...out.views.filter((v) => v.state === 'before' && v.width === w).map((v) => v.maxCpl))}/${Math.max(...after.filter((v) => v.width === w).map((v) => v.maxCpl))}`).join(' '));
console.log('body size before/after:', [...new Set(out.views.filter((v) => v.state === 'before').map((v) => v.body))].join(','), '/', [...new Set(after.map((v) => v.body))].join(','));
for (const kind of ['violations', 'incomplete']) for (const state of ['before', 'after']) {
  const c = {}; for (const v of out.views.filter((x) => x.state === state && x.axe)) for (const x of v.axe[kind]) { c[x.id] ??= { nodes: 0, eg: `${at(v)} ${x.nodes[0].target} ${x.nodes[0].why}` }; c[x.id].nodes += x.nodes.length; }
  console.log(`axe ${kind} ${state}:`, JSON.stringify(c));
}
