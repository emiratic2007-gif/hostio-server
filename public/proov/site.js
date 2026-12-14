/* Static pages of proovsite.com: language switch to the same page in another language, and remember the language for the app. */
(() => {
  try { localStorage.setItem('proov-lang', document.documentElement.lang); } catch (_) { /* ignore */ }
  document.addEventListener('change', e => {
    const s = e.target; if (!s.dataset || s.dataset.act !== 'lang') return;
    const a = document.querySelector(`link[rel="alternate"][hreflang="${s.value}"]`);
    location.href = a ? a.href : '/' + s.value + '/';
  });
})();
