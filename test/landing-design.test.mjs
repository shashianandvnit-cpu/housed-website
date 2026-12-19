// Second pass, 19 Dec 2026 (fixes 4 to 6, items 8 and 9, design 11 to 16). Covers:
// src/components/Features.astro (icon row), Chips.astro (section chips), Booking.astro (three steps), Gallery.astro, RentTable.astro, FirstScreen.astro,
// Proof.astro, PropertyPage.astro, LandmarkPage.astro, CommuteCard.astro, icons.js, src/styles/global.css, src/data/{release,openings,landmark-pages,
// local-pages,d-test,answer-first,reviews-block}.js and src/pages/{ac-pg-in-kharadi,girls-pg-in-viman-nagar,pg-in-kharadi}.astro.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { page, css } from './design29-build.mjs';

const SIX = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-offices-kharadi', 'girls-pg-in-viman-nagar', 'pg-near-eon-it-park', 'single-room-pg-in-kharadi'];
const body = (p) => page(p).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

for (const p of SIX) {
  test(`${p}: every <img> has a src`, () => {
    for (const img of body(p).match(/<img [^>]*>/g)) assert.match(img, / src="[^"]+"/);
  });
  test(`${p}: icon row under the first-screen price, true for the property`, () => {
    const h = body(p), row = h.match(/<ul class="feat">[\s\S]*?<\/ul>/);
    assert.ok(row, 'row');
    assert.ok(row[0].includes('<svg'), 'inline SVG');
    const t = text(row[0]);
    for (const w of ['Meals', 'Pure veg', 'Attached washroom', 'WiFi', 'Biometric entry']) assert.ok(t.includes(w), w);
    assert.equal(/AC extra/.test(t), p === 'girls-pg-in-viman-nagar', t);
    assert.ok(h.indexOf('class="feat"') < h.indexOf('data-callback'), 'above the form');
  });
  test(`${p}: section chips after the first screen, each landing on an element of the page`, () => {
    const h = body(p), nav = h.match(/<ul class="chips secs">[\s\S]*?<\/ul>/);
    assert.ok(nav);
    assert.ok(h.indexOf('class="chips secs"') > h.indexOf('data-first-end'));
    assert.deepEqual([...nav[0].matchAll(/<a[^>]*>([^<]+)<\/a>/g)].map((m) => m[1]), ['Rent', 'Rooms', 'Location', 'Reviews', 'FAQ']);
    for (const [, id] of nav[0].matchAll(/href="#([^"]+)"/g)) assert.ok(h.includes(`id="${id}"`), id);
  });
  test(`${p}: "How does booking work?" in three steps, above the bottom form`, () => {
    const h = body(p), s = h.match(/<section [^>]*data-booking[\s\S]*?<\/section>/);
    assert.ok(s);
    assert.match(s[0], /<h2[^>]*>How does booking work\?<\/h2>/);
    assert.equal((s[0].match(/<li/g) ?? []).length, 3);
    assert.match(text(s[0]), /₹1,000 pre-booking fee/);
    assert.match(text(s[0]), /non-refundable/);
    assert.ok(h.indexOf('data-booking') < h.indexOf('id="visit"'));
  });
  test(`${p}: one room photo on desktop (19 Dec 2026), and FAQ rows are native details`, () => {
    const h = body(p), pic = h.match(/<picture class="fs-photo[^"]*">[\s\S]*?<\/picture>/);
    assert.ok(pic, 'photo');
    // a property page shows its gallery from 1024 px, so its first-screen copy is not downloaded there; the other pages keep theirs
    assert.equal(/media="\(min-width: 1024px/.test(pic[0]), h.includes('id="g-strip"'));
    assert.ok([...h.matchAll(/<details[^>]*><summary><h3/g)].length >= 5);
  });
}

test('room comparison: on phones one card per room with its photo and labelled rows; the table stays on desktop', () => {
  for (const [p, rooms, photos] of [['pg-in-kharadi', 2, 2], ['girls-pg-in-viman-nagar', 3, 1]]) {
    const t = body(p).match(/<table class="cmp" data-pricing>[\s\S]*?<\/table>/)[0];
    assert.equal((t.match(/<tr/g) ?? []).length, rooms + 1, p);
    assert.equal((t.match(/<img class="cmp-ph"/g) ?? []).length, photos, `${p}: only rooms that have a photo`);
    for (const l of ['Rent', 'Deposit', 'Washroom', 'AC', 'Who shares']) assert.equal((t.match(new RegExp(`data-l="${l}"`, 'g')) ?? []).length, rooms, `${p}: ${l}`);
  }
  assert.match(css('pg-in-kharadi'), /content:attr\(data-l\)/);
});

test('release pages: text links are at least 44 px tall to tap', () => {
  assert.match(css('ac-pg-in-kharadi'), /body:has\(\.pg\)[^{]*a[^{]*\{[^}]*padding-block:14px/); // 17 px line + 28 px = 45
});

test('all five section chips fit a 360 px phone: they share the row instead of scrolling sideways', () => {
  assert.match(css('pg-in-kharadi'), /\.chips\.secs li\{flex:(1 1 )?auto\}/);
});

test('screens under 700 px tall: the icon row drops below the form and the photo is shorter, so the callback button clears the bar', () => {
  assert.match(css('girls-pg-in-viman-nagar'), /height<=700px\)\{\.fs>\.feat\{order:1\}\.fs-photo img\{aspect-ratio:3(\/1)?\}\}/);
});

test('desktop: the width reserved for the photo is taken off once, not again inside the first-screen block', () => {
  assert.doesNotMatch(css('ac-pg-in-kharadi'), /\.page-h>:is\([^)]*\.fs,/);
});

// faqs.js BOYS_FAQ, shown by pg-in-kharadi.astro and local-pages.js. Shashi, 19 Dec 2026 04:05 (Decisions log, HS-103): this one FAQ, on these two pages only, may say "boys PG".
test('the boys PG question is on the two approved pages, once, with the approved answer, and on no other page', () => {
  const q = 'Is this a boys PG in Kharadi?', a = 'It is open to working men and women; most residents are men.';
  for (const p of ['pg-in-kharadi', 'single-room-pg-in-kharadi']) {
    const h = page(p);
    assert.equal(body(p).split(`>${q}<`).length - 1, 1, `${p}: shown once`);
    assert.ok(h.includes(`"name":"${q}"`) && h.includes(a), `${p}: in the FAQ data, with the answer`);
  }
  for (const p of ['ac-pg-in-kharadi', 'pg-near-offices-kharadi', 'pg-near-eon-it-park', 'girls-pg-in-viman-nagar']) assert.doesNotMatch(page(p), /boys PG/i, p);
});

// landmark-pages.js (EON `from` line). The ads that open this page lead with the single room's price (read from Google Ads, 19 Dec 2026).
test('EON page: the first-screen price line carries both the sharing price and the single AC price the ads promise', () => {
  const line = text(body('pg-near-eon-it-park').match(/<p class="fs-from">[\s\S]*?<\/p>/)[0]);
  assert.ok(line.includes('₹10,000') && line.includes('₹17,000'), line);
});

test('section chips keep 8 px between them, the minimum gap between tap targets (design skill check)', () => {
  assert.match(css('pg-in-kharadi'), /\.chips\.secs\{[^}]*gap:8px/);
});

// Review, 19 Dec 2026: openings.js, CallbackForm.astro, global.css, girls-pg-in-viman-nagar.astro.
test('a "Nearest" line names the closest place in the commute data, never a farther one', () => {
  for (const p of SIX) {
    const m = text(body(p)).match(/Nearest: ([^:]{0,40}?) Deposit:/);
    if (m) assert.match(m[1], p.startsWith('girls') ? /^SCMC/ : /^City Vista/, `${p}: ${m[1]}`);
  }
});

test('a tap on the form before the script has loaded does not reload the page with the typed number', () => {
  for (const p of SIX) for (const f of body(p).match(/<form[^>]*data-callback[^>]*>/g)) assert.match(f, /method="dialog"/, p);
});

test('the form status line stays in the accessibility tree while empty', () => {
  assert.doesNotMatch(css('pg-in-kharadi'), /\.cbf-status:empty\{display:none\}/);
});

test('girls page: the first photo description names only what is in the photo', () => {
  assert.doesNotMatch(body('girls-pg-in-viman-nagar'), /alt="[^"]*window curtains and wardrobes/);
});

test('girls page: at least six H2s are questions', () => {
  const h2 = [...body('girls-pg-in-viman-nagar').split('<footer')[0].matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => text(m[1]));
  assert.ok(h2.filter((t) => t.endsWith('?')).length >= 6, h2.join(' | '));
});

test('resident quotes are cards with the name', () => {
  for (const p of ['pg-near-offices-kharadi', 'pg-near-eon-it-park']) assert.ok((body(p).match(/<blockquote class="q-card"><p>[^<]+<\/p><cite>[^<]+<\/cite>/g) ?? []).length >= 2, p);
});
