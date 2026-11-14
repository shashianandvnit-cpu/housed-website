// The one deploy command for www.housed.co.in (AI-59, 15 Nov 2026):  npm run deploy [-- --branch <name>] [-- --check]
//   1. npm run build                      (redirect and catalog generators, then astro build into dist/)
//   2. scripts/dist-guard.mjs on dist/    (every sitemap page has its canonical and no noindex; robots.txt does not block all; no noindex in _headers)
//   3. wrangler pages deploy dist         (only if 1 and 2 passed; production is --branch main, the default)
// A failed build or a failed guard stops the command with a non-zero exit BEFORE anything is uploaded. --check runs steps 1 and 2 and stops before the upload (exit 0 when clean).
// A preview deploy (--branch other than main, built with PREVIEW=1 so it is noindex on purpose) skips the guard and says so; a PREVIEW build can never go to main.
// Do not run `wrangler pages deploy` by hand: it skips the guard (see CLAUDE.md).
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { audit } from './dist-guard.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const value = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const branch = value('--branch', 'main');
const root = process.cwd();
const run = (cmd, a, opts = {}) => spawnSync(cmd, a, { stdio: 'inherit', cwd: root, ...opts });
const fail = (msg) => { console.error(`\ndeploy: STOPPED, nothing was uploaded: ${msg}`); process.exit(1); };

console.log('deploy: 1/3 build');
const build = run('npm', ['run', 'build']);
if (build.status !== 0) fail(`the build failed (exit ${build.status ?? build.signal})`);

const preview = process.env.PREVIEW === '1' && branch !== 'main';
if (preview) console.log(`deploy: 2/3 guard skipped: PREVIEW build for the preview branch "${branch}" (noindex on purpose)`);
else {
  console.log('deploy: 2/3 guard (scripts/dist-guard.mjs on dist/)');
  const problems = audit(path.resolve(root, 'dist'));
  if (problems.length) fail(`the guard found ${problems.length} problem(s):\n  - ${problems.join('\n  - ')}`);
  console.log('deploy: guard clean');
}
if (flag('--check')) { console.log('deploy: --check, stopping before the upload'); process.exit(0); }

const git = (...a) => spawnSync('git', ['-C', root, ...a], { encoding: 'utf8' }).stdout?.trim() ?? '';
const sha = git('rev-parse', 'HEAD'), subject = git('log', '-1', '--format=%s');
console.log(`deploy: 3/3 upload to Cloudflare Pages (housed-site, branch ${branch}${sha ? `, source ${sha.slice(0, 7)}` : ''})`);
const up = run('npx', ['wrangler', 'pages', 'deploy', 'dist', '--project-name', 'housed-site', '--branch', branch, ...(sha ? ['--commit-hash', sha, '--commit-message', subject.slice(0, 100)] : [])]);
process.exit(up.status ?? 1);
