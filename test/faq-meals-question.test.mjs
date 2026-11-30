// 18 Nov 2026 (operator): the two "What are the meal timings?" FAQ entries (one per property, faqs.js) are retitled "Are meals included?"; the answers are unchanged ("Meals are included in the rent.").
// Checked on /faq, the home page, ai/faq.json and llms-full.txt. The Goodluck copy is shown with the site's "Goodluck Girls PG: " prefix where both properties share a page, so no question name repeats.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-faqmeals-');
const read = (f) => fs.readFileSync(path.join(OUT, f), 'utf8');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const faqNames = (h) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => { const j = JSON.parse(m[1]); return j['@graph'] ?? [j]; }).filter((n) => n['@type'] === 'FAQPage').flatMap((n) => n.mainEntity.map((e) => [e.name, e.acceptedAnswer.text]));
const ANSWER = 'Meals are included in the rent.';

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('no served file still has the question "What are the meal timings?"', () => {
  const bad = fs.readdirSync(OUT, { recursive: true }).filter((f) => /\.(html|txt|json)$/.test(f) && /meal timings/i.test(read(f)));
  assert.deepEqual(bad, []);
});

for (const page of ['faq.html', 'index.html']) {
  test(`${page}: both entries read "Are meals included?" (Goodluck prefixed), answers unchanged, in the visible list and in the FAQPage, names unique`, () => {
    const h = read(page);
    const names = faqNames(h);
    for (const q of ['Housed Infinity PG: Are meals included?', 'Goodluck Girls PG: Are meals included?']) { // every question carries its property's name (names release, Shashi 22 Nov 2026)
      assert.ok(decode(h).includes(q), `${q} visible`);
      const hit = names.find(([n]) => n === q);
      assert.ok(hit, `${q} in the FAQPage`);
      assert.equal(hit[1], ANSWER, `${q} answer`);
    }
    assert.equal(new Set(names.map(([n]) => n)).size, names.length, 'no repeated question name');
  });
}

test('ai/faq.json: both property entries are "Are meals included?" with the unchanged answer, and every question is unique', () => {
  const j = JSON.parse(read('ai/faq.json'));
  const byQ = Object.fromEntries(j.questions.map((x) => [x.question, x.answer]));
  assert.equal(byQ['Housed Infinity PG - Kharadi Branch: Are meals included?'], ANSWER);
  assert.equal(byQ['Goodluck Girls PG - Viman Nagar Branch: Are meals included?'], ANSWER);
  assert.equal(new Set(j.questions.map((x) => x.question)).size, j.questions.length);
});

test('llms-full.txt carries the retitled questions', () => {
  const t = read('llms-full.txt');
  assert.match(t, /Are meals included\?/);
  assert.doesNotMatch(t, /meal timings/i);
});
