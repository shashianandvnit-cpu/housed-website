// HS-071 follow-up (8 Dec 2026): /single-room-pg-in-kharadi gets the property page's first screen (who and how far, rent table, fact block), Single AC only.
// And the Goodluck wording names the PG once, not twice in a row.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { OUT, page } from './design29-build.mjs';
import { places } from '../src/data/site.js';
import { offers } from '../src/data/offers.js';

const text = (h) => h.replace(/<(script|style|dialog)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const rate = offers.infinity.priceCards.find((c) => c.l === 'Single AC').v;

test('single room: the single price, the callback form and the answer come first, ahead of the photo (19 Dec 2026 template)', () => {
  const h = page('single-room-pg-in-kharadi');
  const at = (s) => { const i = h.indexOf(s, h.indexOf('<h1')); assert.ok(i > 0, s); return i; };
  const order = [at('class="rating'), at('class="fs-from'), at('data-callback'), at('data-answer'), at('class="hero-photo')];
  assert.deepEqual([...order].sort((a, b) => a - b), order, String(order));
  assert.ok(text(h.match(/<p class="fs-from">[\s\S]*?<\/p>/)[0]).includes(rate));
  const f = text(h.match(/<p class="lede" data-answer[^>]*>([\s\S]*?)<\/p>/)[1]);
  for (const s of [places.infinity.short, 'working professional', rate, 'meals included']) assert.ok(f.includes(s), `${s}: ${f}`);
  assert.ok(!/double|non-?\s?AC|Viman|Goodluck|girls|women|\bmen\b|boys|\bminutes?\b|drive|(?<!km )walk(?!ing or by road)/i.test(f), f);
});

test('every hero page preloads exactly one image (the single room included since it took the first-screen template, 19 Dec 2026)', () => {
  // One per screen width: a page whose first photo differs by width carries two links with opposite media.
  const preloads = (p, wide) => (page(p).match(/<link rel="preload" as="image"[^>]*>/g) ?? []).filter((l) => !(wide ? /media="\(max-width/ : /media="\(min-width/).test(l)).length;
  for (const p of ['single-room-pg-in-kharadi', 'pg-in-kharadi', 'girls-pg-in-viman-nagar', 'pg-near-eon-it-park', 'pg-near-offices-kharadi', 'ac-pg-in-kharadi']) for (const wide of [false, true]) assert.equal(preloads(p, wide), 1, `${p} ${wide ? 'desktop' : 'phone'}`);
});

test('Goodluck wording names the PG once in the fact block and each catalog description, and not again in the guide row', () => {
  const count = (s) => (s.match(/Goodluck Girls PG/g) ?? []).length;
  assert.equal(count(text(page('girls-pg-in-viman-nagar').match(/<p class="lede" data-answer[^>]*>([\s\S]*?)<\/p>/)[1])), 1, 'fact block');
  const cat = JSON.parse(fs.readFileSync(path.join(OUT, 'ai-catalog.json'), 'utf8'));
  for (const e of cat.entries.filter((e) => /girls-pg-in-viman-nagar|pg-near-symbiosis/.test(e.url))) assert.equal(count(e.description), 1, e.description);
  const row = text(page('pg-guide-kharadi-viman-nagar')).match(/Goodluck rooms.{0,60}/)[0];
  assert.ok(!row.includes('Goodluck Girls PG'), row);
});
