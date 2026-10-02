// Rewrites the asset block in public/_redirects from the files under public/img and public/fonts.
// Redirect rules beat static files on Cloudflare Pages, so every asset needs its own 200 line
// or the catch-all at the bottom sends it to the home page.
import fs from 'node:fs';
import path from 'node:path';

const file = 'public/_redirects';
const begin = '# BEGIN generated: files under public/img (rewritten by scripts/gen-redirects.mjs on every build)';
const end = '# END generated';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = ['public/img', 'public/fonts'].flatMap(walk).filter((f) => !path.basename(f).startsWith('.') && !/\s/.test(f)).map((f) => '/' + path.relative('public', f).split(path.sep).join('/')).sort();
const src = fs.readFileSync(file, 'utf8');
const i = src.indexOf(begin);
const j = src.indexOf(end);
if (i < 0 || j < i) throw new Error('markers missing in ' + file);
const block = [begin, ...files.map((f) => `${f} ${f} 200`), end].join('\n');
fs.writeFileSync(file, src.slice(0, i) + block + src.slice(j + end.length));
console.log(`gen-redirects: ${files.length} image lines`);
