// The four library photos that may be used only cropped (Shashi, 19 Dec 2026), and the AVIF files of the two new first photos.
// Crop only: no colour change, no retouching, no generative step, never larger than the source. New file names, because /img is cached for a week.
//   node scripts/crop-photos.mjs <assets/photos folder>
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const CROPS = [
  { id: 'INF-003', src: 'infinity/03_reception_dining.png', property: 'infinity', name: '15_reception', replaces: '03_common-area', box: { left: 0, top: 0, width: 1184, height: 780 } }, // date stamp off
  { id: 'INF-004', src: 'infinity/04_lounge_sofa.png', property: 'infinity', name: '16_lounge', replaces: '04_common-area', box: { left: 0, top: 230, width: 458, height: 634 } }, // water dispensers off
  { id: 'INF-005', src: 'infinity/05_common_dining.png', property: 'infinity', name: '17_dining', replaces: '05_common-area', box: { left: 470, top: 0, width: 714, height: 864 } }, // TV picture off
  { id: 'GL-004', src: 'goodluck/04_common_tv.png', property: 'goodluck', name: '15_common-area', replaces: '04_common-area', box: { left: 625, top: 0, width: 719, height: 768 } }, // TV off
];
const AVIF = [['infinity', 'infinity/02_single_ac_room.png', '02_room', [400, 660, 800, 1200]], ['goodluck', 'goodluck/06_two_bed.png', '06_room', [660]]];

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const sharp = createRequire(import.meta.url)('sharp');
  const lib = process.argv[2];
  if (!lib) throw new Error('give the photo library folder');
  for (const c of CROPS) {
    const cut = await sharp(`${lib}/${c.src}`).extract(c.box).png().toBuffer();
    for (const w of [400, 660, 800, 1200, 1600]) await sharp(cut).resize({ width: w, withoutEnlargement: true }).webp({ quality: 70, effort: 6 }).toFile(`public/img/g/${c.property}/${c.name}-${w}.webp`);
  }
  for (const [property, src, name, widths] of AVIF) for (const w of widths) {
    const to = `public/img/g/${property}/${name}-${w}.avif`, max = fs.statSync(to.replace('.avif', '.webp')).size; // the AVIF must be smaller than its WebP twin
    let q = 55, out;
    do { out = await sharp(`${lib}/${src}`).resize({ width: w, withoutEnlargement: true }).avif({ quality: q, effort: 6 }).toBuffer(); q -= 5; } while (out.length >= max && q > 20);
    fs.writeFileSync(to, out);
  }
  const sheet = process.argv[3]; // optional: a before-and-after picture of the crops, for Shashi
  if (sheet) {
    const cell = (i) => sharp(i).resize({ width: 560, height: 360, fit: 'contain', background: '#222' }).png().toBuffer();
    const layers = [];
    for (const [n, c] of CROPS.entries()) {
      const y = n * 410;
      const label = Buffer.from(`<svg width="1140" height="34"><text x="4" y="24" font-family="Helvetica" font-size="22" fill="#fff">${c.id}: original (left), cropped ${c.box.width}x${c.box.height} (right)</text></svg>`);
      layers.push({ input: label, left: 0, top: y }, { input: await cell(`${lib}/${c.src}`), left: 0, top: y + 34 }, { input: await cell(await sharp(`${lib}/${c.src}`).extract(c.box).png().toBuffer()), left: 580, top: y + 34 });
    }
    await sharp({ create: { width: 1140, height: CROPS.length * 410, channels: 3, background: '#111' } }).composite(layers).jpeg({ quality: 85 }).toFile(sheet);
  }
}
