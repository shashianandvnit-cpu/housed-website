(function () {
  // The rating and the review counts count up once, the first time they are on screen (0.7 s, ease-out). The text is always the real figure: the markup holds it,
  // the script only plays it forward from zero and then writes the original text back. No script, no motion, or reduced motion: the figure just sits there.
  var els = document.querySelectorAll('[data-count]');
  if (!els.length || !window.requestAnimationFrame || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  function play(el) {
    var txt = el.textContent, to = parseFloat(txt), dec = (/\.(\d+)/.exec(txt) || [0, ''])[1].length, suf = txt.replace(/[\d.,\s]/g, ''), t0 = null;
    if (!(to > 0)) return;
    el.style.minWidth = el.offsetWidth + 'px';
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - p, 3);
      el.textContent = p < 1 ? (to * e).toFixed(dec) + suf : txt;
      if (p < 1) requestAnimationFrame(step); else el.style.minWidth = '';
    }
    requestAnimationFrame(step);
  }
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); play(x.target); } });
  }, { threshold: 0.6 });
  for (var i = 0; i < els.length; i++) io.observe(els[i]);
})();
