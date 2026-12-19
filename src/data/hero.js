// A PG's hero: the first photo of its gallery, with the same files, srcset and sizes the property page uses (AVIF where the gallery has it, WebP otherwise).
// The AC and landmark pages show it above the fold and preload it the same way the property page does, so one definition feeds the <picture> and the preload.
import { gallery } from './gallery.js';
import { HERO_SIZES } from './gallery-sizes.js';

const WIDTHS = [400, 660, 800, 1200];
// id: a page that already shows the first photo beside its H1 shows another one here (the exterior), so no photo appears twice.
export const hero = (property, id) => {
  const im = id ? gallery[property].find((g) => g.id === id) : gallery[property][0];
  const base = `/img/g/${property}/${im.id}`;
  const set = (ext) => WIDTHS.map((w) => `${base}-${w}.${ext} ${w}w`).join(', ');
  return { im, base, webp: set('webp'), avif: im.avif ? set('avif') : null, sizes: HERO_SIZES };
};
/** The <link rel="preload"> of the hero, as Base.astro takes it: AVIF with its type where the gallery has it, WebP otherwise. */
export const heroPreload = (property, id) => {
  const h = hero(property, id);
  return h.avif
    ? { href: `${h.base}-800.avif`, srcset: h.avif, sizes: h.sizes, type: 'image/avif' }
    : { href: `${h.base}-800.webp`, srcset: h.webp, sizes: h.sizes };
};
