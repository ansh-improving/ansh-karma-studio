/**
 * Pre-paint theme & language hydration executed synchronously before first paint
 * to prevent a flash of the wrong color theme or toggle state without inline JS.
 */
(function () {
  try {
    if (localStorage.getItem('ansh_theme') === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    }
    if (localStorage.getItem('ansh_lang') === 'hinglish') {
      document.documentElement.setAttribute('data-lang', 'hinglish');
      document.documentElement.setAttribute('lang', 'en-IN');
    }
  } catch {
    /* Storage access may be restricted by browser privacy settings. */
  }
})();
