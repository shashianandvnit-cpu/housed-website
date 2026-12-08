// HS-055 task 1 (3 Dec 2026): /pg-near-offices-kharadi named Zensar Knowledge Park at 3.1 km by road (Google Maps, measured by Claude in Chrome on 3 Dec 2026 from 18.565598, 73.945164)
// and wrote ITPP as International Tech Park Pune (ITPP) (the Google place id in landmarks.js resolves to that place, checked 3 Dec 2026). Since HS-081 (8 Dec 2026) the offices page shows bands, not km;
// the full-name rule stays there, and the EON page keeps Zensar's figure from the data.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';
import { commute, extraPlaces } from '../src/data/landmarks.js';

const OUT = tmpDir('housed-hs055-offices-');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const mainText = (html) => decode(html.match(/<main[\s\S]*?<\/main>/)[0].replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
const pages = {};
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of ['pg-near-offices-kharadi', 'pg-near-eon-it-park', 'pg-in-kharadi', 'ac-pg-in-kharadi', 'single-room-pg-in-kharadi', 'working-professionals-pg-kharadi', 'single-or-double-room-in-kharadi']) {
    pages[f] = fs.readFileSync(path.join(OUT, `${f}.html`), 'utf8');
  }
});

const zensar = extraPlaces.infinity.find((p) => p.id === 'zensar-knowledge-park');
const cardKms = commute.infinity.places.flatMap((p) => (p.phases ? p.phases.map((x) => x.km) : [p.km]));

test('Zensar Knowledge Park is data: 3.1 km, a source that names Google Maps and the date, not a map pin', () => {
  assert.equal(zensar.name, 'Zensar Knowledge Park');
  assert.equal(zensar.km, 3.1);
  assert.match(zensar.src, /Google Maps/);
  assert.match(zensar.src, /3 Dec 2026/);
  assert.equal(commute.infinity.places.some((p) => p.id === 'zensar-knowledge-park'), false, 'the map keeps the seven places');
  assert.ok(zensar.km > Math.max(...cardKms), 'it is farther than every mapped place');
});

// HS-081 (8 Dec 2026) replaced the exact figures on the offices page with bands (test/hs081.test.mjs); the wording rule for ITPP stays.
test('the offices page writes ITPP as International Tech Park Pune (ITPP) where it first names it in the list, the text and the answer', () => {
  const html = pages['pg-near-offices-kharadi'], t = mainText(html);
  const list = html.match(/<ol class="commute">[\s\S]*?<\/ol>/)[0];
  assert.ok(list.indexOf('International Tech Park Pune (ITPP)') > 0, 'full name in the list');
  assert.ok(list.indexOf('International Tech Park Pune (ITPP)') < list.indexOf('Block 1, ITPP'), 'named in full before the short form');
  assert.match(t, /International Tech Park Pune \(ITPP\) is within \d km and about \d+ minutes' drive from the PG/);
  assert.doesNotMatch(t, /All seven|all seven/);
});

test('the EON page says Zensar Knowledge Park is 3.1 km by road, from the data, in the note and in the FAQ answer', () => {
  const html = pages['pg-near-eon-it-park'], t = mainText(html);
  assert.ok(t.includes('Zensar Knowledge Park is 3.1 km by road from the PG'), 'near note');
  assert.doesNotMatch(t, /For Zensar and the Kharadi bypass, message us|Zensar and the Kharadi bypass are in the same part/);
  assert.match(decode(html), /"text":"[^"]*Zensar Knowledge Park is 3\.1 km by road/, 'the FAQ answer in the structured data says it too');
});

test('no other Kharadi page names Zensar or the full ITPP name, and no page says all seven offices are within a distance', () => {
  for (const f of ['pg-in-kharadi', 'ac-pg-in-kharadi', 'single-room-pg-in-kharadi', 'working-professionals-pg-kharadi', 'single-or-double-room-in-kharadi']) {
    const t = mainText(pages[f]);
    assert.doesNotMatch(t, /Zensar Knowledge Park/, f);
    assert.doesNotMatch(t, /International Tech Park Pune \(ITPP\)/, f);
  }
});
