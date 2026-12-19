// New page "Single or double room in Kharadi" for Housed Infinity PG (Shashi 21 Nov 2026): an answer-first block of 40 to 80 words, a pricing table, the terms that are the same in every
// room, distances by road in km, a visible "Last updated" date, FAQPage and BreadcrumbList JSON-LD, a WhatsApp and call CTA and no form. A new URL: no existing page links to it yet.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';
const ledger = JSON.parse(fs.readFileSync('lastmod-ledger.json', 'utf8')).pages;
const long = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const URL_PATH = '/single-or-double-room-in-kharadi';
const OUT = tmpDir('housed-sod-');
let h, all = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const text = (s) => decode(s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
const ld = () => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'] ?? [JSON.parse(m[1])]);
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of fs.readdirSync(OUT).filter((f) => f.endsWith('.html'))) all[f] = fs.readFileSync(path.join(OUT, f), 'utf8');
  h = all['single-or-double-room-in-kharadi.html'];
  assert.ok(h, 'the page is built at ' + URL_PATH);
});

test('title, H1, canonical, indexable, one H1', () => {
  assert.match(h, /<title>Single or double room in Kharadi[^<]*<\/title>/);
  assert.equal((h.match(/<h1[\s>]/g) ?? []).length, 1);
  assert.match(text(h.match(/<h1[\s\S]*?<\/h1>/)[0]), /^Single or double room in Kharadi$/);
  assert.match(h, /<link rel="canonical" href="https:\/\/www\.housed\.co\.in\/single-or-double-room-in-kharadi"/);
  assert.ok(!/noindex/i.test(h));
  assert.match(h, /<meta name="description" content="[^"]{60,160}"/);
});

test('the answer-first block: 40 to 80 words, directly under the H1, names the three rents', () => {
  const m = h.match(/<p[^>]*data-answer[^>]*>([\s\S]*?)<\/p>/);
  assert.ok(m, 'a paragraph marked data-answer');
  const t = text(m[1]);
  const n = t.split(/\s+/).length;
  assert.ok(n >= 40 && n <= 80, `${n} words`);
  for (const s of ['₹17,000', '₹10,000']) assert.ok(t.includes(s), s);
  assert.ok(h.indexOf('data-answer') < h.indexOf('<table'), 'the answer comes before the table');
});

test('pricing table: per person per month, Single AC 17,000, Double Sharing AC 10,000', () => {
  const t = h.match(/<table[\s\S]*?<\/table>/)[0];
  assert.match(text(t), /per person per month/i);
  const rows = [...t.matchAll(/<tr>\s*<th scope="row">([\s\S]*?)<\/th>([\s\S]*?)<\/tr>/g)].map((m) => [text(m[1]), text(m[2])]);
  assert.deepEqual(rows.map((r) => r[0]), ['Single AC', 'Double Sharing AC']);
  assert.ok(rows[0][1].includes('₹17,000') && rows[1][1].includes('₹10,000'));
});

test('the same in every room: meals (pure veg), electricity on actuals, deposit one month refundable, lock-in 3 months, 24x7 CCTV', () => {
  const sec = h.match(/<section[^>]*data-same[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(sec, 'a section marked data-same');
  const t = text(sec);
  for (const re of [/meals included/i, /pure veg/i, /electricity[^.]*actuals/i, /deposit[^.]*one month[^.]*refundable/i, /lock-in[^.]*3 months/i, /24x7 CCTV/]) assert.match(t, re);
});

test('distances with their mode: EON IT Park Phase 1 1.8, Phase 2 2.2 (by road), BNY 1.5 by road, WTC Kharadi 1.8 walk, Gera Commerzone 2.1 walk', () => {
  const sec = h.match(/<section[^>]*data-distances[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(sec, 'a section marked data-distances');
  const t = text(sec);
  for (const re of [/EON IT Park Phase 1[^.]*1\.8 km/, /EON IT Park Phase 2[^.]*2\.2 km/, /BNY[^.]*1\.5 km by road/, /WTC[^.]*1\.8 km walk/, /Gera Commerzone[^.]*2\.1 km walk/, /by road/i]) assert.match(t, re);
});

test('a visible "Last updated" date, in a <time> element', () => {
  const iso = ledger['/single-or-double-room-in-kharadi'].lastmod;
  assert.match(h, new RegExp(`Last updated:?\\s*<time datetime="${iso}">${long(iso)}</time>`));
});

test('JSON-LD: FAQPage equals the visible questions; BreadcrumbList equals a visible breadcrumb', () => {
  const g = ld();
  const faq = g.find((n) => n['@type'] === 'FAQPage'), bc = g.find((n) => n['@type'] === 'BreadcrumbList');
  assert.ok(faq && bc);
  const faqSec = h.match(/<section[^>]*aria-labelledby="faqs"[\s\S]*?<\/section>/)[0]; // the page's menu has its own <details>
  const visibleQs = [...faqSec.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>/g)].map((m) => text(m[1]));
  assert.deepEqual(faq.mainEntity.map((q) => q.name), visibleQs);
  assert.ok(faq.mainEntity.length >= 4);
  assert.deepEqual(bc.itemListElement.map((i) => [i.position, i.name, new URL(i.item).pathname]), [[1, 'Home', '/'], [2, 'PG in Kharadi', '/pg-in-kharadi'], [3, 'Single or double room in Kharadi', URL_PATH]]);
  const nav = h.match(/<nav[^>]*aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav, 'a visible breadcrumb');
  assert.match(text(nav), /Home\s*[›>/]\s*PG in Kharadi\s*[›>/]\s*Single or double room in Kharadi/);
  assert.ok(!g.some((n) => ['Organization', 'LodgingBusiness'].includes(n['@type'])), 'no Organization naming both PGs');
});

test('sitemap lists the page; the page links to /pg-in-kharadi; only /pg-in-kharadi (21 Nov), the three Kharadi room-choice pages (24 Nov) and the HTML sitemap link to it', () => {
  assert.match(fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8'), /<loc>https:\/\/www\.housed\.co\.in\/single-or-double-room-in-kharadi<\/loc>/);
  assert.ok((h.match(/href="\/pg-in-kharadi"/g) ?? []).length >= 2);
  const MAY_LINK = ['single-or-double-room-in-kharadi.html', 'sitemap.html', 'pg-in-kharadi.html', 'ac-pg-in-kharadi.html', 'single-room-pg-in-kharadi.html', 'working-professionals-pg-kharadi.html'];
  for (const [f, x] of Object.entries(all)) if (!MAY_LINK.includes(f)) assert.ok(!x.includes(URL_PATH), `${f} must not link to the new page`);
});

test('CTA is WhatsApp or a call to 8000580800; no form, input, select or textarea', () => {
  assert.match(h, /href="https:\/\/wa\.me\/918000580800/);
  assert.match(h, /href="tel:\+918000580800"/);
  assert.ok(!/<(form|input|select|textarea)\b/i.test(h));
  assert.ok(!/\b(?!8000580800)\d{10}\b/.test(text(h)), 'no other phone number');
});

test('copy guard: PG for working professionals; no men, travel time, offer, ₹14,000, year, meal timing, competitor, rating, other PG', () => {
  const t = text(h.match(/<body[\s\S]*<\/body>/)[0]);
  assert.match(t, /PG for working professionals/);
  const bad = /\bmen\b|men's|\bmale\b|gents|\bboys?\b|\bminutes?\b|\bmins?\b|\bdrive|(?<!km )\bwalk(?!ing or by road)|same[- ]day|24\s?\/\s?7|all[- ]inclusive|\boffers?\b|discount|₹14,000|14,000|established|since 20\d\d|since \d{4}|meal timing|breakfast at|lunch at|dinner at|\d\s?(am|pm)\b|stanza|zolo|nestaway|colive|oyo|cofynd|justdial|magicbricks|housing\.com|rating|\bstars?\b|reviews?\b|Goodluck|Viman|girls|women|ladies/i;
  assert.ok(!bad.test(t), `banned wording: ${t.match(bad)?.[0]}`);
});

test('every in-page anchor lands on an element of the page (the sticky bar "Book a visit" has no form to open)', () => {
  const ids = new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of h.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(m[1]), `#${m[1]} has no target`);
});
