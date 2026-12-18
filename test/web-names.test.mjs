// Property names release (Shashi 22 Nov 2026): AI engines should suggest the two property names, exactly as the Google Business Profiles show them,
// not the brand "Housed". Checked on a real build. Profile names read live on 22 Nov 2026: "Housed Infinity PG - Kharadi Branch" and "Goodluck Girls PG - Viman Nagar Branch".
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { places, sameAs } from '../src/data/site.js';
import { dateOf } from '../src/data/updated.js';
import { tmpDir } from './tmp.mjs';

const INF = 'Housed Infinity PG - Kharadi Branch', GL = 'Goodluck Girls PG - Viman Nagar Branch';
const OUT = tmpDir('housed-names-');
const html = {}, files = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const text = (h) => decode(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
const title = (p) => decode(html[p].match(/<title>([^<]*)<\/title>/)[1]);
const desc = (p) => decode(html[p].match(/name="description" content="([^"]*)"/)[1]);
const h1 = (p) => text(html[p].match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]);
const meta = (p, prop) => decode(html[p].match(new RegExp(`property="${prop}" content="([^"]*)"`))[1]);
const ld = (p) => [...html[p].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const nodes = (p) => ld(p).flatMap((b) => b['@graph'] ?? [b]);
const MONEY = { 'pg-in-kharadi': 'infinity', 'girls-pg-in-viman-nagar': 'goodluck' };
const NAME = { infinity: INF, goodluck: GL };
const INF_PAGES = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'pg-near-offices-kharadi', 'working-professionals-pg-kharadi', 'single-room-pg-in-kharadi', 'single-or-double-room-in-kharadi'];
const GL_PAGES = ['girls-pg-in-viman-nagar', 'pg-near-business-parks-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'working-women-pg-viman-nagar'];
const SHARED = ['index', 'faq', 'contact', 'rules', 'terms', 'privacy', 'sitemap', 'pg-guide-kharadi-viman-nagar', '404'];
const ALL = [...INF_PAGES, ...GL_PAGES, ...SHARED];

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of ALL) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
  for (const f of ['llms.txt', 'llms-full.txt', 'ai/summary.json', 'ai/faq.json', 'ai/service.json', 'ai-catalog.json']) files[f] = fs.readFileSync(path.join(OUT, f), 'utf8');
});

test('the names in the code are the names on the live Business Profiles', () => {
  assert.equal(places.infinity.gbp, INF);
  assert.equal(places.goodluck.gbp, GL);
  for (const n of [INF, GL]) assert.doesNotMatch(n, /\b(boys?|men'?s|gents?|male)\b/i, 'no men\'s word in a property name');
});

for (const [p, key] of Object.entries(MONEY)) {
  test(`/${p}: title, H1, description, og:site_name, og:image:alt and the hero alt carry the exact profile name`, () => {
    const n = NAME[key];
    assert.ok(title(p).startsWith(`${n}:`) || title(p).startsWith(`${n} |`), title(p));
    assert.equal(h1(p), p === 'pg-in-kharadi' ? 'PG in Kharadi' : 'Girls PG in Viman Nagar'); // 19 Dec 2026: H1 is the search phrase
    assert.ok(desc(p).startsWith(n), desc(p));
    assert.equal(meta(p, 'og:site_name'), n);
    assert.equal(meta(p, 'og:image:alt'), n);
    assert.equal(meta(p, 'og:title'), title(p));
    assert.ok(new RegExp(`<img[^>]*alt="[^"]*${n}[^"]*"[^>]*fetchpriority="high"`).test(html[p]), 'the hero photo alt names the property');
  });

  test(`/${p}: the answer-first paragraph carries the exact profile name`, () => {
    const m = html[p].match(/<p class="lede" data-answer>([\s\S]*?)<\/p>/);
    assert.ok(m, 'answer-first paragraph present');
    assert.ok(text(m[1]).includes(NAME[key]), text(m[1]).slice(0, 80));
  });

  test(`/${p}: the LodgingBusiness is named as the profile, with a stable @id, NAP, areaServed, sameAs and the parent organisation`, () => {
    const lb = nodes(p).find((n) => [].concat(n['@type']).includes('LodgingBusiness'));
    const pl = places[key];
    assert.equal(lb.name, NAME[key]);
    assert.equal(lb['@id'], `https://www.housed.co.in/#housed-${key}`);
    assert.equal(lb.telephone, '+918000580800');
    assert.ok(pl.address.includes(lb.address.streetAddress), 'street address is the one on the site');
    assert.equal(lb.address.postalCode, '411014');
    assert.ok(lb.areaServed, 'areaServed');
    assert.ok(lb.sameAs.includes(pl.maps), 'sameAs has the Business Profile');
    const allowed = [pl.maps, 'https://apps.apple.com/in/app/housed/id6702028353', 'https://play.google.com/store/apps/details?id=com.crib.housed&hl=en_IN'];
    for (const s of lb.sameAs) assert.ok(allowed.includes(s), `sameAs only the profile, the app store pages and verified directory pages: ${s}`);
    assert.equal(lb.parentOrganization?.name, 'Housed', '"Housed" appears as the parent organisation');
    const other = key === 'infinity' ? 'Goodluck' : 'Infinity';
    assert.ok(!JSON.stringify(lb).includes(other), `${p}: the LodgingBusiness names only its own PG`);
  });

  test(`/${p}: every FAQ question in the page and in its FAQPage carries the property name`, () => {
    const faq = nodes(p).find((n) => n['@type'] === 'FAQPage');
    assert.ok(faq.mainEntity.length >= 10);
    for (const q of faq.mainEntity) if (q.name !== 'Is this a boys PG in Kharadi?') assert.ok(q.name.includes(places[key].short), q.name); // that one keeps Shashi's exact wording (HS-103)
  });
}

test('no page title, H1, og:site_name or description uses "Housed" as a brand: only inside the property name "Housed Infinity PG"', () => {
  const brand = /Housed(?! Infinity PG)/;
  for (const p of ALL) {
    for (const [what, v] of [['title', p === '404' ? decode(html[p].match(/<title>([^<]*)<\/title>/)[1]) : title(p)], ['h1', h1(p)], ['og:site_name', meta(p, 'og:site_name')], ['description', desc(p)]]) {
      assert.doesNotMatch(v, brand, `${p} ${what}: ${v}`);
    }
  }
});

test('Viman Nagar and Kharadi stay separate: no Goodluck, Viman or Symbiosis in an Infinity page\'s name fields, no Infinity, Kharadi or EON in a Goodluck page\'s', () => {
  for (const p of INF_PAGES) for (const v of [title(p), h1(p), desc(p), meta(p, 'og:site_name')]) assert.doesNotMatch(v, /Goodluck|Viman|Symbiosis/i, `${p}: ${v}`);
  for (const p of GL_PAGES) for (const v of [title(p), h1(p), desc(p), meta(p, 'og:site_name')]) assert.doesNotMatch(v, /Infinity|Kharadi|EON/i, `${p}: ${v}`);
  for (const p of INF_PAGES) assert.equal(meta(p, 'og:site_name'), INF);
  for (const p of GL_PAGES) assert.equal(meta(p, 'og:site_name'), GL);
});

test('no MobileApplication, rating or review markup anywhere, and no Organization on the seven property pages (audit 01 stays in)', () => {
  for (const p of ALL) {
    const s = JSON.stringify(ld(p));
    assert.doesNotMatch(s, /MobileApplication|aggregateRating|ratingValue|reviewCount|"review"/, p);
  }
  for (const p of ['pg-near-eon-it-park', 'pg-near-offices-kharadi', 'working-professionals-pg-kharadi', 'single-room-pg-in-kharadi', 'pg-near-business-parks-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'working-women-pg-viman-nagar']) {
    assert.ok(!nodes(p).some((n) => n['@type'] === 'Organization'), `${p} carries no site Organization`);
  }
  const org = nodes('index').find((n) => n['@type'] === 'Organization');
  assert.equal(org.name, 'Housed', 'the home page keeps the parent Organization');
});

test('llms.txt and llms-full.txt lead with the two property names as separate entity blocks, before the page list', () => {
  for (const f of ['llms.txt', 'llms-full.txt']) {
    const t = files[f];
    const a = t.indexOf(`## ${INF}`), b = t.indexOf(`## ${GL}`), pages = t.indexOf('## Pages');
    assert.ok(a > 0 && b > a, `${f}: both entity blocks, Infinity first`);
    assert.ok(pages > b, `${f}: the page list comes after both blocks`);
    const infBlock = t.slice(a, b), glBlock = t.slice(b, pages);
    assert.doesNotMatch(infBlock, /Goodluck|Viman/, `${f}: the Infinity block names only Infinity`);
    assert.doesNotMatch(glBlock, /Housed Infinity|Kharadi|EON/, `${f}: the Goodluck block names only Goodluck`);
    assert.match(infBlock, /Address: Pune - Nagar Rd/);
    assert.match(glBlock, /Address: Ganga Nebula/);
    assert.match(infBlock, /Phone: 080005 80800/);
  }
  assert.match(files['llms.txt'], /^# Housed Infinity PG and Goodluck Girls PG\n/);
});

test('ai/summary.json, ai/service.json and the catalog lead with the property names', () => {
  const s = JSON.parse(files['ai/summary.json']);
  assert.deepEqual(s.properties.map((x) => x.name), [INF, GL]);
  assert.equal(s.name, 'Housed Infinity PG and Goodluck Girls PG');
  const sv = JSON.parse(files['ai/service.json']);
  assert.match(JSON.stringify(sv), new RegExp(INF));
  assert.match(JSON.stringify(sv), new RegExp(GL));
  const cat = JSON.parse(files['ai-catalog.json']);
  assert.deepEqual(cat.entries.slice(0, 2).map((e) => e.displayName), [INF, GL]);
  assert.doesNotMatch(cat.entries[0].description, /Goodluck/);
  assert.doesNotMatch(cat.entries[1].description, /Infinity|Kharadi/);
  const faq = JSON.parse(files['ai/faq.json']);
  assert.ok(faq.questions.filter((x) => x.question.startsWith(`${INF}: `)).length >= 10 && faq.questions.filter((x) => x.question.startsWith(`${GL}: `)).length >= 10);
});

test('the home page shows two entity blocks, one per property, each headed by the exact profile name with its address', () => {
  const h = html.index;
  const cards = [...h.matchAll(/<article class="pcard">([\s\S]*?)<\/article>/g)].map((m) => m[1]);
  assert.equal(cards.length, 2);
  assert.match(cards[0], new RegExp(`<h2[^>]*><a href="/pg-in-kharadi">${INF}</a></h2>`));
  assert.match(cards[1], new RegExp(`<h2[^>]*><a href="/girls-pg-in-viman-nagar">${GL}</a></h2>`));
  assert.match(cards[0], /Pune - Nagar Rd, near Chandan Marbles/);
  assert.match(cards[1], /Ganga Nebula, B4, Mhada Colony/);
  assert.doesNotMatch(cards[0], /Goodluck|Viman/);
  assert.doesNotMatch(cards[1], /Infinity|Kharadi|EON/);
});

test('internal links to the two money pages use the exact profile name as anchor text on the home page and the sitemap page', () => {
  for (const p of ['index', 'sitemap']) {
    assert.match(html[p], new RegExp(`<a href="/pg-in-kharadi"[^>]*>${INF}</a>`), p);
    assert.match(html[p], new RegExp(`<a href="/girls-pg-in-viman-nagar"[^>]*>${GL}</a>`), p);
  }
});

test('skip link: on the two money pages it goes to the H1 and the H1 is its target; it comes before the answer-first block and <main>', () => {
  for (const p of Object.keys(MONEY)) {
    const h = html[p];
    assert.match(h, /<a class="skip" href="#h1">/, `${p}: skip link target`);
    const hi = h.indexOf('<h1 id="h1"');
    assert.ok(hi > 0 && h.split('id="h1"').length === 2, `${p}: exactly one #h1 and it is the H1`);
    assert.match(h.slice(hi, hi + 40), /tabindex="-1"/, `${p}: the H1 can take focus`);
    assert.ok(h.indexOf('class="skip"') < hi, `${p}: the skip link precedes its target`);
    assert.ok(hi < h.indexOf('data-answer') && hi < h.indexOf('<main'), `${p}: the H1 precedes the answer-first paragraph and <main>`);
  }
  for (const p of ['index', 'ac-pg-in-kharadi', 'faq']) assert.match(html[p], /<a class="skip" href="#main">/, `${p} keeps #main`);
});

test('one date per page: the visible "Last updated", the footer date and WebSite.dateModified all read src/data/updated.js', () => {
  for (const p of ALL.filter((x) => x !== '404')) {
    const w = nodes(p).find((n) => n['@type'] === 'WebSite');
    const d = dateOf(p === 'index' ? '/' : `/${p}`);
    assert.equal(w.dateModified, d.iso, `${p} WebSite.dateModified`);
    assert.ok(html[p].includes(`<p class="updated">Updated ${d.short}</p>`), `${p} footer date`);
  }
  for (const p of [...Object.keys(MONEY), 'single-or-double-room-in-kharadi']) {
    const d = dateOf(`/${p}`);
    assert.ok(html[p].includes(`<time datetime="${d.iso}">${d.label}</time>`), `${p} visible Last updated`);
  }
});
