// Shared by the design29-NN tests: one build of the site per test file, into a temp dir.
import { before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

export const OUT = tmpDir('housed-da29-');
export const page = (slug) => fs.readFileSync(path.join(OUT, `${slug}.html`), 'utf8');
/** All CSS of a built page: linked files and inline <style> blocks, in page order. */
export const css = (slug) => [...page(slug).matchAll(/<link rel="stylesheet" href="([^"]+)"|<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => (m[1] ? fs.readFileSync(path.join(OUT, m[1]), 'utf8') : m[2])).join('\n');
export const PROPERTY = ['pg-in-kharadi', 'girls-pg-in-viman-nagar'];

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
