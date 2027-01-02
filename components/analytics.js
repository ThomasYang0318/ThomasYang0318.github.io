// Visitor statistics through Umami Cloud (no cookies, no personal data).
// Paste the Website ID from Umami > Settings > Websites. While it is empty, nothing loads or is sent.
const WEBSITE_ID = '';
const SCRIPT_URL = 'https://cloud.umami.is/script.js';
const SITE_HOST = 'thomasyang0318.github.io';

const IDLE_AFTER = 60_000; // Stop counting when the visitor has done nothing for a minute.
const TICK = 1000;
const SECTIONS = 'main > section:not(:has(.project-track)), .project-track, #two-dices .workspace > *';

// Every generic project shares project.html, so report each one under its own path.
export function pagePath(href) {
  const url = new URL(href);
  const id = url.pathname.endsWith('/projects/project.html') && url.searchParams.get('id');
  const path = id ? `/projects/${id}` : url.pathname.replace(/index\.html$/, '').replace(/\.html$/, '');
  const campaign = new URLSearchParams([...url.searchParams].filter(([key]) => key.startsWith('utm_')));
  return campaign.size ? `${path}?${campaign}` : path;
}

// Name links whose destination this script cannot see: files, games, other sites, and email.
export function untrackedLink(href) {
  const url = new URL(href);
  if (url.protocol === 'mailto:') return 'email';
  if (!/^https?:$/.test(url.protocol)) return null;
  if (url.hostname !== location.hostname && url.hostname !== SITE_HOST) return url.hostname + url.pathname;
  const ownPage = url.hostname === location.hostname && (/^\/(index\.html)?$/.test(url.pathname) || url.pathname.startsWith('/projects/'));
  return ownPage ? null : url.pathname;
}

// Opening any page with ?analytics=off excludes this browser; ?analytics=on includes it again.
function applyOptOut() {
  const choice = new URLSearchParams(location.search).get('analytics');
  try {
    if (choice === 'off') localStorage.setItem('umami.disabled', '1');
    if (choice === 'on') localStorage.removeItem('umami.disabled');
  } catch { /* Storage is optional. */ }
}

function loadTracker() {
  window.portfolioBeforeSend = (type, payload) => ({ ...payload, url: pagePath(new URL(payload.url, location.href)) });
  const script = document.createElement('script');
  script.src = SCRIPT_URL;
  script.async = true;
  Object.assign(script.dataset, {
    websiteId: WEBSITE_ID, domains: SITE_HOST, beforeSend: 'portfolioBeforeSend', excludeHash: 'true', doNotTrack: 'true',
  });
  document.head.append(script);
}

function sectionName(element) {
  if (element.matches('.hero, .project-hero')) return 'Intro';
  const heading = element.querySelector('.section-label, h1, h2, h3')?.textContent.replace(/\s+/g, ' ').trim();
  return (element.closest('#two-dices') ? element.id : heading || element.id) || 'Untitled';
}

// Call before the language switcher runs, so section names stay in English for every visitor.
export function initAnalytics() {
  if (!WEBSITE_ID) return;
  applyOptOut();
  loadTracker();

  const sections = [...document.querySelectorAll(SECTIONS)].map(element => ({ element, name: sectionName(element) }));
  const send = (name, data) => window.umami?.track(name, data);
  let pageTime = 0;
  let sectionTime = new Map();
  let lastTick = performance.now();
  let lastActivity = lastTick;
  let visible = !document.hidden;

  // The section filling most of the screen gets the time, so sections never add up to more than the page.
  const currentSection = () => {
    let best = null;
    let bestHeight = 0;
    for (const { element, name } of sections) {
      const { top, bottom } = element.getBoundingClientRect();
      const height = Math.min(bottom, innerHeight) - Math.max(top, 0);
      if (height > bestHeight) [best, bestHeight] = [name, height];
    }
    return best;
  };

  const tick = () => {
    const now = performance.now();
    const elapsed = Math.min(now - lastTick, TICK * 2); // A sleeping laptop is not reading time.
    lastTick = now;
    const watchingEmbed = document.activeElement?.tagName === 'IFRAME';
    if (!visible || (now - lastActivity > IDLE_AFTER && !watchingEmbed)) return;
    pageTime += elapsed;
    const section = currentSection();
    if (section) sectionTime.set(section, (sectionTime.get(section) || 0) + elapsed);
  };

  const flush = () => {
    tick();
    const page = pagePath(location.href).split('?')[0];
    const seconds = Math.round(pageTime / 1000);
    if (seconds) send('page-time', { seconds });
    for (const [name, time] of sectionTime) {
      const sectionSeconds = Math.round(time / 1000);
      if (sectionSeconds) send('section-time', { section: `${page} › ${name}`, seconds: sectionSeconds });
    }
    pageTime = 0;
    sectionTime = new Map();
  };

  setInterval(tick, TICK);
  for (const type of ['scroll', 'pointermove', 'pointerdown', 'keydown']) {
    addEventListener(type, () => { lastActivity = performance.now(); }, { passive: true, capture: true });
  }
  // Phones may never fire pagehide, so report whenever the page is hidden.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
    visible = !document.hidden;
    lastTick = lastActivity = performance.now();
  });
  addEventListener('pagehide', flush);

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    const to = link && untrackedLink(link.href);
    if (to) send('link-click', { to });
  }, { capture: true });
}
