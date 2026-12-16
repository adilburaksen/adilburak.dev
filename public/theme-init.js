// Choose the saved theme before painting or requesting the skyline.
(function () {
  var dark = false;
  try {
    var t = localStorage.getItem('theme');
    dark = t === 'dark';
    if (dark || t === 'light') document.documentElement.setAttribute('data-theme', t);
  } catch { /* The default light theme works without storage. */ }
  if (location.pathname !== '/') return;
  var preload = document.createElement('link');
  preload.rel = 'preload';
  preload.as = 'image';
  preload.fetchPriority = 'high';
  var mobile = matchMedia('(max-width: 810px)').matches;
  preload.href = '/images/galata-' + (dark ? 'night' : 'day') + (mobile ? '-mobile' : '') + '.webp';
  document.head.appendChild(preload);
})();
