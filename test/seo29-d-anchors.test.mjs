// SEO audit fixes, item d (29 Nov 2026): link text says where each link goes.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-seo29d-');
const read = (p) => fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
const links = (p) => [...read(p).matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({ href: m[1].match(/href="([^"]*)"/)?.[1], aria: m[1].match(/aria-label="([^"]*)"/)?.[1], text: m[2].replace(/<[^>]+>/g, '').trim() }));
before(() => { const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr); });

test('/faq: the two details links name their PG and area', () => {
  const text = links('faq').filter((l) => /details and prices/i.test(l.text)).map((l) => [l.href, l.text]);
  assert.deepEqual(text, [['/pg-in-kharadi', 'Housed Infinity PG Kharadi details and prices'], ['/girls-pg-in-viman-nagar', 'Goodluck Girls PG Viman Nagar details and prices']]);
  assert.ok(!read('faq').includes('Full details and prices'));
});
test('home: the two visit buttons have different visible text, and no aria-label that hides it', () => {
  const visit = links('index').filter((l) => /^Book a visit/.test(l.text));
  assert.deepEqual(visit.map((l) => [l.href, l.text, l.aria]), [['/pg-in-kharadi#visit', 'Book a visit in Kharadi', undefined], ['/girls-pg-in-viman-nagar#visit', 'Book a visit in Viman Nagar', undefined]]);
});
test('footer: the link to /girls-pg-in-viman-nagar reads "Girls PG in Viman Nagar" on every page that has it', () => {
  let seen = 0;
  for (const f of fs.readdirSync(OUT).filter((x) => x.endsWith('.html'))) {
    const foot = read(f.replace('.html', '')).match(/<footer class="foot">[\s\S]*?<\/footer>/)?.[0];
    const a = foot?.match(/<a href="\/girls-pg-in-viman-nagar">([^<]*)<\/a>/);
    if (a) { assert.equal(a[1], 'Girls PG in Viman Nagar', f); seen += 1; }
  }
  assert.ok(seen >= 10, `${seen} footers`);
});
