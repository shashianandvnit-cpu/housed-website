// A 660 px gallery size (design audit 29 Nov 2026, item 10): a phone slot of about 370 CSS px at 1.75 pixels per pixel needs about 650, and was sent the 800 px file.
// Resize only, from the published 1200 px file of each approved photo: no crop, colour change or sharpening. WebP quality 70 and AVIF 50 as the other sizes use,
// stepped down until the file is smaller than its 800 px twin. Writes new names only and never overwrites (/img is cached for 7 days).
//   node scripts/gen-image-660.mjs
import fs from 'node:fs';
import sharp from 'sharp';
import { gallery } from '../src/data/gallery.js';

let made = 0;
for (const [prop, items] of Object.entries(gallery)) {
  for (const im of items) {
    for (const [ext, start] of im.avif ? [['webp', 70], ['avif', 50]] : [['webp', 70]]) {
      const base = `public/img/g/${prop}/${im.id}`, out = `${base}-660.${ext}`;
      if (fs.existsSync(out)) continue;
      const limit = fs.statSync(`${base}-800.${ext}`).size;
      let q = start, buf;
      for (;;) {
        buf = await sharp(`${base}-1200.${ext}`).resize({ width: 660 })[ext]({ quality: q, effort: ext === 'webp' ? 6 : 4 }).toBuffer();
        if (buf.length < limit || q <= 30) break;
        q -= 5;
      }
      if (buf.length >= limit) throw new Error(`${out}: still not smaller than the 800 px file at quality ${q}`);
      fs.writeFileSync(out, buf, { flag: 'wx' });
      console.log(out, `q${q}`, buf.length, '<', limit);
      made++;
    }
  }
}
console.log(made, 'files written');
