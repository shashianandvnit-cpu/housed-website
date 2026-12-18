// AI-93 (17 Nov 2026): /ac-pg-in-kharadi answers first. The first paragraph states the area, the km to EON IT Park (both phases, by road), the rent "from" and the lock-in; the JSON-LD lists the rooms the page shows.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-ai93-p2-');
let html;
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const blocks = () => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const nodes = () => blocks().flatMap((b) => b['@graph'] ?? [b]);

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  html = fs.readFileSync(path.join(OUT, 'ac-pg-in-kharadi.html'), 'utf8');
});

test('title, H1 and meta description: the title lost its " | Housed" suffix (names release, Shashi 22 Nov 2026); H1 and meta are the locked ones', () => {
  assert.equal(decode(html.match(/<title>([\s\S]*?)<\/title>/)[1]), 'AC PG in Kharadi: Single AC ₹17,000, Double ₹10,000');
  assert.equal(decode(html.match(/<meta name="description" content="([^"]*)"/)[1]), 'AC PG in Kharadi: Single AC ₹17,000, Double ₹10,000 per person, near EON IT Park Phase 1 1.8 km by road, World Trade Center (WTC) Kharadi 1.8 km walk.');
  assert.equal(decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '')), 'AC PG in Kharadi near EON IT Park');
});

test('the first paragraph: area, km by road to both EON IT Park phases, rent from, lock-in, working professionals, Kharadi facts only', () => {
  const p = decode(html.slice(html.indexOf('<section class="page-h">')).match(/<p>([\s\S]*?)<\/p>/)[1]); // the first paragraph in the page header (above the photo and the price cards since audit ticket 03, 19 Nov 2026)
  for (const must of ['Kharadi, Pune', '1.8 km by road', 'EON IT Park Phase 1', '2.2 km', 'Phase 2', 'from ₹10,000 per person', '3-month', 'lock-in', 'for working professionals', 'air-conditioned']) assert.ok(p.includes(must) || p.includes(must.replace('air-conditioned', 'AC')), `"${must}" in: ${p}`);
  assert.equal(p.split('EON IT Park').length - 1, 1, '"EON IT Park" once');
  assert.ok(!/\bminutes?\b|\bmin\b|drive|(?<!km )walk(?!ing or by road)|same[- ]day|all[- ]inclusive|Symbiosis|Goodluck|Viman|girls?|women|ladies|\bmen\b|boys|offer|discount|deposit|2\.3|non-?\s?AC|rating|review/i.test(p), `a banned word in: ${p}`);
  assert.deepEqual(p.match(/₹[\d,]+/g), ['₹10,000'], 'the only price is the "from" price (the room cards above carry the room prices)');
});

test('JSON-LD: the graph lists Single AC and Double Sharing AC as Accommodation, each with occupancy and leaseLength P3M', () => {
  const lb = nodes().find((n) => [].concat(n['@type']).includes('LodgingBusiness'));
  const rooms = nodes().filter((n) => n['@type'] === 'Accommodation');
  assert.ok(lb, 'LodgingBusiness present');
  assert.ok(lb.geo?.latitude && lb.geo?.longitude, 'geo kept');
  assert.deepEqual(rooms.map((a) => a.name), ['Single AC room', 'Double Sharing AC room']);
  assert.deepEqual(rooms.map((a) => a.occupancy.value), [1, 2]);
  for (const a of rooms) { assert.deepEqual(a.containedInPlace, { '@id': lb['@id'] }); assert.equal(a['@type'], 'Accommodation'); assert.equal(a.leaseLength, 'P3M'); }
});

test('JSON-LD: no rating, no review count, no MobileApplication, no non-AC room or price, no Goodluck or Viman Nagar', () => {
  const ld = JSON.stringify(blocks());
  assert.ok(!/aggregateRating|ratingValue|reviewCount|"Review"|MobileApplication|non-?\s?AC|14,?000|Goodluck|Viman/i.test(ld), 'a banned markup string');
});
