// HS-055 task 3 (3 Dec 2026): seven in-content links from real Search Console queries (audit of 3 Dec 2026, anchors from the 90-day queries; D4 for the Viman Nagar anchor).
// Each source page has exactly one <a> with that href and anchor text inside <main>, its quoted sentence is still there, the anchor is descriptive, structured data stays plain text,
// and no source page gains a link to the other property's pages.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-hs055-links-');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const main = (h) => h.match(/<main[\s\S]*?<\/main>/)[0];
const text = (h) => decode(h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
const A = {
  offices: ['/pg-near-offices-kharadi', 'PG near WTC Kharadi, Gera Commerzone'],
  wp: ['/working-professionals-pg-kharadi', 'PG for working professionals near Kharadi'],
  single: ['/single-room-pg-in-kharadi', 'Single room PG in Kharadi, Pune'],
  parks: ['/pg-near-business-parks-viman-nagar', 'PG near Viman Nagar offices for women'],
};
const ROWS = [
  ['pg-in-kharadi', A.offices, 'World Trade Center (WTC) Kharadi, City Vista and Panchshil Business Hub are nearby too, and the offices list on this page gives the distance to each by road.'],
  ['ac-pg-in-kharadi', A.offices, 'World Trade Center (WTC) Kharadi, City Vista and Panchshil Business Hub are all within 2 km.'],
  ['pg-in-kharadi', A.wp, 'Housed Infinity PG is a co-living PG for working professionals in Kharadi, Pune, on Pune - Nagar Rd near Chandan Marbles.'],
  ['pg-near-eon-it-park', A.wp, 'Housed Infinity PG is a PG near EON IT Park for working professionals, on Pune Nagar Road in Tulaja Bhawani Nagar, Kharadi, Pune.'],
  ['ac-pg-in-kharadi', A.single, 'A private room with AC and no roommates, for a working professional who wants a private single room.'],
  ['girls-pg-in-viman-nagar', A.parks, 'Sky One Corporate Park is about 1.6 km walk, and Weikfield IT Citi Info Park and the other Viman Nagar business parks are 1.0 to 1.7 km away, on foot or by road.'],
  ['working-women-pg-viman-nagar', A.parks, 'Working women and Symbiosis students stay here.'],
];
const FILES = [...new Set(ROWS.map((r) => r[0]))];
const html = {};
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of FILES) html[f] = fs.readFileSync(path.join(OUT, `${f}.html`), 'utf8');
});

for (const [f, [href, anchor], sentence] of ROWS) {
  test(`/${f} links ${href} once with the anchor "${anchor}"`, () => {
    const m = main(html[f]);
    const links = [...m.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].filter((x) => x[1] === href);
    assert.equal(links.length, 1, `exactly one link to ${href} in main, found ${links.length}`);
    assert.equal(decode(links[0][2].replace(/<[^>]+>/g, '')), anchor);
    assert.ok(text(m).includes(sentence), 'the quoted sentence is still on the page');
    assert.doesNotMatch(anchor, /learn more|read more|click here/i);
  });
}

test('structured data stays plain text: no HTML in any JSON-LD answer', () => {
  for (const f of FILES) {
    for (const j of html[f].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) assert.doesNotMatch(j[1], /<a |&lt;a |href=/, f);
  }
});

test('no source page gains a link to the other property: Kharadi pages link no Viman Nagar page, Viman Nagar pages link no Kharadi page', () => {
  for (const f of FILES) {
    const hrefs = [...main(html[f]).matchAll(/<a [^>]*href="([^"]+)"/g)].map((x) => x[1]);
    const viman = f.includes('viman');
    const bad = hrefs.filter((h) => (viman ? /kharadi|eon-it-park/ : /viman-nagar|symbiosis/).test(h) && !/pg-guide-kharadi-viman-nagar|^\/faq/.test(h));
    assert.deepEqual(bad, [], f);
  }
});
