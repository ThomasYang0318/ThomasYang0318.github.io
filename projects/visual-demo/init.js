// The existing article, gallery and videos stay in the page's light DOM.
// Only these two projects need a preview, with their own controls and assets.
const hero = document.querySelector('main > .project-hero');
const project = hero?.querySelector('[data-project-gallery]')?.dataset.projectGallery;
const demos = new Map([
  ['opengl', () => import('./opengl.js')],
  ['mini-photoshop', () => import('./mini-photoshop.js')]
]);

async function mount(loadDemo) {
  const [demo, css] = await Promise.all([
    loadDemo(),
    fetch(new URL('demo.css', import.meta.url)).then(response => {
      if (!response.ok) throw new Error('Preview styles could not be loaded.');
      return response.text();
    })
  ]);

  const title = hero.querySelector('h1');
  if (!title || hero.shadowRoot) return;
  title.slot = 'title';
  hero.querySelector('.back-link').slot = 'back';
  hero.querySelector('.eyebrow').slot = 'discipline';
  // The preview shows the same one-line summary next to the title.
  hero.querySelector('.project-summary > p')?.remove();
  const root = hero.attachShadow({mode: 'open'});
  // Markup comes from static modules; project data and user input never enter it.
  root.innerHTML = `
    <style>${css}</style>
    <div class="trail"><slot name="back"></slot><slot name="discipline"></slot></div>
    ${demo.markup}
    <slot></slot>`;
  root.querySelectorAll('a').forEach(link => {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });
  const html = document.documentElement;
  const english = () => !html.lang.startsWith('zh');
  const refresh = demo.start(root, english());
  function language() {
    const en = english();
    root.querySelectorAll('[data-zh]').forEach(el => {
      el.textContent = en ? el.dataset.en : el.dataset.zh;
    });
    refresh(en);
  }
  function theme() {
    hero.dataset.theme = html.dataset.theme || 'light';
  }
  language();
  theme();
  new MutationObserver(changes => {
    for (const {attributeName} of changes) {
      if (attributeName === 'lang') language();
      if (attributeName === 'data-theme') theme();
    }
  }).observe(html, {attributes: true, attributeFilter: ['lang', 'data-theme']});
}

if (demos.has(project)) {
  mount(demos.get(project)).catch(error => console.warn('Interactive preview unavailable', error));
}
