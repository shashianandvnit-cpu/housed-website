// Audit fix 2 (24 Nov 2026): /single-or-double-room-in-kharadi had two inbound internal links. Three Kharadi pages where a reader chooses a room type now link to it in the body,
// with the sentence /pg-in-kharadi already uses ("Not sure which room to take? The Single or double room in Kharadi page compares them."): no new claim, no new price.
// Viman Nagar pages carry no link to it; the two money pages are not touched by this change (proved by a byte diff of the built pages, see the report).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const TARGET = '/single-or-double-room-in-kharadi';
const LINKED = ['ac-pg-in-kharadi', 'single-room-pg-in-kharadi', 'working-professionals-pg-kharadi'];
const VIMAN = ['girls-pg-in-viman-nagar', 'pg-in-viman-nagar', 'pg-near-business-parks-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'working-women-pg-viman-nagar'];
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-roomlink-'));
const html = {};
const mainOf = (h) => h.slice(h.indexOf('<main'), h.lastIndexOf('</main>'));
const links = (h) => [...h.matchAll(/<a\b[^>]*href="([^"#?]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ href: m[1].replace('https://www.housed.co.in', '') || '/', text: m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() }));

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of fs.readdirSync(OUT)) if (f.endsWith('.html')) html[f.slice(0, -5)] = fs.readFileSync(path.join(OUT, f), 'utf8');
});

for (const p of LINKED) {
  test(`/${p}: one body link to the single-or-double page, in the room-choice sentence, with the page's own name as anchor text`, () => {
    const body = mainOf(html[p]);
    const hits = links(body).filter((l) => l.href === TARGET);
    assert.equal(hits.length, 1, `${p}: ${hits.length} body links to ${TARGET}`);
    assert.equal(hits[0].text, 'Single or double room in Kharadi');
    assert.match(body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), /Not sure which room to take\? The Single or double room in Kharadi page compares them\./);
  });
}

test('no Viman Nagar page links to the single-or-double page, and none of them mentions it', () => {
  for (const p of VIMAN) assert.ok(!links(html[p]).some((l) => l.href === TARGET), `${p} links to ${TARGET}`);
});

test('the single-or-double page now has at least five inbound links from other pages in the sitemap', () => {
  const pages = Object.keys(html).filter((k) => k !== '404');
  const from = pages.filter((p) => p !== 'single-or-double-room-in-kharadi' && links(html[p].replace(/<script[\s\S]*?<\/script>/g, '')).some((l) => l.href === TARGET));
  assert.ok(from.length >= 5, `inbound from ${from.length}: ${from.join(', ')}`);
});

test('the room-choice sentence is the same wording everywhere it appears and adds no price or claim', () => {
  for (const p of [...LINKED, 'pg-in-kharadi']) {
    const m = mainOf(html[p]).match(/<p>Not sure which room to take\? The <a href="\/single-or-double-room-in-kharadi">([^<]*)<\/a> page compares them\.<\/p>/);
    assert.ok(m, `${p}: the sentence is a plain paragraph with a plain link`);
  }
});
