// HS-022 item 2 (19 Nov 2026): two old URLs that Brave still lists returned 404; each now 301s to the closest live page. The third (/property-details-healing-homes) already 301s to the home page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rules = fs.readFileSync('public/_redirects', 'utf8').split('\n').map((l) => l.trim().split(/\s+/)).filter((p) => p.length === 3 && !p[0].startsWith('#'));
const target = (from) => rules.find((r) => r[0] === from);

test('the two 404 URLs 301 to a live page, with and without the trailing slash', () => {
  for (const [from, to] of [['/best-places-to-do-winter-shopping-in-pune', '/pg-guide-kharadi-viman-nagar'], ['/do-you-get-privacy-in-hostel', '/single-room-pg-in-kharadi']]) {
    assert.deepEqual(target(from)?.slice(1), [to, '301'], from); assert.deepEqual(target(from + '/')?.slice(1), [to, '301'], from + '/');
    assert.ok(fs.existsSync(path.join('dist', to.slice(1) + '.html')), `${to} is a built page`);
  }
});
test('the old healing-homes URL still 301s to the home page', () => { assert.deepEqual(target('/property-details-healing-homes')?.slice(1), ['/', '301']); });
test('no redirect loops and no redirect sits above a live 200 route for the same path', () => {
  const live = new Set(rules.filter((r) => r[2] === '200').map((r) => r[0]));
  for (const r of rules.filter((x) => x[2] === '301')) { assert.ok(!live.has(r[0]), `${r[0]} is both 200 and 301`); assert.notEqual(r[0], r[1]); }
});
