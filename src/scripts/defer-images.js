(function () {
  // Below-the-fold photos and the commute map are written as <img src="(1 px placeholder)" data-src data-srcset>. They start loading only after the page's own
  // load event, so the first photo (the LCP element) has the connection to itself. width and height stay on each image, so nothing moves when they arrive.
  var imgs = document.querySelectorAll('img[data-src]');
  if (!imgs.length) return;
  // A photo that arrives after the page has loaded fades in (opacity only, see .fade in global.css); a cached one is shown at once. Without this script nothing is hidden.
  function fade(im) { if (!im.classList || !im.addEventListener) return; function show() { im.classList.add('in'); } im.classList.add('fade'); im.addEventListener('load', show); im.addEventListener('error', show); }
  function go() {
    var i, im, src, set;
    for (i = 0; i < imgs.length; i++) {
      im = imgs[i]; src = im.getAttribute('data-src');
      if (!src) continue;
      set = im.getAttribute('data-srcset');
      fade(im);
      if (set) im.setAttribute('srcset', set);
      im.setAttribute('src', src);
      im.removeAttribute('data-src'); im.removeAttribute('data-srcset');
    }
  }
  function later() { setTimeout(go, 0); }
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
})();
