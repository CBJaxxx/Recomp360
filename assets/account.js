// The header's Login button: when this browser is signed in to Recomp Live (the account page sets
// an HttpOnly cookie on live.recomp360.net, the same site as recomp360.net), it shows the gamer
// picture, gamertag and gamerscore instead, still linking to the account page.
(function () {
  var link = document.getElementById('account-link');
  if (!link || !window.fetch) return;
  var local = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
  var api = (local ? location.protocol + '//' + location.host : 'https://live.recomp360.net') + '/recomplive/v1/';
  fetch(api + 'web/whoami', { credentials: 'include', cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (who) {
      if (!who || !who.signedIn) return;
      var style = document.createElement('style');
      style.textContent =
        '#account-link.signed-in{display:inline-flex;align-items:center;gap:10px;padding:5px 14px 5px 5px;border-radius:999px;' +
        'background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);box-shadow:none;color:#fff;text-decoration:none;line-height:1.15}' +
        '#account-link.signed-in:hover{background:rgba(255,255,255,.12)}' +
        '#account-link .ap{width:34px;height:34px;border-radius:8px;object-fit:cover;background:#1f2123;display:block}' +
        '#account-link .at{font-weight:600;font-size:14px;display:block}' +
        '#account-link .ag{color:#9fd65c;font-weight:700;font-size:12.5px;display:block}';
      document.head.appendChild(style);
      link.className = 'signed-in';
      link.textContent = '';
      link.title = 'Your Recomp Live account';
      var pic = document.createElement('img');
      pic.className = 'ap';
      pic.alt = '';
      if (who.hasGamerpic) pic.src = api + 'gamerpic/' + encodeURIComponent(who.gamertag);
      var text = document.createElement('span');
      var tag = document.createElement('span');
      tag.className = 'at';
      tag.textContent = who.gamertag;
      var gs = document.createElement('span');
      gs.className = 'ag';
      gs.textContent = Number(who.gamerscore || 0).toLocaleString() + ' G';
      text.appendChild(tag);
      text.appendChild(gs);
      link.appendChild(pic);
      link.appendChild(text);
    })
    .catch(function () { /* Recomp Live unreachable: keep the Login button */ });
})();
