// Landing pages and AI answers (dispatch of 8 Dec 2026): the rent table and a "who and how far" line sit under the H1; one fact block names the PG with rooms, prices,
// meals, pure veg, address and phone; every Goodluck sharing sentence names Goodluck Girls PG; the EON page and the guide carry their new answers; IndexNow has its key file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { OUT, page, PROPERTY } from './design29-build.mjs';
import { withoutApproved, approvedLines, APPROVED } from './no-flat.mjs';
import { places } from '../src/data/site.js';
import { offers, goodluckSharing } from '../src/data/offers.js';

const text = (h) => h.replace(/<(script|style|dialog)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const KEY = { 'pg-in-kharadi': 'infinity', 'girls-pg-in-viman-nagar': 'goodluck' };

test('first screen: H1, rating, price cards and the form come before the opening and the photos (19 Dec 2026)', () => {
  for (const p of PROPERTY) {
    const h = page(p), at = (s) => { const i = h.indexOf(s, h.indexOf('<h1')); assert.ok(i > 0, `${p}: ${s}`); return i; };
    const order = [at('class="rating'), at('class="pc-row'), at('data-callback'), at('data-answer'), at('class="gallery"'), at('data-pricing')];
    assert.deepEqual([...order].sort((a, b) => a - b), order, `${p}: ${order}`);
    assert.equal((h.match(/<table[^>]*data-pricing/g) ?? []).length, 1, `${p}: one rent table`);
  }
  // The who-and-km line now sits with the rent table, below the first screen (19 Dec 2026).
  const who = (p) => [...page(p).matchAll(/<p class="who"[\s\S]*?<\/p>/g)].map((m) => text(m[0])).join(' | ');
  assert.match(who('pg-in-kharadi'), /working professionals[^|]*1\.8 km by road to EON IT Park Phase 1/);
  assert.match(who('girls-pg-in-viman-nagar'), /Girls-only[^|]*Symbiosis Law School 1\.2 km walk/);
});

test('fact block: names the PG, says meals included and pure veg, gives the address and 8000580800', () => {
  for (const p of PROPERTY) {
    const f = text(page(p).match(/<p data-facts>([\s\S]*?)<\/p>/)[1]);
    for (const s of [places[KEY[p]].short, places[KEY[p]].address, '8000580800', 'pure veg']) assert.ok(f.toLowerCase().includes(s.toLowerCase()), `${p} lacks ${s}: ${f}`);
    assert.match(f, /meals are included/i, p);
  }
});

test('ad group words that were missing are now in the visible text', () => {
  for (const [p, words] of [['girls-pg-in-viman-nagar', ['girls hostel']]]) for (const w of words) assert.ok(text(page(p)).includes(w), `${p}: ${w}`);
});

// Any wording: a sentence with a Goodluck figure must name the PG, unless it is a bare label (room name, figure and unit words only: price cards, table cells, list rows).
const FIGURE = new RegExp(offers.goodluck.rows.map((r) => r.v.replace('₹', '')).flatMap((v) => [v, v.replace(',', '')]).join('|'));
const LABEL = new Set('prices triple double sharing bigger room for the per month a meals included electricity on actuals or'.split(' '));
const isLabel = (s) => (s.toLowerCase().match(/[a-z]+/g) ?? []).every((w) => LABEL.has(w));
const unnamed = (block) => block.split(/(?<=[.?!])\s+/).filter((s) => FIGURE.test(s) && !s.includes('Goodluck') && !isLabel(s));
const strings = (o) => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : []);
const plain = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const blocksOf = (f, s) => {
  if (f.endsWith('.json')) return strings(JSON.parse(s));
  // 19 Dec 2026: llms-full.txt may carry the approved Kharadi rows exactly; ₹17,500 there is a flat's rent, not Goodluck's.
  if (!f.endsWith('.html')) return s.split('\n').filter((l) => !approvedLines('kharadi').has(l) && l !== `${APPROVED.vimanNagar.line} See the comparison.`); // the second is the approved line under the Goodluck first screen
  const ld = [...s.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => strings(JSON.parse(m[1])));
  // All body text, cut at block ends. Spans stay with their block, so a row's own label ("Goodluck rooms") counts as naming the PG.
  // In the approved Viman Nagar table the column header names Goodluck, so its cells are not read one by one.
  const body = withoutApproved(s, 'vimanNagar').replace(/^[\s\S]*?<body\b[^>]*>/, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ');
  return [...ld, ...body.split(/<\/(?:p|li|dt|dd|caption|div|section|td|th|tr|h[1-6]|summary|a|button|label|option)>|<br\s*\/?>/).map(plain)];
};

test('every sentence that states a Goodluck price names Goodluck, in any wording, generated files included', () => {
  for (const bad of ['Triple sharing is ₹11,500 a month.', 'Rooms start from ₹11,500.', 'A double bed costs ₹15,000.', 'The bigger double room is ₹17,500.']) assert.equal(unnamed(bad).length, 1, bad);
  for (const ok of ['Triple sharing ₹11,500 a month.', '₹15,000 per month', 'At Goodluck Girls PG, triple sharing is ₹11,500.']) assert.equal(unnamed(ok).length, 0, ok);
  for (const tag of ['div', 'td', 'h2', 'summary', 'span']) assert.equal(blocksOf('x.html', `<body><${tag} class="x">Rooms start from ₹11,500.</${tag}></body>`).flatMap(unnamed).length, 1, tag);
  assert.match(goodluckSharing(), /^At Goodluck Girls PG, [^.]*₹11,500[^.]*₹15,000[^.]*₹17,500[^.]*\.$/);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const found = walk(OUT).filter((f) => /\.(html|txt|json)$/.test(f)).flatMap((f) => blocksOf(f, fs.readFileSync(f, 'utf8')).flatMap(unnamed).map((s) => `${path.basename(f)}: ${s}`));
  assert.deepEqual(found, []);
  assert.ok(blocksOf('x.html', page('girls-pg-in-viman-nagar').replace('₹2,750', '₹2,700')).flatMap(unnamed).length > 0, 'a table that differs by one value is read cell by cell');
  const row = [...approvedLines('kharadi')].find((l) => l.startsWith('- Rent: Own room'));
  assert.equal(blocksOf('llms-full.txt', row.replace(/Single AC .*/, 'Single AC ₹11,500')).flatMap(unnamed).length, 1, 'an altered row is still read');
});

test('the EON page says near the top, in one sentence, that Housed Infinity PG is 1.8 km from EON IT Park', () => {
  const h = page('pg-near-eon-it-park');
  const s = 'Housed Infinity PG is 1.8 km by road from EON IT Park Phase 1.';
  assert.ok(h.indexOf(s) > h.indexOf('<h1') && h.indexOf(s) < h.indexOf('class="lede"'), 'between the H1 and the lede');
});

test('the guide answers the four questions', () => {
  const t = text(page('pg-guide-kharadi-viman-nagar'));
  for (const q of ['How do I find a PG in Kharadi without a broker?', 'Should I take a flat or a PG when starting a job?', 'How do I check that a PG is safe for a girl student?', 'What should a parent check in a Viman Nagar PG?']) assert.ok(t.includes(q), q);
});

test('IndexNow key file: one 32-hex .txt in public/ whose content is its own name', () => {
  const keys = fs.readdirSync('public').filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  assert.equal(keys.length, 1);
  assert.equal(fs.readFileSync(`public/${keys[0]}`, 'utf8').trim(), keys[0].slice(0, 32));
});
