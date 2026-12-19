// Audit ticket 03 (19 Nov 2026, version A): on /ac-pg-in-kharadi the opening paragraph sits above the hero photo so it is not under the sticky bar on a phone. Text, JSON-LD and every other page are unchanged.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-audit03-');
let html;
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  html = fs.readFileSync(path.join(OUT, 'ac-pg-in-kharadi.html'), 'utf8');
});
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

test('first screen on the AC page: H1, price cards, rating, form, then the answer-first opening (19 Dec 2026)', () => {
  const head = html.slice(html.indexOf('<section class="page-h">'), html.indexOf('<main'));
  const order = ['<h1', 'class="pc-row', 'class="rating', 'data-callback', 'data-answer'].map((k) => head.indexOf(k));
  assert.ok(order.every((n) => n >= 0), String(order));
  assert.deepEqual([...order].sort((a, b) => a - b), order, String(order));
  assert.match(head, /<h1[^>]*>AC PG in Kharadi near EON IT Park<\/h1>/);
});

test('the hero photo keeps its dimensions, eager loading and high priority, and has a preload', () => {
  assert.match(html, /<figure class="hero-photo hero-photo--infinity[^>]*>[\s\S]*?<img [^>]*width="\d+" height="\d+"[^>]*loading="eager"[^>]*fetchpriority="high"/);
  assert.match(html, /<link rel="preload" as="image"/);
});
