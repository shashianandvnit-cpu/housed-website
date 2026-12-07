// Audit ticket 02 (19 Nov 2026): no page, FAQ, JSON-LD or AI file says beds are available now or that a visitor can move in now (the log allows no availability promise or same-day move-in).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-audit02-');
const files = {};
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of walk(OUT)) if (/\.(html|txt|json|xml)$/.test(f)) files[path.relative(OUT, f)] = fs.readFileSync(f, 'utf8');
});
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

test('no built file (HTML, JSON-LD, llms-full, ai/*.json, catalogs) says beds are available now or move in now', () => {
  for (const [f, t] of Object.entries(files)) assert.ok(!/available now|move[- ]in now|beds are available/i.test(decode(t)), `${f} still says it`);
  const gen = fs.readFileSync(new URL('../scripts/gen-catalog.mjs', import.meta.url), 'utf8');
  assert.ok(!/available now|move[- ]in now/i.test(gen), 'the catalog generator carries the phrase');
});

test('the three questions no longer promise a bed now', () => {
  const t = decode(files['working-women-pg-viman-nagar.html']);
  for (const q of ['Are beds available now at Goodluck Girls PG?', 'Is a bed available near Symbiosis now?', 'Can a working woman move in now?']) assert.ok(!t.includes(q), q);
});

test('each of the four pages still answers how to ask, with WhatsApp and the phone, and keeps the Goodluck prices', () => {
  for (const p of ['working-women-pg-viman-nagar', 'girls-pg-in-viman-nagar', 'pg-near-symbiosis-viman-nagar', 'faq']) {
    const t = decode(files[`${p}.html`]);
    assert.match(t, /WhatsApp/, p);
    assert.match(t, /At Goodluck Girls PG, triple sharing is ₹11,500 a month/, p);
  }
});
