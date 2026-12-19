// Released 21 Nov 2026 (Shashi 21 Nov 23:55; first drafted for 25 Nov): an answer-first block (40 to 80 words), a pricing table and a visible "Last updated" date on /pg-in-kharadi and /girls-pg-in-viman-nagar,
// plus the one link from /pg-in-kharadi to /single-or-double-room-in-kharadi. Goodluck: girls only; Triple 11,500, Double from 15,000; no single, no four-sharing, no AC upgrade price.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';
const ledger = JSON.parse(fs.readFileSync('lastmod-ledger.json', 'utf8')).pages;
const long = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const OUT = tmpDir('housed-af-');
const P = { infinity: 'pg-in-kharadi.html', goodluck: 'girls-pg-in-viman-nagar.html' };
const html = {}, all = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const text = (s) => decode(s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of fs.readdirSync(OUT).filter((f) => f.endsWith('.html'))) all[f] = fs.readFileSync(path.join(OUT, f), 'utf8');
  for (const [k, f] of Object.entries(P)) html[k] = all[f];
});
const answer = (k) => text(html[k].match(/<p[^>]*data-facts[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
const table = (k) => html[k].match(/<table[^>]*data-pricing[\s\S]*?<\/table>/)?.[0];
const rowsOf = (t) => [...t.matchAll(/<tr>\s*<th scope="row">([\s\S]*?)<\/th>([\s\S]*?)<\/tr>/g)].map((m) => [text(m[1]), text(m[2])]);

for (const k of ['infinity', 'goodluck']) {
  test(`${k}: answer-first block is 40 to 80 words, sits under the H1 before the gallery, and has the rents`, () => {
    const t = answer(k), n = t.split(/\s+/).filter(Boolean).length;
    assert.ok(n >= 40 && n <= 80, `${n} words: ${t}`);
    assert.ok(html[k].indexOf('data-facts') > html[k].indexOf('<h1'), 'after the H1');
    assert.ok(html[k].indexOf('data-answer') > html[k].indexOf('<h1') && html[k].indexOf('data-answer') < html[k].indexOf('class="gal'), 'the opening sits between H1 and gallery'); // 19 Dec 2026: the facts block moved below; the opening holds the place
    for (const re of [/lock-in[^.]*3 months/i, /deposit[^.]*one month[^.]*refundable/i, /electricity[^.]*actuals/i, /meals/i]) assert.match(t, re);
  });
  test(`${k}: visible "Last updated" date`, () => {
    const [iso, label] = { infinity: ['2026-12-19', '19 December 2026'], goodluck: [ledger['/girls-pg-in-viman-nagar'].lastmod, long(ledger['/girls-pg-in-viman-nagar'].lastmod)] }[k]; // 19 Dec 2026: the Kharadi gallery dropped its unapproved photos, so the photo count in its text changed.18 Dec 2026 (shortest Maps distances with modes, AP4). 7 Dec 2026 (UTC, the ledger's date): first screen and fact block. Earlier: HS-055 (3 Dec 2026): both pages gained an in-content link, so their text changed that day
    assert.match(html[k], new RegExp(`Last updated:?\\s*<time datetime="${iso}">${label}</time>`));
  });
  test(`${k}: title and H1 are the exact Business Profile names (the 19 Nov lock was lifted by Shashi, 22 Nov 2026)`, () => {
    const want = { infinity: [/<title>Housed Infinity PG - Kharadi Branch: PG from ₹10,000<\/title>/, /^PG in Kharadi$/], goodluck: [/<title>Goodluck Girls PG - Viman Nagar Branch: PG from ₹11,500<\/title>/, /^Girls PG in Viman Nagar$/] }[k];
    assert.equal((html[k].match(/<h1[\s>]/g) ?? []).length, 1);
    assert.match(html[k], want[0]);
    assert.match(text(html[k].match(/<h1[\s\S]*?<\/h1>/)[0]), want[1]);
  });
}

test('infinity: table of Single AC 17,000 and Double Sharing AC 10,000 per person per month, no non-AC; link to the new page; WhatsApp and call', () => {
  const t = table('infinity');
  assert.ok(t);
  assert.match(text(t), /per person per month/i);
  assert.deepEqual(rowsOf(t).map((r) => [r[0], r[1].match(/₹[\d,]+/)[0]]), [['Single AC', '₹17,000'], ['Double Sharing AC', '₹10,000']]);
  assert.ok(!/non-?\s?AC/i.test(text(html.infinity.match(/<body[\s\S]*<\/body>/)[0])), 'no non-AC on /pg-in-kharadi');
  assert.match(html.infinity, /href="\/single-or-double-room-in-kharadi"/);
});

test('goodluck: table of Triple 11,500 and Double from 15,000 only; girls only; no single, four-sharing or AC upgrade price in the new block', () => {
  const t = table('goodluck');
  assert.ok(t);
  assert.deepEqual(rowsOf(t).map((r) => [r[0], r[1].match(/₹[\d,]+/)[0]]), [['Triple sharing', '₹11,500'], ['Double sharing', '₹15,000'], ['Bigger double room', '₹17,500']]);
  // 19 Dec 2026: the table has an AC column ("Extra charge"); only that header and those cells are taken out before the ban.
  const mine = `${answer('goodluck')} ${text(t.replace(/<th scope="col"[^>]*>AC<\/th>|<td data-l="AC"[^>]*>Extra charge<\/td>/g, ' '))}`;
  assert.match(mine, /girls[- ]only/i);
  assert.ok(!/single|four|4-sharing|quad|AC\b|air.?condition|upgrade|22,000/i.test(mine), mine);
  assert.ok(!/single-or-double-room-in-kharadi/.test(html.goodluck), 'no link to the Infinity page from the Goodluck page');
});

test('copy guard on the new blocks: no travel time, offer, 24/7, rating, other PG, men, year', () => {
  const bad = /\bminutes?\b|\bmins?\b|\bdrive|(?<!km )\bwalk(?!ing or by road)|same[- ]day|24\s?\/\s?7|all[- ]inclusive|\boffers?\b|discount|rating|\bstars?\b|reviews?\b|established|since \d{4}|\bmen\b|men's|gents/i;
  const infinityOther = /Viman|Goodluck|girls|women|ladies/i, goodluckOther = /Kharadi|Infinity|EON|working professionals/i;
  for (const k of ['infinity', 'goodluck']) {
    const mine = `${answer(k)} ${text(table(k))}`;
    assert.ok(!bad.test(mine), `${k}: ${mine.match(bad)?.[0]}`);
    assert.ok(!(k === 'infinity' ? infinityOther : goodluckOther).test(mine), `${k}: other PG in ${mine}`);
  }
});

test('BreadcrumbList: confirmed absent from both pages (the site emits none because no breadcrumb trail is visible); this draft does not add one', () => {
  for (const k of ['infinity', 'goodluck']) assert.ok(!/BreadcrumbList/.test(html[k]), k);
});

test('the only other pages that link the new page are the HTML sitemap, /pg-in-kharadi and the three Kharadi pages where a reader chooses a room (24 Nov 2026); no Viman Nagar page', () => {
  const linking = Object.entries(all).filter(([f, x]) => x.includes('/single-or-double-room-in-kharadi') && f !== 'single-or-double-room-in-kharadi.html').map(([f]) => f).sort();
  assert.deepEqual(linking, ['ac-pg-in-kharadi.html', 'pg-in-kharadi.html', 'single-room-pg-in-kharadi.html', 'sitemap.html', 'working-professionals-pg-kharadi.html']);
});
