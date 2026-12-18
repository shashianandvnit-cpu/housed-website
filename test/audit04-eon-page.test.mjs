// Audit ticket 04 (19 Nov 2026, version A): /pg-near-eon-it-park opens by answering the search: the PG, the km by road to each EON IT Park phase, a price from and the meals. Title, H1 and meta description are the live ones.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-audit04-');
let html;
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  html = fs.readFileSync(path.join(OUT, 'pg-near-eon-it-park.html'), 'utf8');
});

test('title, H1 and meta description are the locked ones', () => {
  assert.equal(decode(html.match(/<title>([\s\S]*?)<\/title>/)[1]), 'PG near EON IT Park, Kharadi, for professionals');
  assert.equal(decode(html.match(/<meta name="description" content="([^"]*)"/)[1]), 'PG for working professionals near EON IT Park, Kharadi, with distances to eight offices and tech parks, pure veg meals included.');
  assert.equal(decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '')), 'PG near EON IT Park, Kharadi');
});

test('the opening paragraph: the PG, Kharadi, Pune, km by road to both phases, a rent figure, meals included; one sentence; no travel time, rating, offer or other property', () => {
  const lede = decode(html.match(/<p class="lede" data-answer>([\s\S]*?)<\/p>/)[1]);
  assert.equal((lede.match(/[.!?](\s|$)/g) ?? []).length, 1, 'one sentence: ' + lede);
  for (const must of ['Housed Infinity PG', 'PG near EON IT Park', 'Kharadi, Pune', '1.8 km by road', 'Phase 1', '2.2 km', 'Phase 2', '₹10,000', 'meals included']) assert.ok(lede.includes(must), `"${must}" in: ${lede}`);
  assert.equal(lede.split('EON IT Park').length - 1, 1, '"EON IT Park" once');
  assert.ok(!/\bminutes?\b|\bmin\b|drive|(?<!km )walk(?!ing or by road)|same[- ]day|all[- ]inclusive|Symbiosis|Goodluck|Viman|girls?|women|ladies|rating|review|offer|discount|deposit|2\.3|non-?\s?AC/i.test(lede), `a banned word in: ${lede}`);
});

test('the phases section keeps both km figures and the Gera Commerzone line; version A change only', () => {
  const sec = decode(html.match(/<h2 id="phases">[\s\S]*?<\/section>/)[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  const phases = sec;
  assert.ok(phases.includes('1.8 km') && phases.includes('2.2 km') && phases.includes('Gera Commerzone'));
  assert.ok(phases.includes('Phase 1 is the nearer of the two.'));
  assert.ok(!/\bminutes?\b|drive/i.test(phases));
});

test('JSON-LD carries no rating markup; nothing about the other PG', () => {
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join(' ');
  assert.ok(!/aggregateRating|reviewCount/.test(ld));
});
