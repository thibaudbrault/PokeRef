// The theme is stored in localStorage. Without a saved theme, the site
// follows the light / dark setting of the system.
export const THEME_STORAGE_KEY = `globalTheme`;
export const THEMES = [`dark`, `light`] as const;

// Runs in the <head>, before the page is painted: the saved theme is applied
// at once instead of after React loads (no flash of the dark theme)
export const themeScript = `(function () {
  try {
    var theme = localStorage.getItem('${THEME_STORAGE_KEY}');
    if (theme !== 'dark' && theme !== 'light') {
      theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    document.documentElement.classList.add(theme + '-theme');
  } catch (e) {
    document.documentElement.classList.add('dark-theme');
  }
})();`;
