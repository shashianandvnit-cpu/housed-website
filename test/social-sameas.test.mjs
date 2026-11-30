// Social profiles (Shashi 20 Nov 2026): the six Housed accounts are in the footer (data file social-profiles.js) and in the Organization sameAs (site.js, read by Base.astro).
// The profile.php?id= Facebook link is the same page as facebook.com/housedpg (it redirects there, checked 20 Nov), so only the one link stays.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { socialProfiles } from '../src/data/social-profiles.js';
import { sameAs } from '../src/data/site.js';
import { tmpDir } from './tmp.mjs';

const SIX = [
  ['LinkedIn', 'https://www.linkedin.com/company/housed-pg-pune'],
  ['YouTube', 'https://www.youtube.com/channel/UCOWM6x9LhlQO088gePrrSNA'],
  ['Pinterest', 'https://www.pinterest.com/housedpg'],
  ['X', 'https://x.com/Housed_Coliv'],
  ['Facebook', 'https://www.facebook.com/housedpg'],
  ['Instagram', 'https://www.instagram.com/housed_coliving/'],
];
const OUT = tmpDir('housed-social-');
let pages = [];
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  pages = fs.readdirSync(OUT).filter((f) => f.endsWith('.html')).map((f) => [f, fs.readFileSync(path.join(OUT, f), 'utf8')]);
});

test('social-profiles.js holds the six accounts, https, one label each, no property tag', () => {
  assert.deepEqual(socialProfiles.map((s) => [s.label, s.url]), SIX);
  assert.ok(socialProfiles.every((s) => !s.property));
});
test('sameAs carries all six, once each, https only; the profile.php duplicate is gone; the Google, app links stay', () => {
  for (const [, u] of SIX) assert.equal(sameAs.filter((x) => x === u).length, 1, u);
  assert.ok(!sameAs.some((u) => /profile\.php/.test(u)));
  assert.ok(sameAs.every((u) => /^https:\/\//.test(u)) && new Set(sameAs).size === sameAs.length);
  for (const u of ['https://www.google.com/maps/place/Housed+Infinity+PG+-+Kharadi+Branch/@18.5655977,73.945164,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2c345f8a20873:0xfb8985a584ac7c59!8m2!3d18.5655977!4d73.945164', 'https://www.google.com/maps/place/Goodluck+Girls+PG+-+Viman+Nagar+Branch/@18.568389,73.9097348,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2c15074484a9f:0x4cc0bcc0303bee4f!8m2!3d18.568389!4d73.9097348', 'https://apps.apple.com/in/app/housed/id6702028353']) assert.ok(sameAs.includes(u), u);
});
test('every built page prints the six footer links, and the Organization JSON-LD lists them in sameAs', () => {
  assert.ok(pages.length >= 15);
  const orgPages = [];
  for (const [f, h] of pages) {
    if (f === '404.html') continue;
    const foot = h.match(/<div class="foot-social">[\s\S]*?<\/div>/)?.[0];
    assert.ok(foot, `${f}: footer social block`);
    for (const [label, u] of SIX) assert.ok(foot.includes(`href="${u}"`) && foot.includes(`>${label}</a>`), `${f}: ${label}`);
    const org = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => { const j = JSON.parse(m[1]); return j['@graph'] ?? [j]; }).find((n) => n['@type'] === 'Organization' || [].concat(n['@type']).includes('Organization'));
    if (!org) continue; // property pages carry their own LodgingBusiness and no Organization (SEO W1, 26 Oct 2026); not changed here
    orgPages.push(f);
    for (const [, u] of SIX) assert.ok(org.sameAs.includes(u), `${f}: sameAs ${u}`);
    assert.ok(!org.sameAs.some((u) => /profile\.php/.test(u)), f);
  }
  assert.ok(orgPages.includes('index.html'), 'the home page carries the Organization with the six links');
});
test('the footer links are rel="me noopener" and no social URL is http', () => {
  for (const [f, h] of pages) assert.ok(f === '404.html' || !/<div class="foot-social">/.test(h) || /rel="me noopener"/.test(h), f);
  for (const [f, h] of pages) assert.ok(!/href="http:\/\/(www\.)?(facebook|instagram|linkedin|youtube|pinterest|x)\./.test(h), f);
});
