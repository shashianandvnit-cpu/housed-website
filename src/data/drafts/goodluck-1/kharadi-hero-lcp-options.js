// DRAFT for the operator's decision (branch goodluck-1, 8 Oct 2026). DATA ONLY: nothing imports this file and nothing on the site or in Cloudflare is changed. The measurements below were taken
// on the LIVE /pg-in-kharadi page (baseline) and on a local mirror of it (options), one phone profile, one throttle, 7 interleaved runs per option, median of the LCP in ms.
export const kharadiHeroLcp = {
  page: '/pg-in-kharadi',
  measured: '2026-10-08',
  profile: 'Moto G Power-like phone (412x823 at 1.75), Chrome 154, CDP throttle 1.6 Mbps down / 150 ms RTT / 4x CPU, cache disabled',
  liveBaseline: { lcpMedianMs: 1480, runs: 7, note: 'the seven runs read 1,388 / 1,464 / 1,480 / 1,480 / 1,688 / 1,824 / 4,028 ms (the 4,028 is machine noise), two further timeline runs 1,488 and 1,500. The LCP element is the first room photo, /img/g/infinity/01_room-800.webp (40.9 KB).' },
  // Why the hero is slow: it is requested at about 330 ms and finishes at about 1,480 ms, a download that alone would take about 350 ms at this speed. From about 500 ms the page also fetches
  // below-the-fold images that Chrome treats as near the viewport on a slow link: 07_room-800 (56.7 KB), 03_room-800 (51.6 KB), 07_room-400 (17.8 KB), 03_room-400 (14.8 KB) and the
  // commute map (129 KB), plus two preloaded fonts (34.5 KB). They share the same link, so the hero gets a fraction of it. Fewer bytes ahead of the hero, not a faster server, is what moves LCP.
  contention: { heroRequestMs: 330, heroEndMs: 1480, competingKB: { rooms: 141, map: 129, fonts: 34.5 } },
  mirrorBaselineMs: 1252,
  mirrorNote: 'the mirror has no CDN round trip, so its baseline (1,252 ms; hero requested at 180 ms) is lower than the live 1,480 ms; savings are differences within the mirror and should carry over to the live page, but they are not live measurements.',
  options: [
    { id: 'A', name: 'Hold the five below-the-fold images (4 room photos and the map) until after the page has loaded', lcpMs: 744, savedMs: 508, effort: 'small: swap src/srcset for data-src/data-srcset on those five and load them from a 6-line script on `load`, or on scroll with an IntersectionObserver',
      risks: 'the images are no longer plain src in the HTML (Google Images and no-JS visitors see no photo until the script runs; keep a <noscript> img); a visible pop-in on a fast scroll right after load' },
    { id: 'B', name: 'Hold only the four room photos', lcpMs: 892, savedMs: 360, effort: 'same script, four images', risks: 'as A; the map still loads at 500 ms' },
    { id: 'C', name: 'Hero (and nothing else) as AVIF, quality 50, re-encoded from the 1600 px source: 26.7 KB instead of 40.9 KB', lcpMs: 896, savedMs: 356, effort: 'medium: a <picture> with an AVIF source and the WebP as fallback for the hero, a new set of variants, a preload with type="image/avif"',
      risks: 'AVIF at q50 is not visually checked against WebP q70 here (look at it before shipping); one more file format to produce for 20 photos if applied everywhere' },
    { id: 'A+C', name: 'A and C together', lcpMs: 684, savedMs: 568, effort: 'both of the above', risks: 'both of the above' },
    { id: 'D', name: 'Hold the map only', lcpMs: 1196, savedMs: 56, effort: 'small', risks: 'little gain on its own: most of the contention is the room photos' },
    { id: 'E', name: 'Smaller map file (PNG to JPEG q70, about 129 KB to about 72 KB)', lcpMs: 1276, savedMs: -24, effort: 'a format change in the map Function', risks: 'no LCP gain: the map is not what slows the hero once the rooms are held back. Worth doing for page weight, not for LCP' },
    { id: 'F', name: 'content-visibility:auto on the sections below the hero (no JavaScript)', lcpMs: 1264, savedMs: -8, effort: 'one CSS rule', risks: 'no effect: the lazy images are still fetched. Tested and rejected' },
  ],
  notTested: [
    'Early Hints: a `Link: </img/g/infinity/01_room-800.webp>; rel=preload; as=image` header in public/_headers for this page, so Cloudflare sends a 103 while the HTML is built. It cannot be reproduced on the mirror; the HTML is 18.5 KB compressed and already preloads the hero from the document head, so the expected gain is the HTML download time, about 90 to 150 ms at this speed, unmeasured.',
    'Removing the two font preloads: tried through a request rewrite in the browser, which skewed the first-byte time, so the run is not valid and is not reported. Fonts are 34.5 KB and complete before the hero finishes, so the gain would be small and CLS risk real.',
    'Lighthouse scores: the redesign report records Kharadi mobile at 95 to 99 with LCP about 2.1 s in Lighthouse simulated throttling; these figures are real throttling and are not comparable to those.',
  ],
  recommendation: 'A (or B) first: it is the largest saving per line of change and needs no new image format. C afterwards if a further 350 ms matters; check the AVIF by eye first.',
};
