// 18 Dec 2026 (Shashi): the Infinity commute card lists the places from closest to farthest by the shown km, and the map pins all 8, pin number = row number.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { commute, cardPlaces, staticMapUrl, dist } from '../src/data/landmarks.js';
import { page, OUT } from './design29-build.mjs';

const ORDER = ['city-vista', 'ap4-tech-park', 'panchshil-business-hub', 'itpp', 'bny', 'eon-it-park', 'wtc-kharadi', 'gera-commerzone'];
const SHOWN = { 'city-vista': '0.7 km walk', 'ap4-tech-park': '1.0 km walk', 'panchshil-business-hub': '1.4 km by road', itpp: '1.4 km by road', bny: '1.5 km by road', 'eon-it-park': 'Phase 1 1.8 km, Phase 2 2.2 km by road', 'wtc-kharadi': '1.8 km walk', 'gera-commerzone': '2.1 km walk' };
const closest = (p) => (p.phases ? Math.min(...p.phases.map((x) => x.km)) : p.km); // EON sorts by its closest phase

test('the Kharadi card order is closest to farthest by the shown km; ties keep the data order; distances and labels are unchanged', () => {
  const ps = cardPlaces('infinity');
  assert.deepEqual(ps.map((p) => p.id), ORDER);
  const kms = ps.map(closest);
  assert.deepEqual(kms, [...kms].sort((a, b) => a - b), 'ascending');
  for (const p of ps) assert.equal(dist(p), SHOWN[p.id], p.id);
  assert.equal(commute.infinity.places.length, 8, 'the data keeps all 8 places');
});

test('EON sorts by its smallest phase distance, not by the phase listed first', () => {
  const eon = commute.infinity.places.find((p) => p.id === 'eon-it-park');
  const saved = eon.phases;
  try {
    eon.phases = [...saved].reverse(); // Phase 2 (2.2 km) listed first
    assert.deepEqual(cardPlaces('infinity').map((p) => p.id), ORDER);
  } finally { eon.phases = saved; }
});

test('the Goodluck card keeps its order', () => {
  assert.deepEqual(cardPlaces('goodluck').map((p) => p.id), commute.goodluck.places.map((p) => p.id));
});

test('the map pins all 8 places, AP4 Tech Park and Gera Commerzone included, pin number = row number', () => {
  const ps = cardPlaces('infinity');
  assert.ok(ps.every((p) => !('offMap' in p)), 'no place is left off the map');
  const markers = new URL(staticMapUrl('infinity', 'K')).searchParams.getAll('markers');
  assert.equal(markers.length, 9, 'the PG pin and 8 places');
  ps.forEach((p, i) => {
    assert.ok(markers[i + 1].includes(`label:${i + 1}|`), `${p.id}: pin ${i + 1}`);
    assert.ok(markers[i + 1].endsWith(`|${p.lat},${p.lng}`), `${p.id}: pin ${i + 1} is at its own place`);
  });
});

test('every built page with the Kharadi card lists the 8 rows in that order, numbered 1 to 8, and its alt text counts 8', () => {
  const pages = fs.readdirSync(OUT).filter((f) => f.endsWith('.html')).map((f) => [f, fs.readFileSync(path.join(OUT, f), 'utf8')])
    .filter(([, h]) => /<ol class="commute">[\s\S]*?AP4 Tech Park/.test(h));
  assert.ok(pages.length >= 2, `${pages.length} pages with the card`);
  for (const [f, h] of pages) {
    const ol = h.match(/<ol class="commute">[\s\S]*?<\/ol>/)[0];
    const rows = [...ol.matchAll(/<span class="n"[^>]*>(\d+)<\/span> <span class="nm">([^<]*)<\/span>/g)].map((m) => [Number(m[1]), m[2]]);
    assert.deepEqual(rows.map((r) => r[0]), [1, 2, 3, 4, 5, 6, 7, 8], f);
    assert.deepEqual(rows.map((r) => r[1]), cardPlaces('infinity').map((p) => p.long ?? p.name), f);
    assert.match(h, /Map of Housed Infinity[^"]* and the 8 places in the list below, numbered 1 to 8/, f);
  }
});
