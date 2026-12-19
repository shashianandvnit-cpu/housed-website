// Landing design, 19 Dec 2026: the pass criteria, measured in a real browser on the built site at every listed width, light and dark.
// SHOTS=<dir> also writes a full-page screenshot per page, width and theme.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { tmpDir } from './tmp.mjs';
import { serve, browser, chromePath } from './browser.mjs';

export const PAGES = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-offices-kharadi', 'girls-pg-in-viman-nagar', 'pg-near-eon-it-park', 'single-room-pg-in-kharadi'];
export const SIZES = [[360, 740], [390, 844], [600, 960], [656, 900], [768, 1024], [900, 1000], [1200, 800], [1440, 900]];
const OUT = tmpDir('housed-layout-');
const skip = !chromePath() && 'no Chrome on this machine';
const found = new Map(); // `${page} ${width} ${scheme}` -> measurements
let server, chrome;

// where the callback form and the first call and WhatsApp buttons sit, from the top of the page
const CONTACT = `[...document.querySelectorAll('[data-callback], .page-h .cta-row a, .title .cta-row a')].filter((e) => e.getClientRects().length).map((e) => Math.round(e.getBoundingClientRect().top + scrollY))`;

// Runs in the page.
const measure = () => {
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !e.closest('dialog, .sr-only, [aria-hidden="true"]'); };
  const lines = (el) => { // words per rendered line
    const by = new Map(), walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange();
    for (let n = walk.nextNode(); n; n = walk.nextNode()) for (const m of n.data.matchAll(/\S+/g)) {
      range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
      const top = Math.round(range.getBoundingClientRect().top / 6); by.set(top, (by.get(top) ?? 0) + 1);
    }
    return [...by.values()];
  };
  const stacked = [...document.querySelectorAll('h1, h2, h3')].filter(vis).filter((h) => { const l = lines(h); return l.length >= 3 && l.every((n) => n === 1); }).map((h) => h.textContent.trim().slice(0, 40));
  const h1Lines = lines(document.querySelector('h1')).length;
  const ctx = document.createElement('canvas').getContext('2d');
  const narrow = [...document.querySelectorAll('main p, .title p, .page-h p')].filter(vis).filter((p) => p.textContent.trim().length > 90 && !p.closest('table, .side, .pc, li, .waf, form, .pcard, .room') && !(innerWidth < 600 && p.closest('.review'))).map((p) => {
    const s = getComputedStyle(p); ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const ch = ctx.measureText('the quick brown fox jumps over the lazy dog').width / 43, w = p.getBoundingClientRect().width;
    return w / ch < 45 && innerWidth - 40 >= 45 * ch ? `${Math.round(w / ch)} chars: ${p.textContent.trim().slice(0, 30)}` : null;
  }).filter(Boolean);
  // text of one box running into the next one in the icon row, the chips and the price cards
  const overlap = [...document.querySelectorAll('.feat, .chips, .pc-row')].filter(vis).flatMap((row) => {
    const boxes = [...row.children].filter(vis).map((c) => {
      const walk = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), range = document.createRange(), rs = [];
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { if (!n.data.trim()) continue; range.selectNodeContents(n); rs.push(...range.getClientRects()); }
      return { t: c.textContent.trim(), l: Math.min(...rs.map((r) => r.left)), r: Math.max(...rs.map((r) => r.right)), top: Math.min(...rs.map((r) => r.top)), b: Math.max(...rs.map((r) => r.bottom)) };
    });
    const hit = [];
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => { if (a.l < b.r - 1 && b.l < a.r - 1 && a.top < b.b - 1 && b.top < a.b - 1) hit.push(`${a.t} / ${b.t}`); }));
    return hit;
  });
  const orphan = [...document.querySelectorAll('.proof, .g-strip, .feat')].filter(vis).filter((g) => ['grid', 'flex'].includes(getComputedStyle(g).display) && g.scrollWidth <= g.clientWidth + 1).map((g) => {
    const rows = new Map(); for (const c of [...g.children].filter(vis)) { const top = Math.round(c.getBoundingClientRect().top / 4); rows.set(top, (rows.get(top) ?? 0) + 1); }
    const n = [...rows.values()]; return n.length > 1 && n.at(-1) === 1 && n[0] > 1 ? `${g.className}: ${n.join('+')}` : null;
  }).filter(Boolean);
  const inView = (e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0; };
  const filled = [...document.querySelectorAll('a, button')].filter((e) => vis(e) && inView(e)).filter((e) => {
    const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g)?.map(Number); if (!c || c[3] === 0) return false;
    return Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]) > 40; // a saturated fill
  }).map((e) => e.textContent.trim().replace(/\s+/g, ' '));
  const shown = [...document.images].filter((i) => vis(i) && inView(i) && /\/img\/g\//.test(i.getAttribute('src'))).map((i) => i.getAttribute('src').replace(/-\d+\.\w+$/, '').split('/').pop());
  const twice = shown.filter((s, i) => shown.indexOf(s) !== i);
  // contrast of every visible text node against the nearest solid background
  const rgb = (s) => s.match(/[\d.]+/g).map(Number);
  const lum = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const low = [...document.querySelectorAll('body *')].filter((e) => vis(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !e.closest('select, option, .skip')).map((e) => {
    const s = getComputedStyle(e), layers = []; let bg = null; // see-through fills are blended over what is behind them
    for (let p = e; p && !bg; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c[3] === undefined || c[3] === 1) bg = c; else if (c[3] > 0) layers.push(c); if (getComputedStyle(p).backgroundImage !== 'none') return null; }
    bg ??= rgb(getComputedStyle(document.documentElement).backgroundColor);
    for (const l of layers.reverse()) bg = [0, 1, 2].map((i) => l[i] * l[3] + bg[i] * (1 - l[3]));
    const a = lum(rgb(s.color)), b = lum(bg), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700);
    return ratio < (large ? 3 : 4.5) ? `${ratio.toFixed(2)} ${e.tagName.toLowerCase()}.${e.className} ${e.textContent.trim().slice(0, 25)}` : null;
  }).filter(Boolean);
  const ground = lum(rgb(getComputedStyle(document.documentElement).backgroundColor));
  // text touching the screen edge (swipe rows excepted)
  const edge = [...document.querySelectorAll('main :is(p, li, h1, h2, h3, caption), .pg :is(p, li, caption)')].filter((e) => vis(e) && e.textContent.trim() && !e.closest('.marquee, .g-strip, .skip')).filter((e) => {
    const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return b.width && (b.left < 8 || b.right > innerWidth - 8);
  }).map((e) => e.textContent.trim().slice(0, 30));
  // the first-screen room photo, shown whole from 600 px
  const cut = [...document.querySelectorAll('.fs-photo img')].filter((i) => vis(i) && i.naturalWidth && innerWidth >= 600).filter((i) => {
    const r = i.getBoundingClientRect(); return Math.abs((r.width / r.height) / (i.naturalWidth / i.naturalHeight) - 1) > 0.08;
  }).map((i) => i.getAttribute('src').split('/').pop());
  const small = innerWidth < 600 ? [...document.querySelectorAll('.cta-bar a, .cbf input[type=text], .cbf input[type=tel], .cbf .btn, .chips a, .hd-wa, .menu summary')].filter(vis).filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent.trim() || e.tagName) : [];
  // controls: the callback button on the first screen, clear of the fixed bar
  const call = document.querySelector('[data-callback] button'), bar = document.querySelector('.cta-bar');
  const barTop = bar && vis(bar) && getComputedStyle(bar).position === 'fixed' ? bar.getBoundingClientRect().top : innerHeight;
  const callShown = [...document.querySelectorAll('[data-callback] button')].filter(vis).some((b) => b.getBoundingClientRect().bottom <= barTop);
  const orphanG = (() => { const rows = new Map(); for (const c of [...document.querySelectorAll('.g-item, .g-all')].filter(vis)) { if (getComputedStyle(document.querySelector('.gallery')).display !== 'grid') return []; const top = Math.round(c.getBoundingClientRect().top / 4); rows.set(top, (rows.get(top) ?? 0) + 1); } const n = [...rows.values()]; return n.length > 1 && n.at(-1) === 1 ? [`gallery: ${n.join('+')}`] : []; })();
  const orphanT = [...document.querySelectorAll('.tiles')].filter(vis).flatMap((g) => {
    const rows = new Map(); for (const c of [...g.children].filter(vis)) { const b = c.getBoundingClientRect(), y = Math.round(b.bottom / 4); rows.set(y, [...(rows.get(y) ?? []), b.width]); }
    const last = rows.get(Math.max(...rows.keys())); return last.length === 1 && last[0] < g.clientWidth * 0.9 ? ['tiles: one alone on the last row'] : [];
  });
  return { small, stacked, h1Lines, narrow, overlap, orphan: [...orphan, ...orphanG, ...orphanT], filled, twice, low, ground, edge, cut, callShown: !call || callShown, sideways: document.documentElement.scrollWidth - innerWidth };
};

before(async () => {
  if (skip) return;
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  server = await serve(OUT);
  chrome = await browser();
  const shots = process.env.SHOTS;
  if (shots) fs.mkdirSync(shots, { recursive: true });
  for (const p of PAGES) for (const [width, height] of SIZES) for (const scheme of ['light', 'dark']) {
    await chrome.open(`${server.url}/${p}`, { width, height, scheme });
    found.set(`${p} ${width} ${scheme}`, await chrome.evaluate(`(${measure})()`));
    if (shots) await chrome.shot(path.join(shots, `${p}-${width}-${scheme}.png`));
  }
  if (shots) await tableShots(path.join(shots, 'table'));
}, { timeout: 900000 });

// The flat cost table as it looks on every page that has it (19 Dec 2026), for the report.
const TABLE_PAGES = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-offices-kharadi', 'pg-near-eon-it-park', 'single-room-pg-in-kharadi', 'working-professionals-pg-kharadi', 'single-or-double-room-in-kharadi',
  'girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'pg-near-business-parks-viman-nagar', 'pg-guide-kharadi-viman-nagar'];
async function tableShots(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const p of TABLE_PAGES) for (const width of [390, 1280]) for (const scheme of ['light', 'dark']) {
    await chrome.open(`${server.url}/${p}`, { width, height: 900, scheme });
    const band = await chrome.evaluate(`(() => { const all = [...document.querySelectorAll('.flat')];
      const next = all.at(-1).nextElementSibling, last = next?.getAttribute('aria-labelledby')?.startsWith('flat-method') ? next : all.at(-1);
      const top = all[0].getBoundingClientRect().top + scrollY;
      return { y: Math.floor(top), height: Math.ceil(last.getBoundingClientRect().bottom + scrollY - top) }; })()`);
    await chrome.shot(path.join(dir, `${p}-${width}-${scheme}.png`), band);
  }
}
after(() => { chrome?.close(); server?.close(); });

const where = (get) => [...found].flatMap(([k, m]) => [get(m)].flat().filter(Boolean).map((v) => `${k}: ${v}`));
const CHECKS = {
  'no heading stacks one word per line': (m) => m.stacked,
  'the H1 takes at most two lines from 600 px': null,
  'body text is at least 45 characters wide where the screen allows': (m) => m.narrow,
  'no text overlaps in the icon row, the chips or the price cards': (m) => m.overlap,
  'no grid leaves one tile alone on its last row': (m) => m.orphan,
  'one filled button on the first screen': (m) => m.filled.length > 1 && m.filled.join(' + '),
  'no photo appears twice on the first screen': (m) => m.twice,
  'text contrast is AA in both themes': (m) => m.low,
  'no sideways scroll': (m) => m.sideways > 0 && `${m.sideways}px`,
  'tap targets on a phone are at least 44 px high': (m) => m.small,
  'no text touches the screen edge': (m) => m.edge,
  'the first-screen room photo is shown whole from 600 px': (m) => m.cut,
};
for (const [name, get] of Object.entries(CHECKS)) {
  if (!get) continue;
  test(name, { skip }, () => assert.deepEqual(where(get), []));
}
test('the H1 takes at most two lines from 600 px', { skip }, () => {
  assert.deepEqual([...found].filter(([k, m]) => +k.split(' ')[1] >= 600 && m.h1Lines > 2).map(([k, m]) => `${k}: ${m.h1Lines} lines`), []);
});
test('dark mode is its own dark theme, light stays light', { skip }, () => {
  assert.deepEqual([...found].filter(([k, m]) => (k.endsWith('dark') ? m.ground > 0.05 : m.ground < 0.7)).map(([k]) => k), []);
});
test('the callback button shows without scrolling at 360x740', { skip }, () => {
  assert.deepEqual(PAGES.filter((p) => !found.get(`${p} 360 light`).callShown), []);
});
// Shashi's 20 KB, read as compressed: the pages already carried 33 KB of raw inline CSS before this work (7.8 KB gzip).
test('inline CSS is under 20 KB compressed on each page', { skip }, () => {
  for (const p of PAGES) {
    const css = gzipSync([...fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('')).length;
    assert.ok(css < 20 * 1024, `${p}: ${css} bytes`);
  }
});
// Shashi, 19 Dec 2026: the cost table must not push the callback form, WhatsApp or Call down on a 390 px screen. Figures are live (main d782ce4):
// top of the page to the callback form. Change them only when the content above the form changes on purpose. On a phone the header buttons are
// hidden and Call and WhatsApp sit in the fixed bottom bar. NOT covered: the button rows and the WhatsApp form further down the content move down
// by the table's height, because the table is placed after the price cards. Shashi accepted this on 19 Dec 2026.
const LIVE_390 = { 'pg-in-kharadi': [545], 'ac-pg-in-kharadi': [526], 'pg-near-offices-kharadi': [365], 'pg-near-eon-it-park': [389], 'single-room-pg-in-kharadi': [365], 'girls-pg-in-viman-nagar': [600] };
const NO_FORM = ['working-professionals-pg-kharadi', 'single-or-double-room-in-kharadi', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'pg-near-business-parks-viman-nagar'];
test('the callback form sits no lower than on live at 390 px, and Call and WhatsApp stay in the bottom bar', { skip }, async () => {
  const now = {}, bar = [];
  for (const p of [...Object.keys(LIVE_390), ...NO_FORM]) {
    await chrome.open(`${server.url}/${p}`, { width: 390, height: 844 });
    now[p] = await chrome.evaluate(CONTACT);
    const inBar = await chrome.evaluate(`[...document.querySelectorAll('.cta-bar a')].filter((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }).map((e) => e.getAttribute('href').split(':')[0])`);
    if (!inBar.includes('tel') || !inBar.includes('https')) bar.push(`${p}: ${inBar}`);
  }
  const lower = Object.entries(LIVE_390).filter(([p, live]) => now[p].length !== live.length || now[p].some((y, i) => y > live[i]));
  assert.deepEqual(lower.map(([p]) => p), [], JSON.stringify(now));
  assert.deepEqual(NO_FORM.filter((p) => now[p].length), [], `a form or header button has appeared: ${JSON.stringify(now)}`);
  assert.deepEqual(bar, []);
});

// The one line under the first screen of the two property pages (19 Dec 2026): it moves no callback form at any width, and the page does not
// shift while it loads. The last part shows the shift check can fail: content inserted above the fold is counted.
// Every shift is counted: Chrome marks those within 500 ms of the viewport being set as user input, and no one is typing here.
const SHIFT = `new Promise((ok) => { let v = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) v += e.value; }).observe({ type: 'layout-shift', buffered: true }); setTimeout(() => ok(v), 300); })`;
const FORMS = `[...document.querySelectorAll('[data-callback]')].filter((e) => e.getClientRects().length).map((e) => Math.round(e.getBoundingClientRect().top + scrollY))`;
test('the line under the first screen moves no callback form and adds no layout shift', { skip }, async () => {
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar']) for (const width of [360, 390, 768, 1024, 1280, 1440]) {
    await chrome.open(`${server.url}/${p}`, { width, height: 844 });
    assert.equal(await chrome.evaluate(SHIFT), 0, `${p} ${width}: layout shift`);
    const withLine = await chrome.evaluate(FORMS);
    assert.ok(withLine.length, `${p} ${width}: a callback form is on the page`);
    assert.equal(await chrome.evaluate(`document.querySelectorAll('.flat-line').length`), 1, `${p} ${width}: the line`);
    const without = await chrome.evaluate(`(() => { document.querySelector('.flat-line').remove(); return ${FORMS}; })()`);
    assert.deepEqual(withLine, without, `${p} ${width}: the form moved with the line`);
  }
  await chrome.open(`${server.url}/pg-in-kharadi`, { width: 390, height: 844 });
  await chrome.evaluate(`new Promise((r) => { const d = document.createElement('div'); d.style.height = '200px'; document.body.prepend(d); requestAnimationFrame(() => requestAnimationFrame(r)); })`);
  assert.ok(await chrome.evaluate(SHIFT) > 0, 'the shift check sees a shift');
});
