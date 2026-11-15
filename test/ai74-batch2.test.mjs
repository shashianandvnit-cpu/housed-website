// AI-74 website batch 2 (15 Nov 2026), checked on a real build: the Symbiosis page answers the Symbiosis-hostel searches in its opening lines, the home page links to it, and the
// speed changes (deferred map and below-the-fold photo; the hero and its preload are untouched) are in place.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-ai74b2-'));
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const text = (h) => decode(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of ['index', 'pg-near-symbiosis-viman-nagar', 'pg-in-viman-nagar', 'pg-near-eon-it-park', 'pg-in-kharadi']) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
});

test('the Symbiosis page opens with a line that answers the hostel search: girls only, km by road, room types, prices, meals; food first (GE1)', () => {
  const m = html['pg-near-symbiosis-viman-nagar'].match(/<p class="lede">([^<]*)<\/p>/);
  assert.ok(m, 'an opening line');
  const l = decode(m[1]);
  assert.match(l, /^Pure veg, cooked in our own kitchen, with Jain options\./);
  for (const s of ['girls-only PG in Viman Nagar', '0.7 km by road', '1.3 km', 'Triple sharing ₹11,500 a month', 'Double from ₹15,000', 'Single from ₹22,000', 'breakfast and dinner included']) assert.ok(l.includes(s), s);
  assert.equal((l.match(/[.!?](\s|$)/g) ?? []).length, 3, 'three sentences');
  const body = text(html['pg-near-symbiosis-viman-nagar']);
  assert.ok(body.split(' ').slice(0, 120).join(' ').includes('not a Symbiosis hostel'));
});

test('no wording on the Symbiosis page or the home link implies an affiliation with Symbiosis', () => {
  const t = text(html['pg-near-symbiosis-viman-nagar']) + ' ' + text(html['index']);
  assert.doesNotMatch(t, /\b(official|affiliated|affiliation|approved by|recognised|recognized|partner of|tie-?up)\b/i);
  assert.equal((t.match(/Symbiosis hostel/g) ?? []).length, 1, 'only the "not a Symbiosis hostel" line');
});

test('the home page Goodluck card links once to the Symbiosis page', () => {
  assert.equal((html['index'].match(/<a href="\/pg-near-symbiosis-viman-nagar">Girls PG near Symbiosis, Viman Nagar<\/a>/g) ?? []).length, 1);
});

test('below-the-fold images wait for the load event: the home second card photo and the commute map on landmark pages; the first photo is untouched', () => {
  assert.match(html['index'], /<img data-src="\/img\/g\/goodluck\/11_room-800\.webp"/);
  assert.match(html['index'], /<noscript><img src="\/img\/g\/goodluck\/11_room-800\.webp"/);
  for (const p of ['pg-near-eon-it-park', 'pg-in-viman-nagar', 'pg-near-symbiosis-viman-nagar']) {
    assert.match(html[p], /<img data-src="\/map\/[a-z]+\.png\?v=[^"]*"/, p);
    assert.doesNotMatch(html[p].replace(/<noscript>[\s\S]*?<\/noscript>/g, ''), /<img src="\/map\//, `${p}: no eager map request outside noscript`);
    assert.match(html[p], /querySelectorAll\('img\[data-src\]'\)/, `${p}: release script`);
  }
});
