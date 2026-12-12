import { carouselMarkup } from './carousel.js?v=motion1';
import { exhibits } from '../data/exhibits.js?v=motion1';

export function renderProjectGalleries(projects, { root = document, pathPrefix = '' } = {}) {
  root.querySelectorAll('[data-project-gallery]').forEach(gallery => {
    const project = projects[gallery.dataset.projectGallery];
    if (!project?.images?.length) return;
    gallery.classList.add('project-carousel', 'project-detail-carousel');
    gallery.dataset.carousel = '';
    gallery.innerHTML = carouselMarkup(project.images, { pathPrefix });
  });
}

export function projectOrder(projects) {
  const curated = new Set(exhibits.map(item => item.id));
  return [
    ...exhibits.filter(item => projects[item.id]),
    ...Object.keys(projects).filter(id => !curated.has(id)).map(id => ({
      id, category: 'Apps & tools', label: projects[id].discipline, intro: projects[id].description
    }))
  ];
}

const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></svg>';

function cover(item, project) {
  if (item.id === 'wearable') {
    return ['review', 'live', 'guidance'].map(name =>
      '<img src="assets/images/projects/embedded/wearable/app-' + name + '.jpg" alt="" loading="lazy" decoding="async">'
    ).join('');
  }
  const image = project.images?.[item.cover] || project.image || project.images?.[0];
  return image ? '<img src="' + image.src + '" alt="" loading="lazy" decoding="async">' : '';
}

export function cardMarkup(item, project) {
  return `<a class="work" id="project-${item.id}" href="${project.href}">
    <div class="cover" aria-hidden="true">${cover(item, project)}</div>
    <div class="work-body">
      <span class="work-label">${item.label}</span>
      <h3><span>${item.name || project.title}</span>${arrow}</h3>
      <p>${item.intro}</p>
    </div>
  </a>`;
}

export function renderCollection(projects, root = document) {
  const collection = root.querySelector('[data-collection]');
  if (!collection) return;
  const items = projectOrder(projects);
  const shelf = collection.querySelector('[data-shelf]');
  const filters = collection.querySelector('[data-filters]');
  const more = collection.querySelector('[data-more]');
  const count = collection.querySelector('[data-count]');
  const buttons = [...filters.querySelectorAll('button')];
  const limit = 6;
  let category = '', expanded = false;
  shelf.innerHTML = items.map(item => cardMarkup(item, projects[item.id])).join('');
  const cards = [...shelf.children];
  filters.hidden = false;

  function update() {
    const visible = items.filter(item => !category || item.category === category);
    const collapsible = !category && visible.length > limit;
    count.textContent = visible.length;
    cards.forEach((card, i) => {
      card.hidden = !visible.includes(items[i]) || (collapsible && !expanded && i >= limit);
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.value === category)));
    more.hidden = !collapsible;
    more.setAttribute('aria-expanded', String(expanded));
    more.querySelector('span').textContent = expanded ? 'Show fewer projects' : 'View all projects';
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      category = button.value;
      expanded = false;
      update();
    });
  }
  more.addEventListener('click', () => {
    expanded = !expanded;
    update();
    if (expanded) cards[limit].focus();
    else collection.querySelector('h2').focus();
  });

  // A skill or a bookmarked detail page can target a currently hidden card.
  function revealCard(hash) {
    const index = cards.findIndex(card => '#' + card.id === hash);
    if (index < 0) return;
    if (cards[index].hidden) {
      category = '';
      expanded = index >= limit;
      update();
    }
    requestAnimationFrame(() => cards[index].scrollIntoView({block:'start'}));
  }
  update();
  revealCard(location.hash);
  window.addEventListener('hashchange', () => revealCard(location.hash));
  root.addEventListener('click', event => {
    if (event.defaultPrevented) return;
    const link = event.target.closest('a[href^="#project-"]');
    if (link) revealCard(link.hash);
  });
}

export function linkNextProject(projects, root = document) {
  const main = root.querySelector('.project-page main');
  if (!main) return;
  const id = main.dataset.projectId || new URLSearchParams(location.search).get('id');
  const order = projectOrder(projects);
  const index = order.findIndex(item => item.id === id);
  if (index < 0) return;
  const next = order[(index + 1) % order.length];
  const project = projects[next.id];
  main.insertAdjacentHTML('beforeend', `<nav class="next-work wrap" aria-label="More projects">
    <a href="../index.html#projects" class="back-link">All projects</a>
    <a href="../${project.href}"><span>Next project</span><strong>${next.name || project.title}</strong>${arrow}</a>
  </nav>`);
}
