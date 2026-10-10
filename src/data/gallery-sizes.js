// `sizes` of the first (hero) gallery photo, shared by the <img>/<source> and the preload so the two always agree. On desktop the photo spans two of the four
// grid columns (about 45vw); on a phone it fills the content width, the viewport less the 20 px gutter on each side, so a roughly 370 px slot (a 412 px phone)
// asks for the file that fits 370 px, not 412.
export const HERO_SIZES = '(min-width: 1024px) 45vw, calc(100vw - 40px)';
