// The 10 Oct 2026 fixes (WB4, WB6, WB7, WB8, WB10, WB12, WB14, WB17, DC15), checked on a real build of the site.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';

const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-build-'));
const PAGES = ['index', 'pg-in-kharadi', 'ac-pg-in-kharadi', 'girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-eon-it-park', 'pg-near-symbiosis-viman-nagar', 'faq', 'terms', 'rules', 'privacy', '404'];
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const text = (h) => decode(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
const title = (p) => decode(html[p].match(/<title>([^<]*)<\/title>/)[1]);
const desc = (p) => decode(html[p].match(/name="description" content="([^"]*)"/)[1]);
const h1 = (p) => text(html[p].match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]).trim();
const ld = (p) => [...html[p].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const waTexts = (p) => [...html[p].matchAll(/href="(https:\/\/wa\.me\/918000580800\?text=[^"]*)"/g)].map((m) => decodeURIComponent(new URL(decode(m[1])).searchParams.get('text')));

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of PAGES) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
});

test('every page title is at most 60 characters and every description at most 155 (WB4, WB7)', () => {
  for (const p of PAGES) {
    assert.ok(title(p).length <= 60, `${p} title is ${title(p).length}: ${title(p)}`);
    assert.ok(desc(p).length <= 155, `${p} description is ${desc(p).length}: ${desc(p)}`);
  }
});

test('each page keeps its primary keyword first in the title', () => {
  const lead = { index: 'Housed PG in Pune', 'pg-in-kharadi': 'PG in Kharadi', 'ac-pg-in-kharadi': 'AC PG in Kharadi', 'girls-pg-in-viman-nagar': 'Girls PG in Viman Nagar',
    'working-women-pg-viman-nagar': 'Working Women PG in Viman Nagar', 'pg-near-eon-it-park': 'PG near EON IT Park', 'pg-near-symbiosis-viman-nagar': 'Girls PG near Symbiosis', faq: 'FAQ', terms: 'Terms', rules: 'House rules', privacy: 'Privacy Policy' };
  for (const [p, k] of Object.entries(lead)) assert.ok(title(p).startsWith(k), `${p}: "${title(p)}" does not start with "${k}"`);
});

test('the three Goodluck pages say "pure veg" and "Jain" in the title and the description, "pure veg" in the H1 and "Jain" in the line directly under it (WB4, WB7, amendment b)', () => {
  for (const p of ['girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar']) {
    for (const [what, s] of [['title', title(p)], ['description', desc(p)]]) {
      assert.match(s, /pure veg/i, `${p} ${what}: ${s}`);
      assert.match(s, /Jain/, `${p} ${what}: ${s}`);
    }
    assert.match(h1(p), /pure veg/i, `${p} H1: ${h1(p)}`);
    assert.ok(!/Jain/.test(h1(p)), `${p}: Jain sits on the line under the H1 so the H1 fits 2 lines at 390 px: ${h1(p)}`);
    const under = html[p].match(/<\/h1>\s*<(?:p|div)[^>]*>([\s\S]*?)<\/(?:p|div)>/);
    assert.ok(under && /Jain/.test(text(under[1])), `${p}: the element directly after the H1 names Jain`);
  }
});

test('Kharadi pages may say "pure veg" in the description only, never in the title or the H1 (WB4)', () => {
  for (const p of ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park']) {
    assert.ok(!/pure veg|Jain/i.test(title(p)), `${p} title: ${title(p)}`);
    assert.ok(!/pure veg|Jain/i.test(h1(p)), `${p} H1: ${h1(p)}`);
  }
});

test('no page claims a Google Maps weekday 9 am source for the drive times, and the Kharadi card says "Approximate drive times by car." (amendment a)', () => {
  for (const p of PAGES) assert.ok(!/weekday 9 am|Google Maps at weekday/i.test(text(html[p])), `${p} still claims a Google Maps 9 am source`);
  for (const p of ['pg-in-kharadi', 'pg-near-eon-it-park']) assert.ok(text(html[p]).includes('Approximate drive times by car.'), `${p} commute card note`);
});

test('EON IT Park is 6 min everywhere it is stated with a time, and never 8 (DC15)', () => {
  for (const p of ['index', 'pg-in-kharadi', 'pg-near-eon-it-park', 'ac-pg-in-kharadi']) {
    const t = text(html[p]);
    assert.ok(/EON IT Park[^.]{0,60}\b6 min|\b6 min[^.]{0,30}EON IT Park|EON IT Park is 6 minutes/.test(t), `${p} states EON IT Park at 6 min`);
    assert.ok(!/EON IT Park[^.]{0,60}\b8 min|\b8 min[^.]{0,30}EON|EON IT Park is 8 minutes|EON IT Park about 2\.3 km \(8 min/.test(t), `${p} still says 8 min for EON`);
  }
  assert.ok(/<span class="t"><strong>6 min<\/strong> · 2\.3 km<\/span>/.test(html['pg-in-kharadi']), 'the card row reads 6 min · 2.3 km');
  assert.ok(!/<strong>8 min<\/strong>/.test(html['pg-in-kharadi']), 'no 8 min row on the card');
});

test('the pre-booking fee line is in the visible price strip of both property pages, with "non-refundable" (WB6)', () => {
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar']) {
    const strip = html[p].match(/<div class="terms">([\s\S]*?)<\/div>/)[1];
    assert.match(decode(strip.replace(/<[^>]+>/g, '')), /pre-booking fee, non-refundable, adjusted against rent/, p);
  }
});

test('no typed review counts: "50+" and "170+" instead of 55 and 171, ratings unchanged (WB8)', () => {
  const files = [...PAGES.map((p) => html[p]), fs.readFileSync(path.join(OUT, 'llms.txt'), 'utf8'), fs.readFileSync(path.join(OUT, 'ai/faq.json'), 'utf8')];
  for (const f of files) assert.ok(!/\b(55|171)\s+(Google\s+)?reviews?\b|from (55|171) reviews/.test(f), 'a typed review count is left');
  assert.match(text(html['pg-in-kharadi']), /4\.6 · 50\+ Google reviews/);
  assert.match(text(html['girls-pg-in-viman-nagar']), /4\.6 · 170\+ Google reviews/);
  assert.match(text(html['index']), /Rated 4\.6 on Google from 50\+ reviews/);
  assert.match(text(html['faq']), /rated 4\.6 on Google, from 170\+ reviews/);
});

test('the two main property pages name the property, by their H1 name, in every WhatsApp prefill (WB10)', () => {
  const k = waTexts('pg-in-kharadi'), g = waTexts('girls-pg-in-viman-nagar');
  assert.ok(k.length >= 4 && g.length >= 4);
  for (const t of k) assert.match(t, /^Hi Housed Infinity, I am enquiring about PG in Kharadi near EON IT Park$/);
  for (const t of g) assert.match(t, /^Hi Housed Goodluck, I am enquiring about PG in Viman Nagar for Women$/);
  assert.match(h1('pg-in-kharadi'), /^PG in Kharadi near EON IT Park/);
  assert.match(h1('girls-pg-in-viman-nagar'), /^PG in Viman Nagar for Women/);
});

test('the "Ref G-" append still works on the new prefill, with gclid-ref.js untouched (WB10)', () => {
  const code = fs.readFileSync('src/scripts/gclid-ref.js', 'utf8');
  assert.match(code, /'Ref G-' \+ ref/);
  for (const href of waTexts('pg-in-kharadi').map((t) => `https://wa.me/918000580800?text=${encodeURIComponent(t)}`).slice(0, 1)) {
    const link = { href, getAttribute: () => null, setAttribute() {}, _h: href };
    Object.defineProperty(link, 'href', { get() { return this._h; }, set(v) { this._h = v; } });
    const store = new Map();
    const sandbox = {
      window: { localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) } },
      location: { search: '?gclid=FIX10OCT26' }, URLSearchParams, URL, Math, Date, encodeURIComponent,
      document: { readyState: 'complete', addEventListener() {}, querySelectorAll: (sel) => (sel.includes('wa.me') ? [link] : []) },
    };
    vm.runInNewContext(code, sandbox);
    const t = new URL(link.href).searchParams.get('text');
    assert.match(t, /^Hi Housed Infinity, I am enquiring about PG in Kharadi near EON IT Park Ref G-[A-Z0-9]{6}$/);
  }
});

test('one phone format in all JSON-LD: +918000580800 (WB12)', () => {
  for (const p of PAGES) for (const b of ld(p)) for (const m of JSON.stringify(b).matchAll(/"(?:telephone|phone)":"([^"]+)"/g)) assert.equal(m[1], '+918000580800', `${p}: ${m[1]}`);
});

test('no BreadcrumbList is emitted: the pages have no visible trail (WB12)', () => {
  for (const p of PAGES) {
    assert.ok(!ld(p).some((b) => b['@type'] === 'BreadcrumbList'), p);
    assert.ok(!/BreadcrumbList/.test(html[p]), p);
  }
});

test('sitemap: every URL has a lastmod, and it is the build date (WB12)', () => {
  const sm = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
  const urls = [...sm.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  assert.equal(urls.length, 11);
  const today = new Date().toISOString().slice(0, 10);
  for (const u of urls) assert.match(u, new RegExp(`<lastmod>${today}</lastmod>`), u);
});

test('_headers: nosniff, strict-origin-when-cross-origin, SAMEORIGIN; no Content-Security-Policy (WB12)', () => {
  const h = fs.readFileSync(path.join(OUT, '_headers'), 'utf8');
  assert.match(h, /^\/\*\n(\s+.+\n)*\s+X-Content-Type-Options: nosniff$/m);
  assert.match(h, /^\s+Referrer-Policy: strict-origin-when-cross-origin$/m);
  assert.match(h, /^\s+X-Frame-Options: SAMEORIGIN$/m);
  assert.ok(!/Content-Security-Policy/i.test(h));
  assert.match(h, /X-Robots-Tag: noindex/, 'the pages.dev preview rule is still there');
});

test('hero image: sizes fits a roughly 370 px slot, and the preload says the same (WB14)', () => {
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar']) {
    const sizes = html[p].match(/<source type="image\/avif"[^>]*sizes="([^"]*)"/)[1];
    const pre = html[p].match(/<link rel="preload" as="image"[^>]*imagesizes="([^"]*)"/)[1];
    assert.equal(sizes, '(min-width: 1024px) 45vw, calc(100vw - 40px)', p);
    assert.equal(pre, sizes, `${p}: the preload and the image agree`);
  }
});

test('the home page links to the five pages (WB17)', () => {
  for (const href of ['/pg-in-kharadi', '/girls-pg-in-viman-nagar', '/working-women-pg-viman-nagar', '/faq', '/ac-pg-in-kharadi']) {
    assert.ok(new RegExp(`<a [^>]*href="${href}"`).test(html['index']), href);
  }
});
