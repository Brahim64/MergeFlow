export const themeStorageKey = 'mergeflow-theme';

// Apply the saved theme before the page paints.
export const themeInitScript = `(function () {
  var saved = null;
  try { saved = localStorage.getItem('${themeStorageKey}'); } catch (error) { saved = null; }
  var dark = saved === 'dark' || (saved !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
})();`;
