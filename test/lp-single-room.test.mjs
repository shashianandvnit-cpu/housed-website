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

test('single room: who line, rent table and fact block follow the H1, ahead of the photo and price cards', () => {
  const h = page('single-room-pg-in-kharadi');
  const at = (s) => { const i = h.indexOf(s, h.indexOf('<h1')); assert.ok(i > 0, s); return i; };
  const order = [at('class="who"'), at('data-pricing'), at('data-answer'), at('class="rating'), at('class="pc-row')];
  assert.deepEqual([...order].sort((a, b) => a - b), order, String(order));
  assert.match(text(h.match(/<p class="who"[\s\S]*?<\/p>/)[0]), /working professionals.*Single AC.*1\.8 km by road to EON IT Park Phase 1/);
});

test('single room: the table has the one Single AC row; the fact block names the PG, price, meals, pure veg, address, phone', () => {
  const h = page('single-room-pg-in-kharadi');
  const tables = h.match(/<table[^>]*data-pricing[\s\S]*?<\/table>/g);
  assert.equal(tables.length, 1);
  assert.deepEqual([...tables[0].matchAll(/<th scope="row"[^>]*>([\s\S]*?)<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => [text(m[1]), text(m[2])]), [['Single AC', rate]]);
  const f = text(h.match(/<p class="lede" data-answer[^>]*>([\s\S]*?)<\/p>/)[1]);
  for (const s of [places.infinity.short, places.infinity.address, '8000580800', 'pure veg', rate]) assert.ok(f.includes(s), `${s}: ${f}`);
  assert.match(f, /meals are included/i);
  const mine = `${f} ${text(tables[0])} ${text(h.match(/<p class="who"[\s\S]*?<\/p>/)[0])}`;
  assert.ok(!/double|non-?\s?AC|Viman|Goodluck|girls|women|\bmen\b|boys|\bminutes?\b|drive|(?<!km )walk(?!ing or by road)/i.test(mine), mine);
});

test('no photo preload on the single-room page (its photo starts below the first screen); the other hero pages keep theirs', () => {
  const preloads = (p) => (page(p).match(/<link rel="preload" as="image"/g) ?? []).length;
  assert.equal(preloads('single-room-pg-in-kharadi'), 0);
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar', 'pg-near-eon-it-park', 'pg-near-offices-kharadi', 'ac-pg-in-kharadi']) assert.ok(preloads(p) >= 1 && preloads(p) <= 2, p); // two on the property pages: mobile and desktop photo, each with media
});

test('Goodluck wording names the PG once in the fact block and each catalog description, and not again in the guide row', () => {
  const count = (s) => (s.match(/Goodluck Girls PG/g) ?? []).length;
  assert.equal(count(text(page('girls-pg-in-viman-nagar').match(/<p class="lede" data-answer[^>]*>([\s\S]*?)<\/p>/)[1])), 1, 'fact block');
  const cat = JSON.parse(fs.readFileSync(path.join(OUT, 'ai-catalog.json'), 'utf8'));
  for (const e of cat.entries.filter((e) => /girls-pg-in-viman-nagar|pg-near-symbiosis/.test(e.url))) assert.equal(count(e.description), 1, e.description);
  const row = text(page('pg-guide-kharadi-viman-nagar')).match(/Goodluck rooms.{0,60}/)[0];
  assert.ok(!row.includes('Goodluck Girls PG'), row);
});
