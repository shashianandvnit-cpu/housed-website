// scripts/gen-map-images.mjs --only <property> (18 Dec 2026): fetch one property's map, so one change costs one Static Maps call, not two.
// --from points at a local stub server that counts requests: nothing here can reach Google or the live Function.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const sharp = createRequire(import.meta.url)('sharp');
const PNG = await sharp({ create: { width: 1200, height: 600, channels: 3, background: '#888' } }).png().toBuffer();

// Runs the script against the stub; returns the request paths the stub saw, and the script's exit code and stderr.
const run = async (...a) => {
  const hits = [];
  const srv = http.createServer((req, res) => { hits.push(req.url.split('?')[0]); res.writeHead(200, { 'content-type': 'image/png' }); res.end(PNG); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const child = spawn('node', ['scripts/gen-map-images.mjs', '--dry-run', '--from', `http://127.0.0.1:${srv.address().port}`, ...a]);
  let err = '';
  child.stderr.on('data', (d) => { err += d; });
  child.stdout.resume();
  const status = await new Promise((r) => child.on('close', r));
  srv.close();
  return { hits, status, err };
};

for (const bad of [['--only'], ['--only', ''], ['--only='], ['--only=nowhere'], ['--only', 'nowhere'], ['--only', '--dry-run']]) {
  test(`${JSON.stringify(bad)}: the script throws and makes no request`, async () => {
    const r = await run(...bad);
    assert.notEqual(r.status, 0);
    assert.match(r.err, /--only needs one of: infinity, goodluck/);
    assert.deepEqual(r.hits, []);
  });
}

for (const good of [['--only', 'infinity'], ['--only=infinity']]) {
  test(`${JSON.stringify(good)}: exactly one request, for the Infinity map`, async () => {
    const r = await run(...good);
    assert.equal(r.status, 0, r.err);
    assert.deepEqual(r.hits, ['/map/infinity.png']);
  });
}

test('no --only: both maps are fetched, as before', async () => {
  const r = await run();
  assert.equal(r.status, 0, r.err);
  assert.deepEqual(r.hits, ['/map/infinity.png', '/map/goodluck.png']);
});
