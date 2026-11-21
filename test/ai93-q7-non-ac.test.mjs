// AI-93 / Q7 (17 Nov 2026, operator): Infinity's Single non-AC is Rs 15,000 in the portal listings only. offers.js records it under listingsOnly, which no page reads,
// so no rendered page changes (21 Nov 2026: the new page /single-or-double-room-in-kharadi reads the Single non-AC price, on a page that shows the Single room). The price cards and rows that pages render are untouched.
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
