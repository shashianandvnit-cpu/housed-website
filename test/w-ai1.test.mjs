// W-AI1 (26 Oct 2026): the rewritten top of /pg-in-kharadi and the AC comparison table, checked on a real (normal, not PREVIEW) build.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';
import { withoutApproved } from './no-flat.mjs';

const OUT = tmpDir('housed-wai1-');
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const visible = (h) => decode(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/Updated \d{1,2} [A-Z][a-z]{2} 2026/, ''); // the footer's Updated line is the one allowed year (web bundle W-2); its date moves with BUILD_DATE
const jsonld = (h) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join(' ');
const BANNED = /\bminutes?\b|\bmin\b|\bdrive\b|commut|non-?\s?AC|2026|2027/i;

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of ['pg-in-kharadi', 'ac-pg-in-kharadi']) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
});

test('/pg-in-kharadi: title, H1 and opening paragraph carry the query; one H1; no banned string in the visible text', () => {
  const h = html['pg-in-kharadi'];
  const title = decode(h.match(/<title>([\s\S]*?)<\/title>/)[1]);
  assert.ok(title.startsWith('Housed Infinity PG - Kharadi Branch') && title.length <= 60, title); // names release, 22 Nov 2026: the profile name leads
  assert.equal((h.match(/<h1[\s>]/g) ?? []).length, 1);
  assert.match(h, /<h1[^>]*>PG in Kharadi<\/h1>/); // 19 Dec 2026: H1 is the search phrase
  const lede = decode(h.match(/<p class="lede" data-answer>([\s\S]*?)<\/p>/)[1]);
  assert.ok(lede.startsWith('Housed Infinity PG - Kharadi Branch') && lede.includes('₹10,000'), lede);
  const shown = visible(withoutApproved(h, 'kharadi').replace(/<time\b[\s\S]*?<\/time>/g, ' ')); // 21 Nov 2026: the visible "Last updated" date (a <time> element) is required by the AI-visibility brief
  assert.ok(!BANNED.test(shown), 'banned string in visible text: ' + (shown.match(BANNED) ?? [])[0]);
  assert.ok(!/\b(girls?|women|ladies|female)\b/i.test(lede));
  assert.ok(BANNED.test(visible(withoutApproved(h.replace('listed in December 2026', 'listed in November 2026'), 'kharadi'))), 'any other footnote is still read');
});

test('/ac-pg-in-kharadi: a real HTML table of Single AC and Double Sharing AC only; no non-AC in the visible text or the JSON-LD', () => {
  const h = html['ac-pg-in-kharadi'];
  const own = withoutApproved(h, 'kharadi'); // 19 Dec 2026: without the approved Kharadi flat tables and footnote
  assert.equal((own.match(/<table[\s>]/g) ?? []).length, 2); // 19 Dec 2026: rent table and office table
  const tbl = own.match(/<table[\s\S]*?<\/table>/g).find((t) => t.includes('₹'));
  assert.ok(/<caption>/.test(tbl) && (tbl.match(/<th scope="col"/g) ?? []).length === 3 && (tbl.match(/<tr[\s>]/g) ?? []).length >= 5);
  assert.ok(tbl.includes('₹17,000') && tbl.includes('₹10,000') && !/non-?\s?AC/i.test(tbl));
  assert.equal((h.match(/<h1[\s>]/g) ?? []).length, 1);
  assert.ok(!/non-?\s?AC|without AC/i.test(visible(h)), 'non-AC in visible text');
  assert.ok(!/non-?\s?AC|without AC/i.test(jsonld(h)), 'non-AC in JSON-LD');
  assert.ok(!BANNED.test(visible(own)), 'banned string in visible text: ' + (visible(own).match(BANNED) ?? [])[0]);
  assert.ok(!/₹14,000|14000/.test(h), 'the Single non-AC price is gone from the whole page, JSON-LD included');
  assert.equal((withoutApproved(h.replace('₹3,000', '₹3,100'), 'kharadi').match(/<table[\s>]/g) ?? []).length, 3, 'a changed flat table is one table too many');
});

test('/ac-pg-in-kharadi: the FAQ answers the renter filters it has facts for, and the FAQPage matches the visible questions', () => {
  const h = html['ac-pg-in-kharadi'];
  for (const q of ['Is the room single or sharing?', 'How do I give my move-in date?', 'Is the food vegetarian?', 'Are the rooms in Kharadi air-conditioned?', 'How much is an AC room at Housed Infinity PG in Kharadi?']) {
    assert.ok(visible(h).includes(q), q);
    assert.ok(jsonld(h).includes(JSON.stringify(q).slice(1, -1)), `JSON-LD has "${q}"`);
  }
});
