// HS-081 option B (Shashi 8 Dec 2026): /pg-near-offices-kharadi shows one line, the office names and a route button, with no distance or time figure. The single-room photo, now below the first screen, loads lazily.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { page } from './design29-build.mjs';

const decode = (s) => s.replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"');
const text = (h) => decode(h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
// Everything a reader or crawler can get: body text, title, meta, alt and aria text, structured data. Styles and executable scripts are out.
const seen = (h) => {
  const bare = h.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, ' ');
  const attrs = [...bare.matchAll(/ (?:content|aria-label|alt|title)="([^"]*)"/g)].map((m) => m[1]).filter((s) => !/width=device/.test(s)).join(' ');
  return decode(`${text(bare)} ${attrs}`);
};
const LIST = [
  'EON IT Park',
  'City Vista',
  'Panchshil Business Hub: Citi',
  'BNY (Prestige Alphatech)',
  'World Trade Center (WTC) Kharadi',
  'International Tech Park Pune (ITPP): Deloitte USI, KPMG Global Services',
  'Gera Commerzone: BP Business Solutions',
  'AP4 Tech Park',
  'Zensar Knowledge Park',
  'Nyati Plaza',
];

test('offices: the line, then every office by name with no building twice, then the route button, after the photo and before the price cards', () => {
  const h = page('pg-near-offices-kharadi');
  const at = (s) => { const i = h.indexOf(s, h.indexOf('<h1')); assert.ok(i > 0, s); return i; };
  const order = [at('class="hero-photo'), at('class="office-line"'), at('class="office-list"'), at('Check the route from your office</a>'), at('class="pc-row')];
  assert.deepEqual([...order].sort((a, b) => a - b), order, String(order));
  assert.equal(text(h.match(/<p class="office-line"[^>]*>[\s\S]*?<\/p>/)[0]), "Minutes from Kharadi's IT offices");
  assert.deepEqual([...h.match(/<ul class="office-list"[^>]*>[\s\S]*?<\/ul>/)[0].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => text(m[1])), LIST);
  assert.doesNotMatch(h, /<section class="sec sec--commute|<ol class="commute"/);
});

test('offices: the button opens directions to the PG pin with no origin; WhatsApp and call stay', () => {
  const h = page('pg-near-offices-kharadi');
  const a = h.match(/<a [^>]*>Check the route from your office<\/a>/)[0];
  assert.equal(decode(a.match(/href="([^"]+)"/)[1]), 'https://www.google.com/maps/dir/?api=1&destination=18.565598,73.945164');
  assert.match(h, />WhatsApp us<\/a>/);
  assert.match(h, />Call 080005 80800<\/a>/);
});

test('offices: no distance or time figure anywhere; the only "minutes" is the line; no Thite, other area or men wording', () => {
  const s = seen(page('pg-near-offices-kharadi'));
  assert.deepEqual(s.match(/\bkms?\b|kilomet|\bmetres?\b/gi) ?? [], []);
  assert.deepEqual(s.match(/\bmin(s|utes?)?\b/gi), ['Minutes']);
  assert.deepEqual(s.match(/\d\s?(kms?|m|meters?|metres?|mins?|minutes?|hours?|hrs?)\b/gi) ?? [], []);
  assert.doesNotMatch(s, /the way between/, 'the button starts from the visitor, not from a named office');
  assert.doesNotMatch(s, /thite|viman|goodluck|symbiosis|\bmen\b|\bboys\b|\bgents\b/i);
  assert.match(s, /PG for working professionals/);
});

test('single room: the photo loads lazily with no priority hint; every other hero page keeps eager and high', () => {
  const img = (p) => page(p).match(/<figure class="hero-photo[\s\S]*?<img[^>]*>/)[0];
  assert.match(img('single-room-pg-in-kharadi'), /loading="lazy"/);
  assert.doesNotMatch(img('single-room-pg-in-kharadi'), /fetchpriority/);
  for (const p of ['pg-near-offices-kharadi', 'pg-near-eon-it-park', 'ac-pg-in-kharadi']) {
    assert.match(img(p), /loading="eager"/, p);
    assert.match(img(p), /fetchpriority="high"/, p);
  }
});
