// AI-74 website batch 1 (15 Nov 2026), checked on a real build: the Infinity non-AC FAQ line is gone, the new links, the "Book a visit" links, the price strips on /faq and the guide,
// the review figures, the Business Profile address, and JSON-LD that references only ids it defines.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-ai74-'));
const PAGES = ['index', 'pg-in-kharadi', 'ac-pg-in-kharadi', 'single-room-pg-in-kharadi', 'working-professionals-pg-kharadi', 'pg-near-eon-it-park', 'pg-near-offices-kharadi',
  'girls-pg-in-viman-nagar', 'pg-in-viman-nagar', 'working-women-pg-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'pg-near-business-parks-viman-nagar', 'faq', 'pg-guide-kharadi-viman-nagar',
  'contact', 'privacy', 'rules', 'terms', 'sitemap'];
const INFINITY = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'single-room-pg-in-kharadi', 'working-professionals-pg-kharadi', 'pg-near-eon-it-park', 'pg-near-offices-kharadi'];
const html = {};
const ldBlocks = (p) => [...html[p].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const nodes = (p) => ldBlocks(p).flatMap((b) => b['@graph'] ?? [b]);
const visible = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const walk = (x, f) => { if (Array.isArray(x)) x.forEach((y) => walk(y, f)); else if (x && typeof x === 'object') { f(x); Object.values(x).forEach((y) => walk(y, f)); } };

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of PAGES) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
});

test('no Infinity page, in text or JSON-LD, mentions a room without AC (except /pg-in-kharadi since 29 Nov 2026); Goodluck keeps its own wording', () => {
  for (const p of INFINITY.filter((x) => x !== 'pg-in-kharadi')) assert.doesNotMatch(html[p], /non-?\s?AC|without AC/i, p);
  assert.match(visible(html['girls-pg-in-viman-nagar']), /AC on request at extra charge; listed prices are without AC\./);
});

test('every page JSON-LD references only ids that page defines (subOrganization and about included)', () => {
  for (const p of PAGES) {
    const defined = new Set(), refs = [];
    walk(ldBlocks(p), (o) => { const k = Object.keys(o).filter((x) => x !== '@context'); if (o['@id'] && k.length > 1) defined.add(o['@id']); else if (k.length === 1 && k[0] === '@id') refs.push(o['@id']); });
    for (const r of refs) assert.ok(defined.has(r), `${p} references ${r} without defining it`);
  }
  const org = nodes('pg-in-kharadi').find((n) => n['@type'] === 'Organization');
  assert.equal(org, undefined, 'a property page still carries no Organization');
  const home = nodes('index').find((n) => n['@type'] === 'Organization');
  assert.equal(home.subOrganization.length, 2);
  assert.equal(nodes('ac-pg-in-kharadi').find((n) => n['@type'] === 'Organization'), undefined, 'the AC page carries no Organization: its description names Goodluck (A1 batch, 17 Nov 2026)');
  assert.equal(nodes('faq').find((n) => n['@type'] === 'Organization').subOrganization, undefined);
});

test('Infinity schema address is the Business Profile string; Goodluck opening hours are unchanged', () => {
  const inf = nodes('pg-in-kharadi').find((n) => n['@id'] === 'https://www.housed.co.in/#housed-infinity' && n.address);
  assert.equal(inf.address.streetAddress, 'Pune - Nagar Rd, near Chandan Marbles, Tulaja Bhawani Nagar, Kharadi');
  const gl = nodes('girls-pg-in-viman-nagar').find((n) => n['@id'] === 'https://www.housed.co.in/#housed-goodluck' && n.address);
  assert.equal(gl.openingHours, 'Mo-Su 00:00-24:00');
  assert.equal(gl.address.streetAddress, 'Ganga Nebula, B4, Mhada Colony, Viman Nagar');
});

test('a contextual link to /single-room-pg-in-kharadi names the Single AC room, on the home page and on /pg-in-kharadi', () => {
  for (const p of ['index', 'pg-in-kharadi']) assert.match(html[p], /<a href="\/single-room-pg-in-kharadi">Single AC room in Kharadi<\/a>/, p);
});

test('"Book a visit" is on the home page and /working-women-pg-viman-nagar and goes to the PG visit form', () => {
  assert.match(html['index'], /href="\/pg-in-kharadi#visit"[^>]*>Book a visit in Kharadi<\/a>/);
  assert.match(html['index'], /href="\/girls-pg-in-viman-nagar#visit"[^>]*>Book a visit in Viman Nagar<\/a>/);
  assert.match(html['working-women-pg-viman-nagar'], /class="btn btn--ghost" href="\/girls-pg-in-viman-nagar#visit">Book a visit<\/a>/);
  assert.match(html['girls-pg-in-viman-nagar'], /id="visit"/);
  assert.match(html['pg-in-kharadi'], /id="visit"/);
});

test('/faq and the guide show room types and prices in the first block, with the price cards of the other pages', () => {
  for (const p of ['faq', 'pg-guide-kharadi-viman-nagar']) {
    const head = html[p].slice(html[p].indexOf('<section class="page-h">'), html[p].indexOf('<main'));
    for (const s of ['Single AC', '₹17,000', 'Double Sharing AC', '₹10,000', 'Triple sharing', '₹11,500', 'Double sharing, from', '₹15,000']) assert.ok(head.includes(s), `${p} first block lacks ${s}`);
    assert.equal((head.match(/class="pc-row"/g) ?? []).length, 2, p);
  }
});

test('review figures are the Business Profile ones wherever the site states them', () => {
  const all = PAGES.map((p) => visible(html[p])).join(' ');
  assert.doesNotMatch(all, /170\+/);
  assert.doesNotMatch(all, /rated 4\.6 on Google from 50\+/i);
  assert.match(visible(html['index']), /Rated 4\.7 on Google from 50\+ reviews/);
  assert.match(visible(html['index']), /Rated 4\.6 on Google from 160\+ reviews/);
  for (const f of ['llms.txt', 'ai/faq.json']) assert.doesNotMatch(fs.readFileSync(path.join(OUT, f), 'utf8'), /170\+/, f);
});
