// HS-022 B (19 Nov 2026): a footer map embed from our own Business Profile and footer links for our social profiles, both driven from data files that stay empty until the
// Housed Marketing chat sends the embed code and the profile list. Empty means nothing is printed. A page of one PG shows nothing of the other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { mapSrc, footerMaps, footerSocials } from '../src/data/footer-extras.js';
import { mapEmbeds } from '../src/data/map-embeds.js';
import { socialProfiles } from '../src/data/social-profiles.js';

const ok = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3783.0!2d73.94!3d18.56';
const iframe = `<iframe src="${ok}" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;

test('mapSrc takes the embed URL or the pasted iframe code, and only a Google Maps embed over https', () => {
  assert.equal(mapSrc(ok), ok); assert.equal(mapSrc(iframe), ok); assert.equal(mapSrc(`  ${ok}  `), ok);
  for (const bad of ['', undefined, null, 'http://www.google.com/maps/embed?pb=1', 'https://evil.example/maps/embed?pb=1', 'https://www.google.com/maps?q=x', 'javascript:alert(1)', '<iframe src="https://evil.example/x"></iframe>', 'https://www.google.com.evil.example/maps/embed?pb=1']) assert.equal(mapSrc(bad), '', String(bad));
});
test('footerMaps: nothing while the data is empty; a one-PG page gets only its own map; a shared page gets both', () => {
  assert.deepEqual(footerMaps({ infinity: '', goodluck: '' }, {}), []);
  const both = { infinity: ok, goodluck: ok.replace('3d18.56', '3d18.57') };
  assert.deepEqual(footerMaps(both, { infinityOnly: true }).map((m) => m.key), ['infinity']);
  assert.deepEqual(footerMaps(both, { goodluckOnly: true }).map((m) => m.key), ['goodluck']);
  assert.deepEqual(footerMaps(both, {}).map((m) => m.key), ['infinity', 'goodluck']);
  assert.deepEqual(footerMaps({ infinity: 'http://bad', goodluck: ok }, {}).map((m) => m.key), ['goodluck'], 'an invalid value is dropped, not printed');
  for (const m of footerMaps(both, {})) { assert.match(m.title, /^Map of /); assert.equal(m.src.startsWith('https://www.google.com/maps/embed?'), true); }
});
test('footerSocials: https links with a label only; a link tied to one PG shows only on that PG\'s pages', () => {
  const list = [{ label: 'Instagram', url: 'https://www.instagram.com/housed_coliving/' }, { label: 'Goodluck on Facebook', url: 'https://www.facebook.com/x', property: 'goodluck' }, { label: 'Bad', url: 'http://insecure.example/x' }, { label: '', url: 'https://ok.example/' }, { label: 'JS', url: 'javascript:1' }];
  assert.deepEqual(footerSocials(list, {}).map((s) => s.label), ['Instagram', 'Goodluck on Facebook']);
  assert.deepEqual(footerSocials(list, { infinityOnly: true }).map((s) => s.label), ['Instagram']);
  assert.deepEqual(footerSocials(list, { goodluckOnly: true }).map((s) => s.label), ['Instagram', 'Goodluck on Facebook']);
  assert.deepEqual(footerSocials([], {}), []); assert.deepEqual(footerSocials(undefined, {}), []);
});
test('the data files exist and are empty today (the chat fills them): map embeds empty, social profiles an empty list', () => {
  assert.deepEqual(Object.keys(mapEmbeds).sort(), ['goodluck', 'infinity']);
  assert.ok(Object.values(mapEmbeds).every((v) => v === '' || mapSrc(v)), 'whatever is filled is a valid Google Maps embed');
  assert.ok(Array.isArray(socialProfiles));
  assert.equal(footerSocials(socialProfiles, {}).length, socialProfiles.length, 'every filled entry is valid');
});
test('built pages: the footer carries an iframe or a social link only if its data file has one', () => {
  const OUT = path.resolve('dist');
  const mapsOn = Object.values(mapEmbeds).some((v) => mapSrc(v)), socialsOn = footerSocials(socialProfiles, {}).length > 0;
  for (const f of fs.readdirSync(OUT).filter((x) => x.endsWith('.html'))) {
    const h = fs.readFileSync(path.join(OUT, f), 'utf8');
    if (!mapsOn) assert.ok(!/<iframe/i.test(h), `${f}: no iframe while the map data is empty`);
    if (!socialsOn) assert.ok(!/class="[^"]*\bfoot-social\b/.test(h), `${f}: no social links while the list is empty`);
  }
});
test('a one-PG page never carries the other PG\'s map', () => {
  const OUT = path.resolve('dist'); const gl = mapSrc(mapEmbeds.goodluck), inf = mapSrc(mapEmbeds.infinity);
  const body = (f) => fs.readFileSync(path.join(OUT, f), 'utf8');
  if (gl) for (const f of ['pg-in-kharadi.html', 'ac-pg-in-kharadi.html']) assert.ok(!body(f).includes(gl), f);
  if (inf) for (const f of ['girls-pg-in-viman-nagar.html', 'working-women-pg-viman-nagar.html']) assert.ok(!body(f).includes(inf), f);
});
