// A flat against a bed here (design B2 and its Viman Nagar add-on, 19 Dec 2026). Covers: src/components/FlatCompare.astro, src/data/flat-rents.js
// and where PropertyPage.astro, LandmarkPage.astro, the AC, working-women, single-or-double and guide pages place it.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { page, OUT } from './design29-build.mjs';
import { serve, browser, chromePath } from './browser.mjs';
import { offers } from '../src/data/offers.js';
import { APPROVED } from './no-flat.mjs';

const AFTER_ROOMS = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'girls-pg-in-viman-nagar'];
const AFTER = { 'working-women-pg-viman-nagar': 'rent', 'single-or-double-room-in-kharadi': 'prices' }; // page: the section the table follows
const FIRST_IN_MAIN = ['pg-near-offices-kharadi', 'pg-near-eon-it-park', 'single-room-pg-in-kharadi', 'working-professionals-pg-kharadi', 'pg-near-symbiosis-viman-nagar', 'pg-near-business-parks-viman-nagar'];
const VIMAN = ['girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'pg-near-business-parks-viman-nagar'];
const NO_SWITCH = 'single-or-double-room-in-kharadi';
const KHARADI = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-offices-kharadi', 'pg-near-eon-it-park', 'single-room-pg-in-kharadi', 'working-professionals-pg-kharadi', NO_SWITCH];
const SWITCH = [...KHARADI.filter((p) => p !== NO_SWITCH), ...VIMAN];
const GUIDE = 'pg-guide-kharadi-viman-nagar';

const price = (name) => offers.infinity.priceCards.find((c) => c.l === name).v;
const glp = (name) => offers.goodluck.priceCards.find((c) => c.l === name).v;
const AREA = {
  kharadi: {
    pages: KHARADI, method: 'flat-method',
    h2: 'What does a room in a Kharadi flat cost against a room here?',
    foot: APPROVED.kharadi.footnote,
    want: APPROVED.kharadi.tables,
    lines: [
      'Rent: the median of 35 room-in-flat listings in Kharadi, read on 19 December 2026. They ran from ₹11,800 to ₹26,899.',
      'Shared room: that rent split by two.',
      'Cook: ₹6,000 a month, split between 2 flatmates for your own room and 4 for a shared room.',
      'Groceries: we estimate ₹6,000 a month for each person.',
      'Maid: ₹2,500 a month for two people. Each person in a shared room pays half as much.',
      'WiFi: ₹943 a month, split the same way as the cook.',
      'Electricity with AC: about 250 units a month for one person. Each person in a shared room pays half.',
      'Furniture: 32 of the 35 rooms were furnished, so we add nothing for it.',
      'Some shares are rounded to the nearest ₹10, and totals to the nearest ₹100.',
    ],
  },
  vimanNagar: {
    pages: VIMAN, method: 'flat-method-viman-nagar',
    h2: 'What does sharing a flat in Viman Nagar cost against a bed here?',
    foot: APPROVED.vimanNagar.footnote,
    want: APPROVED.vimanNagar.tables,
    lines: [
      'Rent: a 2BHK has a median rent of ₹45,000 a month across 14 furnished society flats in Viman Nagar whose listing accepts bachelors, read on 19 December 2026. They ran from ₹40,000 to ₹60,000.',
      'Each person: that rent split by four for double sharing and by six for triple sharing.',
      'Cook: ₹11,000 a month for four people and ₹12,500 for six.',
      'Groceries: ₹5,500 a month for each person, plus a share of the cooking gas.',
      'Maid: ₹5,832 a month for the flat, split the same way as the rent.',
      'WiFi: ₹300 a month for each person.',
      'Electricity and water: worked out for a flat without AC.',
      'Furniture: the flats were furnished, so we add nothing for it.',
      'Some shares are rounded to the nearest ₹10, and totals to the nearest ₹100.',
    ],
  },
};

const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const main = (p) => page(p).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').match(/<main[\s\S]*<\/main>/)[0];
const section = (p, id = 'compare') => main(p).match(new RegExp(`<section [^>]*aria-labelledby="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';
const tables = (h) => [...h.matchAll(/<table class="cmp" data-flat[\s\S]*?<\/table>/g)].map((t) => [...t[0].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => text(c[1]))));
const ids = (p) => [...page(p).replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);

const onPage = [
  ...Object.values(AREA).flatMap((a) => a.pages.map((p) => ({ p, a, id: 'compare' }))),
  { p: GUIDE, a: AREA.kharadi, id: 'compare' }, { p: GUIDE, a: AREA.vimanNagar, id: 'compare-viman-nagar' },
];
for (const { p, a, id } of onPage) {
  const where = p === GUIDE ? `${p} #${id}` : p;
  const link = p === GUIDE ? `#${a.method}` : `/${GUIDE}#${a.method}`;
  test(`${where}: both tables carry the dispatch figures, Housed rents from offers.js`, () => {
    assert.deepEqual(tables(section(p, id)), a.want);
  });
  test(`${where}: the heading with the exact words, the footnote and its own method link`, () => {
    assert.deepEqual([...main(p).matchAll(new RegExp(`<h2 id="${id}"[^>]*>([\\s\\S]*?)</h2>`, 'g'))].map((m) => text(m[1])), [a.h2]);
    assert.ok(text(section(p, id)).includes(`${a.foot} How we worked this out`), text(section(p, id)));
    assert.deepEqual([...section(p, id).matchAll(/href="([^"]+)"/g)].map((m) => m[1]), [link]);
    assert.deepEqual(ids(p).filter((x, i, all) => all.indexOf(x) !== i), []);
  });
}

for (const p of KHARADI) {
  test(`${p}: no forbidden claim in the section`, () => {
    assert.ok(section(p), 'section');
    assert.doesNotMatch(text(section(p)), /cheapest|Viman|Non-?AC|consumable|\bminutes?\b|\bmins?\b|Goodluck|2BHK/i);
  });
}
for (const p of VIMAN) {
  test(`${p}: no AC, single room, four-sharing, other PG, travel time, Kharadi, Symbiosis or big-double claim in the section`, () => {
    assert.ok(section(p), 'section');
    assert.doesNotMatch(text(section(p)), /\bAC\b|single|four[- ]sharing|cheapest|\bminutes?\b|\bmins?\b|Kharadi|Infinity|Symbiosis|17,500|bigger/i);
    assert.doesNotMatch(main(p), /id="flat-single"|room in a Kharadi flat/);
  });
}

for (const p of AFTER_ROOMS) {
  test(`${p}: the table is the section after the room cards`, () => {
    assert.match(main(p), /<section [^>]*aria-labelledby="rooms"(?:(?!<section)[\s\S])*<\/section>\s*<section [^>]*aria-labelledby="compare"/);
  });
}
for (const [p, id] of Object.entries(AFTER)) {
  test(`${p}: the table follows the #${id} price section`, () => {
    assert.match(main(p), new RegExp(`<section [^>]*aria-labelledby="${id}"(?:(?!<section)[\\s\\S])*</section>\\s*<section [^>]*aria-labelledby="compare"`));
  });
}
for (const p of FIRST_IN_MAIN) {
  test(`${p}: the table is the first block of main`, () => {
    assert.match(main(p), /^<main [^>]*>\s*<section [^>]*aria-labelledby="compare"/);
  });
}

test('the AC page keeps its room table under its own id, and the Rent chip follows it', () => {
  assert.match(main('ac-pg-in-kharadi'), /<h2 id="rooms-compare"/);
  assert.match(page('ac-pg-in-kharadi'), /href="#rooms-compare"[^>]*>Rent</);
});

test('a switch with two radios, the first checked, on every page but the single-or-double page and the guide', () => {
  for (const p of SWITCH) {
    const radios = [...section(p).matchAll(/<input [^>]*type="radio"[^>]*>/g)].map((m) => m[0]);
    assert.equal(radios.length, 2, p);
    assert.match(radios[0], new RegExp(`id="${VIMAN.includes(p) ? 'flat-double' : 'flat-single'}"`), p);
    assert.match(radios[0], /checked/, p);
    assert.doesNotMatch(radios[1], /checked/, p);
    assert.equal(section(p).match(/<legend[^>]*>/g).length, 1, p);
  }
  for (const h of [section(NO_SWITCH), section(GUIDE), section(GUIDE, 'compare-viman-nagar')]) assert.doesNotMatch(h, /type="radio"/);
});

test("the guide has each area's table followed by its own method section; no other page has a method section", () => {
  for (const [id, a] of [['compare', AREA.kharadi], ['compare-viman-nagar', AREA.vimanNagar]]) {
    const m = main(GUIDE).match(new RegExp(`aria-labelledby="${id}"(?:(?!<section)[\\s\\S])*</section>\\s*<section [^>]*aria-labelledby="${a.method}"[^>]*>\\s*<h2 id="${a.method}"[^>]*>How we worked this out</h2>\\s*<ul[^>]*>([\\s\\S]*?)</ul>`));
    assert.ok(m, a.method);
    assert.deepEqual([...m[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((x) => text(x[1])), a.lines);
  }
  for (const p of [...KHARADI, ...VIMAN]) assert.doesNotMatch(main(p), /id="flat-method/, p);
});

test('totals are the rows rounded to 100, and no Housed or Goodluck rent is typed into the component or its data', async () => {
  const { flats } = await import('../src/data/flat-rents.js');
  for (const [name, a] of Object.entries(flats)) {
    assert.equal(a.tables.length, 2, name);
    for (const t of a.tables) assert.equal(t.total, Math.round(t.rows.reduce((n, r) => n + (typeof r.flat === 'number' ? r.flat : 0), 0) / 100) * 100, t.id);
  }
  for (const f of ['../src/data/flat-rents.js', '../src/components/FlatCompare.astro']) assert.doesNotMatch(fs.readFileSync(new URL(f, import.meta.url), 'utf8'), /17,?000|10,?000|15,?000|11,?500/, f);
});

test('no-flat.mjs takes out only the approved table rows and footnote of the area asked for', async () => {
  const { withoutApproved } = await import('./no-flat.mjs');
  for (const [p, area, other, figure] of [['pg-in-kharadi', 'kharadi', 'vimanNagar', '₹3,000'], ['girls-pg-in-viman-nagar', 'vimanNagar', 'kharadi', '₹2,750']]) {
    const h = page(p), left = withoutApproved(h, area);
    assert.doesNotMatch(left, /<table class="cmp" data-flat/, p);
    assert.doesNotMatch(left, /Flat rent is the median/, p);
    assert.equal((withoutApproved(h, other).match(/<table class="cmp" data-flat/g) ?? []).length, 2, `${p}: the other area's exception takes nothing`);
    const changed = h.replace(figure, '₹9,999');
    assert.notEqual(changed, h);
    assert.match(withoutApproved(changed, area), /₹9,999/, `${p}: a changed value stays for the guards`);
    for (const [what, from, to] of [['caption', 'per person a month</caption>', 'per person a month, ₹9,999 without AC</caption>'], ['text inside the table', '<tfoot>', 'cheapest<tfoot>'], ['attribute', '<table class="cmp" data-flat>', '<table class="cmp" data-flat title="₹9,999">']]) {
      const bad = h.replace(from, to);
      assert.notEqual(bad, h, what);
      assert.equal((withoutApproved(bad, area).match(/<table class="cmp" data-flat/g) ?? []).length, 1, `${p}: an altered ${what} keeps that table in front of the guards`);
    }
    assert.match(withoutApproved(h.replace('>How we worked this out</a>', ' title="₹9,999">How we worked this out</a>'), area), /Flat rent is the median/, `${p}: an altered footnote stays`);
  }
});

test('llms-full.txt (scripts/page-text.mjs) keeps each flat table row with its column names, so no price stands without its PG', () => {
  const lines = fs.readFileSync(`${OUT}/llms-full.txt`, 'utf8').split('\n');
  for (const want of [
    `- Rent: 2BHK flat shared by four ₹11,250; Goodluck Double sharing from ${glp('Double sharing')}`,
    `- Typical total: 2BHK flat shared by six ₹17,300; Goodluck Triple sharing ${glp('Triple sharing')}, plus electricity`,
    `- Rent: Own room in a shared flat ₹17,500; Housed Single AC ${price('Single AC')}`,
  ]) assert.ok(lines.includes(want), want);
  assert.ok(!lines.includes('Room type'), 'the hidden legend of the switch is not page text');
  // no cell of a flat table on a line of its own (price cards elsewhere in the file carry the room name on the line above)
  assert.deepEqual(lines.filter((l) => /^(from ₹[\d,]+|₹[\d,]+, plus electricity|₹11,250|₹8,750|₹31,200|₹22,300)$/.test(l)), []);
});

// PropertyPage.astro (19 Dec 2026): one line under the first screen of the two property pages, figures from flat-rents.js and offers.js.
test('PropertyPage.astro: the line under the first screen is on the two property pages only, after the callback form and before the chips', async () => {
  const { APPROVED, lineMarkup } = await import('./no-flat.mjs');
  for (const [p, area] of [['pg-in-kharadi', 'kharadi'], ['girls-pg-in-viman-nagar', 'vimanNagar']]) {
    const h = page(p), at = h.indexOf(lineMarkup(APPROVED[area]));
    assert.ok(at > 0, `${p}: ${lineMarkup(APPROVED[area])}`);
    assert.equal(h.split('class="flat-line"').length, 2, `${p}: once`);
    assert.ok(at > h.indexOf('data-first-end') && at < h.indexOf('class="chips'), `${p}: between the first screen and the chips`);
    assert.ok(h.indexOf('data-callback') < at && h.indexOf('id="compare"') > at, `${p}: after the form, linking down to the table`);
  }
  for (const p of ['ac-pg-in-kharadi', 'pg-near-offices-kharadi', 'working-women-pg-viman-nagar', 'single-or-double-room-in-kharadi', 'pg-guide-kharadi-viman-nagar']) assert.doesNotMatch(page(p), /flat-line/, p);
  const source = fs.readFileSync('src/components/PropertyPage.astro', 'utf8') + fs.readFileSync('src/data/flat-rents.js', 'utf8').split('\n').filter((l) => l.includes('teaser')).join();
  assert.doesNotMatch(source, /₹\s?[\d,]{4,}|31,?200|22,?300/, 'no figure typed into the line');
  const changed = page('pg-in-kharadi').replace('₹31,200 a month with food', '₹31,000 a month with food');
  const { withoutApproved } = await import('./no-flat.mjs');
  assert.match(withoutApproved(changed, 'kharadi'), /₹31,000/, 'a changed line stays in front of the guards');
});

// ---- in a browser ----
const skip = !chromePath() && 'no Chrome on this machine';
let server, chrome;
// Started by the first browser test, not in a second root before(): beside design29-build's build hook that one never returned.
const start = async () => { server ??= await serve(OUT); chrome ??= await browser(); };
after(() => { chrome?.close(); server?.close(); });

const radiosOf = (p) => (VIMAN.includes(p) ? ['flat-double', 'flat-triple'] : ['flat-single', 'flat-double']);
const shown = `[...document.querySelectorAll('[data-flat]')].map((t) => t.getClientRects().length > 0)`;
const tableTop = `Math.round([...document.querySelectorAll('[data-flat]')].find((t) => t.getClientRects().length).getBoundingClientRect().top + scrollY)`;
test('the switch changes the table with scripts off, the table stays put, and the pills are 44 px high', { skip }, async () => {
  await start();
  for (const p of SWITCH) {
    for (const width of [390, 1200]) {
      await chrome.open(`${server.url}/${p}`, { width, height: 844, script: false });
      assert.deepEqual(await chrome.evaluate(shown), [true, false], p);
      const top = await chrome.evaluate(tableTop);
      assert.deepEqual(await chrome.evaluate(`document.querySelector('label[for=${radiosOf(p)[1]}]').click(), ${shown}`), [false, true], p);
      assert.equal(await chrome.evaluate(tableTop), top, `${p} ${width}: the table moves when the second pill is picked`);
      assert.ok(await chrome.evaluate(`[...document.querySelectorAll('.flat-sw label')].every((l) => l.getBoundingClientRect().height >= 44)`), p);
    }
  }
});

test('arrow keys move between the two pills, with a focus ring on the pill', { skip }, async () => {
  await start();
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar']) {
    const [first, second] = radiosOf(p);
    await chrome.open(`${server.url}/${p}`, { width: 390, height: 844 });
    await chrome.evaluate(`document.getElementById('${first}').focus()`);
    await chrome.press('ArrowRight', 39);
    assert.deepEqual(await chrome.evaluate(shown), [false, true], p);
    assert.equal(await chrome.evaluate(`getComputedStyle(document.querySelector('label[for=${second}]')).outlineStyle`), 'solid', p);
  }
});

test('no sideways scroll from 320 to 1440 px, both tables, both themes', { skip }, async () => {
  await start();
  const bad = [];
  for (const p of [...KHARADI, ...VIMAN, GUIDE]) for (const width of [320, 360, 390, 656, 1200, 1440]) for (const scheme of ['light', 'dark']) {
    await chrome.open(`${server.url}/${p}`, { width, height: 900, scheme });
    for (const id of SWITCH.includes(p) ? radiosOf(p) : [null]) {
      const over = await chrome.evaluate(`(() => { ${id ? `document.getElementById('${id}').checked = true;` : ''}
        const wraps = [...document.querySelectorAll('.flat .cmp-wrap')].filter((w) => w.getClientRects().length);
        return Math.max(document.documentElement.scrollWidth - innerWidth, ...wraps.map((w) => w.scrollWidth - w.clientWidth), wraps.length ? 0 : 999); })()`);
      if (over > 0) bad.push(`${p} ${width} ${scheme} ${id}: ${over}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('the pills and the table text pass AA in both themes', { skip }, async () => {
  await start();
  for (const p of ['pg-in-kharadi', 'girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar', GUIDE]) for (const scheme of ['light', 'dark']) {
    await chrome.open(`${server.url}/${p}`, { width: 390, height: 844, scheme });
    const low = await chrome.evaluate(`(() => {
      const rgb = (s) => s.match(/[\\d.]+/g).map(Number);
      const lum = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      return [...document.querySelectorAll('.flat h2, .flat label, .flat th, .flat td, .flat caption, .flat p, .flat a')].filter((e) => e.getClientRects().length).map((e) => {
        let bg = null; for (let n = e; n && !bg; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] === undefined || c[3] === 1) bg = c; }
        const a = lum(rgb(getComputedStyle(e).color)), b = lum(bg ?? rgb(getComputedStyle(document.documentElement).backgroundColor));
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5 ? e.textContent.trim().slice(0, 30) : null;
      }).filter(Boolean); })()`);
    assert.deepEqual(low, [], `${p} ${scheme}`);
  }
});
