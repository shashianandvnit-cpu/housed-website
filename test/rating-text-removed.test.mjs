// Rating text under the H1 removed (Shashi 19 Nov 2026, corrections log "Bodhi buckets 1 to 8 adopted": the figures are not the Config values).
// Every property and local page: no star, no rating number and no "50+ / 160+ Google reviews" next to the H1; a plain "Read reviews on Google" link to the profile instead.
// The figures stay in site.js (Config) and in the schema; this test does not touch either.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { profiles } from '../src/data/reviews.js';
import { places } from '../src/data/site.js';
import { inRelease } from '../src/data/release.js';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-rating-');
const PAGES = {
  'pg-in-kharadi': 'infinity', 'ac-pg-in-kharadi': 'infinity', 'pg-near-eon-it-park': 'infinity', 'single-room-pg-in-kharadi': 'infinity', 'working-professionals-pg-kharadi': 'infinity', 'pg-near-offices-kharadi': 'infinity',
  'girls-pg-in-viman-nagar': 'goodluck', 'pg-near-symbiosis-viman-nagar': 'goodluck', 'pg-near-business-parks-viman-nagar': 'goodluck', 'working-women-pg-viman-nagar': 'goodluck',
};
const html = {};
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of Object.keys(PAGES)) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
});

for (const [p, key] of Object.entries(PAGES)) {
  if (inRelease(`/${p}`)) {
    // 19 Dec 2026 release: rating as plain text, linked to the listing (Shashi, 19 Dec)
    test(`${p}: the Google rating and count as plain text linked to the listing, no star`, () => {
      const body = html[p].replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
      assert.ok(!/class="st"|★/.test(body), 'no star');
      assert.ok(body.includes(`<a href="${profiles[key].replace(/&/g, '&#38;')}">${places[key].rating} on Google from ${places[key].reviewCount} reviews</a>`) || body.includes(`>${places[key].rating} on Google from ${places[key].reviewCount} reviews</a>`));
    });
    continue;
  }
  test(`${p}: no star, no rating figure and no review count in the visible page; one plain link to the profile`, () => {
    const body = html[p].replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
    assert.ok(!/class="st"|★/.test(body), 'no star');
    assert.ok(!/\d+\+?\s*Google reviews/i.test(body.replace(/<[^>]+>/g, ' ')), 'no "N Google reviews"');
    const top = body.slice(body.indexOf('<h1'), body.indexOf('<h1') + 2500);
    assert.ok(!top.includes(String(places[key].rating)), `no ${places[key].rating} beside the H1`);
    if (p === 'working-women-pg-viman-nagar') return; // this page never had a rating block, so it has no link either
    const links = [...body.matchAll(/<a [^>]*href="([^"]+)"[^>]*>\s*Read reviews on Google\s*<\/a>/g)];
    assert.ok(links.length >= 1, 'a "Read reviews on Google" link');
    assert.ok(links.every((m) => m[1] === profiles[key]), 'the link goes to this property\'s profile');
    assert.ok(body.indexOf(links[0][0]) < body.indexOf('<main') + 400 || body.indexOf(links[0][0]) < body.indexOf('<h1') + 2500, 'the link sits at the top, beside the H1');
  });
}

test('the figures stay in the Config (site.js)', () => {
  for (const k of ['infinity', 'goodluck']) assert.ok(places[k].rating && places[k].reviewCount);
});
