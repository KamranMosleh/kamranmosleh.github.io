(() => {
  const storageKey = 'portfolio-theme';
  const root = document.documentElement;
  const valid = (value) => value === 'light' || value === 'dark';

  // This runs before the stylesheet loads, so a saved choice is used on first paint.
  let storedTheme;
  try {
    storedTheme = localStorage.getItem(storageKey);
  } catch {
    // Dark mode remains available if the browser blocks storage.
  }
  root.dataset.theme = valid(storedTheme) ? storedTheme : 'dark';

  const apply = (theme, persist = false) => {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content', theme === 'dark' ? '#0e1823' : '#ffffff'
    );
    const button = document.querySelector('.theme-toggle');
    if (button) {
      const next = theme === 'dark' ? 'light' : 'dark';
      button.querySelector('.theme-label').textContent = next === 'light' ? 'Light mode' : 'Dark mode';
      button.setAttribute('aria-label', `Switch to ${next} theme`);
      button.title = `Switch to ${next} theme`;
    }
    if (persist) {
      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        // Keep the selected theme for the current page.
      }
    }
  };

  const initialize = () => {
    apply(root.dataset.theme);
    const button = document.querySelector('.theme-toggle');
    if (button) {
      button.addEventListener('click', () => {
        apply(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
      });
      button.hidden = false;
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) {
      apply(valid(event.newValue) ? event.newValue : 'dark');
    }
  });
})();
