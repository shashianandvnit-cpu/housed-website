// HS-081 (8 Dec 2026): /pg-near-offices-kharadi shows each office as a band, never an exact figure; the single-room photo, now below the first screen, loads lazily.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OUT, page } from './design29-build.mjs';
import { officeRows, band } from '../src/data/office-bands.js';

const decode = (s) => s.replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"');
const text = (h) => decode(h.replace(/<(style|dialog)[\s\S]*?<\/\1>/g, ' ').replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
const BAND = /^within [235] km and about (5|10|15) minutes' drive$/;

test('bands round up from the reading: distance to 2, 3 or 5 km; the middle of the typical time to 5, 10 or 15 minutes', () => {
  assert.equal(band({ km: 1.9, lo: 5, hi: 7 }), "within 2 km and about 10 minutes' drive");
  assert.equal(band({ km: 2.0, lo: 4, hi: 6 }), "within 2 km and about 5 minutes' drive");
  assert.equal(band({ km: 3.1, lo: 7, hi: 12 }), "within 5 km and about 10 minutes' drive");
  assert.throws(() => band({ km: 5.1, lo: 4, hi: 6 }));
  assert.throws(() => band({ km: 2, lo: 16, hi: 20 }));
});

test('the offices list has one row for every office searched in the ads, each with a band and a directions link', () => {
  const list = page('pg-near-offices-kharadi').match(/<ol class="commute">[\s\S]*?<\/ol>/)[0];
  const rows = [...list.matchAll(/<li><a href="([^"]+)"[\s\S]*?<span class="nm">([^<]+)<\/span>\s*<span class="t">([^<]+)<\/span>/g)].map((m) => [decode(m[1]), decode(m[2]), decode(m[3])]);
  assert.equal(rows.length, officeRows.length);
  for (const n of ['EON IT Park', 'Deloitte', 'KPMG', 'Zensar', 'WTC', 'Gera Commerzone', 'Nyati Plaza', 'City Vista', 'International Tech Park Pune (ITPP)']) assert.ok(rows.some((r) => r[1].includes(n)), n);
  for (const [href, name, b] of rows) {
    assert.match(b, BAND, name);
    assert.match(href, /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&origin=18\.565598,73\.945164&destination=/, name);
  }
});

test('the offices page carries no decimal distance anywhere a reader or crawler sees, no Thite, no men or Viman Nagar', () => {
  const h = page('pg-near-offices-kharadi');
  const seen = `${text(h)} ${[...h.matchAll(/(?:content|aria-label|alt)="([^"]*)"/g)].map((m) => decode(m[1])).filter((s) => !/^[\d.,\s-]*$|width=|initial-scale/.test(s)).join(' ')}`;
  assert.deepEqual(seen.match(/\d+\.\d+\s?km/g) ?? [], []);
  assert.ok(!/thite|viman|goodluck|\bmen\b|\bboys\b|\bgents\b/i.test(seen), seen.match(/thite|viman|goodluck|\bmen\b|\bboys\b|\bgents\b/i)?.[0]);
  assert.match(seen, /PG for working professionals/);
});

test('"closest" agrees with the other Kharadi pages, which name BNY (Prestige Alphatech): the offices page counts it among its closest', () => {
  assert.match(text(page('single-room-pg-in-kharadi')), /BNY \(Prestige Alphatech\) is the closest/);
  assert.match(text(page('pg-near-offices-kharadi')), /BNY \(Prestige Alphatech\), City Vista and Panchshil Business Hub are the closest/);
});

test('single room: the photo loads lazily with no priority hint; every other hero page keeps eager and high', () => {
  const img = (p) => page(p).match(/<figure class="hero-photo[\s\S]*?<img[^>]*>/)[0];
  assert.match(img('single-room-pg-in-kharadi'), /loading="lazy"/);
  assert.doesNotMatch(img('single-room-pg-in-kharadi'), /fetchpriority/);
  for (const p of ['pg-near-offices-kharadi', 'pg-near-eon-it-park', 'ac-pg-in-kharadi']) {
    assert.match(img(p), /loading="eager"/, p);
    assert.match(img(p), /fetchpriority="high"/, p);
  }
});
