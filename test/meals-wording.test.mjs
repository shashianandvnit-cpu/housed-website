// 18 Nov 2026 (operator, corrections log): meals are worded the same at both properties. Goodluck says "meals included" where it said "breakfast and dinner included".
// Meta descriptions of the landing pages are locked (proposals only), so the check reads the page body and the JSON-LD, not <head> meta tags. Infinity's wording is unchanged.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-meals-'));
const PHRASE = /breakfast and dinner (?:are )?included/i;
const GOODLUCK = /Goodluck|girls|Jain|Viman Nagar|women|ladies|female|Symbiosis/i;
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const pages = {};

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of fs.readdirSync(OUT).filter((x) => x.endsWith('.html'))) pages[f] = fs.readFileSync(path.join(OUT, f), 'utf8');
});

const bodyText = (h) => decode(h.replace(/<head[\s\S]*?<\/head>/, ' ').replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const sentences = (t) => t.split(/(?<=[.!?:])\s+/);

test('no sentence about Goodluck says "breakfast and dinner included" on any page body or in its JSON-LD', () => {
  const bad = [];
  for (const [f, h] of Object.entries(pages)) for (const s of sentences(bodyText(h))) if (PHRASE.test(s) && GOODLUCK.test(s) && !/Infinity|Kharadi/.test(s)) bad.push(`${f}: ${s.slice(0, 120)}`);
  assert.deepEqual(bad, []);
});

test('/girls-pg-in-viman-nagar says "meals included" in its opening paragraph, its glance list and its FAQ', () => {
  const h = pages['girls-pg-in-viman-nagar.html'];
  assert.match(h, /<p class="lede">[^<]*, meals included, on a 3-month lock-in\.<\/p>/);
  assert.match(h, /<li>Meals included, pure veg with Jain options<\/li>/);
  assert.match(bodyText(h), /Yes, meals are included, pure veg, cooked in our own kitchen, with Jain options\./);
});

test('Infinity keeps its own wording: breakfast and dinner, all three meals on Saturday and Sunday', () => {
  assert.match(bodyText(pages['pg-in-kharadi.html']), /Breakfast and dinner included, all three meals on Saturday and Sunday/);
});
