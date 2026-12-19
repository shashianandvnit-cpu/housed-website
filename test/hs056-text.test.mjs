// HS-056 text additions (3 Dec 2026, Shashi's decisions A to G of 17:09 IST). Built site, once.
//  A notice sentence (the /terms wording) on three pages. B Infinity safety sentence on two. C the Goodluck safety sentence, word for word, on two. D the "premium" question on /pg-in-kharadi.
//  E "no triple sharing" on /single-or-double-room-in-kharadi. F the Goodluck single price is nowhere on the site. G the independent-PG sentence on /girls-pg-in-viman-nagar.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';
import { withoutApproved } from './no-flat.mjs';

const OUT = tmpDir('housed-hs056-');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const textOf = (h) => decode(h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
const mainText = (h) => textOf(h.match(/<main[\s\S]*?<\/main>/)[0]);
const page = {};
const GOODLUCK = ['girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'pg-near-business-parks-viman-nagar'];
const ALL = ['pg-in-kharadi', 'pg-near-eon-it-park', 'single-room-pg-in-kharadi', 'single-or-double-room-in-kharadi', 'pg-near-offices-kharadi', ...GOODLUCK];
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of ALL) page[f] = fs.readFileSync(path.join(OUT, `${f}.html`), 'utf8');
});

const NOTICE = 'The notice period is 30 days. Notice can only be given after the lock-in has ended, and it must be raised 30 days before your exit date.';
test('A: the notice sentence, in the /terms wording, is on the offices, business parks and single-or-double pages', () => {
  for (const f of ['pg-near-offices-kharadi', 'pg-near-business-parks-viman-nagar', 'single-or-double-room-in-kharadi']) assert.ok(mainText(page[f]).includes(NOTICE), f);
});

const SAFE_I = 'Entry is by biometric, with 24/7 CCTV and a security guard.';
test('B: the Infinity safety sentence is on the EON and single-room pages', () => {
  for (const f of ['pg-near-eon-it-park', 'single-room-pg-in-kharadi']) assert.ok(mainText(page[f]).includes(SAFE_I), f);
});

const SAFE_G = 'Entry is by biometric, there is a boom barrier at the gate, CCTV runs 24x7, and security is three-tier: society gate guards 24x7, a lady caretaker and a male guard for our building.';
test('C: the Goodluck safety sentence is on the business parks and girls pages, word for word as on the working women page', () => {
  assert.ok(mainText(page['working-women-pg-viman-nagar']).includes(SAFE_G), 'source page');
  for (const f of ['pg-near-business-parks-viman-nagar', 'girls-pg-in-viman-nagar']) assert.ok(mainText(page[f]).includes(SAFE_G), f);
});

const PREMIUM_A = 'The rent includes meals (home-cooked vegetarian), daily housekeeping, maintenance, 300 Mbps Airtel Fiber WiFi, 100% power backup, AC in the AC rooms, and biometric entry with 24/7 CCTV and a security guard. Prices start at ₹10,000 per person per month for a Double Sharing AC room.';
test('D: /pg-in-kharadi shows the premium question and the approved answer, in the page and in its FAQ data, with no new price', () => {
  const h = page['pg-in-kharadi'], m = mainText(h);
  assert.match(m, /Is Housed Infinity PG a premium PG\?/);
  assert.ok(m.includes(PREMIUM_A));
  assert.ok(decode(h).includes(`"name":"Is Housed Infinity PG a premium PG?"`) && decode(h).includes(PREMIUM_A.replace(/"/g, '\\"')), 'FAQPage data');
  // 19 Dec 2026: the approved Kharadi flat table is not counted; a changed value in it is.
  const figures = (x) => [...new Set(mainText(withoutApproved(x, 'kharadi')).match(/₹\s?[\d,]+/g))].sort();
  assert.deepEqual(figures(h), ['₹1,000', '₹10,000', '₹17,000'], 'the same three figures as before');
  assert.ok(figures(h.replace('₹3,000', '₹3,100')).includes('₹3,100'), 'a changed table value is still a new price');
});

test('E: /single-or-double-room-in-kharadi says there is no triple sharing, and names no Single Non-AC figure', () => {
  const m = mainText(page['single-or-double-room-in-kharadi']);
  assert.ok(m.includes('There is no triple sharing. Rooms are single or double sharing.'));
  assert.doesNotMatch(m, /₹\s?15,000|Non-AC|non-AC/);
});

test('F: the Goodluck single price is on no built page, no generated AI file and no public file', () => {
  const files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(html|json|txt|xml)$/.test(e.name)) files.push(p); } };
  walk(OUT);
  assert.ok(files.length > 20);
  for (const f of files) {
    const t = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(t, /22,000|22000|[Ss]ingle from|[Ss]ingle is from/, f);
    assert.doesNotMatch(t, /"name":"Single"/, f);
  }
  for (const f of ['public/ai-catalog.json', 'public/.well-known/ai-catalog.json', 'public/.well-known/ard.json']) {
    assert.doesNotMatch(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), /22,000|22000|Single from/, f);
  }
});

const SHARING = 'At Goodluck Girls PG, triple sharing is ₹11,500 a month and double sharing is ₹15,000, or ₹17,500 for the bigger double room.';
const BANNED_GOODLUCK = /₹\s?22|[Dd]ouble from|from ₹15,000|[Ss]ingle/;
test('F: each Goodluck page carries the sharing sentence (addendum, 17:12 IST), the figures from data, and no single price', () => {
  for (const f of GOODLUCK) {
    const m = mainText(page[f]);
    assert.ok(m.includes(SHARING), f);
    assert.doesNotMatch(mainText(withoutApproved(page[f], 'vimanNagar')), BANNED_GOODLUCK, f); // 19 Dec 2026: the approved flat table says "from"
    for (const x of m.matchAll(/₹17,500/g)) assert.match(m.slice(Math.max(0, x.index - 40), x.index + 60), /[Bb]igger double room/, `₹17,500 is given only as the bigger double room: ${f}`);
  }
  const changed = page['girls-pg-in-viman-nagar'].replace('₹2,750', '₹2,700');
  assert.match(mainText(withoutApproved(changed, 'vimanNagar')), BANNED_GOODLUCK, 'a table that differs by one value is read in full');
});

test('G: /girls-pg-in-viman-nagar carries the independent-PG sentence, no other page does, and no percentage of Symbiosis residents is published', () => {
  const S = 'Goodluck Girls PG is an independent private PG, not run by or affiliated with any college.';
  assert.ok(mainText(page['girls-pg-in-viman-nagar']).includes(S));
  for (const f of ALL.filter((x) => x !== 'girls-pg-in-viman-nagar')) assert.ok(!mainText(page[f]).includes(S), f);
  for (const f of GOODLUCK) assert.doesNotMatch(mainText(page[f]), /\d\s?%[^.]{0,40}Symbiosis|Symbiosis[^.]{0,60}\d\s?%/, f);
});
