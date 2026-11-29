// Before and after sheet (HTML, self-contained, plus PDF). Usage: node design/restyle-a/ba_sheet.mjs <verifyOutDir> <outBase>
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import sharp from 'sharp';
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';

const IN = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]);
const v = JSON.parse(fs.readFileSync(path.join(IN, 'verify.json'), 'utf8'));
const head = execSync('git rev-parse HEAD').toString().trim();
const ist = (d) => new Date(d).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' IST';
const PAGES = [['index', '/'], ['pg-in-kharadi', '/pg-in-kharadi'], ['girls-pg-in-viman-nagar', '/girls-pg-in-viman-nagar']];
const COL = 700, SLICE = 1250;
// A long launch timeout: the first Chrome start on the mini can take more than 30 seconds (30 Nov).
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, timeout: 150000, protocolTimeout: 240000 });
const img = async (buf) => `data:image/jpeg;base64,${(await sharp(buf).jpeg({ quality: 82 }).toBuffer()).toString('base64')}`;
const file = (k, p, w, long) => path.join(IN, 'png', `${k}-${p}-${w}${long ? '-long' : ''}.png`);
const sized = async (f, w) => { const b = await sharp(f).resize({ width: w === 390 ? 390 : COL }).png().toBuffer(); return { b, ...(await sharp(b).metadata()) }; };
const pair = (a, b) => `<div class="pair"><figure><figcaption>Before (live today)</figcaption><img src="${a}"></figure><figure><figcaption>After (Garden)</figcaption><img src="${b}"></figure></div>`;

const top = (p, w) => { const f = (k) => v.rows.find((r) => r.site === k && r.page === p && r.width === w); return `property photo top: ${f('base').photoTop} px before, ${f('new').photoTop} px after`; };
const photoRows = v.rows.filter((r) => r.site === 'new' && r.page !== 'index' && PAGES.some(([p]) => p === r.page)).map((r) => { const b = v.rows.find((x) => x.site === 'base' && x.page === r.page && x.width === r.width); return `<tr><td>/${r.page}</td><td>${r.width}</td><td>${b.photoTop}</td><td>${r.photoTop}</td><td>${r.photoTop - b.photoTop > 0 ? '+' : ''}${r.photoTop - b.photoTop}</td></tr>`; }).join('');

const notes = `<section class="notes"><h1>Housed restyle, Phase 2: Garden, before and after</h1>
<p>Branch design-restyle-a-30nov, head ${head}. Before = a local build of 2b73c3a (live today). After = a local build of the branch. Nothing is merged, deployed or uploaded.</p>
<p><b>Observer:</b> Claude Code (Sonnet 5.5) on the mini. <b>Method:</b> both builds served from 127.0.0.1, Chrome for Testing through puppeteer-core, outside requests blocked (design/restyle-a/verify.mjs, muted.mjs; npm test). <b>Time:</b> ${ist(v.at)}.</p>
<h2>What was checked</h2><ul>
<li>${v.pages} pages: HTML differing beyond style blocks, stylesheet links, font preloads and theme colour: ${v.changedHtml.join(', ') || 'none'}.</li>
<li>46 views: WhatsApp or Call in the first screen on all; none has fewer first-screen buttons than before; no sideways scroll.</li>
<li>Font bytes per page: 33,900 before, 30,512 after. No new outside host.</li>
<li>Muted text: 7.12:1 at the lowest (237 occurrences, all pages at 390 and 1440).</li>
<li>npm test: 626 of 626 pass. This includes the dist guard.</li>
<li>Not done yet (Phase 3): Lighthouse and LCP, sloplint, independent review.</li></ul>
<h2>Property photo, top edge in px</h2>
<p>"Within 3 px of today on phones" is read as: never more than 3 px lower. No phone view is lower. Several are higher, by 3 to 50 px; no spacing was added to force them back. If you want them level with today, say so.</p>
<table><tr><th>Page</th><th>Width</th><th>Before</th><th>After</th><th>Change</th></tr>${photoRows}</table>
<h2>Choices to look at</h2><ul>
<li>The dark title band is now a light sand panel, as in the preview you picked.</li>
<li>Hanken Grotesk has no rupee sign. In body text the ₹ comes from the phone's own font; headings and large prices use Vollkorn, which has it.</li>
<li>Below 375 px wide the property title is 2rem so it stays on two lines. This was not in the preview.</li>
<li>Small headings (h3) use Vollkorn; the photo gallery keeps its 22 px corners.</li>
<li>The old font files (Manrope, Newsreader) are removed on this branch.</li></ul>
<h2>Fonts and licence</h2>
<table><tr><th>Font</th><th>Source</th><th>Licence</th><th>File</th></tr>
<tr><td>Vollkorn 600 (headings, prices)</td><td>github.com/google/fonts, ofl/vollkorn</td><td>SIL OFL 1.1, © 2017 The Vollkorn Project Authors</td><td>16,728 bytes</td></tr>
<tr><td>Hanken Grotesk 400 to 700 (text)</td><td>github.com/google/fonts, ofl/hankengrotesk</td><td>SIL OFL 1.1, © 2021 The Hanken Grotesk Project Authors</td><td>13,784 bytes</td></tr></table>
<p>Both licence texts are in public/fonts. No Fontshare font is used.</p>
<h2>Tests changed (2)</h2><ul>
<li>test/site-wiring.test.mjs: it named the old font files. It now names the two new files and their licence files, with the size limits (Vollkorn under 20,000 bytes, total under 34,000).</li>
<li>test/design29-02.test.mjs: it pinned the old white outline of the Call button on the former dark band. It now pins the text colour.</li></ul>
<p>No test that pins a fact or wording changed.</p>
<h2>Effort</h2><p>Phase 0 about 3 minutes, Phase 1 about 10 minutes, Phase 2 about 22 minutes of session time (30 Nov, 01:19 to 01:41 IST). Cost more than expected: the suite caught an old colour; a long title pushed the photo down at 360; the screenshot server first served the logo with the wrong type.</p></section>`;

let screen = '', print = '';
for (const [p, label] of PAGES) for (const w of [390, 1440]) {
  const h = `<h2>${label} at ${w} wide</h2><p>${top(p, w)}</p>`;
  const [fa, fb] = [await sized(file('base', p, w), w), await sized(file('new', p, w), w)];
  const [la, lb] = [await sized(file('base', p, w, true), w), await sized(file('new', p, w, true), w)];
  const first = pair(await img(fa.b), await img(fb.b));
  screen += `<section>${h}<h3>First screen</h3>${first}<h3>Whole page</h3>${pair(await img(la.b), await img(lb.b))}</section>`;
  print += `<section class="sheet">${h}<h3>First screen</h3>${first}</section>`;
  const n = Math.ceil(Math.max(la.height, lb.height) / SLICE);
  for (let i = 0; i < n; i += 1) {
    const cut = async (l) => { const y = i * SLICE; if (y >= l.height) return ''; return img(await sharp(l.b).extract({ left: 0, top: y, width: l.width, height: Math.min(SLICE, l.height - y) }).toBuffer()); };
    print += `<section class="sheet"><h2>${label} at ${w} wide, whole page, part ${i + 1} of ${n}</h2>${pair(await cut(la), await cut(lb))}</section>`;
  }
}
const css = `body{margin:0;font:15px/1.5 -apple-system,sans-serif;background:#fff;color:#111}section{padding:16px 20px}h1{font-size:24px;margin:0 0 8px}h2{font-size:18px;margin:0 0 4px}h3{font-size:15px}
.pair{display:flex;gap:24px;align-items:flex-start;justify-content:center}figure{margin:0;flex:0 1 auto;min-width:0}figcaption{font-weight:700;margin-bottom:6px}img{max-width:100%;border:1px solid #999;display:block}img[src=""]{display:none}
table{border-collapse:collapse;margin:6px 0 12px}td,th{border:1px solid #bbb;padding:3px 8px;text-align:left}.notes{max-width:900px}`;
const doc = (body, extra = '') => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Garden before and after</title><style>${css}${extra}</style><body>${body}</body></html>`;
fs.writeFileSync(`${OUT}.html`, doc(notes + screen));
const page = await browser.newPage();
await page.setContent(doc(notes + print, '@page{size:1460px 1400px;margin:0}.sheet{break-before:page}.notes{break-inside:auto}'), { waitUntil: 'load', timeout: 120000 });
await page.pdf({ path: `${OUT}.pdf`, preferCSSPageSize: true, printBackground: true, timeout: 240000 });
await browser.close();
console.log(head);
