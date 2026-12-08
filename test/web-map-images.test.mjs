// Audit fix 5 (24 Nov 2026, released by Shashi's decision): the commute map was a 135 KB (Infinity) and 118 KB (Goodluck) PNG, 1200 x 600, shown at 600 x 300. It now comes as AVIF or WebP in a
// <picture>, with the same function-served PNG as the fallback. Same displayed size, width and height set, lazy and low priority kept, same alt text.
// The AVIF and WebP files are made by scripts/gen-map-images.mjs from the image the site's own /map/<property>.png serves, named with the map's fingerprint (mapVersion), so a changed landmark
// or pin colour fails this test until the files are regenerated. They are a stored copy of Google's image: see docs/google-maps-key.md.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { commute, mapVersion } from '../src/data/landmarks.js';
import { places } from '../src/data/site.js';
import { tmpDir } from './tmp.mjs';

const require = createRequire(import.meta.url);
const sharp = require('sharp');
const ROOT = new URL('..', import.meta.url).pathname;
const OUT = tmpDir('housed-map-');
const BUDGET = { avif: 70000, webp: 90000 }; // bytes; the PNG was 135,287 and 118,018
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].slice(1).map((m) => [m[1], m[2] === undefined ? true : decode(m[2])]));

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of fs.readdirSync(OUT)) if (f.endsWith('.html')) html[f.slice(0, -5)] = fs.readFileSync(path.join(OUT, f), 'utf8');
});

for (const key of Object.keys(commute)) {
  for (const fmt of ['avif', 'webp']) {
    test(`${key}: the ${fmt.toUpperCase()} map for the current map version exists, is 1200 x 600, and is within its size budget`, async () => {
      const f = path.join(ROOT, 'public', 'img', 'map', `${key}-${mapVersion(key)}.${fmt}`);
      assert.ok(fs.existsSync(f), `missing ${path.relative(ROOT, f)}: run node scripts/gen-map-images.mjs`);
      const m = await sharp(f).metadata();
      assert.equal(m.format, fmt === 'avif' ? 'heif' : 'webp');
      assert.equal(m.width, 1200); assert.equal(m.height, 600);
      assert.ok(fs.statSync(f).size <= BUDGET[fmt], `${fmt} is ${fs.statSync(f).size} bytes`);
    });
  }
  test(`${key}: no map file of an old version is left in public/img/map`, () => {
    const left = fs.readdirSync(path.join(ROOT, 'public', 'img', 'map')).filter((n) => n.startsWith(`${key}-`) && !n.startsWith(`${key}-${mapVersion(key)}.`));
    assert.deepEqual(left, []);
  });
}

test('every page with a commute map shows it as AVIF, then WebP, then the PNG; the img keeps its size, lazy loading, priority and alt text; nothing waits on a data-src or a noscript copy', () => {
  let seen = 0;
  for (const [p, h] of Object.entries(html)) {
    const m = h.match(/<a class="map"[^>]*>([\s\S]*?)<\/a>/);
    if (!m) continue;
    seen++;
    const inner = m[1];
    const img = attrs(inner.match(/<img\b[^>]*>/)[0]);
    const k = img.src.match(/^\/map\/([a-z]+)\.png\?v=([a-z0-9]+)$/);
    assert.ok(k, `${p}: the img src is the function-served PNG (${img.src})`);
    const [, key, v] = k;
    assert.equal(v, mapVersion(key), `${p}: map version`);
    const sources = [...inner.matchAll(/<source\b[^>]*>/g)].map((s) => attrs(s[0]));
    assert.deepEqual(sources.map((s) => [s.type, s.srcset]), [['image/avif', `/img/map/${key}-${v}.avif`], ['image/webp', `/img/map/${key}-${v}.webp`]], `${p}: sources`);
    assert.match(inner, /^\s*<picture>/);
    assert.equal(img.width, '600'); assert.equal(img.height, '300');
    assert.equal(img.loading, 'lazy'); assert.equal(img.decoding, 'async'); assert.equal(img.fetchpriority, 'low');
    const n = commute[key].places.length;
    const first = p.startsWith('pg-near-offices') ? 'first ' : ''; // HS-081: that page lists more places than the map pins
    assert.equal(img.alt, `Map of ${places[key].short} and the ${first}${n} places in the list below, numbered 1 to ${n}. Opens the PG in Google Maps.`, `${p}: alt text unchanged`);
    assert.ok(!/data-src|<noscript>/.test(inner), `${p}: no data-src and no noscript copy of the map`);
  }
  assert.ok(seen >= 7, `${seen} pages with a map`);
});

test('the PNG fallback function is untouched: /map/<property>.png is still served by functions/map/[property].js', () => {
  const f = fs.readFileSync(path.join(ROOT, 'functions', 'map', '[property].js'), 'utf8');
  assert.match(f, /\^\(\[a-z0-9-\]\+\)\\\.png\$/);
  assert.match(f, /MAPS_STATIC_KEY/);
});
