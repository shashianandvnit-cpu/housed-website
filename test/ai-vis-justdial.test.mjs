// Justdial's malformed link (21 Nov 2026): Justdial lists /premium-pg-pune&opi=79508299 (an "&opi=" typed where a "?" belongs). It returned 404. The page it meant is
// /premium-pg-pune, which is itself a 301 to /, so the new rule goes straight to / (no chain). Behaviour test: the real _redirects file served by Cloudflare's local Pages runtime (wrangler pages dev).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

const PORT = 8791;
let srv;
const get = async (p) => { const r = await fetch(`http://127.0.0.1:${PORT}${p}`, { redirect: 'manual' }); return { status: r.status, location: r.headers.get('location') }; };
before(async () => {
  assert.ok(fs.existsSync('dist/_redirects'), 'run npm run build first');
  fs.copyFileSync('public/_redirects', 'dist/_redirects'); // the build copies it; keep the dist copy equal to the source under test
  srv = spawn('npx', ['wrangler', 'pages', 'dev', 'dist', '--port', String(PORT), '--ip', '127.0.0.1'], { stdio: 'ignore', detached: true });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORT}/robots.txt`); return; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  assert.fail('wrangler pages dev did not start');
});
after(() => { try { process.kill(-srv.pid); } catch {} spawnSync('pkill', ['-f', `pages dev dist --port ${PORT}`]); });

test('/premium-pg-pune&opi=79508299 answers 301 with Location /', async () => {
  const r = await get('/premium-pg-pune&opi=79508299');
  assert.equal(r.status, 301);
  assert.match(new URL(r.location, 'http://x').pathname, /^\/$/);
});

test('the intended page /premium-pg-pune still answers 301 to /', async () => {
  const r = await get('/premium-pg-pune');
  assert.equal(r.status, 301);
  assert.equal(new URL(r.location, 'http://x').pathname, '/');
});

test('the rule is one hop (no 301 chain) and the other live pages are untouched', async () => {
  const r = await get('/premium-pg-pune&opi=79508299');
  assert.equal(new URL(r.location, 'http://x').pathname, '/');
  assert.equal((await get('/pg-in-kharadi')).status, 200);
  assert.equal((await get('/premium-pg-kharadi')).status, 301);
});
