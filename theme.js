(() => {
  const storageKey = 'teaching-portfolio-theme';
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = 'system';

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch {
    // Apply the system theme if storage is unavailable.
  }

  function applyTheme() {
    const systemValue = systemTheme.matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = preference === 'system' ? systemValue : preference;
  }

  applyTheme();
  systemTheme.addEventListener('change', applyTheme);

  document.addEventListener('DOMContentLoaded', () => {
    const select = document.querySelector('[data-theme-select]');
    select.value = preference;
    select.closest('label').hidden = false;

    select.addEventListener('change', () => {
      preference = select.value;
      applyTheme();

      try {
        if (preference === 'system') localStorage.removeItem(storageKey);
        else localStorage.setItem(storageKey, preference);
      } catch {
        // Keep the selected theme for this page.
      }
    });
  }, { once: true });
})();
