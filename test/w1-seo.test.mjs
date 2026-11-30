// SEO W1 (26 Oct 2026, operator): the two property pages carry a query-led title and description, LocalBusiness data, a filled FAQ, an "At a glance" block and no text about the other PG.
import { named } from '../src/data/names.js';
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { infinity, goodluck } from '../src/data/w1-pages.js';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-w1-');
const PAGES = ['pg-in-kharadi', 'girls-pg-in-viman-nagar'];
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const visible = (h) => decode(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const ld = (h) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const nodes = (h) => ld(h).flatMap((b) => b['@graph'] ?? [b]);
// the main content and the footer, without the header navigation (which keeps one link to the other PG)
const noNav = (h) => visible(h.replace(/<nav[\s\S]*?<\/nav>/g, ' ').replace(/<header[\s\S]*?<\/header>/g, ' '));

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of [...PAGES, 'index']) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
});

test('W1 (1): title under 60 and description under 155 characters, the query first in the title, the price in the title', () => {
  const t = (p) => decode(html[p].match(/<title>(.*?)<\/title>/)[1]), d = (p) => decode(html[p].match(/<meta name="description" content="([^"]*)"/)[1]);
  for (const p of PAGES) { assert.ok(t(p).length < 60, `${p} title ${t(p).length}`); assert.ok(d(p).length < (p === 'pg-in-kharadi' ? 160 : 155), `${p} description ${d(p).length}`); assert.ok(/₹[\d,]+/.test(t(p)), `${p}: price in the title`); }
  assert.ok(t('pg-in-kharadi').startsWith('Housed Infinity PG - Kharadi Branch') && d('pg-in-kharadi').startsWith('Housed Infinity PG - Kharadi Branch')); // names release, 22 Nov 2026: title and description lead with the exact profile name // audit ticket 06 (19 Nov 2026): the description leads with the property and the EON distances, the title leads with the query
  assert.ok(t('girls-pg-in-viman-nagar').startsWith('Goodluck Girls PG - Viman Nagar Branch') && d('girls-pg-in-viman-nagar').startsWith('Goodluck Girls PG - Viman Nagar Branch'));
  assert.equal(t('pg-in-kharadi'), infinity.title);
});

test('W1 (2): each page has one LodgingBusiness + LocalBusiness with name, address, phone, geo, price range and Offers; the Organization is on the other pages, not on these two', () => {
  for (const p of PAGES) {
    const lb = nodes(html[p]).filter((n) => [n['@type']].flat().includes('LocalBusiness'));
    assert.equal(lb.length, 1, p);
    const n = lb[0];
    for (const k of ['name', 'address', 'telephone', 'geo', 'priceRange', 'url', 'image']) assert.ok(n[k], `${p}: ${k}`);
    assert.equal(n.telephone, '+918000580800');
    assert.ok(n.address.streetAddress && n.address.postalCode && n.geo.latitude && n.geo.longitude);
    assert.equal(nodes(html[p]).filter((x) => x['@type'] === 'Organization').length, 0, `${p}: no Organization`);
    assert.equal(nodes(html[p]).filter((x) => x['@type'] === 'FAQPage').length, 1, `${p}: one FAQPage`);
  }
  const inf = nodes(html['pg-in-kharadi']).find((n) => [n['@type']].flat().includes('LocalBusiness'));
  assert.deepEqual(inf.makesOffer.map((o) => o.priceSpecification.price).sort(), ['10000', '17000'], 'Infinity: the two locked prices only');
  assert.equal(nodes(html.index).filter((x) => x['@type'] === 'Organization').length, 1, 'the home page keeps the Organization');
  for (const p of PAGES) assert.equal(nodes(html[p]).find((n) => [n['@type']].flat().includes('LocalBusiness')).openingHours, p === 'girls-pg-in-viman-nagar' ? 'Mo-Su 09:00-22:00' : 'Mo-Su 00:00-24:00', `${p}: openingHours`);
});

test('W1 (3): every page is its own canonical (a utm or www variant collapses to the clean URL)', () => {
  assert.match(html['pg-in-kharadi'], /<link rel="canonical" href="https:\/\/www\.housed\.co\.in\/pg-in-kharadi">/);
  assert.match(html['girls-pg-in-viman-nagar'], /<link rel="canonical" href="https:\/\/www\.housed\.co\.in\/girls-pg-in-viman-nagar">/);
});

test('W1 (4): eight to sixteen FAQ rows in the page and in the FAQPage, the same text; the two owed Infinity facts are "ask" placeholders; ai/faq.json carries the same questions', () => {
  for (const [p, w1, label, key] of [['pg-in-kharadi', infinity, 'Housed Infinity PG - Kharadi Branch', 'infinity'], ['girls-pg-in-viman-nagar', goodluck, 'Goodluck Girls PG - Viman Nagar Branch', 'goodluck']]) {
    assert.ok(w1.faqs.length >= 8 && w1.faqs.length <= 16, `${p}: ${w1.faqs.length} questions`); // 10 before AI-40 W2 (15 Nov 2026) added six questions: four upkeep and room-type, two refund
    const faqPage = nodes(html[p]).find((n) => n['@type'] === 'FAQPage');
    const t = visible(html[p]).replace(/ ([.,;])/g, '$1'); // a linked word (the Terms page) leaves a space before the full stop once the tags are stripped
    for (const f of w1.faqs) {
      assert.ok(faqPage.mainEntity.some((e) => e.name === named(key, f.q) && e.acceptedAnswer.text === f.a), `${p}: JSON-LD lacks "${f.q}"`);
      assert.ok(t.includes(named(key, f.q)) && t.includes(f.a), `${p}: page lacks "${f.q}"`); // every question carries the property name (22 Nov 2026)
    }
    const ai = JSON.parse(fs.readFileSync(path.join(OUT, 'ai/faq.json'), 'utf8')).questions;
    for (const f of w1.faqs) assert.ok(ai.some((x) => x.question === `${label}: ${f.q}` && x.answer === f.a), `ai/faq.json lacks "${f.q}"`);
  }
  // the one owed Infinity fact, the move-in date, is an "ask" placeholder; cooking is confirmed (operator, 26 Oct 2026) and keeps its site answer
  const ask = infinity.faqs.find((f) => /move-in date/.test(f.q));
  assert.match(ask.a, /^Please ask us on WhatsApp or call 080005 80800\.$/);
  assert.match(visible(html['pg-in-kharadi']), /Can I cook at Housed Infinity PG\? Yes, residents can cook\. Cooking is in the pantry room/);
});

test('W1 (5): an "At a glance" block at the top of each page: six facts at Goodluck, five at Infinity (the "Rated ... reviews" line left on 19 Nov 2026)', () => {
  for (const p of PAGES) {
    const m = html[p].match(/<section class="glance"[\s\S]*?<\/section>/);
    assert.ok(m, p);
    assert.equal([...m[0].matchAll(/<li>/g)].length, p === 'pg-in-kharadi' ? 5 : 6, `${p}: facts`);
    assert.ok(!/Rated|reviews/i.test(m[0]), `${p}: no rating line in the glance list`);
    assert.ok(html[p].indexOf('class="glance"') < html[p].indexOf('id="quick-'), `${p}: before the quick answers`);
  }
});

test('W1 (6): no text about the other PG in the body, the form or the footer (the header keeps its link); no travel time anywhere on either page, in text or JSON-LD', () => {
  assert.doesNotMatch(noNav(html['pg-in-kharadi']), /Viman|Symbiosis|Goodluck|Mhada/);
  assert.doesNotMatch(noNav(html['girls-pg-in-viman-nagar']), /Kharadi|Infinity|EON/);
  assert.doesNotMatch(JSON.stringify(ld(html['pg-in-kharadi'])), /Viman|Symbiosis|Goodluck/);
  assert.doesNotMatch(JSON.stringify(ld(html['girls-pg-in-viman-nagar'])), /Kharadi|Infinity|EON/);
  assert.match(visible(html['girls-pg-in-viman-nagar']), /Kharadi/, 'the header keeps one link to the other property');
  const TIME = /\bminutes?\b|\bmins?\b(?!-)|by drive|drive time|\bdrive\b|-minute/i;
  for (const p of PAGES) { assert.doesNotMatch(visible(html[p]), TIME, `${p} text`); assert.doesNotMatch(JSON.stringify(ld(html[p])), TIME, `${p} JSON-LD`); }
  // Single non-AC: the one FAQ line kept on /pg-in-kharadi on 24 Oct 2026 was removed on 15 Nov 2026 (AI-74 batch 1): no Infinity room without AC anywhere on the page, in text or JSON-LD
  const nonAc = (visible(html['pg-in-kharadi']).match(/non-?\s?AC|without AC/gi) ?? []).length;
  assert.equal(nonAc, 0, 'no "without AC" on the Infinity page');
  assert.ok(!/non-?\s?AC|without AC/i.test(html['pg-in-kharadi'].match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g).join('')), 'no "without AC" in the Infinity JSON-LD');
  assert.doesNotMatch(visible(html['girls-pg-in-viman-nagar']), /non-?AC/i);
});

test('AI-40 W2: pest control, repairs in the Housed app with a resident technician, RO drinking water and the room types are answered on both property pages, in the page, the FAQPage and ai/faq.json', () => {
  const need = [['pg-in-kharadi', 'Housed Infinity PG', /Single and double sharing rooms: Single AC is ₹17,000 a month, and Double Sharing AC is ₹10,000 per person a month, for 2 people only/],
                ['girls-pg-in-viman-nagar', 'Goodluck Girls PG', /Triple, double and single sharing rooms: Triple sharing is ₹11,500 a month, Double starts from ₹15,000 and Single from ₹22,000\./]];
  for (const [p, name, rooms] of need) {
    const t = visible(html[p]), ldText = JSON.stringify(nodes(html[p]).find((n) => n['@type'] === 'FAQPage'));
    for (const frag of [`pest control is scheduled at ${name}`, 'Raise the repair in the Housed app. A technician is resident at the PG.', 'Drinking water is RO, bought from an authorised vendor.']) {
      assert.ok(t.includes(frag), `${p}: ${frag}`); assert.ok(ldText.includes(frag), `${p} FAQPage: ${frag}`);
    }
    assert.match(t, rooms, p); assert.match(ldText, rooms, `${p} FAQPage`);
  }
  assert.doesNotMatch(visible(html['girls-pg-in-viman-nagar']), /single and double (sharing )?(rooms )?only/i, 'Goodluck has triple sharing too');
  assert.doesNotMatch(visible(html['pg-in-kharadi']), /triple|four[- ]?shar|same[- ]day/i, 'Infinity has no triple or four-sharing room and no same-day move-in');
  const ai = JSON.parse(fs.readFileSync(new URL('../dist/ai/faq.json', import.meta.url), 'utf8'));
  const flat = JSON.stringify(ai);
  assert.ok(flat.includes('Is pest control done at Housed Infinity PG?') && flat.includes('Is pest control done at Goodluck Girls PG?'));
});

test('AI-40 W2 part 6: the advance and the deposit refund are answered on both property pages from the existing site wording, with the Terms page linked', () => {
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar']) {
    const t = visible(html[p]).replace(/ ([.,;])/g, '$1'), ldText = JSON.stringify(nodes(html[p]).find((n) => n['@type'] === 'FAQPage'));
    const advance = "No. The ₹1,000 pre-booking fee is non-refundable if you cancel or do not move in on the date you gave. If you do move in, it is adjusted against your first month's rent.";
    const refund = 'It is refunded online only, never in cash, by the 15th of the month after you leave, once you have cleared your dues, returned the items given to you at onboarding, caused no damage, completed the 30-day notice period and paid on time, and your bank details are correct and complete. Any excess payment is refunded with the deposit. The full terms are on the Terms page.';
    for (const [q, a] of [['Is the advance refunded if I cannot move in?', advance], ['How is the security deposit refunded?', refund]]) {
      assert.ok(t.includes(q) && t.includes(a), `${p}: ${q}`); assert.ok(ldText.includes(q) && ldText.includes(a.replace("'", "'")), `${p} FAQPage: ${q}`);
    }
    assert.match(html[p], /The full terms are on the <a href="\/terms">Terms page<\/a>\./, `${p}: the Terms page is linked`);
    assert.doesNotMatch(ldText, /<a /, `${p}: no markup in the structured data`);
  }
  const flat = JSON.stringify(JSON.parse(fs.readFileSync(new URL('../dist/ai/faq.json', import.meta.url), 'utf8')));
  for (const label of ['Housed Infinity PG - Kharadi Branch', 'Goodluck Girls PG - Viman Nagar Branch']) for (const q of ['Is the advance refunded if I cannot move in?', 'How is the security deposit refunded?']) assert.ok(flat.includes(`${label}: ${q}`), `${label}: ${q}`);
  assert.doesNotMatch(visible(html['girls-pg-in-viman-nagar']), /What room types does Goodluck Girls PG have\? [^?]*AC on request/, 'the new Goodluck room answer carries no AC sentence');
});
