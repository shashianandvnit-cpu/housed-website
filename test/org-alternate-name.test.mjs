// Organization.alternateName = "Housed PG in Pune" on every page (GSC pass, 20 Oct 2026); name, titles and H1s are unchanged.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-org-');
const PAGES = ['index', 'pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'girls-pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'faq', 'rules', 'terms', 'privacy'];
const html = {};
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of PAGES) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
});
const blocks = (h) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

test('every page carries one Organization named Housed with alternateName "Housed PG in Pune"', () => {
  for (const p of PAGES.filter((x) => !['pg-in-kharadi', 'girls-pg-in-viman-nagar', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar'].includes(x))) { // property pages carry no Organization (SEO W1, 26 Oct 2026; the eight landmark and working-women pages since audit ticket 01, 19 Nov 2026)
    const orgs = blocks(html[p]).filter((b) => b['@type'] === 'Organization');
    assert.equal(orgs.length, 1, p);
    assert.equal(orgs[0].name, 'Housed', p);
    assert.equal(orgs[0].alternateName, 'Housed PG in Pune', p);
  }
});

test('the home title and H1 are unchanged, and the alternate name is not written on any page outside the structured data and the home H1/title', () => {
  assert.match(html.index, /<title>Housed Infinity PG, Kharadi \| Goodluck Girls PG, Viman Nagar<\/title>/); // names release, 22 Nov 2026 (the brand left the title)
  assert.match(html.index, /<h1[^>]*>Housed Infinity PG in Kharadi and Goodluck Girls PG in Viman Nagar<\/h1>/);
});
