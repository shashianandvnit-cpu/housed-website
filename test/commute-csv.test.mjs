// The Kharadi commute card takes every drive time and distance from the Google Maps CSV (weekday 9 am, midpoint of Google's range), none typed by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { commute, commuteMeta, faqDrive, aboutDrive, DRIVE_NOTE } from '../src/data/landmarks.js';

const CSV = 'src/data/sources/Infinity_nearby_offices_2026-10-09.csv';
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
    assert.equal(p.min, r.min, `${p.name} minutes`);
    assert.equal(p.km, r.km, `${p.name} km`);
    assert.ok(!('osrmSec' in p) && !('locked' in p), `${p.id} carries no OSRM or hand-set number`);
  }
  assert.equal(new Set(places.map((p) => p.csv)).size, places.length, 'no CSV row used twice');
});

test('the card has at most seven places: EON first, then the nearest by CSV drive time then km; the farthest candidates are the ones left off', () => {
  assert.ok(places.length <= 7);
  assert.equal(places[0].id, 'eon-it-park', 'EON IT Park leads (the headline place of the Kharadi pages)');
  const rest = places.slice(1).map((p) => byCompany.get(p.csv));
  const sorted = [...rest].sort((a, b) => a.min - b.min || a.km - b.km);
  assert.deepEqual(rest.map((r) => r.company), sorted.map((r) => r.company), 'in order of proximity');
  // candidates: what was on the card and is in the CSV, plus the offices named for adding
  const candidates = ['EON IT Park', 'World Trade Center Pune', 'International Tech Park Pune (ITPP)', 'Gera Commerzone', 'Panchshil Business Hub', 'BNY', 'City Vista', 'Global Business Hub', 'Barclays'].map((c) => byCompany.get(c));
  const onCard = new Set(places.map((p) => p.csv));
  const left = candidates.filter((c) => !onCard.has(c.company));
  const farthestKept = Math.max(...candidates.filter((c) => onCard.has(c.company) && c.company !== 'EON IT Park').map((c) => c.min));
  for (const c of left) assert.ok(c.min >= farthestKept, `${c.company} (${c.min} min) is left off but is nearer than something kept (${farthestKept} min)`);
  assert.deepEqual(left.map((c) => c.company).sort(), ['Barclays', 'Gera Commerzone']);
  assert.ok(![...onCard].includes('AP4 Tech Park'), 'AP4 Tech Park is not in the CSV, so it cannot be on the card');
});

test('the data file carries the source line for Kharadi, and Goodluck keeps its own', () => {
  assert.equal(commuteMeta.sources.infinity, 'Google Maps, weekday 9 am, checked 9 Oct 2026');
  assert.match(commuteMeta.sources.goodluck, /OSRM/);
  assert.ok(!/locked operator values/.test(JSON.stringify(commuteMeta)), 'the hand-set EON and WTC values are gone');
});

test('copy that reads the Kharadi data follows the CSV (FAQ list, About sentence) and cites no place that is not on the card', () => {
  const list = faqDrive('infinity');
  for (const p of places) assert.ok(list.includes(`${p.name} ${p.min} min`), p.name);
  assert.ok(!/Gera|AP4/.test(list));
  assert.match(aboutDrive('infinity'), /^EON IT Park is 8 minutes away by drive, /);
  assert.equal(DRIVE_NOTE, 'Drive times are for typical daytime traffic.');
});

test('no source file still points at a place that left the card', () => {
  const dirs = ['src', 'scripts'];
  const hits = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.(js|mjs|astro)$/.test(e.name)) { const t = fs.readFileSync(f, 'utf8'); if (/placeOf\([^)]*'(gera-commerzone|ap4-tech-park)'|'gera-commerzone'|'ap4-tech-park'/.test(t)) hits.push(f); } });
  dirs.forEach(walk);
  assert.deepEqual(hits, []);
});

test('scripts/commute-from-csv.mjs: --write puts the CSV numbers into landmarks.js whatever was there, and the check passes afterwards', () => {
  const realBefore = fs.readFileSync('src/data/landmarks.js', 'utf8');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'csv-'));
  const file = path.join(tmp, 'landmarks.js');
  let src = fs.readFileSync('src/data/landmarks.js', 'utf8');
  const wrong = (_m, a, b) => `${a}99${b}99`; // km 99, min 99
  src = src.replace(/(id: 'city-vista'[^\n]*?km: )[0-9.]+(, min: )[0-9]+/, wrong).replace(/(id: 'bny'[^\n]*?km: )[0-9.]+(, min: )[0-9]+/, wrong);
  fs.writeFileSync(file, src);
  const bad = spawnSync('node', ['scripts/commute-from-csv.mjs', '--file', file], { encoding: 'utf8' });
  assert.equal(bad.status, 1, 'the check fails on wrong numbers');
  assert.match(bad.stdout + bad.stderr, /City Vista/);
  const w = spawnSync('node', ['scripts/commute-from-csv.mjs', '--write', '--file', file], { encoding: 'utf8' });
  assert.equal(w.status, 0, w.stderr);
  const ok = spawnSync('node', ['scripts/commute-from-csv.mjs', '--file', file], { encoding: 'utf8' });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  const fixed = fs.readFileSync(file, 'utf8');
  assert.match(fixed, /id: 'city-vista'[^\n]*km: 1\.5, min: 4 \}/);
  assert.match(fixed, /id: 'bny'[^\n]*km: 2, min: 7 \}/);
  assert.equal(fs.readFileSync('src/data/landmarks.js', 'utf8'), realBefore, 'the real file was not touched by a run on the copy');
  // the real file passes the check
  const real = spawnSync('node', ['scripts/commute-from-csv.mjs'], { encoding: 'utf8' });
  assert.equal(real.status, 0, real.stdout + real.stderr);
});
