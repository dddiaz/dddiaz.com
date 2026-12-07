// Dark/light theme toggle
//
// localStorage holds the theme only when the visitor explicitly picked one with
// the toggle. With nothing stored, the page follows the OS setting, including
// live changes. The inline script in head.html sets data-theme before first
// paint, so this file never has to apply a theme on load to avoid a flash.
(function () {
  const STORAGE_KEY = 'theme';
  const DARK = 'dark';
  const LIGHT = 'light';
  const COLORS = { light: '#ffffff', dark: '#282a36' };
  const osDark = window.matchMedia('(prefers-color-scheme: dark)');

  // Fire a GA4 event when gtag is present (production only); no-op otherwise.
  function track(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }

  function osTheme() {
    return osDark.matches ? DARK : LIGHT;
  }

  // The theme-color metas are keyed by prefers-color-scheme media queries. When
  // following the OS they keep their own colors; an explicit choice pins both.
  function setThemeColor(pinned) {
    const light = document.querySelector('meta[name="theme-color"][media="(prefers-color-scheme: light)"]');
    const dark = document.querySelector('meta[name="theme-color"][media="(prefers-color-scheme: dark)"]');
    if (light) light.setAttribute('content', pinned ? COLORS[pinned] : COLORS.light);
    if (dark) dark.setAttribute('content', pinned ? COLORS[pinned] : COLORS.dark);
  }

  function render(theme, pinned) {
    document.documentElement.setAttribute('data-theme', theme);
    setThemeColor(pinned ? theme : null);
  }

  // Older versions of this script saved the theme on every visit, which pinned
  // everyone to whatever their OS was set to at the time. A stored value that
  // matches the OS looks the same either way, so drop it and resume following
  // the OS. A value that differs is most likely a real toggle choice; keep it.
  let stored = localStorage.getItem(STORAGE_KEY);
  if (stored && stored === osTheme()) {
    localStorage.removeItem(STORAGE_KEY);
    stored = null;
  }
  render(stored || osTheme(), Boolean(stored));

  document.addEventListener('DOMContentLoaded', function () {
    const toggle = document.getElementById('theme-toggle');
    if (!toggle) return;
    toggle.addEventListener('click', function () {
      const next = document.documentElement.getAttribute('data-theme') === DARK ? LIGHT : DARK;
      localStorage.setItem(STORAGE_KEY, next);
      render(next, true);
      track('theme_toggle', { theme: next });
    });
  });

  osDark.addEventListener('change', function () {
    if (!localStorage.getItem(STORAGE_KEY)) render(osTheme(), false);
  });
})();
