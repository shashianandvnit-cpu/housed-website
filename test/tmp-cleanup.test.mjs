// P6-51 (30 Nov 2026): a test run leaves nothing in $TMPDIR, pass or fail.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, spawn } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const helper = new URL('./tmp.mjs', import.meta.url).href;
const make = (end) => `import { tmpDir } from '${helper}'; import fs from 'node:fs'; const d = tmpDir('housed-probe-'); fs.writeFileSync(d + '/f', 'x'); console.log(d); ${end}`;
const childOpts = (root) => ({ env: Object.assign({}, process['env'], { TMPDIR: root }), encoding: 'utf8' });

test('the folder is removed when the process ends well and when it throws', () => {
  for (const end of ['', "throw new Error('boom');"]) {
    const root = tmpDir('housed-probe-root-');
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', make(end)], childOpts(root));
    assert.equal(r.status === 0, end === '', r.stderr);
    assert.ok(r.stdout.trim(), 'the child made a folder');
    assert.deepEqual(fs.readdirSync(root), []);
  }
});

test('the folder is removed when the run is stopped with SIGTERM or SIGINT', async () => {
  for (const sig of ['SIGTERM', 'SIGINT']) {
    const root = tmpDir('housed-probe-root-');
    const c = spawn(process.execPath, ['--input-type=module', '-e', make('setInterval(() => {}, 1000);')], childOpts(root));
    await new Promise((res) => c.stdout.once('data', res));
    c.kill(sig);
    await new Promise((res) => c.once('exit', res));
    assert.deepEqual(fs.readdirSync(root), [], sig);
  }
});

test('every test makes its temp folder through tmpDir', () => {
  const here = path.dirname(new URL(import.meta.url).pathname);
  const bare = fs.readdirSync(here).filter((n) => n.endsWith('.mjs') && !['tmp.mjs', 'tmp-cleanup.test.mjs'].includes(n) && fs.readFileSync(path.join(here, n), 'utf8').includes('mkdtemp'));
  assert.deepEqual(bare, []);
});
