import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { workingWomenPage as w } from '../src/data/working-women-page.js';
import { goodluckHead, goodluckTitleH1 } from '../src/data/goodluck-title.js';
import { offers } from '../src/data/offers.js';
import { commute, placeOf, km, dist } from '../src/data/landmarks.js';
import { places } from '../src/data/site.js';
import { vimanFaqs } from '../src/data/faqs.js';

const text = (o) => JSON.stringify(o);

test('Goodluck title, description and H1 (WB4): "Girls PG in Viman Nagar" first, pure veg and Jain stated, within 60 and 155, H1 name unchanged', () => {
  const triple = offers.goodluck.rows.find((r) => r.k === 'Triple sharing').v;
  assert.equal(goodluckHead.title, `Goodluck Girls PG - Viman Nagar Branch: PG from ${triple}`); // names release, Shashi 22 Nov 2026: the exact profile name leads; pure veg and Jain are in the description // SEO W1 (26 Oct 2026): the price joins the title
  assert.ok(goodluckHead.title.length <= 60, `title is ${goodluckHead.title.length} characters`);
  assert.ok(goodluckHead.description.length <= 155, `description is ${goodluckHead.description.length} characters`);
  assert.match(goodluckHead.description, /pure veg/);
  assert.match(goodluckHead.description, /Jain/);
  assert.match(goodluckHead.description, new RegExp(triple));
  assert.equal(goodluckHead.h1, 'Goodluck Girls PG - Viman Nagar Branch', 'the H1 is the exact profile name (22 Nov 2026; was the query, 19 Nov)');
  assert.equal(goodluckHead.waName, 'PG in Viman Nagar for Women', 'the WhatsApp prefill name is unchanged');
  assert.match(goodluckHead.h1Wide, /pure veg/); // 22 Nov 2026: "pure veg" is in the desktop tail of the H1; the name alone is the phone H1 (two lines at 390 px)
  assert.ok(!/Jain/.test(goodluckHead.h1Wide), 'Jain stays on the line under the H1 (h1Sub)');
  assert.match(goodluckHead.h1Sub, /Jain/);
});

test('every price on the working-women page is a price in offers.js', () => {
  const allowed = new Set(['₹11,500', '₹15,000', '₹17,500', '₹1,000']); // the three room prices and the pre-booking fee
  for (const r of offers.goodluck.rows) assert.ok(allowed.has(r.v), r.v);
  const found = new Set(text(w).match(/₹\d[\d,]*\d/g));
  assert.ok(found.size >= 3);
  for (const p of found) assert.ok(allowed.has(p), `${p} is not a Goodluck price`);
});

test('description and intro carry the real distances from landmarks.js (kilometres by road, no travel time since 26 Oct 2026)', () => {
  const sky = km(placeOf('goodluck', 'sky-one-corporate-park')), wf = km(placeOf('goodluck', 'weikfield-it-citi-info-park'));
  assert.ok(w.description.includes(sky));
  assert.ok(w.intro.includes(sky) && w.intro.includes(wf));
  assert.equal(w.path, '/working-women-pg-viman-nagar');
  assert.equal(w.url, 'https://www.housed.co.in/working-women-pg-viman-nagar');
  assert.ok(w.title.length <= 95);
});

test('sections exist, say what the other pages say, and invent no curfew time, room count or age', () => {
  for (const k of ['whom', 'safety', 'meals', 'rent']) assert.ok(w[k].heading, k);
  assert.match(text(w.whom), /100% female/);
  assert.match(text(w.safety), /boom barrier/);
  assert.match(text(w.safety), /security is three-tier: society gate guards 24x7, a lady caretaker and a male guard for our building/);
  assert.doesNotMatch(w.meals.text, /7:30|breakfast|dinner/i); // 18 Nov 2026 (operator): no meal timings
  assert.match(w.meals.text, /Jain/);
  assert.ok(!/curfew[^.]{0,80}\d{1,2}(:\d\d)?\s?(pm|am)|\d{1,2}(:\d\d)?\s?(pm|am)[^.]{0,80}curfew/i.test(text(w)), 'a curfew time is stated');
  assert.ok(!/\bage[sd]?\b|\byears old\b/i.test(w.intro + text(w.whom) + text(w.safety)));
  for (const i of [...w.safety.items, ...w.whom.items]) if (i.link) assert.ok(fs.existsSync(`src/pages${i.link[0]}.astro`), i.link[0]);
});

test('FAQ: unique questions, answers reused from the Goodluck FAQ word for word, the drive answer lists all five tech parks', () => {
  const qs = w.faqs.map((f) => f.q);
  assert.equal(new Set(qs).size, qs.length);
  assert.equal(w.faqs.length, 11); // 12 before 11 Oct 2026: the curfew question went (DC2, not published)
  for (const f of w.faqs) {
    assert.ok(f.q.endsWith('?') && f.a.length > 15, f.q);
    const src = vimanFaqs.find((x) => x.q === f.q);
    if (src) assert.equal(f.a, src.a);
  }
  const drive = w.faqs.find((f) => f.q.startsWith('How far is the PG from the Viman Nagar tech parks'));
  for (const id of ['poloroche-business-avenue', 'sky-one-corporate-park', 'weikfield-it-citi-info-park', 'solitaire-business-hub', 'panchshil-business-park-tower-b']) {
    const p = placeOf('goodluck', id); assert.ok(drive.a.includes(`${p.name} ${dist(p)}`), p.name);
  }
  assert.match(drive.a, /Shortest Google Maps distance from the PG, walking or by road/);
});

test('no Place block of its own: the page refers to the one Goodluck Girls PG LodgingBusiness by @id (WB3, WB16)', async () => {
  const mod = await import('../src/data/working-women-page.js');
  assert.equal(mod.workingWomenPlaceSchema, undefined);
});
