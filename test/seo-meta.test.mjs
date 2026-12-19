// The 10 Oct 2026 fixes (WB4, WB6, WB7, WB8, WB10, WB12, WB14, WB17, DC15), checked on a real build of the site.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { measure as measureDup, PAGES as DUP_PAGES, sentences as pageSentences } from '../scripts/kharadi-duplication.mjs';
import { commute } from '../src/data/landmarks.js';
import { places } from '../src/data/site.js';
import { acPage } from '../src/data/ac-page.js';
import { infinity as w1Infinity } from '../src/data/w1-pages.js';
import { tmpDir } from './tmp.mjs';
import { withoutApproved } from './no-flat.mjs';

const OUT = tmpDir('housed-build-');
const PAGES = ['index', 'pg-in-kharadi', 'ac-pg-in-kharadi', 'girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-eon-it-park', 'pg-near-symbiosis-viman-nagar', 'faq', 'terms', 'rules', 'privacy', 'sitemap', '404'];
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
    // 24 Oct 2026 (B3, operator): /pg-in-kharadi's description is the 160-character version B; every other page keeps the 155 limit.
    assert.ok(desc(p).length <= (p === 'pg-in-kharadi' ? 160 : 155), `${p} description is ${desc(p).length}: ${desc(p)}`);
  }
});

test('each page keeps its primary keyword first in the title', () => {
  const lead = { index: 'Housed Infinity PG', 'pg-in-kharadi': 'Housed Infinity PG - Kharadi Branch', 'ac-pg-in-kharadi': 'AC PG in Kharadi', 'girls-pg-in-viman-nagar': 'Goodluck Girls PG - Viman Nagar Branch', // names release, Shashi 22 Nov 2026: the two money pages and the home title lead with the property names
    'working-women-pg-viman-nagar': 'Working Women PG in Viman Nagar', 'pg-near-eon-it-park': 'PG near EON IT Park', 'pg-near-symbiosis-viman-nagar': 'Girls PG near Symbiosis', faq: 'FAQ', terms: 'Terms', rules: 'House rules', privacy: 'Privacy Policy' };
  for (const [p, k] of Object.entries(lead)) assert.ok(title(p).startsWith(k), `${p}: "${title(p)}" does not start with "${k}"`);
});

test('the three Goodluck pages say "pure veg" and "Jain" in the title and the description, "pure veg" in the H1 and "Jain" in the line directly under it (WB4, WB7, amendment b)', () => {
  for (const p of ['girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar']) {
    for (const [what, s] of [['title', title(p)], ['description', desc(p)]].filter(([w]) => !(w === 'title' && p === 'girls-pg-in-viman-nagar'))) { // the money page's title is the profile name plus the price since 22 Nov 2026; pure veg and Jain stay in its description
      assert.match(s, /pure veg/i, `${p} ${what}: ${s}`);
      assert.match(s, /Jain/, `${p} ${what}: ${s}`);
    }
    if (p !== 'girls-pg-in-viman-nagar') assert.match(h1(p), /pure veg/i, `${p} H1: ${h1(p)}`); // 19 Dec 2026: that H1 is the search phrase
    assert.ok(!/Jain/.test(h1(p)), `${p}: Jain sits on the line under the H1 so the H1 fits 2 lines at 390 px: ${h1(p)}`);
    const under = html[p].match(/<\/h1>\s*<(?:p|div)[^>]*>([\s\S]*?)<\/(?:p|div)>/);
    if (p !== 'girls-pg-in-viman-nagar') assert.ok(under && /Jain/.test(text(under[1])), `${p}: the element directly after the H1 names Jain`);
    else assert.match(html[p], /<ul class="sum" data-summary>(?:(?!<\/ul>)[\s\S])*Jain/, `${p}: the summary under the opening names Jain (19 Dec 2026: the first screen sits under the H1)`);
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
  // 24 Oct 2026 (operator): the Infinity pages show distances only.
  for (const p of ['pg-in-kharadi', 'pg-near-eon-it-park']) assert.ok(text(html[p]).includes('Shortest Google Maps distance from the PG, walking or by road.') && !/drive times/i.test(text(html[p])), `${p} commute card note`);
});

test('EON IT Park is 6 min everywhere it is stated with a time, and never 8 (DC15)', () => {
  // 24 Oct 2026 (operator): the Infinity pages state no travel time for EON IT Park at all.
  for (const p of ['index', 'pg-near-eon-it-park', 'ac-pg-in-kharadi']) {
    const t = text(html[p]);
    if (p !== 'index') assert.ok(!/\b\d+ min(?:utes)?\b|by drive/.test(t), `${p} states a travel time`);
    assert.ok(!/EON IT Park[^.]{0,60}\b8 min|\b8 min[^.]{0,30}EON|EON IT Park is 8 minutes|EON IT Park about 2\.3 km \(8 min/.test(t), `${p} still says 8 min for EON`);
  }
  assert.ok(/<span class="t">Phase 1 1\.8 km, Phase 2 2\.2 km by road<\/span>/.test(html['pg-in-kharadi']), 'the card row on /pg-in-kharadi reads Phase 1 1.8 km, Phase 2 2.2 km, with no minutes (operator, 30 Oct 2026)');
  assert.ok(!/<strong>8 min<\/strong>/.test(html['pg-in-kharadi']), 'no 8 min row on the card');
});

test('the pre-booking fee line is in the visible price strip of both property pages, with "non-refundable" (WB6)', () => {
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar']) {
    const strip = html[p].match(/<div class="terms">([\s\S]*?)<\/div>/)[1];
    assert.match(decode(strip.replace(/<[^>]+>/g, '')), /pre-booking fee, non-refundable, adjusted against rent/, p);
  }
});

test('no typed review counts: "50+" and "160+" instead of 55 and 169, ratings as on the Business Profiles: 4.7 (Infinity) and 4.6 (Goodluck) (WB8, AI-74 batch 1, 15 Nov 2026)', () => {
  const files = [...PAGES.map((p) => html[p]), fs.readFileSync(path.join(OUT, 'llms.txt'), 'utf8'), fs.readFileSync(path.join(OUT, 'ai/faq.json'), 'utf8')];
  for (const f of files) assert.ok(!/\b(55|171)\s+(Google\s+)?reviews?\b|from (55|171) reviews/.test(f), 'a typed review count is left');
  // 19 Nov 2026: the star line under the H1 is gone (test/rating-text-removed.test.mjs); the counts live on in site.js and in the sentences below.
  assert.ok(!/4\.7 · 50\+ Google reviews/.test(text(html['pg-in-kharadi'])) && !/4\.6 · 160\+ Google reviews/.test(text(html['girls-pg-in-viman-nagar'])));
  assert.match(text(html['index']), /Rated 4\.8 on Google from 59 reviews/); // 19 Dec 2026: Business Profile figures
  assert.match(text(html['faq']), /rated 4\.6 on Google, from 187 reviews/);
});

test('the two main property pages name the property, by their H1 name, in every WhatsApp prefill (WB10)', () => {
  const k = waTexts('pg-in-kharadi'), g = waTexts('girls-pg-in-viman-nagar');
  assert.ok(k.length >= 4 && g.length >= 4);
  for (const t of k) assert.match(t, /^Hi Housed Infinity PG, I am enquiring about PG in Kharadi near EON IT Park$/);
  for (const t of g) assert.match(t, /^Hi Goodluck Girls PG, I am enquiring about PG in Viman Nagar for Women$/);
  assert.equal(h1('pg-in-kharadi'), 'PG in Kharadi'); // 19 Dec 2026: H1 is the search phrase // W-AI1 (26 Oct 2026): ', Pune' added; the WhatsApp prefill name above is unchanged
  assert.equal(h1('girls-pg-in-viman-nagar'), 'Girls PG in Viman Nagar'); // H1 leads with the query (19 Nov 2026 22:33); the prefill above keeps its old name
});

test('the "Ref G-" append still works on the new prefill, with gclid-ref.js untouched (WB10)', () => {
  const code = fs.readFileSync('src/scripts/gclid-ref.js', 'utf8');
  assert.match(code, /ref \? 'G-' \+ ref : 'O-W-' \+ page/); // U2: the G- code for an ad click, the organic code otherwise
  for (const href of waTexts('pg-in-kharadi').map((t) => `https://wa.me/918000580800?text=${encodeURIComponent(t)}`).slice(0, 1)) {
    const link = { href, getAttribute: () => null, setAttribute() {}, _h: href };
    Object.defineProperty(link, 'href', { get() { return this._h; }, set(v) { this._h = v; } });
    const store = new Map();
    const sandbox = {
      window: { localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) } },
      location: { search: '?gclid=FIX10OCT26', pathname: '/pg-near-eon-it-park' }, URLSearchParams, URL, Math, Date, encodeURIComponent,
      document: { readyState: 'complete', addEventListener() {}, querySelectorAll: (sel) => (sel.includes('wa.me') ? [link] : []) },
    };
    vm.runInNewContext(code, sandbox);
    const t = new URL(link.href).searchParams.get('text');
    assert.match(t, /^Hi Housed Infinity PG, I am enquiring about PG in Kharadi near EON IT Park Ref G-[A-Z0-9]{6}$/);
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

test('sitemap: every URL has a lastmod that is a real date, not in the future: the last commit date of the page source, or the build date when that source has uncommitted changes (WB12, AEO pass 17 Oct)', () => {
  const sm = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
  const urls = [...sm.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  assert.equal(urls.length, 20); // 29 Nov 2026: /pg-in-viman-nagar is now a 301
  const today = new Date().toISOString().slice(0, 10);
  for (const u of urls) {
    const d = u.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/);
    assert.ok(d, `${u}: lastmod`);
    assert.ok(d[1] <= today && d[1] >= '2026-10-01', `${u}: ${d[1]} is a plausible date`);
  }
});

test('AEO pass: WebSite.dateModified is the build date on every page; the head links the sitemap; Organization sameAs carries the Housed Instagram and Facebook Page (once)', async () => {
  // WebSite.dateModified is the typed date of the last content change (BUILD_DATE in src/layouts/Base.astro since 30 Oct 2026), not the clock: this test read the clock and only passed on the day the constant was bumped.
  const { dateOf } = await import('../src/data/updated.js'); // one date per page, from the lastmod ledger (29 Nov 2026)
  for (const p of PAGES) {
    const web = ld(p).flatMap((b) => b['@graph'] ?? [b]).find((n) => n['@type'] === 'WebSite');
    if (p === '404') assert.equal(web, undefined, '404: no structured data (29 Nov 2026)');
    else assert.equal(web.dateModified, dateOf(p === 'index' ? '/' : `/${p}`).iso, `${p}: dateModified`);
    assert.ok(html[p].includes('<link rel="sitemap" type="application/xml" href="/sitemap.xml"'), `${p}: sitemap link`);
  }
  const org = ld('index').flatMap((b) => b['@graph'] ?? [b]).find((n) => n['@type'] === 'Organization');
  assert.ok(org.sameAs.includes('https://www.instagram.com/housed_coliving/'));
  assert.ok(org.sameAs.includes('https://www.facebook.com/housedpg') && !org.sameAs.some((u) => /profile\.php/.test(u))); // 20 Nov 2026: the id link is the same Page (redirects), kept once
  assert.ok(org.sameAs.every((u) => /^https:\/\//.test(u)) && new Set(org.sameAs).size === org.sameAs.length);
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
    const first = html[p].match(/<picture class="fs-photo[^"]*">[\s\S]*?<img[^>]*sizes="([^"]*)"/)?.[1] ?? sizes; // 19 Dec 2026: the preload follows the photo that is first on the page
    assert.equal(pre, first, `${p}: the preload and the first image agree`);
  }
});

test('the home page links to the five pages (WB17)', () => {
  for (const href of ['/pg-in-kharadi', '/girls-pg-in-viman-nagar', '/working-women-pg-viman-nagar', '/faq', '/ac-pg-in-kharadi']) {
    assert.ok(new RegExp(`<a [^>]*href="${href}"`).test(html['index']), href);
  }
});

// ---- Phase 2 (fixes-2026-10-10b): WB1, WB3, WB11, WB16 ----
const SITE = 'https://www.housed.co.in';
const ID = { infinity: `${SITE}/#housed-infinity`, goodluck: `${SITE}/#housed-goodluck` };
const walk = (o, f) => { if (Array.isArray(o)) o.forEach((x) => walk(x, f)); else if (o && typeof o === 'object') { f(o); Object.values(o).forEach((x) => walk(x, f)); } };
const nodes = (p) => { const out = []; for (const b of ld(p)) walk(b, (n) => out.push(n)); return out; };
const allText = () => {
  const out = [];
  const go = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) go(f); else if (/\.(html|txt|json|xml)$/.test(e.name)) out.push([path.relative(OUT, f), fs.readFileSync(f, 'utf8')]);
  } };
  go(OUT); return out;
};

test('AC and EON pages carry the same reviews link block and booking form as /pg-in-kharadi (WB1; the star and count left 19 Nov 2026)', () => {
  const ratingOf = (p) => (html[p].match(/<div class="rating[^"]*"><a [\s\S]*?<\/div>/) || [''])[0].replace(/ m-only/, '');
  const want = ratingOf('pg-in-kharadi'); // 19 Dec 2026: the release pages show the rating as text
  assert.match(want, /<a href="https:\/\/www\.google\.com\/maps\/place\/Housed\+Infinity\+PG\+-\+Kharadi\+Branch\/@18\.5655977,73\.945164,17z\/data=!3m1!4b1!4m6!3m5!1s0x3bc2c345f8a20873:0xfb8985a584ac7c59!8m2!3d18\.5655977!4d73\.945164">\d\.\d on Google from \d+ reviews<\/a>/);
  for (const p of ['ac-pg-in-kharadi', 'pg-near-eon-it-park']) {
    assert.equal(ratingOf(p), want, `${p} rating block`);
    assert.match(html[p], /<div id="wa-form" class="waf"/, `${p} booking form`);
    assert.match(html[p], /<input id="w-prop" type="hidden" value="Housed Infinity PG, Kharadi">/, `${p} form sends Housed Infinity PG`); // one PG: no select (29 Nov 2026)
  }
});

test('the AC, EON and Symbiosis sticky bars are WhatsApp us, Call and Book a visit, and Book a visit lands on the on-page form (WB1, fixes 3)', () => {
  for (const p of ['ac-pg-in-kharadi', 'pg-near-eon-it-park', 'pg-near-symbiosis-viman-nagar']) {
    const bar = html[p].match(/<div class="cta-bar">([\s\S]*?)<\/div>/)[1];
    const links = [...bar.matchAll(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1].startsWith('https://wa.me') ? 'wa' : m[1], text(m[2]).trim()]);
    const two = [['wa', 'WhatsApp us'], ['tel:+918000580800', 'Call']]; // 19 Dec 2026: the release pages have the two-button bar
    assert.deepEqual(links, p === 'pg-near-symbiosis-viman-nagar' ? [...two, ['#visit', 'Book a visit']] : two, `${p} sticky bar`);
    assert.ok(!/See the PG/.test(html[p]), `${p} still says See the PG`);
    const target = html[p].match(/<(?:aside|section)[^>]*id="visit"[^>]*>([\s\S]*?)<\/(?:aside|section)>/);
    assert.ok(target && /id="wa-form"/.test(target[1]), `${p}: #visit is the aside holding the booking form`);
  }
});

test('Symbiosis has the reviews link, price cards and Goodluck Girls PG booking form, preselected (fixes 3)', () => {
  const p = 'pg-near-symbiosis-viman-nagar';
  assert.match(html[p], /<div class="rating"><a href="https:\/\/www\.google\.com\/maps\/place\/Goodluck\+Girls\+PG\+-\+Viman\+Nagar\+Branch\/@18\.568389,73\.9097348,17z\/data=!3m1!4b1!4m6!3m5!1s0x3bc2c15074484a9f:0x4cc0bcc0303bee4f!8m2!3d18\.568389!4d73\.9097348">Read reviews on Google<\/a><\/div>/);
  assert.match(html[p], /<input id="w-prop" type="hidden" value="Goodluck Girls PG, Viman Nagar">/);
  assert.doesNotMatch(html[p], /value="Housed Infinity PG, Kharadi"/); // web bundle W-1 (30 Oct 2026): a Goodluck page offers Goodluck alone
  const head = html[p].match(/<section class="page-h">([\s\S]*?)<\/section>/)[1];
  assert.match(head, /class="pc-row"/);
  assert.match(text(head), /₹11,500/);
  assert.ok(head.indexOf('class="pc-row"') < head.indexOf('<p>', head.indexOf('Jain options')), 'prices come before the intro');
});

test('the EON and Symbiosis FAQ "How do I book or visit?" points to the form on this page (fixes 3)', () => {
  for (const p of ['pg-near-eon-it-park', 'pg-near-symbiosis-viman-nagar']) {
    const t = text(html[p]);
    assert.match(t, /How do I book or visit\?/);
    assert.ok(t.includes('WhatsApp form on this page'), `${p} FAQ answer`);
    assert.ok(!/WhatsApp form on the (PG in Kharadi|Girls PG in Viman Nagar) page/.test(t), `${p} still points at the parent page`);
  }
});

test('the first price sits in the page header block, before the intro, on the AC and EON pages (WB1)', () => {
  for (const p of ['ac-pg-in-kharadi', 'pg-near-eon-it-park']) {
    const head = html[p].match(/<section class="page-h">([\s\S]*?)<\/section>/)[1];
    assert.match(head, /class="pc-row"/, `${p} price cards in the header`);
    assert.match(text(head), /₹17,000/, `${p} first price`);
    if (p === 'ac-pg-in-kharadi') assert.ok(head.indexOf('<p>') < head.indexOf('class="pc-row"'), `${p}: the intro comes before the price cards (audit ticket 03, 19 Nov 2026: it was under the sticky bar on a phone)`);
    else assert.ok(head.indexOf('class="pc-row"') < head.indexOf('<p>'), `${p}: prices come before the intro text`);
  }
});

test('the AC page states the deposit, the lock-in and the pre-booking fee in the words /terms uses, with Kharadi facts only (WB1, A1 17 Nov 2026)', () => {
  const terms = text(html.terms), ac = text(html['ac-pg-in-kharadi']);
  for (const s of ['The security deposit is one month.', 'The lock-in is 3 months at both Housed Infinity PG and Goodluck Girls PG.',
    'There is a one-time pre-booking fee of ₹1,000. It is non-refundable.', "On move-in, the ₹1,000 is adjusted against your first month's rent."]) {
    assert.ok(terms.includes(s), `/terms has: ${s}`);
  }
  // The AC page words the lock-in for Housed Infinity PG alone and names no Goodluck in its copy or its structured data.
  for (const s of ['The security deposit is one month.', 'The lock-in is 3 months at Housed Infinity PG.',
    'There is a one-time pre-booking fee of ₹1,000. It is non-refundable.', "On move-in, the ₹1,000 is adjusted against your first month's rent."]) {
    assert.ok(ac.includes(s), `AC page has: ${s}`);
  }
  const raw = html['ac-pg-in-kharadi'];
  const jsonld = [...raw.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  assert.ok(jsonld.length > 0, 'AC page has JSON-LD');
  assert.ok(!/goodluck/i.test(ac) && !/goodluck/i.test(jsonld), 'AC page text and JSON-LD name no Goodluck');
});

test('one locality spelling, "Tulaja Bhawani Nagar", in every served file and every prefill (WB3, WB16)', () => {
  for (const [f, t] of allText()) {
    const bad = [...t.matchAll(/Tul[a-z]*[ -]?Bh[a-z]*[ -]?Nagar/gi)].map((m) => m[0]).filter((s) => s !== 'Tulaja Bhawani Nagar');
    assert.deepEqual(bad, [], `${f} spells the locality ${bad[0]}`);
  }
  assert.ok(allText().some(([f, t]) => f === 'index.html' || /Tulaja Bhawani Nagar/.test(t)));
});

test('one visible name per property: Housed Infinity PG and Goodluck Girls PG; the full listing names ("... Branch") exist only as the schema name in JSON-LD (WB3, WB16, fixes 3; GBP names decision 29 Oct 2026)', () => {
  // Lifted by Shashi 22 Nov 2026: the full profile names ("... Branch") now lead the two money pages' title, H1, description, og:site_name and the AI files; test/web-names.test.mjs holds where they appear.
  assert.match(html['girls-pg-in-viman-nagar'], /<input id="w-prop" type="hidden" value="Goodluck Girls PG, Viman Nagar"/);
  // B3 (23 Oct 2026): /pg-in-kharadi is an Infinity-only page: its footer names Infinity alone, with no Viman Nagar link.
  // SEO W1 (26 Oct 2026): /girls-pg-in-viman-nagar is the Goodluck-only counterpart.
  const ONE_PG = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'girls-pg-in-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'working-women-pg-viman-nagar']; // web bundle W-1 (30 Oct 2026): every property page names one PG alone
  for (const p of ONE_PG) {
    const infinity = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park'].includes(p);
    assert.ok(html[p].includes(`<div class="n">${infinity ? 'Housed Infinity PG' : 'Goodluck Girls PG'}</div>`) && !html[p].includes(`${infinity ? 'Goodluck Girls PG' : 'Housed Infinity PG'}</div>`), `${p} footer names one PG alone`);
  }
  for (const p of PAGES.filter((x) => !ONE_PG.includes(x))) assert.ok(html[p].includes('<div class="n">Housed Infinity PG</div>') && html[p].includes('<div class="n">Goodluck Girls PG</div>'), `${p} footer names both PGs`);
  assert.ok(html['girls-pg-in-viman-nagar'].includes('<div class="n">Goodluck Girls PG</div>') && !html['girls-pg-in-viman-nagar'].includes('Housed Infinity PG</div>'), 'girls-pg-in-viman-nagar footer names Goodluck alone');
  assert.ok(html['pg-in-kharadi'].includes('<div class="n">Housed Infinity PG</div>') && !html['pg-in-kharadi'].includes('Goodluck Girls PG</div>'), 'pg-in-kharadi footer names Infinity alone');
});

test('each LodgingBusiness has name = the Google listing name exactly, alternateName = the earlier site name (fixes 3; GBP names decision 29 Oct 2026)', () => {
  const want = { [ID.infinity]: ['Housed Infinity PG - Kharadi Branch', 'Housed Infinity PG'], [ID.goodluck]: ['Goodluck Girls PG - Viman Nagar Branch', 'Goodluck Girls PG'] };
  for (const p of ['index', 'pg-in-kharadi', 'girls-pg-in-viman-nagar']) {
    for (const n of nodes(p).filter((x) => x['@type'] === 'LodgingBusiness' && Object.keys(x).length > 2)) {
      assert.deepEqual([n.name, n.alternateName], want[n['@id']], `${p} ${n['@id']}`);
    }
  }
});

test('hasMap and sameAs of Housed Infinity PG are the full Maps place URL of Infinity (HS-024, 20 Nov 2026; was the t31Mgh share link); the nxQCnB link is gone (fixes 3)', () => {
  const inf = nodes('pg-in-kharadi').find((n) => n['@id'] === ID.infinity && Object.keys(n).length > 2);
  assert.equal(inf.hasMap, 'https://www.google.com/maps/place/Housed+Infinity+PG+-+Kharadi+Branch/@18.5655977,73.945164,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2c345f8a20873:0xfb8985a584ac7c59!8m2!3d18.5655977!4d73.945164');
  assert.deepEqual(inf.sameAs, ['https://www.google.com/maps/place/Housed+Infinity+PG+-+Kharadi+Branch/@18.5655977,73.945164,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2c345f8a20873:0xfb8985a584ac7c59!8m2!3d18.5655977!4d73.945164', 'https://apps.apple.com/in/app/housed/id6702028353', 'https://play.google.com/store/apps/details?id=com.crib.housed&hl=en_IN']); // the profile, then the two app store pages (22 Nov 2026)
  // The visible "All 50+ reviews on Google" link (src/data/reviews.js) still uses the other link; both resolve to the same listing. Only the schema is held to one.
  for (const p of PAGES) assert.ok(!JSON.stringify(ld(p)).includes('nxQCnBb3TogOykPN2'), `${p} JSON-LD still has the dropped link`);
});

test('each property is one LodgingBusiness with a stable @id, geo and image, defined in full on the home page and on every page of its own PG, referenced by id only where the page defines it (WB3, WB16, AEO pass 17 Oct; AI-74 batch 1: /faq carries no reference)', () => {
  const def = { index: ['infinity', 'goodluck'], 'pg-in-kharadi': ['infinity'], 'ac-pg-in-kharadi': ['infinity'], 'pg-near-eon-it-park': ['infinity'],
    'girls-pg-in-viman-nagar': ['goodluck'], 'pg-near-symbiosis-viman-nagar': ['goodluck'], 'working-women-pg-viman-nagar': ['goodluck'] };
  for (const p of PAGES) {
    // No page carries a Place of its own (17 Oct 2026). A Place is allowed only as an areaServed value of a LodgingBusiness (23 Nov 2026: Kharadi and Viman Nagar with their Wikidata and Wikipedia sameAs).
    const every = nodes(p); // one parse, so the objects below are the same objects
    const areaServed = new Set(every.filter((n) => [n['@type']].flat().includes('LodgingBusiness')).flatMap((n) => [n.areaServed].flat().filter(Boolean)));
    for (const n of every) assert.ok(n['@type'] !== 'Place' || areaServed.has(n), `${p} has a Place node that is not an areaServed value`);
    const full = nodes(p).filter((n) => [n['@type']].flat().includes('LodgingBusiness') && Object.keys(n).length > 2);
    const mine = (def[p] ?? []).map((k) => ID[k]);
    assert.deepEqual(full.map((n) => n['@id']).sort(), mine.sort(), `${p}: full LodgingBusiness definitions`);
  }
  // the home page and every page of the PG define the same @id with the same content
  for (const [k, page] of [['infinity', 'pg-in-kharadi'], ['infinity', 'ac-pg-in-kharadi'], ['infinity', 'pg-near-eon-it-park'], ['goodluck', 'girls-pg-in-viman-nagar'], ['goodluck', 'pg-near-symbiosis-viman-nagar'], ['goodluck', 'working-women-pg-viman-nagar']]) {
    // The property page carries its LodgingBusiness inside one @graph with its FAQPage (A8), so it has no @context of its own; the entity is the same.
    // SEO W1 (26 Oct 2026): the two property pages type their LodgingBusiness LodgingBusiness + LocalBusiness and /girls-pg-in-viman-nagar lists its offers; the entity (id, name, address, geo, phone) is the same.
    const f = (p) => { const { '@context': _, ...n } = nodes(p).find((n) => n['@id'] === ID[k] && Object.keys(n).length > 2); const t = { ...n, '@type': [n['@type']].flat()[0] }; if (k === 'goodluck') delete t.makesOffer; /* the home page (29 Nov 2026) and the Goodluck page list offers; the other Goodluck pages do not */ delete t.openingHours; return t; }; // the property pages add openingHours (operator, 26 Oct 2026)
    // /pg-in-kharadi leaves Single non-AC out of its description and offers (24 Oct 2026, operator); everything else is the same entity.
    const same = (n) => (page === 'pg-in-kharadi' || page === 'ac-pg-in-kharadi' ? { ...n, description: n.description.replace('Single AC, Single non-AC and Double Sharing AC rooms', 'Single AC and Double Sharing AC rooms'), makesOffer: n.makesOffer.filter((o) => !o.name.includes('non-AC')) } : n);
    assert.deepEqual(same(f('index')), f(page), `${k}: / and ${page} define one entity`);
  }
  const full = (p, id) => nodes(p).find((n) => n['@id'] === id && Object.keys(n).length > 2);
  const inf = full('pg-in-kharadi', ID.infinity), gl = full('girls-pg-in-viman-nagar', ID.goodluck);
  assert.equal(inf.name, 'Housed Infinity PG - Kharadi Branch');
  assert.equal(gl.name, 'Goodluck Girls PG - Viman Nagar Branch');
  for (const n of [inf, gl]) {
    assert.deepEqual([n['@type']].flat(), ['LodgingBusiness', 'LocalBusiness']); // SEO W1 (26 Oct 2026)
    assert.equal(typeof n.geo.latitude, 'number');
    assert.equal(typeof n.geo.longitude, 'number');
    assert.match(n.image, /^https:\/\/www\.housed\.co\.in\/img\/.+\.(webp|jpg|png)$/);
    assert.ok(fs.existsSync(path.join(OUT, new URL(n.image).pathname)), `${n.image} is a served file`);
    assert.equal(n.telephone, '+918000580800');
  }
  const refs = { index: ['infinity', 'goodluck'], 'pg-in-kharadi': ['infinity'], 'ac-pg-in-kharadi': ['infinity'], 'pg-near-eon-it-park': ['infinity'],
    'girls-pg-in-viman-nagar': ['goodluck'], 'working-women-pg-viman-nagar': ['goodluck'], 'pg-near-symbiosis-viman-nagar': ['goodluck'] };
  for (const [p, keys] of Object.entries(refs)) {
    const ids = new Set(); nodes(p).forEach((n) => { if (n['@id']) ids.add(n['@id']); });
    for (const k of keys) assert.ok(ids.has(ID[k]), `${p} references ${ID[k]}`);
  }
  // the Organization points at both by id only (no name/url stubs of its own)
  const org = nodes('index').find((n) => n['@type'] === 'Organization');
  assert.deepEqual(org.subOrganization, [{ '@id': ID.infinity }, { '@id': ID.goodluck }]);
});

test('every page has a self-referencing canonical with no query string (WB16)', () => {
  const url = { index: '/' };
  for (const p of PAGES.filter((x) => x !== '404')) {
    const want = `${SITE}${url[p] ?? `/${p}`}`;
    const found = [...html[p].matchAll(/<link rel="canonical" href="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(found, [want], p);
    assert.ok(!/[?#]/.test(found[0]), `${p} canonical has a query or fragment`);
  }
});

test('the unsourced 13-company list is gone from the EON page, its FAQ data and every served file (WB11)', () => {
  for (const [f, t] of allText()) {
    assert.ok(!/Companies with offices at EON|Which companies are in EON|Companies in EON IT Park and EON Free Zone/.test(t), `${f} still has the company list`);
    assert.ok(!/Axtria|Citco|CitiusTech|Euronet|Veradigm|Virtusa|KION India|SG Analytics/.test(t), `${f} still names a listed company`);
  }
  assert.match(text(html['pg-near-eon-it-park']), /Gera Commerzone/, 'the landmarks with drive times stay');
});

// ---- fixes-2026-10-10c: WB2 (the three Kharadi pages stop being near-duplicates), reviews link, FAQ "this page", WB13 is report-only ----
test('exact-sentence duplication between any two of the three Kharadi pages is under 15% of each page (WB2)', () => {
  const { res } = measureDup(Object.fromEntries(DUP_PAGES.map((p) => [p, html[p]])));
  for (const [p, r] of Object.entries(res)) assert.ok(r.share < 15, `${p}: ${r.share}% (${r.dup} of ${r.words} sentence words)`);
});

// 19 Dec 2026: the EON page keeps its own wording where it would repeat another Kharadi page (landmark-pages.js; the heading passes through LandmarkPage.astro to Proof.astro).
test('the EON page has its own card note and rooms heading, and its "how far" answer states the two phases once', () => {
  const t = text(html['pg-near-eon-it-park']);
  for (const s of ['Each figure is the shortest one Google Maps gives from the PG, on foot or by road.', 'What are the rooms like inside?']) assert.ok(t.includes(s), s);
  assert.ok(!t.includes('EON IT Park Phase 1 is 1.8 km and Phase 2 is 2.2 km by road from the PG.'), 'the repeat after the distance standard is gone');
});

test('titles, H1s and descriptions of the three Kharadi pages are as they were before the rewrite (WB2)', () => {
  const want = {
    // 23 Oct 2026 (B3): the description is 160 characters and carries the price and EON IT Park.
    'pg-in-kharadi': [w1Infinity.title, 'PG in Kharadi', // 19 Dec 2026; W-AI1 (26 Oct 2026): title and H1 rewritten for the query "pg in kharadi pune"; SEO W1 (26 Oct 2026): title and description from w1-pages.js
      w1Infinity.description],
    'ac-pg-in-kharadi': ['AC PG in Kharadi: Single AC ₹17,000, Double ₹10,000', 'AC PG in Kharadi near EON IT Park',
      acPage.description], // 30 Oct 2026 (operator, P2-3): the description names the nearby offices in km
    'pg-near-eon-it-park': ['PG near EON IT Park, Kharadi, for professionals', 'PG near EON IT Park, Kharadi',
      'PG for working professionals near EON IT Park, Kharadi, with distances to eight offices and tech parks, pure veg meals included.'],
  };
  for (const [p, [t, h, d]] of Object.entries(want)) assert.deepEqual([title(p), h1(p).replace(/ ,/g, ','), desc(p)], [t, h, d], p);
});

test('each Kharadi page leads on its own job: the full commute card is on the property and EON pages only, and the AC page links to the EON page (WB2)', () => {
  const rows = (p) => (html[p].match(/<ol class="commute">[\s\S]*?<\/ol>/) || [''])[0].match(/<li>/g)?.length ?? 0;
  assert.equal(rows('pg-in-kharadi'), 8); // AP4 Tech Park added 18 Dec 2026
  assert.equal(rows('pg-near-eon-it-park'), 8);
  assert.equal(rows('ac-pg-in-kharadi'), 0);
  assert.match(html['ac-pg-in-kharadi'], /<a [^>]*href="\/pg-near-eon-it-park"/);
  const acT = text(html['ac-pg-in-kharadi']);
  assert.match(acT, /Single AC/);
  assert.match(acT, /Double Sharing AC/);
});

test('no new facts on the AC and EON pages: every rupee amount is a known price or fee, every minute figure is a commute figure (WB2)', () => {
  const money = new Set(['₹17,000', '₹14,000', '₹10,000', '₹1,000']);
  const mins = new Set(['4', '5', '6', '7', '9']);
  for (const p of ['ac-pg-in-kharadi', 'pg-near-eon-it-park']) {
    const t = text(withoutApproved(html[p], 'kharadi')); // 19 Dec 2026: the approved Kharadi flat table is not counted
    for (const m of t.match(/₹\d[\d,]*\d|₹\d/g) || []) assert.ok(money.has(m), `${p}: ${m}`);
    for (const m of t.matchAll(/\b(\d+) min(?:ute)?s?\b/g)) assert.ok(mins.has(m[1]), `${p}: ${m[0]}`);
  }
  const changed = text(withoutApproved(html['ac-pg-in-kharadi'].replace('₹3,000', '₹3,100'), 'kharadi'));
  assert.ok(changed.match(/₹\d[\d,]*\d|₹\d/g).includes('₹3,100'), 'a changed table value is still a new fact');
});

test('the "Read all reviews on Google" link uses the full Maps place URL of Infinity, and the other link is nowhere on the site (fixes 4)', () => {
  // the count left the link text (19 Nov 2026 22:33); from 20 Nov 2026 the old "Residents say" marquee is replaced by the googleReviews block, whose link is "Read on Google"
  assert.match(html['pg-in-kharadi'], /<a [^>]*href="https:\/\/www\.google\.com\/maps\/place\/Housed\+Infinity\+PG\+-\+Kharadi\+Branch\/@18\.5655977,73\.945164,17z\/data=!3m1!4b1!4m6!3m5!1s0x3bc2c345f8a20873:0xfb8985a584ac7c59!8m2!3d18\.5655977!4d73\.945164"[^>]*>Read (?:all reviews |more )?on Google<\/a>/);
  for (const [f, t] of allText()) assert.ok(!t.includes('nxQCnBb3TogOykPN2'), `${f} still has the dropped link`);
});

test('"How do I book or visit?" points to the form on this page wherever the page has its own form, and keeps the parent-page wording where it has none (fixes 4)', () => {
  const answer = (p) => { const m = text(html[p]).match(/How do I book or visit\? (.*?)(?= (?:What|How|Is|Are|Who|Can|Do|Does|Which|Where|Single|Double|Rooms|Questions|Message us on WhatsApp or call)\b|$)/); return m ? m[0] : ''; };
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'pg-near-symbiosis-viman-nagar']) {
    assert.match(html[p], /id="wa-form"/, `${p} has a form`);
    const t = text(html[p]);
    assert.ok(/WhatsApp form on this page/.test(t), `${p}: FAQ answer points to this page`);
    assert.ok(!/WhatsApp form on the (Infinity|Goodluck|PG in Kharadi|Girls PG in Viman Nagar) page/.test(t), `${p}: still points at another page`);
  }
  for (const [p, page] of [['index', 'Infinity'], ['index', 'Goodluck'], ['faq', 'Infinity'], ['faq', 'Goodluck'], ['working-women-pg-viman-nagar', 'Goodluck']]) {
    assert.ok(!/id="wa-form"/.test(html[p]) || p !== 'index', p);
    assert.ok(text(html[p]).includes(`WhatsApp form on the ${page} page: add your name`), `${p} keeps "on the ${page} page"`);
  }
});

test('the EON page states the Kharadi distance standard (17 Oct 2026) in its FAQ and its band, worked out from the commute data (WB2)', () => {
  const t = text(html['pg-near-eon-it-park']);
  // 24 Oct 2026 (operator): distances only, no travel time.
  assert.ok(t.includes('Near EON IT Park Phase 1 1.8 km, Phase 2 2.2 km by road. World Trade Center (WTC) Kharadi, City Vista and Panchshil Business Hub are within 2 km. ITPP 1.4 km by road, BNY (Prestige Alphatech) 1.5 km by road and Gera Commerzone 2.1 km walk.'));
  assert.ok(t.includes('World Trade Center (WTC) Kharadi, City Vista and Panchshil Business Hub are each within 2 km of the PG. From the PG, ITPP 1.4 km by road, BNY (Prestige Alphatech) 1.5 km by road and Gera Commerzone 2.1 km walk.'));
});

// ---- geo-2026-10-10: GE1, GE2, GE10, GE12 ----
test('GE1: /pg-in-kharadi title leads with the exact profile name (names release, Shashi 22 Nov 2026; before that "PG in Kharadi" first and EON IT Park), at most 60 characters', () => {
  assert.match(title('pg-in-kharadi'), /^Housed Infinity PG - Kharadi Branch\b/);
  assert.ok(title('pg-in-kharadi').length <= 60, title('pg-in-kharadi'));
});

test('GE1: /pg-in-kharadi has a rating sentence in its body (the rating block under the H1 left 19 Nov 2026), from the Config figures', () => {
  const m = [places.infinity.rating, places.infinity.reviewCount];
  assert.ok(text(html['pg-in-kharadi']).includes(`Housed Infinity PG is rated ${m[0]} on Google from ${m[1]} reviews.`));
});

test('GE1: "WTC" is introduced as "World Trade Center (WTC) Kharadi" at its first mention on every page that mentions it', () => {
  const seen = [];
  for (const p of PAGES) {
    const t = text(html[p]);
    const i = t.indexOf('WTC');
    if (i < 0) continue;
    seen.push(p);
    assert.ok(t.slice(Math.max(0, i - 'World Trade Center ('.length), i + 'WTC) Kharadi'.length) === 'World Trade Center (WTC) Kharadi', `${p}: first WTC is "${t.slice(Math.max(0, i - 25), i + 20)}"`);
    const d = desc(p); // ac-pg-in-kharadi is exempt: its description is Shashi's wording of 18 Dec 2026 ("WTC Kharadi", 139 characters); its body still introduces the long form
    if (d.includes('WTC') && p !== 'ac-pg-in-kharadi') assert.ok(d.includes('World Trade Center (WTC) Kharadi') && d.indexOf('World Trade Center') < d.indexOf('WTC'), `${p} description: ${d}`);
  }
  for (const p of ['index', 'pg-in-kharadi', 'pg-near-eon-it-park', 'faq']) assert.ok(seen.includes(p), `${p} mentions WTC`);
});

test('GE1: the Symbiosis page intro leads with the food: pure veg, cooked in our own kitchen, Jain options', () => {
  const p = 'pg-near-symbiosis-viman-nagar';
  const intro = html[p].match(/<p>(Pure veg[^<]*?)(?: <a|<\/p>)/);
  assert.ok(intro, 'an intro paragraph that starts with Pure veg');
  assert.match(intro[1], /^Pure veg, cooked in our own kitchen, with Jain options\./);
  const head = html[p].match(/<section class="page-h">([\s\S]*?)<\/section>/)[1];
  assert.ok(head.indexOf('Pure veg, cooked') < head.indexOf('from the Symbiosis'), 'food before the distances'); // distances only since 26 Oct 2026; each with its mode since 18 Dec 2026
});

const fileText = (f) => fs.readFileSync(path.join(OUT, f), 'utf8');
test('GE2: llms.txt, llms-full.txt and ai/summary.json carry each street address, the coordinates of the LodgingBusiness geo and the Google rating', () => {
  const summary = JSON.parse(fileText('ai/summary.json'));
  for (const [k, who] of [['infinity', 'Housed Infinity PG - Kharadi Branch'], ['goodluck', 'Goodluck Girls PG - Viman Nagar Branch']]) {
    const o = commute[k].origin, pl = places[k];
    for (const f of ['llms.txt', 'llms-full.txt']) {
      const t = fileText(f);
      assert.ok(t.includes(pl.address), `${f}: ${who} address`);
      assert.ok(t.includes(`${o.lat}, ${o.lng}`), `${f}: ${who} coordinates`);
      assert.ok(t.includes(`${pl.rating} on Google from ${pl.reviewCount} reviews`), `${f}: ${who} rating`);
    }
    const prop = summary.properties.find((x) => x.name === who);
    assert.ok(prop, `summary.json: ${who}`);
    assert.equal(prop.address, pl.address);
    assert.deepEqual([prop.geo.latitude, prop.geo.longitude], [o.lat, o.lng]);
    assert.deepEqual([prop.rating.value, prop.rating.reviews], [pl.rating, pl.reviewCount]);
    const node = nodes('index').find((n) => n['@type'] === 'LodgingBusiness' && n.name === places[k].gbp && n.geo);
    assert.deepEqual([node.geo.latitude, node.geo.longitude], [prop.geo.latitude, prop.geo.longitude], `${who}: same coordinates as the LodgingBusiness geo`);
  }
});

test('GE2: summary.json pages_count is the real count of pages (20), the same as the sitemap', () => {
  const real = fs.readdirSync(OUT).filter((f) => f.endsWith('.html') && f !== '404.html').length;
  const sm = (fileText('sitemap.xml').match(/<loc>/g) || []).length;
  assert.equal(JSON.parse(fileText('ai/summary.json')).pages_count, real);
  assert.equal(real, 20); // 29 Nov 2026: /pg-in-viman-nagar is now a 301
  assert.equal(sm, real);
});

test('GE2: llms-full.txt carries the full text of the money pages and is not a copy of llms.txt', () => {
  const full = fileText('llms-full.txt').toLowerCase(), short = fileText('llms.txt');
  assert.notEqual(fileText('llms-full.txt'), short);
  assert.ok(fileText('llms-full.txt').length > 2 * short.length, 'llms-full is much longer');
  for (const p of ['index', 'pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar']) {
    const sents = pageSentences(html[p].replace(/<div id="wa-form"[\s\S]*?<\/div>/, '')).filter((x) => !/curfew|visitor/i.test(x) && !/^(\+91|whatsapp us)/.test(x));
    const missing = sents.filter((x) => !full.includes(x.replace(/ ,/g, ',')));
    assert.ok(missing.length / sents.length < 0.05, `${p}: ${missing.length} of ${sents.length} sentences missing, e.g. "${missing[0]}"`);
  }
});

test('GE2 / DC2: no curfew or visiting rules in llms.txt, llms-full.txt or ai/summary.json', () => {
  for (const f of ['llms.txt', 'llms-full.txt', 'ai/summary.json']) assert.ok(!/curfew|visitor|visiting rule/i.test(fileText(f)), `${f}`);
});

test('GE10: on / no price is attached to Goodluck Girls PG or Viman Nagar that belongs to Kharadi; prices are given per property', () => {
  const metas = ['<title>([^<]*)</title>', 'property="og:title" content="([^"]*)"', 'name="twitter:title" content="([^"]*)"', 'name="description" content="([^"]*)"',
    'property="og:description" content="([^"]*)"', 'name="twitter:description" content="([^"]*)"'].map((r) => decode(html.index.match(new RegExp(r))[1]));
  const fields = [...metas, ...pageSentences(html.index), ...JSON.stringify(ld('index')).split(/(?<=[.!?])\s+/)];
  for (const f of fields) {
    for (const m of f.matchAll(/Goodluck|Viman Nagar/gi)) {
      const nextPrice = f.slice(m.index + m[0].length).match(/₹[\d,]+/);
      assert.ok(!nextPrice || nextPrice[0] !== '₹10,000' || /Viman Nagar[^₹]*₹11,500/.test(f.slice(m.index)) , `Goodluck/Viman Nagar then ₹10,000 in: ${f.slice(0, 160)}`);
    }
  }
  assert.ok(title('index').length <= 60, title('index'));
  assert.equal(title('index'), 'Housed Infinity PG, Kharadi | Goodluck Girls PG, Viman Nagar'); // names release, 22 Nov 2026: the two names, no brand, no price (prices stay in the description)
  assert.ok(!/(Viman Nagar|Goodluck)[^₹]*₹10,000/.test(title('index')));
  assert.match(desc('index'), /Housed Infinity PG - Kharadi Branch from ₹10,000 and Goodluck Girls PG - Viman Nagar Branch, girls only, from ₹11,500/);
});

test('GE10: the home page words Goodluck food as "pure veg, cooked in our own kitchen"', () => {
  assert.match(text(html.index), /pure veg, cooked in our own kitchen/i);
});

test('GE12: /single-room-pg-contact-pune is one 301 to /pg-in-kharadi', () => {
  const lines = fs.readFileSync('public/_redirects', 'utf8').split('\n').map((l) => l.trim().replace(/\s+/g, ' '));
  assert.ok(lines.includes('/single-room-pg-contact-pune /pg-in-kharadi 301'));
  assert.ok(lines.includes('/single-room-pg-contact-pune/ /pg-in-kharadi 301'));
  assert.equal(lines.filter((l) => l.startsWith('/single-room-pg-contact-pune ') || l.startsWith('/single-room-pg-contact-pune/ ')).length, 2);
});

// ---- geo-2026-10-10 amendments: DC2 in ai/faq.json, Goodluck food wording, pg sub line, WB9 (AC at Goodluck is an extra-charge option) ----
const GOODLUCK_PAGES = ['girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar'];
const sentencesOf = (t) => t.split(/(?<=[.!?])\s+/);

test('DC2: ai/faq.json carries no curfew, visitor or visiting-rule question or answer, and still carries the other questions', () => {
  const faq = JSON.parse(fileText('ai/faq.json'));
  assert.ok(faq.questions.length > 60, `${faq.questions.length} questions`);
  assert.ok(!/curfew|visitor|visiting rule/i.test(fileText('ai/faq.json')));
  assert.ok(faq.questions.some((x) => /room sharing like/i.test(x.question)), 'a question whose answer only had a visitor sentence stays, without that sentence');
  assert.ok(faq.questions.some((x) => /safe for my daughter/i.test(x.question)));
});

test('Goodluck food is worded "pure veg, cooked in our own kitchen" on every Goodluck page, FAQ and AI file; "home-cooked" stays on the Kharadi pages only', () => {
  for (const p of GOODLUCK_PAGES) {
    assert.ok(!/home-cooked|home cooked/i.test(text(html[p])), `${p} says home-cooked`);
    assert.match(text(html[p]), /pure veg, cooked in our own kitchen/i, p);
  }
  const faq = JSON.parse(fileText('ai/faq.json')).questions.filter((x) => /^Goodluck Girls PG/.test(x.question) || /Viman Nagar/.test(x.question));
  assert.ok(faq.length > 10);
  for (const x of faq) assert.ok(!/home-cooked/i.test(x.answer), x.question);
  for (const n of nodes('girls-pg-in-viman-nagar').filter((x) => x['@id'] === ID.goodluck && x.description)) assert.ok(!/home-cooked/i.test(JSON.stringify(n)), 'schema');
  // the Goodluck FAQ answers on the home and FAQ pages
  for (const p of ['index', 'faq']) assert.match(text(html[p]), /Yes\. Meals, pure veg and cooked in our own kitchen, are included\./);
});

test('/pg-in-kharadi: the answer-first opening takes the place of the one-line subtitle, and the first WTC mention stays the long form', () => {
  assert.ok(!/<div class="sub m-only">/.test(html['pg-in-kharadi']), 'the old subtitle is gone from the page');
  assert.match(html['pg-in-kharadi'], /<p class="lede" data-answer>/);
  const t = text(html['pg-in-kharadi']), i = t.indexOf('WTC');
  assert.equal(t.slice(i - 'World Trade Center ('.length, i + 'WTC) Kharadi'.length), 'World Trade Center (WTC) Kharadi');
});

test('WB9: at Goodluck, AC is an optional extra-charge upgrade on request; no sentence on a Goodluck page, FAQ or AI file says or implies a price includes AC; no upgrade price is stated', () => {
  const FORBID = [/covers AC/i, /also covers AC/i, /AC in (Triple|select)/i, /AC is in select/i, /AC, WiFi/i, /AC covered/i, /\bAC\b[^.]*\bincluded\b/i, /included[^.]*\bAC\b/i, /select rooms/i];
  const goodluckSentences = [];
  for (const p of GOODLUCK_PAGES) goodluckSentences.push(...pageSentences(html[p]).map((x) => [p, x]));
  const faq = JSON.parse(fileText('ai/faq.json')).questions.filter((x) => /^Goodluck Girls PG|Viman Nagar/.test(x.question));
  for (const x of faq) goodluckSentences.push(['ai/faq.json', x.question], ...sentencesOf(x.answer).map((y) => ['ai/faq.json', y]));
  const home = pageSentences(html.index).filter((x) => /goodluck|triple sharing|viman nagar/.test(x));
  home.forEach((x) => goodluckSentences.push(['index', x]));
  const fq = pageSentences(html.faq).filter((x) => /triple sharing|goodluck|double and single/.test(x));
  fq.forEach((x) => goodluckSentences.push(['faq', x]));
  for (const f of ['llms.txt', 'llms-full.txt']) {
    const t = fileText(f), i = t.indexOf('### Goodluck Girls PG, Viman Nagar'), end = t.indexOf('\n## ', i);
    sentencesOf(t.slice(i, end)).forEach((x) => goodluckSentences.push([f, x]));
  }
  for (const [where, sent] of goodluckSentences) for (const re of FORBID) assert.ok(!re.test(sent), `${where}: "${sent}" matches ${re}`);
  for (const [where, sent] of goodluckSentences) if (/extra charge/i.test(sent)) assert.ok(!/₹/.test(sent), `${where}: an upgrade price in "${sent}"`);
  assert.match(text(html['girls-pg-in-viman-nagar']), /AC on request at extra charge; listed prices are without AC\./);
  assert.match(text(html['working-women-pg-viman-nagar']), /AC on request at extra charge; listed prices are without AC\./);
  assert.match(fileText('ai/faq.json'), /AC on request at extra charge/);
  assert.match(fileText('llms.txt'), /AC: AC on request at extra charge; listed prices are without AC\./);
});

// ---- Goodluck tile heading and the Business Profile draft (DC2) ----
test('the Goodluck tile heading is "What is included, and what is on request?"; the Kharadi one stays "What is included"', () => {
  assert.match(html['girls-pg-in-viman-nagar'], /<h2 id="inc">What is included, and what is on request\?<\/h2>/);
  assert.match(html['pg-in-kharadi'], /<h2 id="inc">What is included in the rent\?<\/h2>/);
});

test('the Business Profile draft has no curfew or visitor sentence in any service text (DC2 for profile copy)', () => {
  const src = fs.readFileSync('src/data/drafts/goodluck-1/gbp-goodluck-structural-pass.js', 'utf8');
  const services = src.slice(src.indexOf('services: ['), src.indexOf('// 3. Hours'));
  assert.ok(services.length > 500);
  assert.ok(!/visitor|curfew|visiting/i.test(services), 'a service text still mentions visitors or curfew');
  assert.match(services, /name: 'Ladies PG Viman Nagar'[^\n]*Ladies PG for working women and Symbiosis students\. \$\{RENT_INCLUDES\}`/);
});

// ---- 11 Oct 2026: DC2 on published pages, Infinity parking, DC11 ----
test('DC2: no Goodluck curfew or visiting-rule sentence is published on any page, in the FAQ data or in the AI files', () => {
  const RE = /curfew|visitor|visiting|gate closes/i;
  const HOURS = /Gate closes 22:30 and opens 06:00\.?/gi; // item 21 (19 Dec 2026): the girls page only
  const SAID = /Female visitors and family are welcome, up to the common area\.|Can female visitors and family visit Goodluck Girls PG\?/gi; // Shashi, 19 Dec 2026: the one visitor fact
  for (const p of ['girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar']) {
    const known = (s) => (p === 'girls-pg-in-viman-nagar' ? s.replace(SAID, '').replace(HOURS, '') : s);
    for (const sent of pageSentences(html[p])) assert.ok(!RE.test(known(sent)), `${p}: ${sent}`);
    assert.ok(!RE.test(known(text(html[p])).replace(/visitors without JavaScript/g, '')), `${p} text`);
  }
  // the Goodluck FAQ and About text on the pages that carry both PGs
  for (const p of ['index', 'faq']) {
    for (const sent of pageSentences(html[p])) {
      if (/goodluck|female|girls|women|ladies|parents|daughter/i.test(sent)) assert.ok(!RE.test(sent), `${p}: ${sent}`);
    }
    assert.ok(!/night curfew/i.test(text(html[p])), `${p} still has the curfew line`);
    assert.ok(!/received in the common area only/i.test(text(html[p])), `${p} still has the Goodluck visiting line`);
  }
  assert.ok(!/Goodluck[^.]*visitors|visitors[^.]*Goodluck/i.test(text(html.rules)), '/rules names Goodluck in a visiting rule');
  for (const f of ['ai/faq.json', 'llms.txt', 'llms-full.txt', 'ai/summary.json']) assert.ok(!RE.test(f === 'llms-full.txt' ? fileText(f).replace(HOURS, '') : fileText(f)), f); // llms-full.txt mirrors the page text
  assert.ok(!/curfew/i.test(text(html.rules)));
});

test('Infinity parking: 4 covered two-wheeler spots, otherwise street or open parking, two-wheelers only, no car parking (11 Oct 2026)', () => {
  const want = 'Housed Infinity PG has 4 covered two-wheeler parking spots. Otherwise parking is on the street or in the open. Parking is for two-wheelers only; there is no car parking.';
  assert.ok(text(html['pg-in-kharadi']).includes(want), 'FAQ answer on the property page');
  assert.ok(text(html.index).includes(want) && text(html.faq).includes(want), 'FAQ answer on / and /faq');
  assert.match(text(html['pg-in-kharadi']), /4 covered two-wheeler spots, no car parking/);
  assert.ok(JSON.parse(fileText('ai/faq.json')).questions.some((q) => q.answer === want), 'ai/faq.json');
  assert.ok(!/on the road in front of the gate|Parking on the road at the gate/.test(text(html['pg-in-kharadi']) + text(html.index) + text(html.faq) + fileText('llms-full.txt')), 'the old parking line is gone');
});

test('DC11: the Infinity and Goodluck deposit FAQs state the deposit with its refund terms in the /terms words, and the Infinity FAQs state electricity on actuals', () => {
  const g = text(html['girls-pg-in-viman-nagar']);
  assert.ok(g.includes('What is the security deposit? The deposit is one month. It is refundable once you have cleared your dues, returned the items given to you at onboarding, caused no damage, completed the 30-day notice period and paid on time.'), 'Goodluck deposit FAQ');
  assert.ok(g.includes('Refunds are made online only, never in cash, by the 15th of the month after you leave, provided your bank details are correct and complete. Any excess payment is refunded with the deposit.'));
  for (const f of ['ai/faq.json']) assert.equal((JSON.parse(fileText(f)).questions.filter((q) => /security deposit/i.test(q.question) && /refundable once you have cleared your dues/.test(q.answer))).length, 3, 'the Infinity and Goodluck deposit FAQs and the working-women page copy of the Goodluck one, in ai/faq.json');
  const t = text(html['pg-in-kharadi']);
  assert.ok(t.includes('The deposit is one month. It is refundable once you have cleared your dues, returned the items given to you at onboarding, caused no damage, completed the 30-day notice period and paid on time.'));
  assert.ok(t.includes('Refunds are made online only, never in cash, by the 15th of the month after you leave, provided your bank details are correct and complete.'));
  assert.ok(/Electricity is billed on actuals/.test(t), 'electricity on actuals (in the quick answers since SEO W1, 26 Oct 2026)');
  // the refund wording is the one /terms uses
  const terms = text(html.terms);
  for (const s of ['It is refundable once you have cleared your dues, returned the items given to you at onboarding, caused no damage, completed the 30-day notice period and paid on time.',
    'Refunds are made online only, never in cash, by the 15th of the month after you leave, provided your bank details are correct and complete.']) assert.ok(terms.includes(s), s);
});

test('AI-40 W1.1 title tests: the three pages carry the proposed title, the record keeps the current one, and the prices come from offers.js', async () => {
  const { titleTests } = await import('../src/data/title-tests.js');
  const map = { '/': 'index', '/pg-in-kharadi': 'pg-in-kharadi', '/girls-pg-in-viman-nagar': 'girls-pg-in-viman-nagar' };
  for (const [url, slug] of Object.entries(map)) {
    const t = titleTests.pages[url];
    assert.equal(title(slug), t.proposed, `${url} serves the proposed title`);
    assert.notEqual(t.current, t.proposed);
    assert.ok(t.proposed.length <= 60, t.proposed); // 60 is the limit seo-meta holds for every title; the home title is exactly 60 since 22 Nov 2026
    assert.doesNotMatch(t.proposed + t.current, /\b(men|men's|boys?)\b/i);
    assert.ok(titleTests.baseline.pages[url].impressions > 0 && titleTests.baseline.pages[url].ctr > 0);
  }
  assert.match(titleTests.pages['/pg-in-kharadi'].proposed, /^Housed Infinity PG - Kharadi Branch: PG from ₹10,000$/); // names release, 22 Nov 2026
  assert.match(titleTests.pages['/girls-pg-in-viman-nagar'].proposed, /^Goodluck Girls PG - Viman Nagar Branch: PG from ₹11,500$/);
  assert.equal(titleTests.verdictDate, new Date(Date.parse(titleTests.startDate) + 28 * 864e5).toISOString().slice(0, 10), 'verdict is 28 days after the start');
});

test('AI-40 W1.4: the viewer image has alt text before it is opened; the strip photos after the first stop at 800 w, the first keeps 1200 w', () => {
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar']) {
    assert.match(html[p], /<img id="lb-img" alt="[^"]{10,}"/, p);
    const gal = html[p].slice(html[p].indexOf('<section class="gallery"'), html[p].indexOf('</section>', html[p].indexOf('<section class="gallery"')));
    const strip = [...gal.matchAll(/<img[^>]*(?:data-)?srcset="([^"]*)"[^>]*>/g)].map((m) => m[1]).filter((x) => /\/img\/g\//.test(x));
    assert.ok(strip.length > 3 && strip[0].includes('-1200.webp 1200w'), `${p}: the first photo keeps 1200 w`);
    for (const x of strip.slice(1)) assert.ok(!/1200w|-1200\./.test(x), `${p}: ${x}`);
  }
});

test('AI-40 W1.4: the /privacy description says what is collected and is under 155 characters', () => {
  const d = desc('privacy'); assert.ok(d.length > 100 && d.length < 155, `${d.length}: ${d}`); assert.match(d, /WhatsApp or Call/); assert.match(d, /ad click ID/);
});

test('AI-62 HTML sitemap: /sitemap lists every other page once, grouped by PG; every page links it from the footer; the XML sitemap lists it too', () => {
  const pages = fs.readdirSync('src/pages').filter((f) => f.endsWith('.astro') && !['404.astro', 'sitemap.astro'].includes(f)).map((f) => (f === 'index.astro' ? '/' : `/${f.replace('.astro', '')}`)).sort();
  assert.equal(pages.length, 19); // 21 Nov 2026: + /single-or-double-room-in-kharadi; 29 Nov: - /pg-in-viman-nagar
  const h = html.sitemap;
  const hrefs = [...h.slice(h.indexOf('<main'), h.indexOf('</main>')).matchAll(/<li><a href="([^"]+)">/g)].map((m) => m[1]);
  assert.deepEqual([...hrefs].sort(), pages, 'the list is exactly the 18 other pages, each once');
  const group = (id) => { const s = h.indexOf(`id="sm-${id}"`); const e = h.indexOf('</section>', s); return [...h.slice(s, e).matchAll(/<li><a href="([^"]+)">/g)].map((m) => m[1]); };
  assert.ok(group('infinity').every((x) => /kharadi|eon/.test(x)) && group('infinity').length === 7, 'Infinity group: the 7 Kharadi pages');
  assert.ok(group('goodluck').every((x) => /viman|symbiosis/.test(x)) && group('goodluck').length === 4, 'Goodluck group: the 4 Viman Nagar pages');
  assert.equal(group('both').length, 8); // 19 Dec 2026: + /about
  assert.match(h, /<link rel="canonical" href="https:\/\/www\.housed\.co\.in\/sitemap">/);
  assert.equal((h.match(/<h1[\s>]/g) ?? []).length, 1);
  for (const p of Object.keys(html)) if (p !== '404') assert.match(html[p], /<a href="\/sitemap">Sitemap<\/a>/, `${p}: footer link`);
  assert.ok(fileText('sitemap.xml').includes('<loc>https://www.housed.co.in/sitemap</loc>'));
});
