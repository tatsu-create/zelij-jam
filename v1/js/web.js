/* web.js — only in the website build: the share button, and playing without a connection. */
(function () {
  'use strict';
  var home = new URL('./', location.href).href;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#bShare'); if (!b) return;
    if (navigator.share) return navigator.share({ title: document.title, url: home }).catch(function () { /* closed by the player */ });
    if (navigator.clipboard) navigator.clipboard.writeText(home).then(function () { b.classList.add('copied'); setTimeout(function () { b.classList.remove('copied'); }, 1400); }, function () {});
  });
  /* once the game is on screen, keep a copy for the next time */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    var wait = setInterval(function () {
      if (!document.querySelector('#boot.gone')) return; clearInterval(wait);
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () { /* the game still works online */ });
    }, 500);
  }
})();
