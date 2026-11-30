// The Kharadi commute card takes every drive time and distance from the Google Maps CSV (weekday 9 am, midpoint of Google's range), none typed by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { commute, commuteMeta, faqDrive, aboutDrive, driveNote, km } from '../src/data/landmarks.js';
import { kharadiFaqs, vimanFaqs } from '../src/data/faqs.js';
import { tmpDir } from './tmp.mjs';

const CSV = 'src/data/sources/Infinity_nearby_offices_2026-10-17.csv';
// An independent, five-line reader (the script has its own): header, then company,building,drive minutes,km,walk minutes.
const rows = fs.readFileSync(CSV, 'utf8').trim().split('\n').slice(1).map((l) => {
  const f = l.split(',');
  assert.equal(f.length, 5, `CSV row has five fields: ${l}`);
  return { company: f[0], building: f[1], min: Number(f[2]), km: Number(f[3]) };
});
const byCompany = new Map(rows.map((r) => [r.company, r]));
const places = commute.infinity.places;

test('the CSV is in the repo, names its columns, and has the 24 offices', () => {
  assert.equal(fs.readFileSync(CSV, 'utf8').split('\n')[0], 'company,building or park,drive minutes,km,walk minutes');
  assert.equal(rows.length, 24);
  assert.equal(byCompany.size, 24, 'company names are unique');
  assert.equal(commuteMeta.csv.infinity, CSV);
});

test('every Kharadi place is a CSV row, and its minutes and km are that row\'s, exactly', () => {
  for (const p of places) {
    assert.ok(p.csv, `${p.id} names its CSV row`);
    const r = byCompany.get(p.csv);
    assert.ok(r, `${p.id}: no CSV row called "${p.csv}"`);
    assert.equal(p.min, p.minOverride ?? r.min, `${p.name} minutes`);
    assert.equal(p.km, r.km, `${p.name} km`);
    assert.ok(!('osrmSec' in p) && !('locked' in p), `${p.id} carries no OSRM or hand-set number`);
  }
  assert.equal(new Set(places.map((p) => p.csv)).size, places.length, 'no CSV row used twice');
});

test('one operator override on the Kharadi card: EON IT Park is 6 min everywhere (DC15), documented in the data file, and nothing else is overridden', () => {
  const over = places.filter((p) => 'minOverride' in p);
  assert.deepEqual(over.map((p) => [p.id, p.minOverride, p.min]), [['eon-it-park', 6, 6]]);
  assert.equal(byCompany.get('EON IT Park').min, 8, 'the CSV row itself still says 8');
  assert.match(commuteMeta.overrides['eon-it-park'], /DC15/);
  assert.deepEqual(Object.keys(commuteMeta.overrides), ['eon-it-park']);
});

test('the card has at most seven places: EON first, then the nearest by CSV drive time then km; BNY is back and Global Business Hub is off (operator, 17 Oct); Gera Commerzone is last with its corrected pin and its CSV numbers', () => {
  assert.ok(places.length <= 7);
  assert.equal(places.length, 7);
  assert.equal(places[0].id, 'eon-it-park', 'EON IT Park leads (the headline place of the Kharadi pages)');
  const rest = places.slice(1).map((p) => byCompany.get(p.csv));
  const sorted = [...rest].sort((a, b) => a.min - b.min || a.km - b.km);
  assert.deepEqual(rest.map((r) => r.company), sorted.map((r) => r.company), 'in order of proximity');
  assert.ok(!places.some((p) => p.id === 'global-business-hub' || p.csv === 'Global Business Hub' || p.name === 'Global Business Hub'), 'Global Business Hub is not on the card');
  const bny = places.find((p) => p.id === 'bny'), bnyRow = byCompany.get('BNY');
  assert.ok(bny, 'BNY is on the card');
  assert.deepEqual([bny.min, bny.km], [5, 1.4], "BNY is 5 min, 1.4 km (the operator's Google Maps reading, 17 Oct)");
  assert.deepEqual([bny.min, bny.km], [bnyRow.min, bnyRow.km]);
  assert.equal(bny.long, 'BNY (Prestige Alphatech)');
  assert.match(bnyRow.building, /^Prestige Alphatech Ashoka Nagar/);
  const gera = places[6], row = byCompany.get('Gera Commerzone');
  assert.equal(gera.id, 'gera-commerzone', 'Gera Commerzone is last');
  assert.equal(gera.csv, 'Gera Commerzone');
  assert.deepEqual([gera.min, gera.km], [row.min, row.km], "with the CSV row's minutes and km");
  assert.deepEqual([gera.min, gera.km], [6, 2.1], '6 min (operator, 17 Oct) and the OSRM distance to the corrected pin');
  assert.match(row.building, /^Gera Commerzone Kharadi/, 'the CSV row names the Google Maps place "Gera Commerzone Kharadi"');
  assert.ok(!/not confirmed|Maps listing|confirm it is|Vitthal Nagar/.test(row.building));
  const itpp = places.find((p) => p.id === 'itpp');
  assert.deepEqual([itpp.min, itpp.km], [5, 1.8], 'ITPP is 5 min (operator, 17 Oct); its km stays 1.8 (OSRM to the OSM ITPP node gives 1.81)');
  // candidates: what is in the CSV and was ever on the card or named for adding. Left off: Barclays (the farthest) and Global Business Hub (taken off by the operator, not by distance).
  const candidates = ['EON IT Park', 'World Trade Center Pune', 'International Tech Park Pune (ITPP)', 'Gera Commerzone', 'Panchshil Business Hub', 'BNY', 'City Vista', 'Global Business Hub', 'Barclays'].map((c) => byCompany.get(c));
  const onCard = new Set(places.map((p) => p.csv));
  const left = candidates.filter((c) => !onCard.has(c.company));
  assert.deepEqual(left.map((c) => c.company).sort(), ['Barclays', 'Global Business Hub']);
  const farthestKept = Math.max(...places.slice(1).map((p) => p.min));
  assert.ok(byCompany.get('Barclays').min >= farthestKept, 'Barclays is left off because it is the farthest');
  assert.ok(![...onCard].includes('AP4 Tech Park'), 'AP4 Tech Park is not in the CSV, so it cannot be on the card');
});

test('the data file carries the source line for Kharadi, and Goodluck keeps its own wording', () => {
  assert.equal(commuteMeta.sources.infinity, "Google Maps, weekday 9 am, checked 9 Oct 2026, with Gera Commerzone, ITPP and BNY corrected on 17 Oct 2026 from the operator's Google Maps directions; EON IT Park is the operator figure (overrides)");
  assert.match(commuteMeta.sources.goodluck, /OSRM/);
  assert.ok(!/locked operator values/.test(JSON.stringify(commuteMeta)), 'the hand-set EON and WTC values are gone');
});

test('the Kharadi caveat is true for every landmark shown (EON 6 min is not a Google Maps 9 am figure); Goodluck gives distances too (26 Oct 2026)', () => {
  assert.equal(driveNote('infinity'), 'Approximate distances by road from the PG.'); // distances only since 24 Oct 2026 (operator)
  assert.ok(!/Google Maps|9 am/.test(driveNote('infinity')), 'the note makes no source or time-of-day claim');
  assert.equal(driveNote('goodluck'), 'Approximate distances by road from the PG.'); // distances only since 26 Oct 2026 (operator)
  assert.ok(!/typical daytime traffic/.test(driveNote('infinity')));
  const kharadi = kharadiFaqs.find((f) => f.q.startsWith('How far is the PG from EON IT Park and other offices'));
  assert.ok(kharadi.a.endsWith(driveNote('infinity')), 'the Kharadi FAQ answer ends with the Kharadi caveat');
  assert.ok(!/typical daytime traffic/.test(kharadi.a));
  const viman = vimanFaqs.find((f) => f.q.startsWith('How far is the PG from Symbiosis and other places'));
  assert.ok(viman.a.endsWith(driveNote('goodluck')), 'the Goodluck FAQ answer ends with the Goodluck note');
});

test('copy that reads the Kharadi data follows the CSV (FAQ list, About sentence) and cites no place that is not on the card', () => {
  const list = faqDrive('infinity');
  for (const p of places) assert.ok(list.includes(`${p.long ?? p.name} ${p.phases ? km(p) : p.km.toFixed(1) + ' km'}`), p.name); // kilometres only since 26 Oct 2026
  assert.ok(list.includes('World Trade Center (WTC) Kharadi 1.8 km'), 'WTC is named in full where the sentence introduces it');
  assert.ok(list.includes('Gera Commerzone 2.1 km'));
  assert.ok(list.includes('BNY (Prestige Alphatech) 1.4 km'), 'BNY is named in full where it is listed');
  assert.ok(!/AP4|Global Business Hub/.test(list), 'no AP4 or Global Business Hub in the FAQ list');
  assert.ok(!/AP4|Global Business Hub/.test(aboutDrive('infinity')), 'no AP4 or Global Business Hub in the About sentence');
  assert.match(aboutDrive('infinity'), /^EON IT Park Phase 1 is 1\.8 km and Phase 2 is 2\.2 km by road, /); // operator, 30 Oct 2026
  assert.match(aboutDrive('infinity'), / and Gera Commerzone 2\.1 km\.$/);
});

test('no source file still points at a place that left the card (Global Business Hub, AP4 Tech Park)', () => {
  const dirs = ['src', 'scripts'];
  const hits = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.(js|mjs|astro)$/.test(e.name)) { const t = fs.readFileSync(f, 'utf8'); if (/placeOf\([^)]*'(global-business-hub|ap4-tech-park)'|'global-business-hub'|'ap4-tech-park'/.test(t)) hits.push(f); } });
  dirs.forEach(walk);
  assert.deepEqual(hits, []);
});

test('scripts/commute-from-csv.mjs: --write puts the CSV numbers into landmarks.js whatever was there, and the check passes afterwards', () => {
  const realBefore = fs.readFileSync('src/data/landmarks.js', 'utf8');
  const tmp = tmpDir('csv-');
  const file = path.join(tmp, 'landmarks.js');
  let src = fs.readFileSync('src/data/landmarks.js', 'utf8');
  const wrong = (_m, a, b) => `${a}99${b}99`; // km 99, min 99
  src = src.replace(/(id: 'eon-it-park'[^\n]*?km: )[0-9.]+(, min: )[0-9]+/, wrong).replace(/(id: 'city-vista'[^\n]*?km: )[0-9.]+(, min: )[0-9]+/, wrong).replace(/(id: 'gera-commerzone'[^\n]*?km: )[0-9.]+(, min: )[0-9]+/, wrong);
  fs.writeFileSync(file, src);
  const bad = spawnSync('node', ['scripts/commute-from-csv.mjs', '--file', file], { encoding: 'utf8' });
  assert.equal(bad.status, 1, 'the check fails on wrong numbers');
  assert.match(bad.stdout + bad.stderr, /City Vista/);
  const w = spawnSync('node', ['scripts/commute-from-csv.mjs', '--write', '--file', file], { encoding: 'utf8' });
  assert.equal(w.status, 0, w.stderr);
  const ok = spawnSync('node', ['scripts/commute-from-csv.mjs', '--file', file], { encoding: 'utf8' });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  const fixed = fs.readFileSync(file, 'utf8');
  assert.match(fixed, /id: 'city-vista'[^\n]*km: 1\.5, min: 4[ ,]/);
  assert.match(fixed, /id: 'eon-it-park'[^\n]*km: 2\.3, min: 6[ ,]/, 'the EON override (6) is kept, its km comes from the CSV');
  assert.match(fixed, /id: 'gera-commerzone'[^\n]*km: 2\.1, min: 6[ ,]/);
  assert.equal(fs.readFileSync('src/data/landmarks.js', 'utf8'), realBefore, 'the real file was not touched by a run on the copy');
  // the real file passes the check
  const real = spawnSync('node', ['scripts/commute-from-csv.mjs'], { encoding: 'utf8' });
  assert.equal(real.status, 0, real.stdout + real.stderr);
});
