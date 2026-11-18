import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { acPage } from '../src/data/ac-page.js';
import { offers } from '../src/data/offers.js';
import { commute, placeOf } from '../src/data/landmarks.js';
import { places } from '../src/data/site.js';
import { kharadiFaqs } from '../src/data/faqs.js';

const text = (o) => JSON.stringify(o);

test('every price on the AC page is a price in offers.js, and the rooms are the property page rooms', () => {
  const allowed = new Set(offers.infinity.priceCards.map((c) => c.v));
  allowed.add('₹1,000'); // the pre-booking fee, stated in offers.infinity.terms and in /terms, not a room price
  const found = new Set(text(acPage).match(/₹\d[\d,]*\d/g));
  assert.ok(found.size >= 3);
  for (const p of found) assert.ok(allowed.has(p), `${p} is not a price in offers.js`);
  assert.deepEqual(offers.infinity.rooms.map((r) => r.price), ['₹17,000', '₹10,000']);
});

test('the title, description and intro say near EON IT Park, with no travel time (24 Oct 2026, operator), and carry both AC prices', () => {
  for (const s of [acPage.description, acPage.intro]) assert.ok(s.includes('EON IT Park') && !/\bmin(?:utes)?\b|by drive/.test(s), s); // AI-93: the intro now gives the km to both EON IT Park phases instead of "near"
  assert.ok(acPage.title.includes('₹17,000') && acPage.title.includes('₹10,000'));
  assert.ok(acPage.path === '/ac-pg-in-kharadi' && acPage.url === 'https://www.housed.co.in/ac-pg-in-kharadi');
});

test('what AC means, who takes which room, meals and the FAQ are all present and say what the other pages say', () => {
  assert.equal(acPage.meaning.items.length >= 4, true);
  assert.deepEqual(acPage.whom.rows.map((r) => r.k), ['Single AC room', 'Double Sharing AC room']); // 26 Oct 2026 (operator): no Single non-AC on this page
  assert.match(acPage.meals.text, /100% pure vegetarian/);
  assert.doesNotMatch(acPage.meals.text, /7:30|breakfast|dinner|all three meals/i); // 18 Nov 2026 (operator): meals are "meals included", no schedule
  assert.match(text(acPage.meaning), /generator backup/);
  assert.match(text(acPage.whom), /2 people only/);
  const qs = acPage.faqs.map((f) => f.q);
  assert.equal(new Set(qs).size, qs.length, 'duplicate question');
  for (const f of acPage.faqs) assert.ok(f.q.endsWith('?') && f.a.length > 20, f.q);
  // The AC page words its own answers (WB2); the facts in them still come from the data files.
  const eon = placeOf('infinity', 'eon-it-park');
  const drive = acPage.faqs.find((f) => f.q === 'How far is the PG from EON IT Park?');
  assert.ok(!/\bmin(?:utes)?\b|by drive/.test(drive.a) && drive.a.includes('Phase 1 is 1.8 km and Phase 2 is 2.2 km'), drive.a);
  const book = acPage.faqs.find((f) => f.q === 'How do I book or visit?');
  assert.match(book.a, /WhatsApp form on this page/);
  assert.match(book.a, /080005 80800/);
  const q = (t) => acPage.faqs.find((f) => f.q === t).a;
  assert.ok(q('How much is an AC room at Housed Infinity PG in Kharadi?').includes(offers.infinity.priceCards[0].v));
  assert.ok(q('Who is the Double Sharing AC room for?').includes(offers.infinity.priceCards.find((c) => c.l === 'Double Sharing AC').v));
  assert.match(q('Is the food vegetarian?'), /no eggs and no meat/);
  assert.equal(acPage.commute.link[0], '/pg-near-eon-it-park');
  assert.ok(acPage.commute.text.includes('Phase 1 is 1.8 km and Phase 2 is 2.2 km by road') && !/\bmin(?:utes)?\b|by drive/.test(acPage.commute.text));
});

test('the links in the "what AC means" list point at pages that exist', () => {
  for (const i of acPage.meaning.items) if (i.link) assert.ok(fs.existsSync(`src/pages${i.link[0]}.astro`), i.link[0]);
});

test('no Place block of its own: the page refers to the one Housed Infinity PG LodgingBusiness by @id (WB3, WB16)', async () => {
  const mod = await import('../src/data/ac-page.js');
  assert.equal(mod.acPlaceSchema, undefined);
  assert.equal(acPage.key, 'infinity');
});

test('W-AI1: no Single non-AC anywhere in the AC page data; the comparison table is Single AC and Double Sharing AC only, from facts already on the page', () => {
  assert.ok(!/non-?\s?AC|without AC/i.test(text(acPage)), 'no non-AC wording in ac-page.js');
  assert.deepEqual(acPage.compare.cols, ['Room', 'Single AC', 'Double Sharing AC']);
  assert.ok(acPage.compare.rows.length >= 4 && acPage.compare.rows.every((r) => r.length === 3));
  const price = (l) => offers.infinity.priceCards.find((c) => c.l === l).v;
  assert.ok(acPage.compare.rows[0][1].includes(price('Single AC')) && acPage.compare.rows[0][2].includes(price('Double Sharing AC')));
  const qs = acPage.faqs.map((f) => f.q);
  assert.ok(qs.includes('Is the room single or sharing?') && qs.includes('How do I give my move-in date?'));
  const values = []; JSON.stringify(acPage, (k, v) => { if (typeof v === 'string') values.push(v); return v; });
  assert.ok(!/\bmin(?:utes)?\b|by drive|commut/i.test(values.join(' ')), 'no travel time in any text value');
});
