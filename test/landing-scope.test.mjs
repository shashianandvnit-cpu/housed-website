// Scope of the 19 Dec 2026 release: rating text and the two-button bar are on the release pages only; other pages keep what they had.
import test from 'node:test';
import assert from 'node:assert';
import { page } from './design29-build.mjs';

const bar = (p) => page(p).match(/<div class="cta-bar"[\s\S]*?<\/div>/)[0];
test('release pages: two-button bar, no Book a visit', () => {
  for (const p of ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-offices-kharadi', 'girls-pg-in-viman-nagar', 'about']) assert.doesNotMatch(bar(p), /Book a visit/, p);
});
test('other pages keep Book a visit and the plain reviews link', () => {
  for (const p of ['pg-near-eon-it-park', 'single-room-pg-in-kharadi', 'pg-near-symbiosis-viman-nagar']) {
    assert.match(bar(p), /Book a visit/, p);
    assert.match(page(p), /<div class="rating[^"]*"[^>]*><a [^>]*>Read reviews on Google<\/a>/, p);
  }
});
