// 29 Nov 2026 item l: /pg-in-viman-nagar is folded into /girls-pg-in-viman-nagar (Search Console, India, 3 months, read 29 Nov 12:13 IST: 0 clicks, 57 impressions,
// position 26.5, 16 of its 17 queries also rank on the girls page). One 301, the page leaves the sitemap, and nothing in the build links to it any more.
// Behaviour test: the real _redirects file served by Cloudflare's local Pages runtime (wrangler pages dev).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const PORT = 8795, TO = '/girls-pg-in-viman-nagar';
let srv;
const get = (p) => fetch(`http://127.0.0.1:${PORT}${p}`, { redirect: 'manual' });
before(async () => {
  assert.ok(fs.existsSync('dist/_redirects'), 'run npm run build first');
  fs.copyFileSync('public/_redirects', 'dist/_redirects');
  srv = spawn('npx', ['wrangler', 'pages', 'dev', 'dist', '--port', String(PORT), '--ip', '127.0.0.1'], { stdio: 'ignore', detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
  for (let i = 0; i < 60; i++) { try { await get('/robots.txt'); return; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  assert.fail('wrangler pages dev did not start');
});
after(() => { try { process.kill(-srv.pid); } catch {} spawnSync('pkill', ['-f', `pages dev dist --port ${PORT}`]); });

for (const from of ['/pg-in-viman-nagar', '/pg-in-viman-nagar/', '/pg-in-viman-nagar.html']) {
  test(`${from} is one 301 to ${TO}, which answers 200`, async () => {
    const r = await get(from);
    assert.equal(r.status, 301);
    const to = new URL(r.headers.get('location'), 'http://x').pathname;
    assert.equal(to, TO);
    assert.equal((await get(to)).status, 200);
  });
}

test('the sitemap lists 20 URLs and not /pg-in-viman-nagar', () => {
  const locs = [...fs.readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  assert.equal(locs.length, 20);
  assert.ok(!locs.includes('/pg-in-viman-nagar'));
  assert.ok(locs.includes(TO) && locs.includes('/working-women-pg-viman-nagar'));
});

test('no built page, llms file or JSON links to /pg-in-viman-nagar, and the page is not built', () => {
  assert.ok(!fs.existsSync('dist/pg-in-viman-nagar.html'));
  const files = fs.readdirSync('dist', { recursive: true }).filter((f) => /\.(html|txt|json|xml)$/.test(f) && path.basename(f) !== '_routes.json');
  assert.ok(files.length > 20);
  // "/pg-in-viman-nagar" as a whole path: not the end of "/girls-pg-in-viman-nagar", not the start of a longer slug.
  const hits = files.filter((f) => /\/pg-in-viman-nagar(?![a-z0-9-])/.test(fs.readFileSync(path.join('dist', f), 'utf8')));
  assert.deepEqual(hits, []);
});

test('/pg-near-business-parks-viman-nagar keeps its "PG in Viman Nagar for women" link, now to the girls page', () => {
  assert.match(fs.readFileSync('dist/pg-near-business-parks-viman-nagar.html', 'utf8'), /<a href="\/girls-pg-in-viman-nagar"[^>]*>PG in Viman Nagar for women<\/a>/);
});
