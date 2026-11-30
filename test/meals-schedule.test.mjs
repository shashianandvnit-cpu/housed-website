// 18 Nov 2026 (operator, 23:22, corrections log): at both properties every meal-schedule phrase is "meals included". No breakfast, lunch or dinner wording, no weekend or "all three meals" detail,
// no meal timings and no "2 a day" anywhere a visitor, a crawler or an AI file can read it, meta descriptions and JSON-LD included. "Pure veg" stays at both and "Jain options" at Goodluck.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-meals-sched-');
const SCHEDULE = /breakfast|lunch|dinner|all three meals|\b7:30\b|\b9:30\b|9:00 am|twice daily|\b2 a day\b/i;
const files = {};
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of walk(OUT).filter((x) => /\.(html|txt|json|xml)$/.test(x))) files[path.relative(OUT, f)] = decode(fs.readFileSync(f, 'utf8'));
});

test('no served file (page, meta description, JSON-LD, llms.txt, ai/*.json) carries a meal-schedule phrase', () => {
  const bad = [];
  for (const [f, t] of Object.entries(files)) {
    const m = t.match(new RegExp(`.{0,50}(?:${SCHEDULE.source}).{0,50}`, 'i'));
    if (m) bad.push(`${f}: ...${m[0].replace(/\s+/g, ' ')}...`);
  }
  assert.deepEqual(bad, []);
});

test('the exact live phrases: /pg-in-kharadi and /girls-pg-in-viman-nagar say "meals included"', () => {
  const k = files['pg-in-kharadi.html'], g = files['girls-pg-in-viman-nagar.html'];
  assert.match(k, /<p class="lede">[^<]*rooms from ₹10,000 per person a month, meals included, with a 3-month lock-in\.<\/p>/);
  assert.ok(k.includes('<li>Meals included</li>'), 'Infinity glance line');
  assert.ok(k.includes('Yes, meals are included in the rent.'), 'Infinity food FAQ');
  assert.ok(k.includes('with food: meals are included in the rent.'), 'Infinity "suits" paragraph');
  assert.match(g, /<p class="lede">[^<]*, meals included, on a 3-month lock-in\.<\/p>/);
  assert.ok(g.includes('<li>Meals included, pure veg with Jain options</li>'), 'Goodluck glance line');
  assert.ok(g.includes('Yes, meals are included, pure veg, cooked in our own kitchen, with Jain options.'), 'Goodluck food FAQ');
  assert.ok(g.includes('Veg meals included'), 'Goodluck tile');
  assert.ok(g.includes('Meals, WiFi and daily housekeeping included.'), 'Goodluck room cards');
});

test('pure veg stays at both properties and Jain options at Goodluck', () => {
  assert.match(files['pg-in-kharadi.html'], /pure veg|pure vegetarian|home-cooked vegetarian/i);
  assert.match(files['girls-pg-in-viman-nagar.html'], /pure veg/i);
  assert.match(files['girls-pg-in-viman-nagar.html'], /Jain options/);
  assert.ok(!/Jain/i.test(files['pg-in-kharadi.html']), 'no Jain wording on Infinity');
});
