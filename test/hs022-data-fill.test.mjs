// HS-022 data fill (20 Nov 2026, from the Housed Marketing chat, Google Maps read as owner): the two footer maps and the Google review excerpts.
// Excerpts are verbatim, first name only, each property's on its own pages only; the old "Residents say" marquee is replaced by the new block (no duplicate quotes, no rating text).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { mapEmbeds } from '../src/data/map-embeds.js';
import { mapSrc } from '../src/data/footer-extras.js';
import { googleReviews, profiles } from '../src/data/reviews.js';
import { tmpDir } from './tmp.mjs';

const INF_MAP = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3782.187189377359!2d73.94516399999999!3d18.565597699999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2c345f8a20873%3A0xfb8985a584ac7c59!2sHoused%20Infinity%20PG%20-%20Kharadi%20Branch!5e0!3m2!1sen!2sin!4v1795143768775!5m2!1sen!2sin';
const GL_MAP = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3782.1252982827823!2d73.9097348!3d18.568388999999996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2c15074484a9f%3A0x4cc0bcc0303bee4f!2sGoodluck%20Girls%20PG%20-%20Viman%20Nagar%20Branch!5e0!3m2!1sen!2sin!4v1795143835556!5m2!1sen!2sin';
const INF = [
  ['Abhi', 'Really liked staying there. Water and food facilities were good. Would recommend others for the stay.'],
  ['Lawan', 'House keeping staff are really polite and they maintain the cleanliness really well. Rooms are cleaned everyday. Food menu actually changes everyday which is good.'],
  ['Nilesh', 'Spacious rooms, easy transport due to the nearby highway, and overall a good experience.'],
  ['Ishika', 'Bathrooms are the real test of any PG and this one passes easily. Clean, functional, no complaints in 5 months.'],
  ['Aswin', 'Well maintained and great food variety.'],
  ['Satyaranjan', "The staff here are actually helpful not the kind that ignores you until there's a problem. Quick to respond and decent to talk to."],
];
const GL = [
  ['Dishani', 'The food is fresh, hygienic, and has a good variety. Housekeeping is regular, and the rooms and common areas are always kept clean.'],
  ['Ananya', 'Good food, clean rooms, regular housekeeping, and good security. The staff is friendly and helpful. Overall, a safe and comfortable place to stay.'],
  ['Aaishwarya', "Overall, I've had a good experience staying at this PG. The safety and security are very good which makes it a comfortable place to stay."],
  ['Shalini', 'The food is tasty and hygienic, the housekeeping is regular, and the rooms are clean, comfortable, and well-maintained.'],
  ['Rani', 'I had a wonderful experience staying at Goodluck PG for 2 years. The environment was comfortable, safe, and friendly, and the facilities were good.'],
];
const OUT = tmpDir('housed-hs022data-');
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of fs.readdirSync(OUT).filter((x) => x.endsWith('.html'))) html[f.replace('.html', '')] = fs.readFileSync(path.join(OUT, f), 'utf8');
});

test('map-embeds.js holds the two embed URLs exactly, both valid Google Maps embeds', () => {
  assert.equal(mapEmbeds.infinity, INF_MAP); assert.equal(mapEmbeds.goodluck, GL_MAP);
  assert.equal(mapSrc(mapEmbeds.infinity), INF_MAP); assert.equal(mapSrc(mapEmbeds.goodluck), GL_MAP);
});
test('googleReviews: the six Infinity and five Goodluck excerpts, verbatim, first name only, nothing else in an entry', () => {
  assert.deepEqual(googleReviews.infinity.map((r) => [r.name, r.quote]), INF);
  assert.deepEqual(googleReviews.goodluck.map((r) => [r.name, r.quote]), GL);
  for (const r of [...googleReviews.infinity, ...googleReviews.goodluck]) { assert.deepEqual(Object.keys(r).sort(), ['name', 'quote']); assert.ok(!/\s/.test(r.name)); assert.ok(!/\d{5,}/.test(r.quote), 'no phone number'); }
});
for (const [page, key, list, own, other] of [['pg-in-kharadi', 'infinity', INF, INF_MAP, GL_MAP], ['girls-pg-in-viman-nagar', 'goodluck', GL, GL_MAP, INF_MAP]]) {
  test(`${page}: one static map (its own PG), one reviews block with every excerpt, the profile link, nothing of the other PG`, () => {
    const h = html[page];
    const frames = [...h.matchAll(/<iframe\b[^>]*>/g)].map((m) => decode(m[0]));
    assert.equal(frames.length, 0, 'no iframe: a static map image linked to directions (19 Dec 2026)');
    assert.match(h, new RegExp(`<img src="/img/map/${key}-[^"]+\\.webp"[^>]*loading="lazy"`));
    assert.ok(!decode(h).includes(other), 'the other PG map is absent');
    assert.doesNotMatch(h, new RegExp(`/img/map/${key === 'infinity' ? 'goodluck' : 'infinity'}-`), 'nor its static map image');
    assert.equal((h.match(/class="[^"]*\bgr-block\b/g) ?? []).length, 1);
    const blk = decode(h.match(/<section class="sec gr-block[\s\S]*?<\/section>/)[0]);
    for (const [n, q] of list) assert.ok(blk.includes(`“${q}”`) && blk.includes(n), n);
    assert.equal((blk.match(/<blockquote>/g) ?? []).length, list.length);
    assert.ok(blk.includes(`href="${profiles[key]}"`));
    for (const [n, q] of (key === 'infinity' ? GL : INF)) assert.ok(!decode(h).includes(q), `${n}'s quote is not on this page`);
  });
  test(`${page}: the old "Residents say" marquee is gone (no duplicate quotes, no rating text in a reviews section)`, () => {
    const h = html[page];
    assert.ok(!/Residents say/.test(h) && !/sec--reviews/.test(h) && !/class="reviews"/.test(h));
    const blk = h.match(/<section class="sec gr-block[\s\S]*?<\/section>/)[0].replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
    assert.ok(!/★|\brated?\b|\bratings?\b|\b\d+\+?\s+(google\s+)?reviews?\b/i.test(blk));
    for (const [, q] of list) assert.equal(decode(h).split(q).length - 1, 1, 'each quote once on the page');
  });
}
test('no other page carries the reviews block; pages of one PG carry only that PG map', () => {
  for (const [p, h] of Object.entries(html)) {
    if (!['pg-in-kharadi', 'girls-pg-in-viman-nagar'].includes(p)) assert.ok(!/gr-block/.test(h), p);
    for (const [k, m] of [['infinity', INF_MAP], ['goodluck', GL_MAP]]) {
      const inf = ['ac-pg-in-kharadi', 'pg-in-kharadi', 'single-room-pg-in-kharadi', 'working-professionals-pg-kharadi', 'pg-near-offices-kharadi', 'pg-near-eon-it-park'].includes(p);
      const gl = ['girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'pg-near-business-parks-viman-nagar'].includes(p);
      if ((k === 'goodluck' && inf) || (k === 'infinity' && gl)) assert.ok(!decode(h).includes(m), `${p} must not carry the ${k} map`);
    }
  }
});
test('no travel-time wording, ratings or phone numbers came in with the data', () => {
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar']) assert.ok(!/(?<!km )\bwalk(?!ing or by road)\b|\bdrive\b|\d+\s?min\b/i.test(html[p].replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/travelmode=driving/g, '')), p);
});
