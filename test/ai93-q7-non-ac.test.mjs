// AI-93 / Q7 (17 Nov 2026, operator): Infinity's Single non-AC is Rs 15,000 in the portal listings only. offers.js records it under listingsOnly, which no page reads,
// so no rendered page changes (29 Nov 2026, Shashi: Single non-AC is not marketed, so no page reads it; seo29-m-no-non-ac.test.mjs holds that). The price cards and rows that pages render are untouched.
import test from 'node:test';
import assert from 'node:assert/strict';
import { offers } from '../src/data/offers.js';

test('offers.js records the Single non-AC price for the listings, in its own key', () => {
  assert.equal(offers.infinity.listingsOnly['Single non-AC'], '₹15,000');
});

test('the price cards and rows that pages render still carry no non-AC price', () => {
  assert.deepEqual(offers.infinity.priceCards.map((c) => c.l), ['Single AC', 'Double Sharing AC']);
  assert.deepEqual(offers.infinity.rows.map((r) => r.k), ['Single AC', 'Double Sharing AC, per person']);
  assert.ok(!/non-?\s?AC/i.test(JSON.stringify(offers.infinity.priceCards) + JSON.stringify(offers.infinity.rows) + offers.infinity.note));
  assert.equal(offers.goodluck.listingsOnly, undefined);
});
