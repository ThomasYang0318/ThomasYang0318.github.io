const THEME_STORAGE_KEY = 'portfolio-theme';

function getStoredTheme() {
  try {
    const theme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return theme === 'dark' || theme === 'light' ? theme : null;
  } catch {
    return null;
  }
}

function applyTheme(theme, root = document) {
  root.documentElement.dataset.theme = theme;
}

export function initThemeToggle(root = document) {
  const initialTheme = getStoredTheme() || 'dark';
  applyTheme(initialTheme, root);

  const navToggle = root.querySelector('.nav-toggle');
  if (!navToggle || root.querySelector('[data-theme-toggle]')) return;

  const button = root.createElement('button');
  button.className = 'theme-toggle';
  button.type = 'button';
  button.dataset.themeToggle = '';
  button.innerHTML = `
    <svg viewBox="0 0 24 24" class="icon sun" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></svg>
    <svg viewBox="0 0 24 24" class="icon moon" aria-hidden="true"><path d="M21 14A9 9 0 0 1 10 3 9.1 9.1 0 1 0 21 14Z"/></svg>`;
  navToggle.before(button);

  const updateButton = theme => {
    const darkMode = theme === 'dark';
    button.setAttribute('aria-pressed', String(darkMode));
    button.setAttribute('aria-label', darkMode ? 'Switch to light background' : 'Switch to dark background');
    button.title = darkMode ? 'Light background' : 'Dark background';
  };

  updateButton(initialTheme);

  button.addEventListener('click', () => {
    const nextTheme = root.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme, root);
    updateButton(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // The theme still works for the current page when storage is unavailable.
    }
  });
}

export function initNavigation(root = document) {
  const toggle = root.querySelector('.nav-toggle');
  const nav = root.querySelector('.nav');
  if (!toggle || !nav) return;

  if (!nav.id) nav.id = 'primary-navigation';
  toggle.setAttribute('aria-controls', nav.id);

  const setOpen = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  };

  toggle.addEventListener('click', () => {
    const opening = !nav.classList.contains('open');
    setOpen(opening);
    if (opening) nav.querySelector('a')?.focus();
  });

  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    setOpen(false);
  }));

  root.addEventListener('click', event => {
    if (!nav.classList.contains('open') || nav.contains(event.target) || toggle.contains(event.target)) return;
    setOpen(false);
  });

  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !nav.classList.contains('open')) return;
    setOpen(false);
    toggle.focus();
  });

  root.addEventListener('focusin', event => {
    if (nav.classList.contains('open') && !nav.contains(event.target) && event.target !== toggle) setOpen(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) setOpen(false);
  });
}

export function updateCopyrightYear(root = document) {
  const year = root.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
}
