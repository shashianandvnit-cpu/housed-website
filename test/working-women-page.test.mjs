import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { workingWomenPage as w, workingWomenPlaceSchema } from '../src/data/working-women-page.js';
import { goodluckHead, goodluckTitleH1 } from '../src/data/goodluck-title.js';
import { offers } from '../src/data/offers.js';
import { commute, placeOf } from '../src/data/landmarks.js';
import { places } from '../src/data/site.js';
import { vimanFaqs } from '../src/data/faqs.js';

const text = (o) => JSON.stringify(o);

test('Goodluck title, description and H1 (WB4): "Girls PG in Viman Nagar" first, pure veg and Jain stated, within 60 and 155, H1 name unchanged', () => {
  const triple = offers.goodluck.rows.find((r) => r.k === 'Triple sharing').v;
  assert.equal(goodluckHead.title, 'Girls PG in Viman Nagar: Pure Veg, Jain Options | Housed');
  assert.ok(goodluckHead.title.length <= 60, `title is ${goodluckHead.title.length} characters`);
  assert.ok(goodluckHead.description.length <= 155, `description is ${goodluckHead.description.length} characters`);
  assert.match(goodluckHead.description, /pure veg/);
  assert.match(goodluckHead.description, /Jain/);
  assert.match(goodluckHead.description, new RegExp(triple));
  assert.equal(goodluckHead.h1, 'PG in Viman Nagar for Women', 'the name in the H1 (the WhatsApp prefill uses it) is unchanged');
  assert.match(goodluckHead.h1Tag, /pure veg/);
  assert.ok(!/Jain/.test(goodluckHead.h1Tag), 'Jain moved to the line under the H1 (h1Sub)');
  assert.match(goodluckHead.h1Sub, /Jain/);
});

test('every price on the working-women page is a price in offers.js', () => {
  const allowed = new Set(['₹11,500', '₹15,000', '₹22,000', '₹1,000']); // the three room prices and the pre-booking fee
  for (const r of offers.goodluck.rows) assert.ok(allowed.has(r.v), r.v);
  const found = new Set(text(w).match(/₹\d[\d,]*\d/g));
  assert.ok(found.size >= 3);
  for (const p of found) assert.ok(allowed.has(p), `${p} is not a Goodluck price`);
});

test('title, description and intro carry the real drive times from landmarks.js', () => {
  const sky = placeOf('goodluck', 'sky-one-corporate-park').min, wf = placeOf('goodluck', 'weikfield-it-citi-info-park').min;
  assert.ok(w.description.includes(`${sky} min`));
  assert.ok(w.intro.includes(`${sky} min`) && w.intro.includes(`${wf} min`));
  assert.equal(w.path, '/working-women-pg-viman-nagar');
  assert.equal(w.url, 'https://www.housed.co.in/working-women-pg-viman-nagar');
  assert.ok(w.title.length <= 95);
});

test('sections exist, say what the other pages say, and invent no curfew time, room count or age', () => {
  for (const k of ['whom', 'safety', 'meals', 'rent']) assert.ok(w[k].heading, k);
  assert.match(text(w.whom), /100% female/);
  assert.match(text(w.safety), /boom barrier/);
  assert.match(text(w.safety), /female security guard/);
  assert.match(w.meals.text, /7:30 to 9:00 am/);
  assert.match(w.meals.text, /Jain/);
  assert.ok(!/curfew[^.]{0,80}\d{1,2}(:\d\d)?\s?(pm|am)|\d{1,2}(:\d\d)?\s?(pm|am)[^.]{0,80}curfew/i.test(text(w)), 'a curfew time is stated');
  assert.ok(!/\bage[sd]?\b|\byears old\b/i.test(w.intro + text(w.whom) + text(w.safety)));
  for (const i of [...w.safety.items, ...w.whom.items]) if (i.link) assert.ok(fs.existsSync(`src/pages${i.link[0]}.astro`), i.link[0]);
});

test('FAQ: unique questions, answers reused from the Goodluck FAQ word for word, the drive answer lists all five tech parks', () => {
  const qs = w.faqs.map((f) => f.q);
  assert.equal(new Set(qs).size, qs.length);
  assert.equal(w.faqs.length, 12);
  for (const f of w.faqs) {
    assert.ok(f.q.endsWith('?') && f.a.length > 15, f.q);
    const src = vimanFaqs.find((x) => x.q === f.q);
    if (src) assert.equal(f.a, src.a);
  }
  const drive = w.faqs.find((f) => f.q.startsWith('How far is the PG from the Viman Nagar tech parks'));
  for (const id of ['poloroche-business-avenue', 'sky-one-corporate-park', 'weikfield-it-citi-info-park', 'solitaire-business-hub', 'panchshil-business-park-tower-b']) {
    const p = placeOf('goodluck', id); assert.ok(drive.a.includes(`${p.name} ${p.min} min`), p.name);
  }
  assert.match(drive.a, /typical daytime traffic/);
});

test('Place schema: the PG, its own pin, its map link, its address', () => {
  const s = workingWomenPlaceSchema();
  assert.equal(s['@type'], 'Place');
  assert.equal(s.name, places.goodluck.name);
  assert.deepEqual([s.geo.latitude, s.geo.longitude], [commute.goodluck.origin.lat, commute.goodluck.origin.lng]);
  assert.equal(s.hasMap, places.goodluck.maps);
  assert.equal(s.address.postalCode, '411014');
  assert.ok(s.amenityFeature.some((a) => /Girls only/.test(a.name)));
  JSON.parse(JSON.stringify(s));
});
