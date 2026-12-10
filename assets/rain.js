// Tiny dark Recomp360 logos (assets/logo-rain-dark.png, the favicon logo pre-darkened) raining behind
// the page in three depth layers: far ones are smaller, dimmer and slower and move less when the
// page scrolls (parallax). Every style is set here so a cached site.css can't break the effect.
//
// Each layer holds the same pattern twice, one screen apart, and every logo falls exactly one
// screen per cycle, so the pattern repeats every screen height: the scroll offset can wrap
// (modulo the screen height) without a visible jump.
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.getElementById('logo-rain')) return;

  var LAYERS = [
    // per 1000px of width: count; size range px; fall time range s; opacity range; scroll factor
    { count: 60, size: [4, 7], dur: [65, 100], op: [0.3, 0.5], k: 0.25 },
    { count: 34, size: [7, 11], dur: [40, 60], op: [0.45, 0.65], k: 0.55 },
    { count: 16, size: [11, 16], dur: [24, 36], op: [0.6, 0.8], k: 0.9 }
  ];

  var root = document.createElement('div');
  root.id = 'logo-rain';
  root.setAttribute('aria-hidden', 'true');
  root.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:-1;overflow:hidden;pointer-events:none';
  var style = document.createElement('style');
  document.head.appendChild(style);
  document.body.insertBefore(root, document.body.firstChild);

  var height = 0, layers = [];

  function rand(r) { return r[0] + Math.random() * (r[1] - r[0]); }

  function build() {
    height = Math.max(window.innerHeight, 300);
    var width = window.innerWidth;
    style.textContent =
      '#logo-rain .lr-layer{position:absolute;left:0;top:0;width:100%;height:' + (2 * height) + 'px;will-change:transform}' +
      '#logo-rain img{position:absolute;display:block;animation:lr-fall linear infinite;will-change:transform}' +
      '@keyframes lr-fall{from{transform:translateY(0) rotate(0deg)}to{transform:translateY(' + height + 'px) rotate(200deg)}}';
    root.textContent = '';
    layers = [];
    LAYERS.forEach(function (spec) {
      var layer = document.createElement('div');
      layer.className = 'lr-layer';
      var n = Math.round(spec.count * Math.max(width, 480) / 1000);
      for (var i = 0; i < n; i++) {
        var size = rand(spec.size), dur = rand(spec.dur);
        var left = Math.random() * 100, op = rand(spec.op).toFixed(2), delay = -Math.random() * dur;
        for (var copy = 0; copy < 2; copy++) {
          var img = document.createElement('img');
          img.src = 'assets/logo-rain-dark.png';
          img.alt = '';
          img.style.cssText = 'left:' + left + '%;top:' + (copy * height - size) + 'px;width:' + size + 'px;height:' +
            size + 'px;opacity:' + op + ';animation-duration:' + dur + 's;animation-delay:' + delay + 's';
          layer.appendChild(img);
        }
      }
      root.appendChild(layer);
      layers.push({ el: layer, k: spec.k });
    });
    scroll();
  }

  var pending = false;
  function scroll() {
    pending = false;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    for (var i = 0; i < layers.length; i++) {
      var offset = (y * layers[i].k) % height;
      layers[i].el.style.transform = 'translate3d(0,' + (-offset).toFixed(1) + 'px,0)';
    }
  }
  window.addEventListener('scroll', function () {
    if (!pending) { pending = true; window.requestAnimationFrame(scroll); }
  }, { passive: true });

  var resizeTimer = 0, builtWidth = window.innerWidth, builtHeight = window.innerHeight;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      // Mobile browsers resize the height slightly as their toolbars hide: rebuild only on real changes.
      if (Math.abs(window.innerWidth - builtWidth) < 40 && Math.abs(window.innerHeight - builtHeight) < 120) return;
      builtWidth = window.innerWidth; builtHeight = window.innerHeight;
      build();
    }, 250);
  });

  build();
})();
