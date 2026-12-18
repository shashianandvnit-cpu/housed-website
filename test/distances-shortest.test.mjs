// 18 Dec 2026 (Shashi): every distance is the SHORTEST Google Maps distance from the PG to the place, walking or by road, labelled with its mode.
// Readings: src/data/sources/Distances_shortest_2026-12-18.csv. AP4 Tech Park is the 8th Kharadi place. EON IT Park stays at the operator's phase figures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { commute, commuteMeta, dist, driveNote, placeOf } from '../src/data/landmarks.js';
import { page } from './design29-build.mjs';

const WANT = {
  infinity: { 'city-vista': [0.7, 'walk'], 'panchshil-business-hub': [1.4, 'road'], bny: [1.5, 'road'], 'wtc-kharadi': [1.8, 'walk'], itpp: [1.4, 'road'], 'gera-commerzone': [2.1, 'walk'], 'ap4-tech-park': [1.0, 'walk'] },
  goodluck: { 'symbiosis-law-school': [1.2, 'walk'], 'symbiosis-scmc': [0.9, 'walk'], 'poloroche-business-avenue': [1.1, 'walk'], 'sky-one-corporate-park': [1.6, 'walk'], 'weikfield-it-citi-info-park': [1.7, 'road'], 'solitaire-business-hub': [1.2, 'walk'], 'panchshil-business-park-tower-b': [1.0, 'road'] },
};
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');

test('Kharadi has eight places with AP4 Tech Park, 1.0 km walk; every place carries a mode and the shortest km Maps read', () => {
  const ps = commute.infinity.places;
  assert.equal(ps.length, 8);
  assert.ok(ps.some((p) => p.id === 'ap4-tech-park' && p.name === 'AP4 Tech Park'));
  for (const [key, want] of Object.entries(WANT)) for (const [id, [km, mode]] of Object.entries(want)) {
    const p = placeOf(key, id);
    assert.deepEqual([p.km, p.mode], [km, mode], id);
  }
  for (const p of [...ps, ...commute.goodluck.places]) assert.ok(['walk', 'road'].includes(p.mode), `${p.id} has a mode`);
  assert.deepEqual(placeOf('infinity', 'eon-it-park').phases.map((x) => x.km), [1.8, 2.2], 'EON stays at the operator phase figures (30 Oct)');
});

test('dist() puts the mode on every figure: "1.0 km walk" or "1.4 km by road"; EON phases are by road', () => {
  assert.equal(dist(placeOf('infinity', 'ap4-tech-park')), '1.0 km walk');
  assert.equal(dist(placeOf('infinity', 'bny')), '1.5 km by road');
  assert.equal(dist(placeOf('goodluck', 'symbiosis-scmc')), '0.9 km walk');
  assert.equal(dist(placeOf('infinity', 'eon-it-park')), 'Phase 1 1.8 km, Phase 2 2.2 km by road');
});

test('the note line is true for mixed modes', () => {
  assert.equal(driveNote('infinity'), 'Shortest Google Maps distance from the PG, walking or by road.');
  assert.equal(driveNote('goodluck'), 'Shortest Google Maps distance from the PG, walking or by road.');
});

test('the readings CSV is named by commuteMeta, has a row per place with both modes, and agrees with the data', () => {
  const f = commuteMeta.csv.distances;
  assert.equal(f, 'src/data/sources/Distances_shortest_2026-12-18.csv');
  const [head, ...rows] = fs.readFileSync(f, 'utf8').trim().split('\n');
  assert.equal(head, 'pg,id,place,walk km,walk route,drive km,drive route,shown km,mode,read at,note');
  const by = new Map(rows.map((l) => { const c = l.split(','); assert.equal(c.length, 11, l); return [`${c[0]}/${c[1]}`, c]; }));
  for (const key of ['infinity', 'goodluck']) for (const p of commute[key].places) {
    const c = by.get(`${key}/${p.id}`);
    assert.ok(c, `${key}/${p.id} has a CSV row`);
    assert.deepEqual([Number(c[7]), c[8]], [p.km, p.mode], `${p.id} shown km and mode`);
    assert.equal(c[9], '2026-12-18');
    const best = Math.min(Number(c[3]), Number(c[5]));
    assert.ok(Math.abs(best - p.km) <= 0.051 || p.id === 'eon-it-park', `${p.id}: shown km is the shortest of walk and drive`);
  }
});

test('built pages: the card lists AP4 as 8 with its mode, no walk figure is called "by road", and every row carries a mode', () => {
  const eon = page('pg-near-eon-it-park');
  assert.match(text(eon), /2 AP4 Tech Park 1\.0 km walk/); // row 2 since the card is sorted closest first (18 Dec 2026)
  const rows = [...eon.matchAll(/<span class="nm">([^<]*)<\/span> <span class="t">([^<]*)<\/span>/g)].map((m) => [m[1], m[2]]);
  assert.equal(rows.length, 8);
  for (const [, t] of rows) assert.match(t, /(walk|by road)$/, t);
  for (const slug of ['pg-near-eon-it-park', 'pg-in-kharadi', 'girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar']) {
    const t = text(page(slug));
    assert.doesNotMatch(t, /km walk,? by road|walk by road/, slug);
    for (const key of ['infinity', 'goodluck']) for (const p of commute[key].places.filter((x) => x.mode === 'walk')) {
      assert.doesNotMatch(t, new RegExp(`${p.name.replace(/[()]/g, '.')}[^.]{0,60}${p.km.toFixed(1)} km by road`), `${slug}: ${p.name} walk figure called by road`);
    }
  }
});

test('/pg-near-offices-kharadi names AP4 Tech Park and carries no km and no digit+min', () => {
  const t = text(page('pg-near-offices-kharadi').replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')).replace("Minutes from Kharadi's IT offices", ' '); // the one allowed line (HS-081)
  assert.match(t, /AP4 Tech Park/);
  assert.doesNotMatch(t, /\bkm\b/i);
  assert.deepEqual(t.match(/\d\s?(kms?|mins?|minutes?)\b/gi) ?? [], []);
});
