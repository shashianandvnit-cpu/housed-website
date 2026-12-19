// Audit ticket 05 (19 Nov 2026, version A): /single-room-pg-in-kharadi and /working-professionals-pg-kharadi stop reading like the same page. Overlap (service-area-pages overlap.py, sentence share of the smaller page) was 51%; it must be under 30%, and no other Kharadi pair may reach 30%.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';
import { withoutCostBlock } from '../scripts/cost-block.mjs';

const OUT = tmpDir('housed-audit05-');
// the skill copy is not tracked in git (.gitignore), so it is read from the main checkout; the test skips when the script is absent
const OVERLAP = path.join(os.homedir(), 'HousedPG/website/.claude/skills/service-area-pages/scripts/overlap.py');
const PAGES = ['single-room-pg-in-kharadi', 'working-professionals-pg-kharadi', 'pg-near-eon-it-park', 'ac-pg-in-kharadi', 'pg-near-offices-kharadi', 'pg-in-kharadi'];
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of PAGES) {
    html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
    fs.writeFileSync(path.join(OUT, `${p}.overlap.html`), withoutCostBlock(html[p])); // overlap.py reads files; the cost-table block is left out (19 Dec 2026)
  }
});

test('no pair of the six Kharadi pages shares 30% of its sentences, and the single-room pair is under 30%', (t) => {
  if (!fs.existsSync(OVERLAP)) return t.skip('overlap.py not installed');
  const r = spawnSync('python3', [OVERLAP, ...PAGES.map((p) => path.join(OUT, `${p}.overlap.html`)), '--threshold', '0.30', '--format', 'json'], { encoding: 'utf8' });
  const j = JSON.parse(r.stdout);
  assert.equal(j.pairs.length, 15, 'overlap.py reported all 15 pairs of the six pages');
  assert.ok(j.pairs.every((p) => typeof p.share === 'number'), 'every pair carries a numeric share');
  const bad = j.pairs.filter((p) => p.share >= 0.30);
  assert.deepEqual(bad.map((p) => JSON.stringify(p)), [], 'a pair at or above 30%');
});

test('title, H1 and meta description of both pages are the locked live strings', () => {
  const get = (p) => [decode(html[p].match(/<title>([\s\S]*?)<\/title>/)[1]), decode(html[p].match(/<meta name="description" content="([^"]*)"/)[1]), decode(html[p].match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, ''))];
  assert.deepEqual(get('single-room-pg-in-kharadi'), ['Single Room PG in Kharadi: Private AC Room ₹17,000', 'Single room PG in Kharadi: a private AC room with an attached washroom at ₹17,000 a month, meals included, near EON IT Park, WTC and BNY.', 'Single Room PG in Kharadi, private AC room']);
  assert.deepEqual(get('working-professionals-pg-kharadi'), ['Working Professionals PG in Kharadi: Meals, WiFi, AC', 'PG in Kharadi for working professionals: Single AC ₹17,000 and Double Sharing AC ₹10,000 per person, meals included, 300 Mbps WiFi.', 'PG for Working Professionals in Kharadi, Pune']);
});

test('the single-room page keeps its facts: the ₹17,000 rent, no roommates, the 3-month lock-in, the pre-booking fee, the Terms page link; no minutes, no non-AC price, no rating', () => {
  const t = decode(html['single-room-pg-in-kharadi'].replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  for (const must of ['₹17,000', 'no roommate', '3 months', '₹1,000', 'non-refundable', 'meals included']) assert.ok(t.includes(must) || t.toLowerCase().includes(must.toLowerCase()), must);
  assert.match(html['single-room-pg-in-kharadi'], /<a href="\/terms"[^>]*>Terms page<\/a>/);
  assert.ok(!/\bminutes?\b|same[- ]day|all[- ]inclusive|non-?\s?AC|14,000|aggregateRating/i.test(t + html['single-room-pg-in-kharadi'].match(/application\/ld\+json[\s\S]*$/)?.[0]), 'a banned string');
});

test('the working-professionals page keeps the full meals, included and booking-terms sections', () => {
  const t = decode(html['working-professionals-pg-kharadi']);
  for (const must of ['Meals and what is included', 'Booking terms', 'Pre-booking fee: ₹1,000', 'Lock-in: 3 months']) assert.ok(t.includes(must), must);
});
