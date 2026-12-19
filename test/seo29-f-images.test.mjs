// SEO audit fixes, item f (29 Nov 2026): four photos re-encoded for a smaller transfer. Same names, same pixel size; each is smaller than the file at 968efad.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import sharp from 'sharp';

for (const [f, was, w, h] of [['goodluck/01_exterior-800.avif', 65803, 800, 800], ['infinity/01_exterior-800.avif', 49584, 800, 584], ['infinity/02_room-800.webp', 26090, 800, 1096], ['infinity/15_reception-800.webp', 41280, 800, 527]]) { // 19 Dec 2026: the reception shot is now cropped under a new name
  test(`/img/g/${f}: smaller than ${was} bytes, still ${w}x${h}`, async () => {
    const file = `public/img/g/${f}`;
    assert.ok(fs.statSync(file).size < was, `${fs.statSync(file).size} bytes`);
    const m = await sharp(file).metadata();
    assert.deepEqual([m.width, m.height, m.format], [w, h, f.endsWith('avif') ? 'heif' : 'webp']);
    assert.equal(m.exif, undefined, 'no metadata added');
  });
}
