// Landing build, 19 Dec 2026 (items 10 to 35 and Shashi's three facts). Covers: src/data/{openings,local-pages,ac-page,flat-rents,answer-first,facts}.js,
// src/components/{Opening,OfficeTable,Proof,FlatCompare,PropertyPage,LandmarkPage,SiteFooter}.astro, src/layouts/Base.astro,
// src/pages/{ac-pg-in-kharadi,girls-pg-in-viman-nagar,pg-in-kharadi,pg-guide-kharadi-viman-nagar,about,privacy}.astro.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { page } from './design29-build.mjs';
import { cardPlaces, commute, dist } from '../src/data/landmarks.js';
import { facts } from '../src/data/facts.js';
import { flatRents } from '../src/data/flat-rents.js';

const FIVE = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-offices-kharadi', 'girls-pg-in-viman-nagar', 'about', 'pg-near-eon-it-park', 'single-room-pg-in-kharadi'];
const body = (p) => page(p).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/\s+/g, ' ').replace(/ ([.,?])/g, '$1');
const main = (p) => body(p).split('<footer')[0];
const h2s = (p) => [...main(p).matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => text(m[1]).trim());
const ld = (p) => [...page(p).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

for (const p of FIVE) {
  test(`${p}: opens with a 45 to 60 word answer and a summary block`, () => {
    const a = main(p).match(/<p class="lede" data-answer>([\s\S]*?)<\/p>/);
    assert.ok(a, 'answer');
    const n = text(a[1]).trim().split(' ').length;
    assert.ok(n >= 45 && n <= 60, `${n} words: ${text(a[1])}`);
    assert.ok(main(p).indexOf('data-summary') > main(p).indexOf('data-answer'), 'summary under it');
  });
  test(`${p}: no "At a glance", no "Other ways people search", no h4 to h6`, () => {
    assert.ok(!/at a glance|Other ways people search/i.test(text(main(p))));
    assert.ok(!/<h[456][ >]/.test(main(p)));
  });
  test(`${p}: has question-phrased H2s`, () => {
    assert.ok(h2s(p).filter((h) => h.endsWith('?')).length >= 2, h2s(p).join(' | '));
  });
}

for (const p of FIVE.filter((x) => x !== 'about')) {
  test(`${p}: one FAQ list, each question once, and the FAQPage schema matches it`, () => {
    const m = main(p);
    assert.equal([...m.matchAll(/class="sec faq"/g)].length, 1);
    assert.ok(!/class="quick"/.test(m), 'no separate Quick answers');
    const qs = [...m.matchAll(/<summary><h3[^>]*>([\s\S]*?)<\/h3>/g)].map((x) => text(x[1]).trim());
    assert.equal(new Set(qs).size, qs.length);
    const faq = ld(p).flatMap((b) => b['@graph'] ?? [b]).find((b) => b['@type'] === 'FAQPage');
    assert.deepEqual(faq.mainEntity.map((q) => q.name), qs);
  });
}

test('electricity is per unit at the MSEB rate on the Kharadi, AC and girls pages, with no monthly figure', () => {
  for (const p of ['pg-in-kharadi', 'ac-pg-in-kharadi', 'girls-pg-in-viman-nagar']) assert.match(text(main(p)), /Electricity is billed on actuals, per unit at the MSEB rate\./, p);
});

test('girls page: visitors with the safety facts and in the FAQ; no Kharadi link anywhere', () => {
  const m = main('girls-pg-in-viman-nagar');
  assert.match(text(m.slice(0, m.indexOf('data-first-end'))), /Female visitors and family are welcome, up to the common area\./);
  assert.ok([...m.matchAll(/<details[\s\S]*?<\/details>/g)].some((d) => /Female visitors and family are welcome, up to the common area\./.test(text(d[0]))));
  assert.ok(![...body('girls-pg-in-viman-nagar').matchAll(/href="([^"]+)"/g)].some((h) => /\/(pg-in-kharadi|ac-pg|pg-near-eon|pg-near-offices|single-room-pg-in-kharadi)/.test(h[1])));
});

test('AC page: serviced every 6 months, a clean H2 with a commute table, quotes and photos', () => {
  const m = main('ac-pg-in-kharadi');
  assert.match(text(m), /ACs are serviced every 6 months\./);
  assert.ok(h2s('ac-pg-in-kharadi').includes('How far are the offices near the PG?'));
  for (const p of cardPlaces('infinity')) assert.ok(text(m).includes(dist(p)), p.id);
  assert.ok([...m.matchAll(/<blockquote/g)].length >= 3);
  assert.ok([...m.matchAll(/<img [^>]*src="\/img\/g\/infinity\//g)].length >= 4);
});

test('offices page: km per office with walk figures labelled, a different answer per office, photos, quotes, rent table', () => {
  const m = main('pg-near-offices-kharadi');
  const table = m.match(/<table class="cmp offices"[\s\S]*?<\/table>/)[0];
  for (const p of commute.infinity.places) assert.ok(text(table).includes(dist(p)), p.id);
  assert.match(text(table), /walk/);
  const answers = [...m.matchAll(/<details[\s\S]*?<\/details>/g)].map((d) => text(d[0]).replace(/^.*?\?/, '').trim());
  assert.equal(new Set(answers).size, answers.length);
  const photos = [...m.matchAll(/<img [^>]*src="\/img\/g\/infinity\/(\d\d_(room|bathroom|lounge|dining))-800\.webp"/g)];
  assert.ok(new Set(photos.map((x) => x[1])).size >= 4);
  const quotes = [...m.matchAll(/<blockquote/g)].length;
  assert.ok(quotes >= 3 && quotes <= 5, `${quotes} quotes`);
  assert.match(m, /data-rents/);
  assert.ok(!/Minutes/.test(m));
});

test('Kharadi and girls pages: the room comparison table states rent, deposit, washroom, AC and who shares', () => {
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar']) {
    const t = text(main(p).match(/<table class="cmp" data-pricing>[\s\S]*?<\/table>/)[0]);
    for (const c of ['Rent', 'Deposit', 'Washroom', 'AC', 'Who shares']) assert.ok(t.includes(c), `${p}: ${c}`);
  }
});

test('/about: company facts only, with the confirmed bed counts and years', () => {
  const t = text(main('about'));
  for (const re of [/2024/, /December 2025/, new RegExp(`${facts.infinity.beds} beds`), new RegExp(`${facts.goodluck.beds} beds`), /English, Hindi and Marathi/]) assert.match(t, re);
});

test('flat rents: no rows yet, so no PG-or-flat table is shown; the guide carries the trade-offs', () => {
  assert.deepEqual(flatRents, []);
  assert.ok(!/1BHK/.test(main('pg-in-kharadi')));
  assert.ok(h2s('pg-guide-kharadi-viman-nagar').includes('What are the trade-offs of each neighbourhood?'));
});

test('no iframe on any release page; the footer map is an image linked to directions', () => {
  for (const p of FIVE) {
    assert.ok(!/<iframe/.test(body(p)), p);
    assert.match(body(p), /<a [^>]*href="https:\/\/www\.google\.com\/maps\/dir\/[^"]*"[^>]*>(?:<picture><source [^>]*>)?<img [^>]*src="\/img\/map\/[^"]+\.webp"[^>]*loading="lazy"/, p);
  }
});

test('privacy names the callback form fields, ids, recipients and the delivery record', () => {
  const t = text(main('privacy'));
  for (const re of [/your name and mobile number/i, /gclid, gbraid or wbraid/, /campaign and keyword/, /Cloudflare/, /Google Forms|Google/, /last four digits/, /90 days/, /WhatsApp with your name and number/, /call or message you/]) assert.match(t, re);
});

test('footer map offers the AVIF the commute card already uses, so a page never downloads the same map twice', () => {
  const f = page('pg-in-kharadi').match(/<footer[\s\S]*<\/footer>/)[0];
  assert.match(f, /<picture><source type="image\/avif" srcset="\/img\/map\/infinity-[^"]+\.avif">/);
});

test('copy pass (stop-slop): no doubled "is, is", a plain deposit sentence, and "per person a month" without a stray comma', () => {
  for (const p of ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-offices-kharadi']) {
    assert.doesNotMatch(page(p), / is, is |One month is the refundable deposit|per person, a month/, p);
  }
});

test('item 13: the business parks page and the girls page give the landmarks.js figure for the same places', async () => {
  const { placeOf, dist } = await import('../src/data/landmarks.js');
  for (const id of ['sky-one-corporate-park', 'weikfield-it-citi-info-park']) {
    const d = dist(placeOf('goodluck', id));
    for (const p of ['girls-pg-in-viman-nagar', 'pg-near-business-parks-viman-nagar']) {
      const t = page(p).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      assert.ok(t.includes(d), `${p} lacks ${d} for ${id}`);
    }
  }
});

test('review 19 Dec: privacy names the Telegram fallback and the browser mark; the guide makes no false price or AC claim', () => {
  const p = page('privacy').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.match(p, /on Telegram/);
  assert.match(p, /Your browser keeps the PG, a short code made from your number and the date/);
  // privacy.astro: the three things the page said about this endpoint before the form was retired (commit 63c92fc).
  for (const re of [/the country the request came from/, /counts the requests from each IP address for up to one hour/, /keeps your number for one hour/]) assert.match(p, re);
  const g = page('pg-guide-kharadi-viman-nagar');
  assert.doesNotMatch(g, /rent starts lower|Every room has AC/i);
});
