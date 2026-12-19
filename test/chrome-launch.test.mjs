// Every scripted Chrome launch uses the mock keychain: without it Chrome for Testing asks macOS for "Chromium Safe Storage" on each launch (19 Dec 2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { launchArgs } from '../scripts/chrome-launch.mjs';
import { runLighthouse } from '../scripts/speed-check.mjs';
import { browser } from './browser.mjs';
import { tmpDir } from './tmp.mjs';

const MOCK = ['--use-mock-keychain', '--password-store=basic'];

/** A stand-in program that records its arguments, prints `out` and exits. */
function fake(out = '') {
  const dir = tmpDir('housed-fake-'), bin = path.join(dir, 'bin'), log = path.join(dir, 'args');
  fs.writeFileSync(bin, `#!/bin/sh\nprintf '%s\\n' "$@" > '${log}'\necho '${out}'\n`, { mode: 0o755 });
  return { bin, args: () => fs.readFileSync(log, 'utf8').trim().split('\n') };
}

test('launchArgs: headless, the mock keychain, then the extras', () => {
  assert.deepEqual(launchArgs('--no-sandbox'), ['--headless=new', ...MOCK, '--no-sandbox']);
});

test('the layout-test browser launches Chrome with the mock keychain', async () => {
  const chrome = fake(), before = process.env.CHROME_PATH;
  process.env.CHROME_PATH = chrome.bin;
  try { await assert.rejects(browser(), /chrome exited/); } finally {
    if (before === undefined) delete process.env.CHROME_PATH; else process.env.CHROME_PATH = before;
  }
  for (const flag of MOCK) assert.ok(chrome.args().includes(flag), flag);
});

test('the speed check gives Lighthouse the mock keychain in its chrome flags', () => {
  const lh = fake('{}');
  runLighthouse('https://example.test/', { bin: lh.bin, chrome: '/unused' });
  const flags = lh.args().find((a) => a.startsWith('--chrome-flags='));
  for (const flag of [...MOCK, '--headless=new', '--no-sandbox']) assert.ok(flags.includes(flag), flag);
});
