// Audit ticket 03 (19 Nov 2026, version A): on /ac-pg-in-kharadi the opening paragraph sits above the hero photo so it is not under the sticky bar on a phone. Text, JSON-LD and every other page are unchanged.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { acPage } from '../src/data/ac-page.js';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-audit03-');
let html;
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  html = fs.readFileSync(path.join(OUT, 'ac-pg-in-kharadi.html'), 'utf8');
});
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

test('first-screen order inside the page header is A: ' + ['intro', 'photo', 'cards'].join(' < '), () => {
  const head = html.slice(html.indexOf('<section class="page-h">'), html.indexOf('<main'));
  const pos = { intro: head.indexOf('<p>' + acPage.intro.slice(0, 20)), photo: head.indexOf('<figure class="hero-photo'), cards: head.indexOf('class="pc-row"') };
  for (const k of Object.keys(pos)) assert.ok(pos[k] > 0, k + ' present');
  const order = Object.keys(pos).sort((a, b) => pos[a] - pos[b]);
  assert.deepEqual(order, ['intro', 'photo', 'cards']);
});

test('the opening paragraph text is the one live today (AI-93 wording), the H1 and rating stay first', () => {
  const head = decode(html.slice(html.indexOf('<section class="page-h">'), html.indexOf('<main')));
  assert.ok(head.includes(acPage.intro));
  assert.match(head, /^<section class="page-h"><h1[^>]*>AC PG in Kharadi near EON IT Park<\/h1>/);
  assert.ok(head.indexOf('<h1') < head.indexOf('class="rating'), 'rating after the H1');
});

test('the hero photo keeps its dimensions, eager loading and high priority, and the preload is unchanged', () => {
  assert.match(html, /<figure class="hero-photo hero-photo--infinity[^>]*>[\s\S]*?<img [^>]*width="\d+" height="\d+"[^>]*loading="eager"[^>]*fetchpriority="high"/);
  assert.match(html, /<link rel="preload" as="image"/);
});

test('JSON-LD still lists the two Accommodation nodes and carries no rating markup', () => {
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).flatMap((b) => b['@graph'] ?? [b]);
  assert.equal(ld.filter((n) => n['@type'] === 'Accommodation').length, 2);
  assert.ok(!/aggregateRating|reviewCount/.test(JSON.stringify(ld)));
});
