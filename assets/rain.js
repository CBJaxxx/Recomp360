// Small dark Recomp360 logos (assets/logo-rain.png, from the favicon) raining behind the page.
// Every style is set here so the effect never depends on a cached site.css.
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.getElementById('logo-rain')) return;
  var style = document.createElement('style');
  style.textContent =
    '#logo-rain{position:fixed;top:0;left:0;width:100%;height:100%;z-index:-1;overflow:hidden;pointer-events:none}' +
    '#logo-rain img{position:absolute;top:-80px;display:block;filter:brightness(.35) saturate(.8);' +
    'animation-name:logo-rain-fall;animation-timing-function:linear;animation-iteration-count:infinite;will-change:transform}' +
    '@keyframes logo-rain-fall{from{transform:translateY(-80px) rotate(0deg)}to{transform:translateY(calc(100vh + 160px)) rotate(240deg)}}';
  document.head.appendChild(style);
  var layer = document.createElement('div');
  layer.id = 'logo-rain';
  layer.setAttribute('aria-hidden', 'true');
  var count = Math.round(Math.min(34, Math.max(12, window.innerWidth / 55)));
  for (var i = 0; i < count; i++) {
    var img = document.createElement('img');
    var size = 18 + Math.random() * 26;
    var dur = 14 + Math.random() * 22;
    img.src = 'assets/logo-rain.png';
    img.alt = '';
    img.style.left = (Math.random() * 100) + '%';
    img.style.width = img.style.height = size + 'px';
    img.style.opacity = (0.35 + Math.random() * 0.35).toFixed(2);
    img.style.animationDuration = dur + 's';
    img.style.animationDelay = (-Math.random() * dur) + 's';
    layer.appendChild(img);
  }
  document.body.insertBefore(layer, document.body.firstChild);
})();
