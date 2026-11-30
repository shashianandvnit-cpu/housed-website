// FAQ markup equals visible text (24 Nov 2026). On the six pages below, every answer in the FAQPage JSON-LD is on the same page word for word (links in the visible text only add a space
// before the full stop, so the comparison ignores spacing and punctuation). The six pages are the ones a security-wording change touches, so a later wording edit that reaches the markup
// but not the page (or the reverse) fails here. It holds no rule about what the words say: the Infinity guard wording is correct as it is live (Shashi, 24 Nov 2026).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-faqmatch-');
const PAGES = ['index', 'faq', 'ac-pg-in-kharadi', 'pg-near-offices-kharadi', 'working-professionals-pg-kharadi', 'pg-guide-kharadi-viman-nagar'];
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const text = (h) => decode(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
const alnum = (s) => decode(s).toLowerCase().replace(/[^a-z0-9₹]+/g, '');
const faq = (p) => [...html[p].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .flatMap((m) => { const j = JSON.parse(m[1]); return j['@graph'] ?? [j]; })
  .filter((n) => n['@type'] === 'FAQPage')
  .flatMap((n) => n.mainEntity.map((q) => ({ q: q.name, a: q.acceptedAnswer.text })));

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of PAGES) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
});

for (const p of PAGES) {
  test(`/${p === 'index' ? '' : p}: every FAQ question and answer in the markup is on the page word for word, and the page has some`, () => {
    const qa = faq(p);
    assert.ok(qa.length >= 1, `${p}: no FAQPage entries found`);
    const vis = alnum(text(html[p]));
    for (const f of qa) {
      assert.ok(vis.includes(alnum(f.q)), `${p}: question "${f.q}" is not on the page`);
      assert.ok(vis.includes(alnum(f.a)), `${p}: answer to "${f.q}" is not on the page word for word`);
    }
  });
}
