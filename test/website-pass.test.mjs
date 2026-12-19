import { inRelease } from '../src/data/release.js';
// The 16 Oct 2026 website pass (A1-A10), checked on a real build of the site.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { offers } from '../src/data/offers.js';
import { placeOf } from '../src/data/landmarks.js';
import { gallery } from '../src/data/gallery.js';
import { quick, quickFor, VARIANT } from '../src/data/quick-answers.js';
import { acQuick } from '../src/data/ac-quick.js'; // W-AI1: the AC page's quick answers carry no Single non-AC
import { faqInfinityQuick } from '../src/data/faq-infinity.js';
import { infinityQuick, goodluckQuick } from '../src/data/w1-pages.js';
import { tmpDir } from './tmp.mjs';
// SEO W1 (26 Oct 2026): the two property pages have their own quick-answer lists (src/data/w1-pages.js).
const PROPERTY_PAGES = ['pg-in-kharadi', 'girls-pg-in-viman-nagar', 'ac-pg-in-kharadi']; // the AC page carries no Organization either (A1 batch, 17 Nov 2026)
const quickOf = (p, prop) => (p === 'ac-pg-in-kharadi' ? acQuick() : p === 'pg-in-kharadi' ? infinityQuick() : p === 'girls-pg-in-viman-nagar' ? goodluckQuick() : quickFor(prop, p));

const OUT = tmpDir('housed-pass-');
const INFINITY = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park'];
const GOODLUCK = ['girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar'];
const PAGES = ['index', ...INFINITY, ...GOODLUCK, 'faq'];
const html = {};
const css = fs.readFileSync('src/styles/global.css', 'utf8');
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const ldBlocks = (p) => [...html[p].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const flat = (blocks) => blocks.flatMap((b) => (b['@graph'] ? b['@graph'] : [b]));

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of PAGES) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
});

// WCAG 2.x contrast ratio of two #rrggbb colours.
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

test('A4: the muted text token is at least 7:1 on the page ground and 7:1 on the grey surface', () => {
  const tok = (n) => { const v = css.match(new RegExp(`--${n}:(#[0-9a-f]{3,6})\\b`, 'i'))[1]; return v.length === 4 ? `#${[...v.slice(1)].map((c) => c + c).join('')}` : v; };
  assert.ok(contrast(tok('muted'), tok('ground')) >= 7, `muted on ground ${contrast(tok('muted'), tok('ground')).toFixed(2)}`);
  assert.ok(contrast(tok('muted'), tok('surface')) >= 7, `muted on surface ${contrast(tok('muted'), tok('surface')).toFixed(2)}`);
});

test('A3: one price order everywhere (Single AC, Double Sharing AC), with the same figures; no Single non-AC price anywhere (operator, 30 Oct 2026)', () => {
  assert.deepEqual(offers.infinity.priceCards.map((c) => [c.l, c.v]), [['Single AC', '₹17,000'], ['Double Sharing AC', '₹10,000']]);
  const order = (s) => ['₹17,000', '₹10,000'].map((v) => s.indexOf(v));
  for (const p of ['index', 'pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park']) {
    // The price cards sit in the page header, above <main>; start at the first card so an earlier mention in prose cannot decide the order.
    const from = Math.max(html[p].indexOf('class="pc-row'), html[p].indexOf('class="pcard'));
    assert.ok(from > 0, `${p}: no price cards found`);
    // /pg-in-kharadi shows no Single non-AC card (24 Oct 2026, operator): its cards are 17,000 then 10,000.
    if (p === 'pg-in-kharadi' || p === 'ac-pg-in-kharadi') { // 26 Oct 2026 (operator): the AC page shows no Single non-AC card either
      const cards = strip(html[p].slice(from, html[p].indexOf('<main')));
      assert.ok(cards.indexOf('₹17,000') >= 0 && cards.indexOf('₹17,000') < cards.indexOf('₹10,000') && !cards.includes('₹14,000'), `${p}: price cards`);
      continue;
    }
    const body = strip(html[p].slice(from));
    const at = order(body);
    assert.ok(at.every((i) => i >= 0), `${p}: a price is missing`);
    assert.ok(at[0] < at[1], `${p}: prices are not in the order 17,000 / 10,000 (${at})`);
    assert.ok(!body.includes('₹14,000'), `${p}: a non-AC price is shown`);
  }
});

test('A3: the third price card spans the row below 1024px and captions are not uppercase or tracked', () => {
  assert.match(css, /@media \(max-width:1023\.98px\)\{\.pc-row \.pc:nth-child\(3\)\{flex-basis:100%\}\}/);
  const rule = css.match(/\.pc \.l\{[^}]*\}/)[0];
  assert.ok(!/uppercase|letter-spacing/.test(rule), rule);
});

test('A5: the inline WhatsApp and Call pair is hidden below 1024px, and the home bar has Call on the same tel: as the inner pages', () => {
  assert.match(css, /@media \(max-width:1023\.98px\)\{\.cta-box,\.page-h \.cta-row\{display:none\}/);
  const bar = fs.readFileSync('src/components/StickyHome.astro', 'utf8');
  assert.match(bar, /href="tel:\+918000580800"/);
  assert.match(bar, /ping\('call'/);
  assert.match(bar, /ping\('wa'/);
  assert.match(html.index, /href="tel:\+918000580800"/);
});

test('A5: every WhatsApp link and ping the page had is still there (Ref G- tagging hooks intact)', () => {
  const js = fs.readFileSync('src/scripts/gclid-ref.js', 'utf8');
  assert.match(js, /wa\.me\//);
  assert.match(js, /Ref G-/);
  for (const p of PAGES) {
    assert.match(html[p], /https:\/\/wa\.me\/918000580800/, p);
    assert.match(html[p], /api\.housed\.co\.in\/c\?k=wa/, `${p}: wa ping`);
  }
});

test('A1: on the AC and landmark pages the side card is not sticky at desktop width (it no longer pins over the FAQ)', () => {
  assert.match(css, /@media \(min-width:1024px\)\{main>\.side\{position:static/);
});

test('A6: the three pages that show a hero photo load it eagerly, high priority, with the PG\'s existing optimised srcset, and preload the same file', () => {
  for (const [p, prop] of [['ac-pg-in-kharadi', 'infinity'], ['pg-near-eon-it-park', 'infinity'], ['pg-near-symbiosis-viman-nagar', 'goodluck']]) {
    const fig = html[p].match(/<figure class="hero-photo[^"]*"[\s\S]*?<\/figure>/);
    assert.ok(fig, `${p}: no hero photo`);
    const id = html[p].includes('fs-photo d-only') ? '01_exterior' : gallery[prop][0].id; // the exterior, where the first photo is already beside the H1
    assert.match(fig[0], new RegExp(`/img/g/${prop}/${id}-800\\.webp`));
    assert.match(fig[0], /loading="eager"/);
    assert.match(fig[0], /fetchpriority="high"/);
    assert.match(html[p], new RegExp(`<link[^>]+rel="preload"[^>]+/img/g/${prop}/${id}-800\\.(?:avif|webp)`));
  }
  for (const f of fs.readdirSync('public/img/g/infinity').concat(fs.readdirSync('public/img/g/goodluck'))) assert.ok(!/hero/i.test(f), `a new hero asset ${f}`);
});

test('A7: the first Infinity gallery photo is positioned so the HOUSED sign is not cropped', () => {
  assert.match(css, /\.g-item img\.focus-sign\{object-position:50% 58%\}/);
  assert.match(fs.readFileSync('src/components/Gallery.astro', 'utf8'), /focus-sign/);
});

test('A2: the home H1 balances its lines and drops to 30px at 420px and below', () => {
  assert.match(html.index, /<h1 class="h1-balance"/);
  assert.match(css, /\.page-h h1\.h1-balance\{text-wrap:balance\}/);
  assert.match(css, /@media \(max-width:420px\)\{\.page-h h1\.h1-balance\{font-size:1\.875rem\}\}/);
});

test('A7: between 700 and 1023px the photo strip grows with the viewport so the sign (about 0.325 of the photo width tall) always fits', () => {
  assert.match(css, /@media \(min-width:700px\) and \(max-width:1023\.98px\)\{\.gallery,\.hero-photo\{height:calc\(\(100vw - 2\*var\(--gx\)\)\*\.36\)\}\}/);
});

test('A9: the EON IT Park drive time from Housed Infinity PG is 6 minutes, everywhere it is stated', () => {
  assert.equal(placeOf('infinity', 'eon-it-park').min, 6);
  for (const p of ['pg-in-kharadi', 'pg-near-eon-it-park', 'ac-pg-in-kharadi']) {
    const t = strip(html[p]);
    assert.ok(!/\b8 min(?:ute)?s?\b[^.]{0,40}EON|EON[^.]{0,40}\b8 min/.test(t), `${p} still says 8 minutes to EON`);
  }
});

test('A10: the Goodluck gallery opens with the two-bed room, the second two-bed room, the single bed room, the bathroom (Shashi, 19 Dec 2026)', () => {
  // Ids are the photo files (02_common-area is the lounge); the alt text says what each shows.
  const first = gallery.goodluck.slice(0, 4).map((g) => `${g.id} ${g.alt}`);
  [/^06_room Room with two single beds/, /^11_room Room with two beds/, /^03_room Room with one bed/, /^05_bathroom Bathroom/].forEach((re, i) => assert.match(first[i], re, `position ${i + 1}: ${first[i]}`));
});

test('FAQPage: present at most once per page, across all JSON-LD blocks (no duplicate)', () => {
  for (const p of PAGES) {
    const n = flat(ldBlocks(p)).filter((b) => b['@type'] === 'FAQPage').length;
    assert.ok(n <= 1, `${p} has ${n} FAQPage objects`);
  }
});

test('no gender word on an Infinity page beyond "co-living" (page copy, title, description and the page\'s own JSON-LD)', () => {
  const GENDER = /\b(girls?|boys?|women|woman|men|ladies|gents|male|female|bachelors?)\b/i;
  // Shashi, 19 Dec 2026 (HS-103): this one FAQ, on these two pages, is the exception. Nothing else is.
  const allow = (p, s) => (['pg-in-kharadi', 'single-room-pg-in-kharadi'].includes(p) ? s.replaceAll('Is this a boys PG in Kharadi?', '').replaceAll('is-this-a-boys-pg-in-kharadi', '').replaceAll('It is open to working men and women; most residents are men.', '') : s);
  for (const p of INFINITY) {
    const h = html[p];
    // Everything between the site header and the footer: the H1, the hero photo's alt text and the intro as well as <main>. The nav and footer are shared across properties and are not Infinity copy.
    const main = strip(h.slice(h.indexOf('</header>'), h.indexOf('<footer'))).replace(p === 'pg-in-kharadi' ? /For working professionals, men and women\./g : /(?!)/, ''); // 19 Dec 2026 (item 22): stated once
    const meta = decode(h.match(/<title>([^<]*)<\/title>/)[1] + ' ' + (h.match(/name="description" content="([^"]*)"/) || [, ''])[1]);
    const own = JSON.stringify(flat(ldBlocks(p)).filter((b) => !['Organization', 'WebSite'].includes(b['@type'])));
    for (const [what, s] of [['main', allow(p, main)], ['meta', meta], ['json-ld', allow(p, own)]]) assert.ok(!GENDER.test(s), `${p} ${what}: "${s.match(GENDER)?.[0]}"`);
  }
});

// ---- A8: eight quick answers per PG, in the page body and in the one merged FAQPage ----
const A8 = [['pg-in-kharadi', 'infinity'], ['ac-pg-in-kharadi', 'infinity'], ['pg-near-eon-it-park', 'infinity'],
  ['girls-pg-in-viman-nagar', 'goodluck'], ['pg-near-symbiosis-viman-nagar', 'goodluck'], ['working-women-pg-viman-nagar', 'goodluck']];
const bodyText = (p) => decode(strip(html[p].slice(html[p].indexOf('<body'))).replace(/<a [^>]*>([^<]*)<\/a>/g, '$1').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
const norm = (x) => x.replace(/\s+/g, ' ').trim();

test('A8: each of the seven pages has exactly one FAQPage, every block parses, and it holds all eight quick questions', () => {
  for (const [p, prop] of [...A8, ['faq', null]]) {
    const faqs = flat(ldBlocks(p)).filter((b) => b['@type'] === 'FAQPage');
    assert.equal(faqs.length, 1, `${p}: ${faqs.length} FAQPage objects`);
    const names = faqs[0].mainEntity.map((e) => e.name);
    if (p !== 'faq') assert.equal(new Set(names.map((n) => n.toLowerCase())).size, names.length, `${p}: a question appears twice`); // /faq lists two PGs, and a question both word the same is asked once for each
    for (const q of prop ? quickOf(p, prop) : [...faqInfinityQuick(), ...quick('goodluck', VARIANT.faq)]) {
      const hit = faqs[0].mainEntity.find((e) => e.name === q.q);
      assert.ok(hit, `${p}: FAQPage lacks "${q.q}"`);
      assert.equal(hit.acceptedAnswer.text, q.a, `${p}: FAQPage answer differs from the page for "${q.q}"`);
    }
  }
});

test('A8 and AEO pass: on every page of a PG, and on the home page, the LodgingBusiness and the FAQPage are one @graph in one block; /faq has the FAQPage as one block', () => {
  const graphs = { 'pg-in-kharadi': ['LodgingBusiness', 'Accommodation', 'Accommodation'], 'girls-pg-in-viman-nagar': ['LodgingBusiness', 'Accommodation', 'Accommodation'], 'ac-pg-in-kharadi': ['LodgingBusiness', 'Accommodation', 'Accommodation'], 'pg-near-eon-it-park': ['LodgingBusiness'],
    'pg-near-symbiosis-viman-nagar': ['LodgingBusiness'], 'working-women-pg-viman-nagar': ['LodgingBusiness'], index: ['LodgingBusiness', 'LodgingBusiness'] };
  for (const [p, types] of Object.entries(graphs)) {
    const g = ldBlocks(p).filter((b) => b['@graph']);
    assert.equal(g.length, 1, p);
    assert.deepEqual(g[0]['@graph'].map((n) => [n['@type']].flat()[0]).sort(), // a property page's LodgingBusiness is also typed LocalBusiness (SEO W1)
       ['FAQPage', ...types].sort(), p);
    assert.equal(ldBlocks(p).filter((b) => b['@type'] === 'FAQPage').length, 0, `${p}: no FAQPage outside the graph`);
  }
  assert.equal(ldBlocks('faq').filter((b) => b['@type'] === 'FAQPage').length, 1, 'faq');
});

test('AEO pass: every commute row link has an accessible name that starts with its visible text (axe label-content-name-mismatch)', () => {
  let rows = 0;
  for (const p of ['pg-in-kharadi', 'pg-near-eon-it-park', 'girls-pg-in-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'working-women-pg-viman-nagar']) {
    for (const m of html[p].matchAll(/<li><a href="https:\/\/www\.google\.com\/maps\/dir[^"]*" aria-label="([^"]*)">([\s\S]*?)<\/a><\/li>/g)) {
      rows++;
      const visible = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      assert.ok(m[1].startsWith(visible), `${p}: "${m[1]}" does not start with "${visible}"`);
    }
  }
  assert.ok(rows >= 35, `${rows} commute rows checked`);
});

test('A8: the eight answers are in the page body; one FAQ list per page on the release pages (19 Dec 2026, item 11)', () => {
  for (const [p, prop] of A8) {
    const qa = [...html[p].matchAll(/<section class="quick"[\s\S]*?<\/section>/g)];
    if (inRelease(`/${p}`)) assert.equal(qa.length, 0, `${p}: release pages have the one FAQ list`);
    else {
      assert.equal(qa.length, 1, `${p}: quick block`);
      assert.equal([...qa[0][0].matchAll(/<div class="qa">/g)].length, 8, `${p}: eight Q and A`);
      assert.ok(!/<details/.test(qa[0][0]), `${p}: the block is not an accordion`);
    }
    const t = bodyText(p);
    for (const q of quickOf(p, prop)) {
      assert.ok(t.includes(norm(q.q)), `${p}: question missing: ${q.q}`);
      assert.ok(t.includes(norm(q.a)), `${p}: answer missing: ${q.a}`);
    }
  }
  const faq = (html.faq.match(/<div class="qa">/g) || []).length;
  assert.equal(faq, 16, '/faq: eight per PG');
});

test('A8: the answer sheet facts are in the answers: prices from offers.js, terms, meals, walkable, move-in', () => {
  const inf = quick('infinity').map((x) => x.a).join(' '), gld = quick('goodluck').map((x) => x.a).join(' ');
  for (const v of ['₹17,000', '₹10,000']) assert.ok(inf.includes(v), v);
  assert.ok(!inf.includes('₹14,000'), 'no non-AC price in the Infinity answers (operator, 30 Oct 2026)');
  for (const v of ['₹11,500', '₹15,000', '₹17,500']) assert.ok(gld.includes(v), v);
  assert.ok(!gld.includes('₹22,000'), 'no Goodluck single price (HS-056 F)');
  assert.match(inf, /Meals are pure vegetarian and included in the rent/);
  assert.doesNotMatch(inf, /breakfast|dinner|all three meals/i); // 18 Nov 2026 (operator): no meal schedule
  assert.match(inf, /residents can cook/);
  assert.match(inf, /near EON IT Park Phase 1 1\.8 km, Phase 2 2\.2 km by road/); // distances only since 24 Oct 2026; phases from 30 Oct 2026 (operator)
  assert.match(inf, /Rent covers meals, WiFi, housekeeping, maintenance, security, power backup and two-wheeler parking\. Electricity is billed on actuals\. There is no other monthly charge\./); // P2-2 (30 Oct 2026) adds sentences after it
  for (const t of [inf, gld]) assert.match(t, /A ₹1,000 pre-booking fee holds the room and is adjusted against rent\./);
  assert.match(inf, /we will tell you which rooms are open and arrange a visit/); // no availability claim on an Infinity page since 24 Oct 2026 (operator)
  assert.doesNotMatch(inf, /available now|short notice/);
  assert.match(gld, /Meals are pure vegetarian, with Jain options\./);
  assert.match(gld, /Sky One Corporate Park is about 1\.6 km walk/); // shortest Google Maps distance with its mode (18 Dec 2026); no walk or drive time
  assert.doesNotMatch(gld, /(?<!km )walk(?!ing or by road)|drive|minutes?/i);
  assert.match(gld, /Mini cooking is allowed/);
  assert.doesNotMatch(gld, /available now|move[- ]in now/i); // audit ticket 02, 19 Nov 2026: no availability promise
  assert.match(gld, /AC on request at extra charge; listed prices are without AC\./);
  for (const t of [inf, gld]) assert.match(t, /deposit is one month's rent, the lock-in is 3 months and the notice period is one month\. There is no brokerage\. The deposit is refunded as per the Terms page\./);
  // the distances the card shows are the ones the answers give, and "within 2 km" holds for every place named with it
  for (const id of ['city-vista', 'panchshil-business-hub', 'wtc-kharadi']) assert.ok(placeOf('infinity', id).km <= 2, id);
});

test('A8 rules: no gender word in Infinity answers; no bed counts, "same day", offer, discount or superlative in any answer', () => {
  for (const v of [0, 1, 2]) {
    const inf = quick('infinity', v).map((x) => `${x.q} ${x.a}`).join(' ');
    assert.ok(!/\b(girls?|boys?|women|woman|men|ladies|gents|male|female)\b/i.test(inf), `infinity v${v}`);
    for (const t of [inf, quick('goodluck', v).map((x) => `${x.q} ${x.a}`).join(' ')]) {
      assert.ok(!/same[- ]day/i.test(t), t);
      assert.ok(!/\b\d+\s+(?:beds?|rooms?|seats?|vacanc)/i.test(t), `a count: ${t}`);
      assert.ok(!/\b(offers?|discounts?|deals?|cashback|free)\b/i.test(t), `an offer: ${t}`);
      assert.ok(!/\b(best|top|finest|leading|largest|cheapest|lowest|number one|no\.? ?1|unmatched|premium|luxury|ultimate|only)\b/i.test(t), `a superlative: ${t}`);
    }
  }
});

test('Decision 4: the Organization says "a PG for women in Viman Nagar", not "girls only"', () => {
  for (const p of PAGES.filter((x) => !PROPERTY_PAGES.includes(x) && !['pg-near-eon-it-park', 'pg-near-symbiosis-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-business-parks-viman-nagar', 'pg-near-offices-kharadi', 'working-professionals-pg-kharadi', 'single-room-pg-in-kharadi'].includes(x))) { // property pages carry no Organization (SEO W1, 26 Oct 2026; the AC page since A1, 17 Nov 2026; the eight landmark and working-women pages since audit ticket 01, 19 Nov 2026)
    const org = flat(ldBlocks(p)).find((b) => b['@type'] === 'Organization');
    assert.match(org.description, /Goodluck Girls PG, a PG for women in Viman Nagar from ₹11,500/, p);
    assert.ok(!/girls only/i.test(org.description), p);
  }
});

test('Decision 5: the home bar reads Kharadi / Viman Nagar / Call on one line each, with the WhatsApp icon, and the aria-labels name WhatsApp', () => {
  const bar = html.index.match(/<div class="cta-bar">[\s\S]*?<\/div>/)[0];
  const links = [...bar.matchAll(/<a [^>]*aria-label="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], m[2].replace(/<[^>]+>/g, '').trim()]);
  assert.deepEqual(links, [['WhatsApp Kharadi', 'Kharadi'], ['WhatsApp Viman Nagar', 'Viman Nagar'], ['Call 080005 80800', 'Call']]);
  assert.equal((bar.match(/class="icon"/g) || []).length, 2);
  assert.match(css, /\.cta-bar \.btn\{white-space:nowrap\}/);
});

test('/faq: every visible question, in both PGs, is in the one FAQPage with its own answer (a question both PGs share keeps both answers)', () => {
  const visible = (html.faq.match(/<summary><h4[^>]*>/g) || []).length + (html.faq.match(/<div class="qa">/g) || []).length;
  const faq = flat(ldBlocks('faq')).find((b) => b['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, visible, `${faq.mainEntity.length} in the FAQPage, ${visible} visible`);
  const t = bodyText('faq');
  for (const e of faq.mainEntity) assert.ok(t.includes(norm(e.acceptedAnswer.text)), `answer not visible: ${e.name}`);
  // the Goodluck answer to a question the Kharadi list also asks is still there
  assert.ok(faq.mainEntity.some((e) => e.name === 'Goodluck Girls PG: What is included in the rent?' && /AC on request/.test(e.acceptedAnswer.text)));
  assert.ok(faq.mainEntity.some((e) => e.name === 'Housed Infinity PG: What is included in the rent?' && !/AC on request/.test(e.acceptedAnswer.text)), 'the Infinity copy carries its property name (22 Nov 2026)');
});

test('AEO pass: no question name repeats within the FAQPage of the home page or /faq; the Goodluck copies of the twelve shared questions are prefixed and shown prefixed', () => {
  for (const p of ['index', 'faq']) {
    const faq = flat(ldBlocks(p)).find((b) => b['@type'] === 'FAQPage');
    const names = faq.mainEntity.map((e) => e.name.trim().toLowerCase());
    assert.equal(new Set(names).size, names.length, `${p}: repeated question names`);
    const prefixed = faq.mainEntity.filter((e) => e.name.startsWith('Goodluck Girls PG: '));
    assert.ok(prefixed.length >= 12, `${p}: the twelve shared Goodluck questions are prefixed (every Goodluck question carries the name since 22 Nov 2026)`);
    const t = bodyText(p);
    for (const e of prefixed) assert.ok(t.includes(norm(e.name)), `${p}: prefixed question is visible: ${e.name}`);
  }
});

test('/faq: the two quick-answer regions have different names and the chip nav links to them', () => {
  const labels = [...html.faq.matchAll(/<h3 id="quick-[a-z]+" class="qh">([^<]*)<\/h3>/g)].map((m) => m[1]);
  assert.deepEqual(labels, ['Quick answers: Housed Infinity PG', 'Quick answers: Goodluck Girls PG']);
  assert.match(html.faq, /href="#quick-kharadi"/);
  assert.match(html.faq, /href="#quick-viman"/);
});

// ---- Decisions of 16 Oct, items 1-6 ----
const SERVED = ['index', 'pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'faq'];
const serveFile = (f) => fs.readFileSync(path.join(OUT, f), 'utf8');

test('item 1 (18 Nov 2026, operator): at both properties meals are "meals included", with no meal schedule; both tiles read "Veg meals included"', () => {
  const t = (p) => bodyText(p);
  assert.match(html['pg-in-kharadi'], /Veg meals included/);
  assert.ok(!/2 a day|twice daily/.test(html['pg-in-kharadi']), 'old tile text');
  for (const p of [...INFINITY, ...GOODLUCK]) assert.ok(!/all three meals|\bbreakfast\b|\blunch\b|\bdinner\b/i.test(t(p)), `${p}: a meal-schedule phrase`);
  const terms = decode(strip(serveFile('terms.html')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  assert.match(terms, /Meals \(home-cooked vegetarian\) are included at both PGs/);
  const full = serveFile('llms-full.txt');
  assert.ok(!/all three meals/i.test(full));
  assert.match(serveFile('llms.txt') + full, /Meals are included, pure vegetarian and home-cooked\./);
  assert.match(html['girls-pg-in-viman-nagar'], /Veg meals included/, 'Goodluck tile');
});

test('item 2: the Infinity "what is included" answer is the operator\'s, and the existing included-items copy is still there', () => {
  assert.ok(quick('infinity', 0)[2].a.startsWith('Rent covers meals, WiFi, housekeeping, maintenance, security, power backup and two-wheeler parking. Electricity is billed on actuals. There is no other monthly charge.')); // P2-2 (30 Oct 2026) adds sentences after it
  // B3 (23 Oct 2026): /pg-in-kharadi no longer repeats the included-items question below the Quick answers; the operator's answer above is the one copy there.
  assert.ok(bodyText('pg-in-kharadi').includes(norm(quick('infinity', 0)[2].a)));
});

test('item 3: "immediate move-in" is gone from every served file; the price strip says "move in at short notice"', () => {
  for (const f of fs.readdirSync(OUT, { recursive: true }).filter((x) => /\.(html|txt|json|md|xml)$/.test(x))) assert.ok(!/immediate move/i.test(serveFile(f)), f);
  assert.doesNotMatch(html['pg-in-kharadi'], /short notice/); // removed from the price strip on 24 Oct 2026 (operator)
  assert.ok(!/same[- ]day/i.test(SERVED.map((p) => bodyText(p)).join(' ')), 'same day');
});

test('item 4: Sky One is "about 1.8 km, a 20-minute walk"; "walking distance" is said only of the two Symbiosis campuses', () => {
  for (const p of GOODLUCK) {
    const t = bodyText(p);
    assert.ok(!/Sky One[^.?!]*walking distance|walking distance[^.?!]*Sky One/.test(t), `${p}: Sky One walkable`);
  }
  // SEO W1 (26 Oct 2026): /girls-pg-in-viman-nagar gives no walk or drive time, only kilometres by road.
  for (const p of GOODLUCK) { assert.match(bodyText(p), /Sky One Corporate Park is about 1\.6 km walk/, p); assert.doesNotMatch(bodyText(p), /20-minute walk|walking distance/, p); }
});

test('item 5: every terms answer carries the ₹1,000 pre-booking fee sentence, in its three wordings', () => {
  for (const prop of ['infinity', 'goodluck']) for (const v of [0, 1, 2]) assert.match(quick(prop, v)[7].a, /₹1,000 pre-booking fee[^.]*adjusted against rent\./);
});

test('item 6: the Kharadi distance standard (17 Oct 2026) is on every Infinity page; no Global Business Hub, ITPL or AP4 on any served page, and no stale Gera or ITPP minutes', () => {
  const STD = 'Near EON IT Park Phase 1 1.8 km, Phase 2 2.2 km by road. World Trade Center (WTC) Kharadi, City Vista and Panchshil Business Hub are within 2 km. ITPP 1.4 km by road, BNY (Prestige Alphatech) 1.5 km by road and Gera Commerzone 2.1 km walk.'; // 24 Oct 2026 (operator): distances only
  // B3 (23 Oct 2026): /pg-in-kharadi asks the distance question once, in its Quick answers; the repeat below them, which carried this sentence, is gone.
  for (const p of INFINITY.filter((x) => x !== 'pg-in-kharadi')) assert.ok(bodyText(p).includes(STD), `${p}: the standard sentence`);
  for (const f of fs.readdirSync(OUT, { recursive: true }).filter((x) => /\.(html|txt|json|md|xml)$/.test(x))) {
    const t = serveFile(f);
    assert.ok(!/\bITPL\b/.test(t), `${f}: ITPL`); // AP4 Tech Park joined the Kharadi list on 18 Dec 2026
    assert.ok(!/Global Business Hub/i.test(t), `${f}: Global Business Hub is off every Kharadi list, pin and sentence`);
    assert.ok(!/Gera Commerzone[^.\n]{0,40}\b(?:9 min|9 minutes)\b|\b(?:9 min|9 minutes)\b[^.\n]{0,40}Gera Commerzone/.test(t), `${f}: a stale 9 min next to Gera Commerzone`);
    assert.ok(!/ITPP[^.\n]{0,40}\b(?:7 min|7 minutes)\b|\b(?:7 min|7 minutes)\b[^.\n]{0,40}ITPP/.test(t), `${f}: a stale 7 min next to ITPP`);
  }
});

test('W-AI2: the Infinity section of /faq, its JSON-LD, the meta description and the lede have no travel-time, commute or non-AC wording and no room price but Single AC and Double Sharing AC', () => {
  const vis = html.faq.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
  const text = (t) => decode(t.replace(/<[^>]+>/g, ' ')); // tags stripped: ids and hrefs are not visible text
  const sec = text(vis.slice(vis.indexOf('id="kharadi"'), vis.indexOf('id="viman"')));
  const head = text(vis.slice(vis.indexOf('<section class="page-h">'), vis.indexOf('<main'))) + ' ' + decode(html.faq.match(/<meta name="description" content="([^"]*)"/)[1]);
  const ld = flat(ldBlocks('faq')).filter((b) => b['@type'] === 'FAQPage')[0].mainEntity
    .filter((e) => !/Goodluck|Viman|Symbiosis|girls|Mhada/i.test(e.name + e.acceptedAnswer.text)).map((e) => e.name + ' ' + e.acceptedAnswer.text).join(' ');
  for (const [where, t] of [['Infinity section', sec], ['head, meta and lede', head], ['Infinity JSON-LD', ld]]) {
    assert.doesNotMatch(t, /minute|drive|commute|non-?AC|\bmins?\b/i, `${where}`);
  }
  const prices = new Set(sec.match(/₹[\d,]+/g));
  assert.deepEqual([...prices].sort(), ['₹1,000', '₹10,000', '₹17,000'], 'the only amounts are the two room prices and the pre-booking fee');
});
