// AI-93 (17 Nov 2026): /girls-pg-in-viman-nagar answers first. The first paragraph states the area, the km by road from the Symbiosis Centre for Media and Communication (a distance only, no affiliation), the rent "from" and the lock-in;
// the JSON-LD lists Double and Triple as Accommodation only.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-ai93-p3-');
let html;
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const blocks = () => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const nodes = () => blocks().flatMap((b) => b['@graph'] ?? [b]);

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  html = fs.readFileSync(path.join(OUT, 'girls-pg-in-viman-nagar.html'), 'utf8');
});

test('title, H1 and meta description are the exact Business Profile name versions (the 19 Nov lock was lifted by Shashi, 22 Nov 2026)', () => {
  assert.equal(decode(html.match(/<title>([\s\S]*?)<\/title>/)[1]), 'Goodluck Girls PG - Viman Nagar Branch: PG from ₹11,500');
  assert.equal(decode(html.match(/<meta name="description" content="([^"]*)"/)[1]), 'Goodluck Girls PG - Viman Nagar Branch: girls PG for working women and Symbiosis students, pure veg, Jain options, meals included, from ₹11,500.');
  assert.equal(decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '')), 'Girls PG in Viman Nagar');
});

test('the first paragraph: the answer-first opening from openings.js, 45 to 60 words, on its own PG (19 Dec 2026)', () => {
  const t = decode(html.match(/<p class="lede" data-answer>([\s\S]*?)<\/p>/)[1]), n = t.split(/\s+/).length;
  assert.ok(n >= 45 && n <= 60, `${n} words: ${t}`);
  assert.ok(!/\bminutes?\b|\bmin\b|drive|(?<!km )walk(?!ing or by road)|same[- ]day|all[- ]inclusive|affiliat|partner|campus student|Kharadi|Infinity|four|AC\b|air-condition|22,000|single|season|May\b|0\.8|SCMS|SID|offer|discount|rating|review/i.test(t), `a banned word in: ${t}`);
  for (const must of ['Viman Nagar', '0.9 km walk', 'Symbiosis Centre for Media and Communication']) assert.ok(t.includes(must), `"${must}" in: ${t}`);
  assert.deepEqual(t.match(/₹[\d,]*\d/g), ['₹11,500', '₹15,000', '₹17,500'], 'the three room prices and no other');
});

test('JSON-LD: the graph lists Double and Triple as Accommodation, and only those, each with occupancy and leaseLength P3M', () => {
  const lb = nodes().find((n) => [].concat(n['@type']).includes('LodgingBusiness'));
  const rooms = nodes().filter((n) => n['@type'] === 'Accommodation');
  assert.ok(lb, 'LodgingBusiness present');
  assert.ok(lb.geo?.latitude && lb.geo?.longitude, 'geo kept');
  assert.deepEqual(rooms.map((a) => a.name), ['Double sharing room', 'Triple sharing room']);
  assert.deepEqual(rooms.map((a) => a.occupancy.value), [2, 3]);
  for (const a of rooms) { assert.deepEqual(a.containedInPlace, { '@id': lb['@id'] }); assert.equal(a['@type'], 'Accommodation'); assert.equal(a.leaseLength, 'P3M'); }
  assert.ok(!/Single|four/i.test(JSON.stringify(rooms)), 'no single or four-sharing Accommodation');
});

test('JSON-LD: no rating, no review count, no MobileApplication, no Kharadi or Infinity', () => {
  const ld = JSON.stringify(blocks());
  assert.ok(!/aggregateRating|ratingValue|reviewCount|"Review"|MobileApplication|Kharadi|Infinity/i.test(ld), 'a banned markup string');
});
