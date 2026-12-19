import { inRelease } from '../src/data/release.js'; // 19 Dec 2026 release: on release pages the opening is the answer paragraph
// HS-055 task 2 (3 Dec 2026): the exact Google profile name is in the opening answer of each of the eleven money pages, once, and no variant of it is used anywhere on them:
//   Housed Infinity PG - Kharadi Branch     Goodluck Girls PG - Viman Nagar Branch
// The opening answer is the text that follows the H1: the title band, the lede and the answer-first block (the first 1,500 characters). The two names come from names.js (places.<key>.gbp), never typed in the data files.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';
import { NAME } from '../src/data/names.js';

const OUT = tmpDir('housed-hs055-name-');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const strip = (s) => decode(s.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
const PAGES = {
  infinity: ['pg-in-kharadi', 'ac-pg-in-kharadi', 'single-room-pg-in-kharadi', 'single-or-double-room-in-kharadi', 'working-professionals-pg-kharadi', 'pg-near-eon-it-park', 'pg-near-offices-kharadi'],
  goodluck: ['girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'pg-near-business-parks-viman-nagar'],
};
const html = {};
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const list of Object.values(PAGES)) for (const f of list) html[f] = fs.readFileSync(path.join(OUT, `${f}.html`), 'utf8');
});

test('the two names are the profile names, exactly', () => {
  assert.equal(NAME.infinity, 'Housed Infinity PG - Kharadi Branch');
  assert.equal(NAME.goodluck, 'Goodluck Girls PG - Viman Nagar Branch');
});

for (const [key, list] of Object.entries(PAGES)) {
  const other = key === 'infinity' ? NAME.goodluck : NAME.infinity;
  for (const f of list) {
    test(`/${f}: the opening answer carries ${NAME[key]} once`, () => {
      const h = html[f], at = h.indexOf('</h1>');
      assert.ok(at > 0, 'H1 found');
      const rel = inRelease(`/${f}`), t = strip(rel ? h.match(/data-answer>([\s\S]*?)<\/p>/)[1] : h.slice(at + 5)).slice(0, 1500); // 19 Dec 2026: the opening is the answer paragraph // the opening: what follows the H1 (title band, lede, answer-first block), first 1,500 characters of text
      assert.equal(t.split(NAME[key]).length - 1, 1, `exact name once in the opening: ${t.slice(0, 400)}`);
      assert.ok(!t.includes(other) && !strip(h.slice(at + 5)).slice(0, 1500).includes(other), 'the other property is not named in the opening');
    });
    test(`/${f}: no variant of the profile name anywhere on the page`, () => {
      const t = strip(html[f]);
      for (const m of t.matchAll(/(Kharadi|Viman Nagar) [Bb]ranch/g)) {
        const around = t.slice(Math.max(0, m.index - 40), m.index + m[0].length);
        assert.ok(around.includes(NAME.infinity) || around.includes(NAME.goodluck), `"${around}" is not the exact name`);
      }
      assert.doesNotMatch(t, /Infinity PG,? Kharadi Branch|Goodluck Girls PG,? Viman Nagar Branch/, 'no comma or other punctuation variant');
      assert.doesNotMatch(t.split(NAME.infinity).join('').split(NAME.goodluck).join(''), /Housed Infinity PG - Kharadi|Goodluck Girls PG - Viman Nagar/, 'no partial copy of the name');
    });
  }
}
