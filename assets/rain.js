// Dark Recomp360 logos (the orb) falling slowly behind the page.
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var logo = '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<defs><radialGradient id="o" cx="35%" cy="30%" r="75%">' +
    '<stop offset="0" stop-color="#3d6b2a"/><stop offset=".35" stop-color="#1f4a12"/>' +
    '<stop offset="1" stop-color="#0a1f08"/></radialGradient></defs>' +
    '<circle cx="20" cy="20" r="17" fill="url(#o)"/>' +
    '<circle cx="20" cy="20" r="17" fill="none" stroke="#2d5a1c" stroke-width="1.5"/>' +
    '<path d="M11 21a9 9 0 0 1 18 0" fill="none" stroke="#4f8a35" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>' +
    '</svg>';
  var layer = document.createElement('div');
  layer.className = 'logo-rain';
  var count = Math.round(Math.min(36, Math.max(14, window.innerWidth / 50)));
  for (var i = 0; i < count; i++) {
    var d = document.createElement('div');
    var size = 16 + Math.random() * 26;
    var dur = 14 + Math.random() * 22;
    d.className = 'drop';
    d.innerHTML = logo;
    d.style.left = (Math.random() * 100) + 'vw';
    d.style.width = d.style.height = size + 'px';
    d.style.opacity = (0.25 + Math.random() * 0.35).toFixed(2);
    d.style.animationDuration = dur + 's';
    d.style.animationDelay = (-Math.random() * dur) + 's';
    layer.appendChild(d);
  }
  document.body.insertBefore(layer, document.body.firstChild);
})();
