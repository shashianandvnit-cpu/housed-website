// SEO audit fixes, item a (29 Nov 2026): /pg-in-kharadi shows the Single room, so it also shows Single Non-AC at Rs 15,000 (corrections log, 18 Nov), as
// /single-or-double-room-in-kharadi does: at-a-glance list, rent table, room cards, FAQ, and the Offer and Accommodation markup.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-seo29a-'));
let h;
const read = (p) => fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
const text = (s) => s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim();
const nodes = (s) => [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => { const b = JSON.parse(m[1]); return b['@graph'] ?? [b]; });
before(() => { const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr); h = read('pg-in-kharadi'); });

test('at a glance: the Non-AC rent after the Single AC rent', () => {
  const li = [...h.match(/<section class="glance"[\s\S]*?<\/section>/)[0].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => text(m[1]));
  assert.deepEqual(li.slice(1, 3), ['Single AC ₹17,000 a month', 'Single Non-AC ₹15,000 a month']);
});
test('rent table: the same three rows as /single-or-double-room-in-kharadi', () => {
  const rows = (page, re) => [...read(page).match(re)[0].match(/<tbody>[\s\S]*?<\/tbody>/)[0].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => text(c[1])));
  assert.deepEqual(rows('pg-in-kharadi', /<table class="cmp" data-pricing>[\s\S]*?<\/table>/), rows('single-or-double-room-in-kharadi', /<table class="cmp">[\s\S]*?<\/table>/));
});
test('room cards: a Single Non-AC card at ₹15,000, with no photo of its own', () => {
  const cards = [...h.match(/<ul class="rooms[^"]*">[\s\S]*?<\/ul>/)[0].matchAll(/<li class="room">([\s\S]*?)<\/li>/g)].map((m) => m[1]);
  assert.deepEqual(cards.map((c) => text(c.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)[1])), ['Single AC room', 'Single Non-AC room', 'Double sharing AC']);
  assert.match(text(cards[1]), /₹15,000 per month, meals included/);
  assert.ok(!cards[1].includes('<img'), 'no photo is passed off as the Non-AC room');
});
test('FAQ: the price and room-type answers give Single Non-AC ₹15,000, nothing says every room is AC, and the FAQPage equals the page text', () => {
  const faq = nodes(h).find((n) => n['@type'] === 'FAQPage').mainEntity;
  const visible = text(h);
  for (const q of faq) assert.ok(visible.includes(q.acceptedAnswer.text), `not on the page: ${q.acceptedAnswer.text}`);
  const priced = faq.filter((q) => /room types|How much is a PG/.test(q.name));
  assert.equal(priced.length, 3);
  for (const q of priced) assert.match(q.acceptedAnswer.text, /non-AC (room )?is ₹15,000 a month/i, q.name);
  assert.doesNotMatch(visible, /Both rooms are air-conditioned/);
});
test('markup: an Offer and an Accommodation for the Single Non-AC room; the other rooms keep their ids', () => {
  const lb = nodes(h).find((n) => [n['@type']].flat().includes('LodgingBusiness'));
  assert.deepEqual(lb.makesOffer.map((o) => [o.name, o.priceSpecification.price]), [['Single AC room', '17000'], ['Single Non-AC room', '15000'], ['Double Sharing AC room, per person', '10000']]);
  assert.equal(lb.makesOffer[1].description, 'Single Non-AC room: ₹15,000 per month, meals included');
  const rooms = nodes(h).filter((n) => n['@type'] === 'Accommodation');
  assert.deepEqual(rooms.map((r) => [r.name, r['@id'].split('#')[1]]), [['Single AC room', 'housed-infinity-room-1'], ['Double Sharing AC room', 'housed-infinity-room-2'], ['Single Non-AC room', 'housed-infinity-room-3']]);
  assert.deepEqual([rooms[2].occupancy.value, rooms[2].leaseLength, rooms[2].containedInPlace['@id']], [1, 'P3M', lb['@id']]);
});
test('no other Infinity page gains the Non-AC price, and ₹14,000 appears nowhere', () => {
  for (const p of ['index', 'faq', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'pg-near-offices-kharadi', 'working-professionals-pg-kharadi', 'single-room-pg-in-kharadi']) assert.doesNotMatch(read(p), /Non-AC[^.]{0,40}₹15,000|Single Non-AC room/i, p);
  assert.doesNotMatch(h, /14,000|14000/);
});
