/* web.js — only in the website build: the share button, sound on iPhones, and playing without a connection. */
(function () {
  'use strict';
  var home = new URL('./', location.href).href;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#bShare'); if (!b) return;
    if (navigator.share) return navigator.share({ title: document.title, url: home }).catch(function () { /* closed by the player */ });
    if (navigator.clipboard) navigator.clipboard.writeText(home).then(function () { b.classList.add('copied'); setTimeout(function () { b.classList.remove('copied'); }, 1400); }, function () {});
  });
  /* iPhone and iPad: the silent switch mutes web games, unless the page says it plays media.
     Recent systems have a setting for that; on older ones a silent sound, played in a loop, does the same. */
  var hush = null, ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function silence() {
    var n = 4000, b = new Uint8Array(44 + n), d = new DataView(b.buffer), put = function (o, t) { for (var i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
    put(0, 'RIFF'); d.setUint32(4, 36 + n, true); put(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); put(36, 'data'); d.setUint32(40, n, true); b.fill(128, 44);
    var a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.loop = true; a.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); return a;
  }
  function loud() {
    var z = window.zelij, want = !z || z.s.sound || z.s.music;      /* a player who turned everything off keeps their own music */
    if (navigator.audioSession) { try { navigator.audioSession.type = want ? 'playback' : 'ambient'; } catch (e) { /* not allowed: nothing changes */ } return; }
    if (!ios) return;
    if (!want || document.hidden) { if (hush) hush.pause(); return; }
    hush = hush || silence(); if (hush.paused) { var p = hush.play(); if (p) p.catch(function () { /* the next touch tries again */ }); }
  }
  if (navigator.audioSession) loud();
  ['touchend', 'click', 'keydown'].forEach(function (e) { addEventListener(e, loud, true); });
  document.addEventListener('visibilitychange', loud);

  /* once the game is on screen, keep a copy for the next time */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    var wait = setInterval(function () {
      if (!document.querySelector('#boot.gone')) return; clearInterval(wait);
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () { /* the game still works online */ });
    }, 500);
  }
})();
