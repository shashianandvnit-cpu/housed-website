// Travel times off the site (Shashi 20 Nov 2026, corrections log Claims row: km only). No built page, llms file or ai/*.json may carry a travel time
// (N min, minutes, drive, driving, walk). Distances are kilometres by road. The Google Maps link parameter travelmode=driving is a URL, not text, and is allowed.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-notimes-');
const walkDir = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walkDir(path.join(d, e.name)) : [path.join(d, e.name)]));
// Same cleaning for every file: drop styles, scripts other than JSON-LD, tags, and the travelmode URL parameter, then look at what a reader or a crawler sees.
const visible = (s) => s.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, ' ').replace(/travelmode=driving/g, ' ').replace(/\b\d+\.\d km walk\b/g, ' ').replace(/walking or by road/g, ' ').replace(/<[^>]+>/g, ' ');
const TRAVEL = /\b\d+(\.\d+)?\s?(?:-|to)?\s?(\d+\s?)?(?:min|mins|minutes?)\b|\bminutes?\b|\bdrive[sn]?\b|\bdriving\b|\bdrove\b|\bwalk(?:s|ed|ing|able)?\b|\bwalking distance\b|\bcommute time\b|\btravel time\b/i;
// The one exception (Shashi 8 Dec 2026, HS-081 option B): /pg-near-offices-kharadi carries the line "Minutes from Kharadi's IT offices". Only that line, only on that page, no figure.
const EXCEPT = 'pg-near-offices-kharadi.html';
const allowed = (rel, s) => (rel === EXCEPT ? s.replace(/&#39;/g, "'").replace(/Minutes from Kharadi's IT offices/g, ' ') : s);
let files = [];
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  files = walkDir(OUT).filter((f) => /\.(html|txt|json|xml)$/.test(f));
});

test('the build has pages, llms files and ai/*.json to check', () => {
  const rel = files.map((f) => path.relative(OUT, f));
  assert.ok(rel.filter((f) => f.endsWith('.html')).length >= 15);
  for (const f of ['llms.txt', 'llms-full.txt', 'ai/faq.json', 'ai/service.json', 'ai/summary.json']) assert.ok(rel.includes(f), f);
});

test('no built page, llms file, ai/*.json, sitemap or catalog carries a travel-time phrase', () => {
  for (const f of files) {
    const t = allowed(path.relative(OUT, f), visible(fs.readFileSync(f, 'utf8')));
    const m = t.match(new RegExp(`.{0,40}(${TRAVEL.source}).{0,40}`, 'i'));
    assert.ok(!m, `${path.relative(OUT, f)}: ${m && m[0].replace(/\s+/g, ' ')}`);
  }
});

test('the checker itself catches the phrases that were removed', () => {
  for (const s of ["6 minutes' drive", 'Gera Commerzone takes 6 minutes', '5 min', '10-15 mins', 'a short walk', 'By drive, ITPP'])
    assert.ok(TRAVEL.test(visible(`<p>${s}</p>`)), s);
  for (const s of ['1.8 km by road', 'min(78vw,320px)', 'Mini fridge']) assert.ok(!TRAVEL.test(visible(`<p>${s}</p>`)), s);
});

test('the exception is one line on one page: other wording there, and the line anywhere else, are still caught', () => {
  const ok = '<p>Minutes from Kharadi&#39;s IT offices</p>';
  assert.ok(!TRAVEL.test(allowed(EXCEPT, visible(ok))));
  assert.ok(TRAVEL.test(allowed('pg-in-kharadi.html', visible(ok))));
  for (const t of ['10 minutes from the PG', "about 10 minutes' drive", 'a short walk', "5 minutes from Kharadi's IT offices"]) assert.ok(TRAVEL.test(allowed(EXCEPT, visible(`<p>${t}</p>`))), t);
});

test('sources: no travel-time wording in the copy helpers, the commute card or the Business Profile draft', () => {
  const lm = fs.readFileSync('src/data/landmarks.js', 'utf8');
  assert.ok(!/\btake[s]? \d+ minutes|\bare \d+ minutes|\bis \d+ minutes|6 minutes|5 minutes|By drive,/.test(lm), 'landmarks.js still quotes a travel-time sentence');
  assert.ok(!/export const minutes\b/.test(lm), 'the minutes() helper is gone');
  const card = fs.readFileSync('src/components/CommuteCard.astro', 'utf8');
  assert.ok(!/\.min\b|\bmin\b[^-(]*<\/strong>|by drive/.test(card), 'CommuteCard has no minutes branch');
  const gbp = fs.readFileSync('src/data/drafts/goodluck-1/gbp-goodluck-structural-pass.js', 'utf8');
  const services = gbp.slice(gbp.indexOf('services: ['), gbp.indexOf('// 3. Hours'));
  assert.ok(!/\.min\b|\bmin\b|by drive|drive time|DRIVE_NOTE/i.test(services), 'the draft services carry no travel time');
});
