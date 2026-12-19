// The photo on a property page's first screen, one file set for the <img> and its preload. No entry: no photo there.
// Shashi's picks, 19 Dec 2026 (src/data/photo-library.json).
import { gallery } from './gallery.js';

const ids = { infinity: '02_room', goodluck: '06_room' };
export const firstPhoto = (property) => {
  const im = gallery[property].find((g) => g.id === ids[property]);
  if (!im) return null;
  const base = `/img/g/${property}/${im.id}`;
  return { im, src: `${base}-800.webp`, srcset: [400, 660, 800].map((w) => `${base}-${w}.webp ${w}w`).join(', '), sizes: im.h > im.w ? '(min-width: 600px) 260px, calc(100vw - 40px)' : 'calc(100vw - 40px)' };
};
