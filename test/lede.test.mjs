// The definition-first opening line on /pg-in-kharadi, /pg-near-eon-it-park and /girls-pg-in-viman-nagar (GSC pass, 20 Oct 2026), checked on a real build.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { offers } from '../src/data/offers.js';
import { placeOf } from '../src/data/landmarks.js';
import { lede } from '../src/data/lede.js';
import { ledeKharadi } from '../src/data/lede-kharadi.js';
import { goodluck as w1Goodluck, infinity as w1Infinity } from '../src/data/w1-pages.js';
import { tmpDir } from './tmp.mjs';
// W-AI1 (26 Oct 2026): /pg-in-kharadi's opening line is in lede-kharadi.js (lede.js is shared, so editing it would move other pages' sitemap lastmod).
// SEO W1 (26 Oct 2026): /girls-pg-in-viman-nagar's line carries no travel time and is in w1-pages.js.
const ledeOf = (p) => (p === '/pg-in-kharadi' ? ledeKharadi : p === '/girls-pg-in-viman-nagar' ? w1Goodluck.lede : lede[p]);

const OUT = tmpDir('housed-lede-');
const PATHS = ['/pg-in-kharadi', '/pg-near-eon-it-park', '/girls-pg-in-viman-nagar'];
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
// the visible text from the H1 on, as one string
const text = (h) => { const c = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/g, ' '); return decode(c.slice(c.indexOf('<h1')).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(); };
const REQUIRED = {"/pg-in-kharadi": ["PG in Kharadi", "EON IT Park"], "/pg-near-eon-it-park": ["PG near EON IT Park"], "/girls-pg-in-viman-nagar": ["PG in Viman Nagar"]};

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of PATHS) html[p] = fs.readFileSync(path.join(OUT, `${p.slice(1)}.html`), 'utf8');
});

test('each of the three pages carries its opening line, exactly once, as a visible paragraph', () => {
  for (const p of PATHS) {
    assert.ok(ledeOf(p), `${p} has a line`);
    const n = html[p].split(`<p class="lede">${ledeOf(p)}</p>`).length - 1;
    assert.equal(n, 1, `${p}: the line appears once`);
  }
});

test('the line is one sentence, and the first 150 words of the page text hold its figures', () => {
  for (const p of PATHS) {
    assert.equal((ledeOf(p).match(/[.!?](\s|$)/g) ?? []).length, 1, `${p}: one sentence`);
    const first150 = text(html[p]).split(' ').slice(0, 150).join(' ');
    assert.ok(first150.includes(ledeOf(p)), `${p}: the whole line sits within the first 150 words of the page text`);
  }
});

test('every figure in the line is the site\'s own: prices from offers.js, minutes from landmarks.js', () => {
  const card = (k, l) => offers[k].priceCards.find((c) => c.l === l).v;
  const eon = placeOf('infinity', 'eon-it-park').min, law = placeOf('goodluck', 'symbiosis-law-school').min;
  for (const p of PATHS.slice(0, 2)) {
    assert.ok((p === '/pg-in-kharadi' ? ledeOf(p).includes(`from ${card('infinity', 'Double Sharing AC')}`) : ledeOf(p).includes(card('infinity', 'Double Sharing AC'))), `${p} prices`); // AI-93: /pg-in-kharadi states the rent from, the Double Sharing AC price
    // 24 Oct 2026 (operator): /pg-in-kharadi carries no travel time; its line says "near EON IT Park".
    if (p === '/pg-in-kharadi') assert.ok(ledeOf(p).includes('EON IT Park Phase 1') && ledeOf(p).includes('Phase 2') && ledeOf(p).includes('3-month lock-in') && !/minutes|by drive/.test(ledeOf(p)), `${p} gives the EON IT Park phases and the lock-in, no travel time`); // AI-93, 17 Nov 2026 // 24 Oct 2026 (operator)
  }
  assert.ok(ledeOf('/girls-pg-in-viman-nagar').includes(card('goodluck', 'Triple sharing')));
  assert.ok(!/minutes|by drive|\bmin\b/.test(ledeOf('/girls-pg-in-viman-nagar')), 'no travel time on the Goodluck line (SEO W1)');
  for (const v of [...Object.values(lede), ledeOf('/girls-pg-in-viman-nagar')]) assert.ok(!/\d/.test(v.replace(/₹[\d,]+|\b\d+ minutes|\b\d\.\d km|3-month|Phase [12]/g, '')), `no other number in: ${v}`);
});

test('the search phrases are in, once each, and nothing the site does not already say', () => {
  for (const [p, phrases] of Object.entries(REQUIRED)) for (const ph of phrases) assert.equal(ledeOf(p).split(ph).length - 1, 1, `${p}: "${ph}" once`);
  for (const p of PATHS) {
    assert.ok(!/avishya|updated|as of|9,850|four|upgrade|offer|discount|free|cheapest|premium|luxury|best|top|finest|leading/i.test(ledeOf(p).replace('EON Free Zone', '')), `${p}: a banned word`);
    if (p !== '/girls-pg-in-viman-nagar') assert.ok(!/\b(girls?|women|woman|ladies|female)\b/i.test(ledeOf(p)), `${p}: no gender word on an Infinity page`);
  }
});

test('the opening line is not a duplicate of any sentence on the other Kharadi pages (WB2) and keeps the title and H1', () => {
  assert.notEqual(ledeKharadi, lede['/pg-near-eon-it-park']);
  assert.equal((html['/pg-in-kharadi'].match(/<title>(.*?)<\/title>/) ?? [])[1], w1Infinity.title);
  assert.match(html['/girls-pg-in-viman-nagar'], /<h1[^>]*>Goodluck Girls PG - Viman Nagar Branch/); // the H1 is the exact profile name since 22 Nov 2026
});

test('v3: on a phone the opening line replaces the one-line subtitle on both property pages (the subtitle is not rendered, the line is)', () => {
  for (const p of ['/pg-in-kharadi', '/girls-pg-in-viman-nagar']) assert.ok(!/<div class="sub m-only">/.test(html[p]), `${p}: old subtitle gone`);
});

test('W-AI1: the /pg-in-kharadi opening paragraph is 50 words or fewer and states the starting price', () => {
  assert.ok(ledeKharadi.split(/\s+/).length <= 50, ledeKharadi);
  assert.ok(ledeKharadi.includes(`from ${offers.infinity.priceCards.find((c) => c.l === 'Double Sharing AC').v}`), 'the starting price is the Double Sharing AC price, as "from"');
});
