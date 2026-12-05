// Se o app foi atualizado enquanto estava aberto, um pedaço antigo pode não existir mais: recarrega uma vez.
(function () {
  function reloadOnce() {
    try {
      var k = 'volei-reload-at', last = Number(sessionStorage.getItem(k) || 0);
      if (Date.now() - last < 60000) return;
      sessionStorage.setItem(k, String(Date.now()));
    } catch (e) {}
    location.reload();
  }
  window.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'SCRIPT' && /\/_expo\//.test(t.src || '')) reloadOnce();
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    var m = String((e.reason && e.reason.message) || e.reason || '');
    if (/Loading (module|chunk)|Failed to fetch dynamically|_expo\/static/i.test(m)) reloadOnce();
  });
})();
