// Audit ticket 01 (19 Nov 2026, version A): the eight property pages that still carried the two-PG Organization drop it, like the three main pages; each names only its own PG in its LodgingBusiness. The home page keeps the Organization.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-audit01-'));
const INFINITY = ['pg-near-eon-it-park', 'pg-near-offices-kharadi', 'working-professionals-pg-kharadi', 'single-room-pg-in-kharadi'];
const GOODLUCK = ['pg-in-viman-nagar', 'pg-near-business-parks-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'working-women-pg-viman-nagar'];
const html = {};
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of ['index', ...INFINITY, ...GOODLUCK]) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
});
const blocks = (h) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const nodes = (h) => blocks(h).flatMap((b) => b['@graph'] ?? [b]);

test('the eight property pages carry no Organization and no author/publisher link to it', () => {
  for (const p of [...INFINITY, ...GOODLUCK]) {
    assert.equal(nodes(html[p]).filter((n) => n['@type'] === 'Organization').length, 0, `${p}: no Organization`);
    const site = nodes(html[p]).find((n) => n['@type'] === 'WebSite');
    assert.ok(site, `${p}: WebSite kept`);
    assert.ok(!site.author && !site.publisher, `${p}: WebSite points at no Organization`);
  }
});

test('no JSON-LD string on a page names the other property', () => {
  for (const p of INFINITY) assert.ok(!/Goodluck/i.test(JSON.stringify(blocks(html[p]))), `${p} names Goodluck`);
  for (const p of GOODLUCK) assert.ok(!/Housed Infinity|Infinity PG/i.test(JSON.stringify(blocks(html[p]))), `${p} names Infinity`);
});

test('each page still defines its own LodgingBusiness, and the home page keeps the two-PG Organization', () => {
  for (const p of [...INFINITY, ...GOODLUCK]) assert.equal(nodes(html[p]).filter((n) => [].concat(n['@type']).includes('LodgingBusiness')).length, 1, p);
  const org = nodes(html.index).find((n) => n['@type'] === 'Organization');
  assert.ok(org && org.subOrganization.length === 2, 'home Organization names both');
});

test('no rating or review markup appears on the eight pages', () => {
  for (const p of [...INFINITY, ...GOODLUCK]) assert.ok(!/aggregateRating|ratingValue|reviewCount/i.test(JSON.stringify(blocks(html[p]))), p);
});
