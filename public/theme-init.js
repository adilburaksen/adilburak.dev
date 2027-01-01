// Apply the saved theme before first paint. Dark matte-obsidian is the default.
(function () {
  var theme = 'dark';
  try {
    var stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') theme = stored;
  } catch { /* Storage can be blocked; the default dark theme still applies. */ }
  document.documentElement.setAttribute('data-theme', theme);
})();
