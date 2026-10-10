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

test('the title, description and intro carry the real EON drive time and both AC prices', () => {
  const eon = placeOf('infinity', 'eon-it-park').min;
  for (const s of [acPage.description, acPage.intro]) assert.ok(s.includes(`${eon} min`), s);
  assert.ok(acPage.title.includes('₹17,000') && acPage.title.includes('₹10,000'));
  assert.ok(acPage.path === '/ac-pg-in-kharadi' && acPage.url === 'https://www.housed.co.in/ac-pg-in-kharadi');
});

test('what AC means, who takes which room, meals and the FAQ are all present and say what the other pages say', () => {
  assert.equal(acPage.meaning.items.length >= 4, true);
  assert.deepEqual(acPage.whom.rows.map((r) => r.k), ['Single AC room', 'Double Sharing AC room', 'Single non-AC room']);
  assert.match(acPage.meals.text, /100% pure vegetarian/);
  assert.match(acPage.meals.text, /7:30 to 9:00 am/);
  assert.match(text(acPage.meaning), /generator backup/);
  assert.match(text(acPage.whom), /2 people only/);
  const qs = acPage.faqs.map((f) => f.q);
  assert.equal(new Set(qs).size, qs.length, 'duplicate question');
  for (const f of acPage.faqs) assert.ok(f.q.endsWith('?') && f.a.length > 20, f.q);
  // answers reused from the Kharadi FAQ are word for word the same
  for (const q of ['Are the rooms in Kharadi air-conditioned?', 'Is the food vegetarian?', 'How do I book or visit?']) {
    const mine = acPage.faqs.find((f) => f.q === q), theirs = kharadiFaqs.find((f) => f.q === q);
    assert.equal(mine.a, theirs.a);
  }
  const drive = acPage.faqs.find((f) => f.q.startsWith('How far is the PG from EON'));
  for (const p of commute.infinity.places) assert.ok(drive.a.includes(`${p.name} ${p.min} min`), p.name);
  assert.ok(drive.a.endsWith('Approximate drive times by car.'), 'the AC page answer carries the Kharadi caveat');
  assert.ok(!/typical daytime traffic/.test(drive.a));
});

test('the links in the "what AC means" list point at pages that exist', () => {
  for (const i of acPage.meaning.items) if (i.link) assert.ok(fs.existsSync(`src/pages${i.link[0]}.astro`), i.link[0]);
});

test('no Place block of its own: the page refers to the one Housed Infinity LodgingBusiness by @id (WB3, WB16)', async () => {
  const mod = await import('../src/data/ac-page.js');
  assert.equal(mod.acPlaceSchema, undefined);
  assert.equal(acPage.key, 'infinity');
});
