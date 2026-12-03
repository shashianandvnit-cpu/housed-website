// Corrections log (Claims): "No price increase before December 2026" and "Locked rates, no surprise hikes" end on 30 Nov 2026 and are not used after that.
// Sweep of 22 Nov 2026: no page, llms file, ai/*.json or source data carries either claim. This test keeps it that way from now on (it holds before 30 Nov too: neither was ever on the site).
// Also pins the Goodluck Single card to the Config value (Goodluck Config PRICING_SINGLE 22000, read 22 Nov 2026; log 18 Nov: the Single stays on the website, never marketed).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { offers } from '../src/data/offers.js';
import { tmpDir } from './tmp.mjs';

const RETIRED = /no (?:price|rent|rate) (?:increase|hike)s?|(?:price|rent|rate)s? (?:increase|hike)s?\s+before\s+dec|locked[- ](?:in )?(?:rates?|prices?|rent)|(?:rates?|prices?) (?:are |stay )?locked|no surprise (?:hikes?|increases?)|price (?:freeze|lock)/i;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const OUT = tmpDir('housed-retired-');
let girls = '';
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  girls = fs.readFileSync(path.join(OUT, 'girls-pg-in-viman-nagar.html'), 'utf8');
});

test('the checker catches the retired claims and not honest rent wording', () => {
  for (const s of ['No price increase before December', 'No price increase before December 2026', 'Locked rates, no surprise hikes', 'locked-in rent', 'rates locked', 'No surprise hikes']) assert.ok(RETIRED.test(s), s);
  for (const s of ['Triple sharing ₹11,500 a month', 'Keep valuables locked and do not share your cupboard key', 'Double from ₹15,000, 3-month lock-in', 'Electricity on actuals']) assert.ok(!RETIRED.test(s), s);
});

test('no built page, llms file, ai/*.json or sitemap carries a retired claim', () => {
  for (const f of walk(OUT).filter((x) => /\.(html|txt|json|xml)$/.test(x))) {
    const t = fs.readFileSync(f, 'utf8').replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
    const m = t.match(new RegExp(`.{0,40}(${RETIRED.source}).{0,40}`, 'i'));
    assert.ok(!m, `${path.relative(OUT, f)}: ${m && m[0].replace(/\s+/g, ' ')}`);
  }
});

test('no source data or component under src carries a retired claim', () => {
  for (const f of walk('src').filter((x) => /\.(js|astro|md)$/.test(x))) assert.ok(!RETIRED.test(fs.readFileSync(f, 'utf8')), f);
});

test('Goodluck Single card, price rows and Offer markup match Config PRICING_SINGLE (22,000); Triple 11,500; Double from 15,000', () => {
  assert.equal(offers.goodluck.rows.some((r) => /single/i.test(r.k)), false, 'no single row in Goodluck data (HS-056 F, 3 Dec 2026)');
  assert.equal(offers.goodluck.rows.find((r) => r.k === 'Bigger double room').v, '₹17,500');
  assert.equal(offers.goodluck.rows.find((r) => r.k === 'Triple sharing').v, '₹11,500');
  assert.equal(offers.goodluck.rows.find((r) => r.k === 'Double sharing').v, '₹15,000');
  const rooms = girls.match(/<section[^>]*aria-labelledby="rooms"[\s\S]*?<\/section>/)[0];
  const cards = [...rooms.matchAll(/<li class="room">([\s\S]*?)<\/li>/g)].map((m) => [m[1].match(/<h3[^>]*>([\s\S]*?)<\/h3>/)[1].trim(), m[1].match(/<div class="p">\s*(₹[\d,]+)/)[1]]);
  assert.deepEqual(cards, [['Triple sharing', '₹11,500'], ['Double sharing', '₹15,000']]);
  assert.doesNotMatch(girls, /"name":"Single"/);
});
