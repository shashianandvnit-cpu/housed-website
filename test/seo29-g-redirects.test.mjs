// 29 Nov 2026 audit item g: the trailing-slash and .html forms of /rules and /terms answered 308; they are 301 like the other pages'.
// Behaviour test: the real _redirects file served by Cloudflare's local Pages runtime (wrangler pages dev).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

const PORT = 8793;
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

for (const [from, to] of [['/rules/', '/rules'], ['/rules.html', '/rules'], ['/terms/', '/terms'], ['/terms.html', '/terms']]) {
  test(`${from} answers 301 to ${to}, and ${to} answers 200`, async () => {
    const r = await get(from);
    assert.equal(r.status, 301);
    assert.equal(new URL(r.headers.get('location'), 'http://x').pathname, to);
    assert.equal((await get(to)).status, 200);
  });
}
