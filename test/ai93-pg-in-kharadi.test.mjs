// AI-93 (17 Nov 2026): /pg-in-kharadi answers first. The first paragraph states the area, the km to EON IT Park (both phases, by road), the rent "from" and the lock-in; the JSON-LD lists the rooms the page shows.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-ai93-p1-'));
let html;
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const blocks = () => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const nodes = () => blocks().flatMap((b) => b['@graph'] ?? [b]);

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  html = fs.readFileSync(path.join(OUT, 'pg-in-kharadi.html'), 'utf8');
});

test('title, H1 and meta description are the locked ones (audit ticket 06, approved by Shashi 19 Nov 2026; before that, live commit 7b630df)', () => {
  assert.equal(decode(html.match(/<title>([\s\S]*?)<\/title>/)[1]), 'Housed Infinity PG - Kharadi Branch: PG from ₹10,000'); // names release, Shashi 22 Nov 2026 (the 19 Nov lock was lifted)
  assert.equal(decode(html.match(/<meta name="description" content="([^"]*)"/)[1]), 'Housed Infinity PG - Kharadi Branch: 1.8 km by road to EON IT Park Phase 1, 2.2 km to Phase 2. Rooms from ₹10,000 per person, meals included, 3-month lock-in.');
  assert.equal(decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '')), 'Housed Infinity PG - Kharadi Branch, a PG for working professionals near EON IT Park');
});

test('the first paragraph: area, km by road to both EON IT Park phases, rent from, lock-in, working professionals', () => {
  const lede = decode(html.match(/<p class="lede">([\s\S]*?)<\/p>/)[1]);
  assert.equal((lede.match(/[.!?](\s|$)/g) ?? []).length, 1, 'one sentence');
  assert.ok(lede.split(/\s+/).length <= 50, `50 words or fewer: ${lede}`);
  for (const must of ['Kharadi, Pune', '1.8 km by road', 'EON IT Park Phase 1', '2.2 km', 'Phase 2', 'from ₹10,000 per person', '3-month lock-in', 'for working professionals']) assert.ok(lede.includes(must), `"${must}" in: ${lede}`);
  assert.equal(lede.split('PG in Kharadi').length - 1, 1, '"PG in Kharadi" once');
  assert.equal(lede.split('EON IT Park').length - 1, 1, '"EON IT Park" once');
  assert.ok(!/\bminutes?\b|\bmin\b|drive|walk|same[- ]day|all[- ]inclusive|Symbiosis|Goodluck|Viman|girls?|women|ladies|\bmen\b|boys|offer|discount|deposit|2\.3|non-?\s?AC|rating|review/i.test(lede), `a banned word in: ${lede}`);
  assert.deepEqual(lede.match(/₹[\d,]+/g), ['₹10,000'], 'the only price is the "from" price');
});

test('JSON-LD: the graph lists Single AC, Double Sharing AC and Single Non-AC as Accommodation, each with occupancy and leaseLength P3M', () => {
  const lb = nodes().find((n) => [].concat(n['@type']).includes('LodgingBusiness'));
  const rooms = nodes().filter((n) => n['@type'] === 'Accommodation');
  assert.ok(lb, 'LodgingBusiness present');
  assert.ok(lb.geo?.latitude && lb.geo?.longitude, 'geo kept');
  assert.deepEqual(rooms.map((a) => a.name), ['Single AC room', 'Double Sharing AC room', 'Single Non-AC room']); // 29 Nov 2026: /pg-in-kharadi shows Single Non-AC at ₹15,000 (test/seo29-a-non-ac.test.mjs)
  assert.deepEqual(rooms.map((a) => a.occupancy.value), [1, 2, 1]);
  for (const a of rooms) { assert.deepEqual(a.containedInPlace, { '@id': lb['@id'] }); assert.equal(a['@type'], 'Accommodation'); assert.equal(a.leaseLength, 'P3M'); }
});

test('JSON-LD: no rating, no review count, no MobileApplication, no ₹14,000', () => { // 29 Nov 2026: /pg-in-kharadi shows Single Non-AC at ₹15,000 (test/seo29-a-non-ac.test.mjs)
  const ld = JSON.stringify(blocks());
  assert.ok(!/aggregateRating|ratingValue|reviewCount|"Review"|MobileApplication|14,?000/i.test(ld), 'a banned markup string');
});
