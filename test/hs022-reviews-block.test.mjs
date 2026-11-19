// HS-022 E (19 Nov 2026): a Google reviews block for both property pages. 3 to 6 excerpts as plain HTML, the reviewer's first name, a "Read on Google" link to the profile;
// no stars, no rating, no count, no date, no review markup. The text comes from src/data/reviews.js (googleReviews); the block is absent while that list is empty.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { reviewsBlockHtml, firstName, MAX_EXCERPTS } from '../src/data/reviews-block.js';
import { googleReviews, profiles } from '../src/data/reviews.js';

const sample = [
  { name: 'Anjali Sharma', quote: 'Good overall living experience.' },
  { name: 'Abhi', quote: 'Water and food facilities were good. <b>Would</b> recommend.' },
  { name: 'satyaranjan', quote: 'Staff are helpful & quick to respond.' },
];
const url = 'https://share.google/example';

test('firstName: the first word only, capitalised', () => {
  assert.equal(firstName('Anjali Sharma'), 'Anjali'); assert.equal(firstName('  satyaranjan  '), 'Satyaranjan'); assert.equal(firstName(''), '');
});
test('the block is empty while there are no excerpts, and when nothing usable is left', () => {
  assert.equal(reviewsBlockHtml({ excerpts: [], profileUrl: url, property: 'infinity' }), '');
  assert.equal(reviewsBlockHtml({ excerpts: undefined, profileUrl: url, property: 'infinity' }), '');
  assert.equal(reviewsBlockHtml({ excerpts: [{ name: 'A', quote: '   ' }], profileUrl: url, property: 'infinity' }), '');
});
test('the block is empty without a profile link: a "Read on Google" link with nowhere to go is never printed', () => {
  assert.equal(reviewsBlockHtml({ excerpts: sample, profileUrl: '', property: 'infinity' }), '');
  assert.equal(reviewsBlockHtml({ excerpts: sample, profileUrl: 'javascript:alert(1)', property: 'infinity' }), '');
});
test('each excerpt is a quote with the reviewer\'s first name, and one "Read on Google" link to the profile', () => {
  const h = reviewsBlockHtml({ excerpts: sample, profileUrl: url, property: 'infinity' });
  assert.equal((h.match(/<blockquote/g) ?? []).length, 3);
  for (const n of ['Anjali', 'Abhi', 'Satyaranjan']) assert.ok(h.includes(n), n);
  assert.ok(!h.includes('Sharma'), 'surnames are not printed');
  assert.equal((h.match(/Read on Google/g) ?? []).length, 1);
  assert.ok(h.includes(`href="${url}"`)); assert.match(h, /rel="[^"]*noopener/);
  assert.match(h, /<h2[^>]*>[^<]+<\/h2>/, 'a real heading');
});
test('text is escaped: markup in a quote cannot become markup', () => {
  const h = reviewsBlockHtml({ excerpts: sample, profileUrl: url, property: 'infinity' });
  assert.ok(!h.includes('<b>Would</b>')); assert.ok(h.includes('&lt;b&gt;Would&lt;/b&gt;')); assert.ok(h.includes('quick to respond.') && !/& quick/.test(h));
});
test('at most six excerpts are shown', () => {
  const many = Array.from({ length: 9 }, (_, i) => ({ name: `N${i}`, quote: `Quote ${i}` }));
  const h = reviewsBlockHtml({ excerpts: many, profileUrl: url, property: 'goodluck' });
  assert.equal(MAX_EXCERPTS, 6); assert.equal((h.match(/<blockquote/g) ?? []).length, 6); assert.ok(h.includes('Quote 5') && !h.includes('Quote 6'));
});
test('no stars, no rating, no count, no date, no review markup', () => {
  const h = reviewsBlockHtml({ excerpts: sample, profileUrl: url, property: 'infinity' });
  assert.ok(!/[★⭐☆]/.test(h), 'no star glyph');
  assert.ok(!/\brated?\b|\bratings?\b|out of 5|\/\s?5\b/i.test(h.replace(/<style[\s\S]*?<\/style>/g, '')), 'no rating words');
  assert.ok(!/\b\d+\+?\s+(google\s+)?reviews?\b/i.test(h), 'no count');
  assert.ok(!/\b(weeks?|months?|days?|years?)\s+ago\b|\b20\d\d\b/i.test(h), 'no date');
  assert.ok(!/itemscope|itemprop|itemtype|application\/ld\+json|schema\.org|aggregateRating|"@type"/i.test(h), 'no review markup');
});
test('the data file: googleReviews has an array for each property, none longer than six, each entry a first name and a quote; profiles has both links', () => {
  for (const k of ['infinity', 'goodluck']) {
    assert.ok(Array.isArray(googleReviews[k]), k); assert.ok(googleReviews[k].length <= 6, k);
    for (const r of googleReviews[k]) { assert.equal(typeof r.name, 'string'); assert.equal(typeof r.quote, 'string'); assert.ok(r.quote.trim().length > 0); }
    assert.match(profiles[k], /^https:\/\//);
  }
});
// ---- the built site: the data file is empty today, so no page carries the block ----
test('built pages: while googleReviews is empty no page has the block; while it is filled the property page has it exactly once', () => {
  const OUT = path.resolve('dist');
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar']) {
    const h = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
    const filled = googleReviews[p === 'pg-in-kharadi' ? 'infinity' : 'goodluck'].length > 0;
    assert.equal((h.match(/class="[^"]*\bgr-block\b/g) ?? []).length, filled ? 1 : 0, p);
  }
  for (const p of fs.readdirSync(OUT).filter((f) => f.endsWith('.html') && !['pg-in-kharadi.html', 'girls-pg-in-viman-nagar.html'].includes(f))) {
    assert.ok(!/class="[^"]*\bgr-block\b/.test(fs.readFileSync(path.join(OUT, p), 'utf8')), `${p} has no block`);
  }
});
