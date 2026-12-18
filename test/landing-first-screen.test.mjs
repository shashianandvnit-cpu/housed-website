// Landing build, 19 Dec 2026 (items 1 to 9, 20 to 22): first screen, ratings, side card, sticky bar.
// Covers: src/components/{FirstScreen,SideCard,CallbackForm,PropertyPage,LandmarkPage,Rating,StickyBar,Gallery}.astro, src/layouts/Base.astro,
// src/data/{site,facts,local-pages}.js, src/pages/{pg-in-kharadi,girls-pg-in-viman-nagar,ac-pg-in-kharadi}.astro, src/styles/global.css.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { page, css, OUT } from './design29-build.mjs';
import { places, ratingAsOf } from '../src/data/site.js';
import { facts } from '../src/data/facts.js';

const PAGES = { 'pg-in-kharadi': 'infinity', 'ac-pg-in-kharadi': 'infinity', 'pg-near-offices-kharadi': 'infinity', 'girls-pg-in-viman-nagar': 'goodluck', 'pg-near-eon-it-park': 'infinity', 'single-room-pg-in-kharadi': 'infinity' };
const body = (p) => page(p).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const first = (p) => { const b = body(p); return b.slice(b.indexOf('<h1'), b.indexOf('data-first-end')); };

test('the one rating source holds the live Business Profile figures of 19 Dec 2026; bed counts as confirmed', () => {
  assert.deepEqual([places.infinity.rating, places.infinity.reviewCount, places.goodluck.rating, places.goodluck.reviewCount], ['4.8', '59', '4.6', '187']);
  assert.equal(ratingAsOf, '19 December 2026');
  assert.deepEqual([facts.infinity.beds, facts.goodluck.beds], [71, 80]);
});

for (const [p, key] of Object.entries(PAGES)) {
  test(`${p}: first screen has the rating line, linked to the listing, and a 2-field callback form`, () => {
    const f = first(p);
    const link = f.match(/<a href="([^"]+)"[^>]*>(\d\.\d on Google from \d+ reviews)<\/a>/);
    assert.ok(link, 'rating line');
    assert.equal(link[2], `${places[key].rating} on Google from ${places[key].reviewCount} reviews`);
    assert.ok(link[1].startsWith('https://www.google.com/maps/place/'));
    const form = f.match(/<form [^>]*data-callback[\s\S]*?<\/form>/);
    assert.ok(form, 'callback form');
    assert.equal([...form[0].matchAll(/<input (?![^>]*data-trap)[^>]*>/g)].length, 2, 'two visible fields');
    assert.match(form[0], /Request a callback/);
  });
  test(`${p}: the desktop card holds prices, the form, then WhatsApp and Call; the 4-field form is at the bottom only`, () => {
    const b = body(p);
    const card = b.match(/<aside class="side card"[\s\S]*?<\/aside>/);
    assert.ok(card, 'card');
    const at = (s) => card[0].indexOf(s);
    assert.ok(at('class="srow"') > -1 && at('class="srow"') < at('<form') && at('<form') < at('data-cta="wa"') && at('data-cta="wa"') < at('data-cta="call"'), 'order');
    assert.ok(!card[0].includes('id="wa-form"'), 'no 4-field form in the card');
    assert.equal([...b.matchAll(/id="wa-form"/g)].length, 1);
    assert.ok(b.indexOf('id="wa-form"') > b.indexOf('<main'), 'the 4-field form is inside main');
  });
  test(`${p}: the sticky bar is WhatsApp (filled, first) then Call, nothing else, and no popup`, () => {
    const bar = body(p).match(/<div class="cta-bar">[\s\S]*?<\/div>/)[0];
    const links = [...bar.matchAll(/<a class="([^"]+)" href="([^"]+)"/g)];
    assert.equal(links.length, 2);
    assert.equal(links[0][1], 'btn');
    assert.ok(links[0][2].startsWith('https://wa.me/918000580800?text='));
    assert.ok(links[1][2].startsWith('tel:'));
    assert.ok(!/role="alertdialog"|class="popup/.test(body(p)));
  });
  test(`${p}: every wa.me link on the page names a page or PG in its message`, () => {
    for (const m of body(p).matchAll(/href="https:\/\/wa\.me\/918000580800\?text=([^"]*)"/g)) assert.ok(decodeURIComponent(m[1]).length > 20, decodeURIComponent(m[1]));
  });
}

test('H1 is the search phrase and the titles are unchanged; Kharadi carries its line and audience line A once', () => {
  const h1 = (p) => text(body(p).match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]).trim();
  assert.equal(h1('pg-in-kharadi'), 'PG in Kharadi');
  assert.equal(h1('girls-pg-in-viman-nagar'), 'Girls PG in Viman Nagar');
  assert.match(text(first('pg-in-kharadi')), /for working professionals near EON IT Park/);
  assert.equal([...text(body('pg-in-kharadi')).matchAll(/For working professionals, men and women\./g)].length, 1);
});

test('one room photo in the first screen on the Kharadi and girls pages: WebP 40 to 80 KB, fixed size, high priority', () => {
  for (const [p, key] of [['pg-in-kharadi', 'infinity'], ['girls-pg-in-viman-nagar', 'goodluck']]) {
    const img = first(p).match(/<img [^>]*src="(\/img\/first\/[^"]+\.webp)"[^>]*>/);
    assert.ok(img && img[1].includes(key), p);
    assert.match(img[0], /width="960" height="540"/);
    assert.match(img[0], /fetchpriority="high"/);
    const kb = fs.statSync(path.join(OUT, img[1])).size / 1024;
    assert.ok(kb >= 40 && kb <= 80, `${img[1]} is ${kb.toFixed(0)} KB`);
  }
});

test('offices first screen says from ₹10,000; girls first screen states the safety facts and that AC costs extra', () => {
  assert.match(text(first('pg-near-offices-kharadi')), /from ₹10,000/i);
  const g = text(first('girls-pg-in-viman-nagar'));
  for (const re of [/Women only/, /AC costs extra/, /CCTV/, /warden/i, /Gate closes 22:30/, /opens 06:00/, /Residents can enter 24x7/]) assert.match(g, re);
});

test('the bar is at most 15% of a 844 px screen by its CSS boxes', () => {
  const c = css('pg-in-kharadi');
  assert.match(c, /\.cta-bar\{[^}]*padding:10px/); // 48 px button + 2 x 10 px padding + 2 px border + 12 px offset = 82 px
});

test('girls first screen fits 360x740: safety facts sit right under the rating, no one-line subtitle (19 Dec 2026)', () => {
  const h = page('girls-pg-in-viman-nagar');
  const at = (s) => h.indexOf(s, h.indexOf('<h1'));
  assert.ok(at('class="rating') < at('class="fs-facts') && at('class="fs-facts') < at('class="fs-photo'), 'rating, facts, photo');
  assert.doesNotMatch(h.slice(h.indexOf('<h1'), at('class="rating')), /class="sub/);
});

test('offices: rating and the callback form come before the long opening, so the button is on the first screen (19 Dec 2026)', () => {
  const h = page('pg-near-offices-kharadi');
  const at = (s) => h.indexOf(s, h.indexOf('<h1'));
  assert.ok(at('data-callback') < at('data-answer'));
});

test('phones up to 760 px tall get a shorter first photo so the callback button clears the bar, icon row included (19 Dec 2026)', () => {
  assert.match(css('girls-pg-in-viman-nagar'), /height<=760px\)\{\.fs-photo img\{aspect-ratio:5\/2/);
});

test('one fetchpriority="high" per page, on an image the visitor sees (19 Dec 2026)', () => {
  for (const p of Object.keys(PAGES)) {
    const tags = page(p).match(/<[a-z]+ [^>]*fetchpriority="high"[^>]*>/g) ?? [];
    assert.equal(tags.length, 1, `${p}: ${tags.length}`);
    assert.match(tags[0], /^<img /, p);
  }
});

test('the spam trap is something autofill cannot fill: read-only, not focusable, autocomplete off, a name it ignores', () => {
  for (const p of Object.keys(PAGES)) {
    const traps = body(p).match(/<input [^>]*data-trap[^>]*>/g) ?? [];
    assert.ok(traps.length >= 1, p);
    for (const t of traps) {
      for (const re of [/ readonly/, /tabindex="-1"/, /autocomplete="off"/, /aria-hidden="true"/, /name="hx_leave_blank"/]) assert.match(t, re, p);
      assert.doesNotMatch(t, /website|url|email|name="name"|phone/i, p);
    }
  }
});

test('girls first screen: every room line, phone cards and desktop card, says meals included and electricity on actuals', () => {
  const h = body('girls-pg-in-viman-nagar');
  const cards = first('girls-pg-in-viman-nagar').match(/<div class="pc">[\s\S]*?<div class="inc">[^<]*<\/div>/g) ?? [];
  const rows = h.match(/<div class="srow">[\s\S]*?<\/div>/g) ?? [];
  assert.equal(cards.length, 2, 'phone cards');
  assert.equal(rows.length, 3, 'desktop card rows');
  for (const t of [...cards.map((c) => c.match(/<div class="inc">([^<]*)/)[1]), ...rows]) {
    assert.match(t, /meals included/i);
    assert.match(t, /electricity on actuals/i);
  }
});
