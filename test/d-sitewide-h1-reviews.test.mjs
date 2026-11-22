// D site-wide release (Shashi 19 Nov 2026, 22:09 and 22:33): (2) the /girls-pg-in-viman-nagar H1 leads with "Girls PG in Viman Nagar";
// (3) the old "Residents say" section keeps its quotes but no longer shows the star, the rating or the review count; the figures stay in site.js (Config).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { places } from '../src/data/site.js';
import { googleReviews, reviews } from '../src/data/reviews.js';

const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-dsw-'));
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of ['girls-pg-in-viman-nagar', 'pg-in-kharadi', 'pg-in-viman-nagar']) html[f] = fs.readFileSync(path.join(OUT, `${f}.html`), 'utf8');
});

test('girls page: the H1 leads with the exact profile name (names release, 22 Nov 2026), keeps "pure veg", one H1; title is the profile-name title', () => {
  const h1 = decode(html['girls-pg-in-viman-nagar'].match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, ''));
  assert.ok(h1.startsWith('Goodluck Girls PG - Viman Nagar Branch'), h1);
  assert.ok(h1.includes('pure veg'), h1);
  assert.equal((html['girls-pg-in-viman-nagar'].match(/<h1[\s>]/g) ?? []).length, 1);
  assert.equal(decode(html['girls-pg-in-viman-nagar'].match(/<title>([\s\S]*?)<\/title>/)[1]), 'Goodluck Girls PG - Viman Nagar Branch: PG from ₹11,500', 'title is the profile-name title');
});

test('girls page: the WhatsApp prefill still names the PG', () => {
  assert.ok(/wa\.me\/918000580800\?text=/.test(html['girls-pg-in-viman-nagar']));
});

for (const [page, key] of [['pg-in-kharadi', 'infinity'], ['girls-pg-in-viman-nagar', 'goodluck']]) {
  test(`${page}: "Residents say" keeps its quotes and loses the star, the rating and the review count`, () => {
    const sec = html[page].match(/<section class="sec sec--reviews[\s\S]*?<\/section>/)?.[0];
    if (googleReviews[key].length) { assert.ok(!sec, '20 Nov 2026: googleReviews is filled, so the new block replaces this section (see hs022-data-fill.test.mjs)'); return; }
    assert.ok(sec, 'section present');
    for (const r of reviews[key]) assert.ok(decode(sec).includes(r.quote), `quote stays: ${r.name}`);
    assert.equal((sec.match(/<blockquote>/g) ?? []).length, reviews[key].length);
    assert.ok(reviews[key].length >= 3, 'the list is not empty');
    assert.ok(!/★/.test(sec), 'no star');
    assert.ok(!/class="rating/.test(sec), 'no rating line');
    assert.ok(!sec.includes(String(places[key].rating)), 'no rating figure');
    assert.ok(!/\d+\+?\s*(Google\s)?reviews/i.test(sec.replace(/<[^>]+>/g, ' ')), 'no review count');
    assert.ok(!/Rated\b/.test(sec), 'no "Rated … from … reviews" note');
    assert.match(sec, /<a class="linkblock" href="https:\/\/[^"]+"[^>]*>[^<]*Google[^<]*<\/a>/, 'the link to the profile stays');
  });
}

test('the rating and review count stay in the Config (site.js) and in the page-top rating block, not in "Residents say"', () => {
  assert.ok(places.infinity.rating && places.infinity.reviewCount && places.goodluck.rating && places.goodluck.reviewCount);
  assert.ok(/class="rating/.test(html['pg-in-kharadi']), 'the rating under the H1 is a separate block and stays');
});
