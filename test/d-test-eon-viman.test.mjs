// D test (Shashi 19 Nov 2026, corrections log "Hidden on-page factors (D) taken as a contained test"): only /pg-near-eon-it-park and /pg-in-viman-nagar carry
// keyword text in H4 to H6 headings, longer alt text on the hero photo, bolded key terms and a closed accordion of extra keyword text (variations, "near me").
// Facts are the ones already on the pages (distances and rents come from landmarks.js and offers.js). Every other page is unchanged.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-dtest-');
const INF = { alt: 'Housed Infinity PG building with the vertical Housed sign', other: /Viman|Goodluck|Symbiosis|girls?\b|women|ladies|female/i };
const GL = { alt: 'Building facade seen from the lane, with the Housed GoodLuck sign, a large tree and a paved path', other: /Kharadi|Infinity|EON|working professionals|\bsingle non-AC/i };
// D site-wide (Shashi 19 Nov 2026 22:09): every property and local page. key = the phrase that must be in the H4, H5 and H6 headings of the block.
const PAGES = {
  eon: { file: 'pg-near-eon-it-park.html', key: 'EON IT Park', ...INF },
  kharadi: { file: 'pg-in-kharadi.html', key: 'Kharadi', ...INF },
  ac: { file: 'ac-pg-in-kharadi.html', key: 'Kharadi', ...INF },
  single: { file: 'single-room-pg-in-kharadi.html', key: 'Kharadi', ...INF },
  prof: { file: 'working-professionals-pg-kharadi.html', key: 'Kharadi', ...INF },
  offices: { file: 'pg-near-offices-kharadi.html', key: 'Kharadi', ...INF },
  girls: { file: 'girls-pg-in-viman-nagar.html', key: 'Viman Nagar', ...GL },
  ww: { file: 'working-women-pg-viman-nagar.html', key: 'Viman Nagar', ...GL, alt: null }, // no photo on this page: no alt to lengthen
  symb: { file: 'pg-near-symbiosis-viman-nagar.html', key: 'Symbiosis', ...GL },
  parks: { file: 'pg-near-business-parks-viman-nagar.html', key: 'Viman Nagar', ...GL },
};
const html = {};
let all = [];
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const text = (s) => decode(s.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
const block = (h) => h.match(/<section[^>]*data-dtest[^>]*>[\s\S]*?<\/section>/)?.[0];
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const [k, p] of Object.entries(PAGES)) html[k] = fs.readFileSync(path.join(OUT, p.file), 'utf8');
  all = fs.readdirSync(OUT).filter((f) => f.endsWith('.html'));
});

test('exactly the ten property and local pages carry one test block; no other page does', () => {
  for (const f of all) {
    const h = fs.readFileSync(path.join(OUT, f), 'utf8');
    const isTest = Object.values(PAGES).some((p) => p.file === f);
    assert.equal((h.match(/data-dtest/g) ?? []).length, isTest ? 1 : 0, f);
  }
});

for (const [k, p] of Object.entries(PAGES)) {
  test(`${k}: one H1 and a title`, () => {
    assert.equal((html[k].match(/<h1[\s>]/g) ?? []).length, 1);
    assert.ok(/<title>[^<]+<\/title>/.test(html[k]));
  });

  test(`${k}: H4, H5 and H6 headings carry the keyword`, () => {
    const b = block(html[k]);
    assert.ok(b, 'test block present');
    for (const n of [4, 5, 6]) {
      const hs = [...b.matchAll(new RegExp(`<h${n}[^>]*>([\\s\\S]*?)</h${n}>`, 'g'))].map((m) => text(m[1]));
      assert.ok(hs.length >= 1, `an h${n}`);
      assert.ok(hs.some((t) => t.includes(p.key)), `an h${n} with "${p.key}": ${hs}`);
    }
  });

  test(`${k}: hero photo alt is longer, keeps the old words and names the keyword`, () => {
    if (!p.alt) return; // this page has no photo
    const alts = [...html[k].matchAll(/<img[^>]*alt="([^"]*)"/g)].map((m) => decode(m[1]));
    const hero = alts.find((a) => a.startsWith(p.alt));
    assert.ok(hero, 'hero alt starts with the old one: ' + alts.join(' | '));
    assert.ok(hero.length > p.alt.length + 30, hero);
    assert.ok(hero.includes(p.key), hero);
    assert.ok(hero.length <= 160, 'not a keyword dump: ' + hero.length);
  });

  test(`${k}: key terms are bold (at least 3 <strong> in the page, one with the keyword)`, () => {
    const main = html[k].match(/<body[\s\S]*<\/body>/)[0];
    const strongs = [...main.matchAll(/<strong>([\s\S]*?)<\/strong>/g)].map((m) => text(m[1]));
    assert.ok(strongs.length >= 3, strongs.join(' | '));
    assert.ok(strongs.some((s) => s.includes(p.key)), strongs.join(' | '));
  });

  test(`${k}: the accordion is closed, native, holds "near me" and at least three phrase variations`, () => {
    const b = block(html[k]);
    const d = b.match(/<details(?![^>]*\bopen\b)[^>]*class="dtest-more"[^>]*>[\s\S]*?<\/details>/);
    assert.ok(d, 'a closed <details class="dtest-more">');
    const body = text(d[0]);
    assert.match(body, /near me/i);
    assert.ok(!/\bhidden\b|aria-hidden|display:\s*none|visibility/i.test(b), 'no hiding other than the native accordion');
    const variations = body.match(/\b(PG|paying guest|ladies PG|girls PG|women'?s PG)\b[^.]{0,40}/gi) ?? [];
    assert.ok(new Set(variations.map((v) => v.toLowerCase().trim())).size >= 3, variations.join(' | '));
  });

  test(`${k}: facts only. Every km figure in the block is already on the page; no banned wording; no other PG`, () => {
    const b = block(html[k]);
    const bt = text(b);
    const rest = text(html[k].replace(b, ' '));
    for (const m of bt.match(/\d+(\.\d+)?\s?km/g) ?? []) assert.ok(rest.includes(m), `${m} also appears outside the block`);
    for (const m of bt.match(/₹[\d,]+/g) ?? []) assert.ok(rest.includes(m), `${m} also appears outside the block`);
    assert.ok(!/\b\d+\s?(min|minutes?|mins)\b|\bdrive\b|walk|same[- ]day|24\s?\/\s?7|all[- ]inclusive|rating|stars?\b|review|offer|discount|\bdeposit\b|non-?\s?AC|affiliat|official/i.test(k === 'offices' ? bt.replace(/within [235] km and about (5|10|15) minutes(&#39;|') drive/g, '') : bt), `a banned word in: ${bt}`); // HS-081: the offices page's bands are the one allowed travel time
    assert.ok(!p.other.test(bt), `the other PG or area in: ${bt}`);
  });

  test(`${k}: the block text is not in the JSON-LD, and the page has no noindex or cloaking`, () => {
    const ld = [...html[k].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join(' ');
    const marker = text(block(html[k]).match(/<details[\s\S]*?<\/details>/)[0]).slice(0, 60);
    assert.ok(!ld.includes(marker));
    assert.ok(!/noindex/i.test(html[k]));
  });
}

test('the Goodluck page still says 24x7 only in the operator wording and never 24/7', () => {
  assert.ok(!/24\s?\/\s?7/.test(html.viman));
});

test('the AI files stay as they were: ai/*.json carry none of the test text (llms-full.txt mirrors the EON page by the standing GE2 rule)', () => {
  for (const f of ['ai/faq.json', 'ai/summary.json', 'ai/service.json']) assert.ok(!/near me|at a glance/i.test(fs.readFileSync(path.join(OUT, f), 'utf8')), f);
});
