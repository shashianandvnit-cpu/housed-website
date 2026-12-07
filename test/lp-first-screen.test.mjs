// Landing pages and AI answers (dispatch of 8 Dec 2026): the rent table and a "who and how far" line sit under the H1; one fact block names the PG with rooms, prices,
// meals, pure veg, address and phone; every Goodluck sharing sentence names Goodluck Girls PG; the EON page and the guide carry their new answers; IndexNow has its key file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { OUT, page, PROPERTY } from './design29-build.mjs';
import { places } from '../src/data/site.js';
import { goodluckSharing } from '../src/data/offers.js';

const text = (h) => h.replace(/<(script|style|dialog)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const KEY = { 'pg-in-kharadi': 'infinity', 'girls-pg-in-viman-nagar': 'goodluck' };

test('first screen: the who-and-km line and then the rent table follow the H1, ahead of the review link, the lede and the photos', () => {
  for (const p of PROPERTY) {
    const h = page(p), at = (s) => { const i = h.indexOf(s, h.indexOf('<h1')); assert.ok(i > 0, `${p}: ${s}`); return i; };
    const order = [at('class="who"'), at('data-pricing'), at('class="rating'), at('class="lede"'), at('class="gallery"')];
    assert.deepEqual([...order].sort((a, b) => a - b), order, `${p}: ${order}`);
    assert.equal((h.match(/<table[^>]*data-pricing/g) ?? []).length, 1, `${p}: one rent table`);
  }
  assert.match(text(page('pg-in-kharadi').match(/<p class="who"[\s\S]*?<\/p>/)[0]), /working professionals.*1\.8 km by road to EON IT Park Phase 1/);
  assert.match(text(page('girls-pg-in-viman-nagar').match(/<p class="who"[\s\S]*?<\/p>/)[0]), /Girls-only.*Symbiosis Law School 1\.3 km/);
});

test('fact block: names the PG, says meals included and pure veg, gives the address and 8000580800', () => {
  for (const p of PROPERTY) {
    const f = text(page(p).match(/<p class="lede" data-answer>([\s\S]*?)<\/p>/)[1]);
    for (const s of [places[KEY[p]].short, places[KEY[p]].address, '8000580800', 'pure veg']) assert.ok(f.toLowerCase().includes(s.toLowerCase()), `${p} lacks ${s}: ${f}`);
    assert.match(f, /meals are included/i, p);
  }
});

test('ad group words that were missing are now in the visible text', () => {
  for (const [p, words] of [['girls-pg-in-viman-nagar', ['girls hostel']]]) for (const w of words) assert.ok(text(page(p)).includes(w), `${p}: ${w}`);
});

test('every sentence that states the Goodluck sharing prices names Goodluck Girls PG, generated files included', () => {
  assert.match(goodluckSharing(), /^At Goodluck Girls PG, [^.]*₹11,500[^.]*₹15,000[^.]*₹17,500[^.]*\.$/);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(OUT).filter((f) => /\.(html|txt|json)$/.test(f))) assert.ok(!/(?<!At Goodluck Girls PG, )[Tt]riple sharing is ₹/.test(fs.readFileSync(f, 'utf8')), path.basename(f));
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
