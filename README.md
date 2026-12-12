# Yang Chi Hung — Personal Portfolio

A lightweight, modular static portfolio that deploys directly to GitHub Pages.

## Motion lab

The homepage opens with a point-cloud runner. Drag horizontally, tap the arrow
buttons or use the left and right arrow keys on the canvas to change the view.
Choose Run, Squat or Jump. Space or Enter toggles playback and Home restores the
starting view of the current movement.

[`components/motion.js`](components/motion.js) projects a procedural 3D skeleton
onto a 2D canvas. The poses are illustrative. No camera or sensor input is used.
Animation pauses outside the viewport and on hidden tabs. Reduced motion starts
paused. A static poster and a plain list of project links remain available if
the interactive layer cannot start. Dark is the first-visit default. The theme
button saves the selected palette under `portfolio-theme` where available.

## Edit projects, images, and videos

1. Define each project under `featured` or `otherProjects` in [`data/projects.js`](data/projects.js).
   Keep its ID stable across the article, gallery, skill tags and homepage links.
2. Add the ID to [`data/exhibits.js`](data/exhibits.js). Array order determines
   the homepage and next-project links. Choose one of the categories defined by
   the filter buttons in `index.html`, write the short label and intro, and optionally
   select a `name` and zero-based `cover` index. The first six projects appear
   before expansion. Filtering shows all matching projects. Unlisted projects
   appear at the end under Apps & tools.
3. Keep the static project links and total in `index.html` in sync. Update
   [`data/zh-tw.js`](data/zh-tw.js) and any dedicated article copy.

The following fields belong in `data/projects.js`.

- `images` is the carousel image list. Add another `{ src, alt }` object to add a slide.
- `videos` accepts privacy-enhanced YouTube embeds or local MP4 files, including portrait video and muted autoplay options.
- `featureTour` creates an interactive annotated-image walkthrough on a project page.
- `caseStudy` creates a chapter-based product narrative with captioned project images.
- `details` contains the paragraphs shown on a project's internal article page.
- `links` contains external presentations, demos, or source links shown inside the article.

Example:

```js
images: [
  {
    src: 'assets/images/projects/visual/my-image.jpg',
    alt: 'Description of the image'
  }
],
videos: [
  {
    title: 'Project demo',
    youtubeId: 'VIDEO_ID_ONLY',
    autoplay: true,
    muted: true,
    portrait: true
  },
  {
    title: 'Project introduction',
    src: 'assets/videos/project-introduction.mp4',
    type: 'video/mp4'
  }
]
```

Use only the YouTube video ID, not the entire URL. For example, the ID in
`https://youtu.be/DJ7WR7n6QPM` is `DJ7WR7n6QPM`.
Place local videos in `assets/videos/`. Use the project path relative to the
repository root as `src`. Nested project pages are adjusted automatically.

## Link skills to projects

Edit [`data/skills.js`](data/skills.js) to control the skill tags.

- Use `projectId` when a skill points to one project. Clicking jumps directly to it.
- Use `projectIds` when a skill points to multiple projects. Clicking opens a project chooser.

```js
{ name: 'OpenGL', projectId: 'opengl' }
{ name: 'Flutter', projectIds: ['nebula', 'mijing', 'wearable'] }
```

Project IDs are defined in `data/projects.js`.

## Traditional Chinese and English

The header language button switches the entire page without navigating or
resetting interactive controls. The first visit follows the browser's primary
language (Chinese uses Traditional Chinese). Later visits use the saved
`portfolio-language` preference. Switching still works when storage is blocked.

English content remains in the HTML and project data. Add or update the matching
English-keyed translation in [`data/zh-tw.js`](data/zh-tw.js) whenever copy changes.
Whitespace is normalized for lookup. [`components/i18n.js`](components/i18n.js)
translates text, page titles, descriptions, image alternatives, and accessible
labels, including content inserted by dialogs and interactive controls. Code,
URLs, image pixels, and embedded media are preserved. Use `data-no-translate`
for deliberately language-independent content. JavaScript-disabled pages retain
the original English fallback.

The browser regression checks in [`tests/i18n.browser.js`](tests/i18n.browser.js)
export `runI18nChecks(browser, baseURL)`. Pass an isolated Playwright Browser and
the local preview URL. The checks cover all page routes, English restoration,
Chinese text coverage, unchanged links/media, mobile layout, preference storage,
blocked storage, dialogs, navigation, themes, and carousel state.

## Project article pages

Each card contains a topic, title and a short summary. Six projects use
dedicated pages in `projects/`. The others use the shared
`projects/project.html?id=PROJECT_ID` page, which is populated from
`data/projects.js`. External Canva and YouTube destinations belong inside the
detail page, so card clicks stay within the portfolio first.

## Structure

- `index.html` — page content outside the project list, plus a static project fallback
- `data/projects.js` — project IDs, URLs, galleries, videos and shared article data
- `data/exhibits.js` — display order, filter groups and introductory copy
- `data/skills.js` — skill tags and their one-to-one or one-to-many project links
- `components/projects.js` — project-card and gallery rendering
- `components/project-detail.js` — shared article-style detail-page rendering
- `components/feature-tour.js` — reusable hotspot-driven project walkthroughs
- `components/project-story.js` — chapter navigation and systematic project storytelling
- `components/carousel.js` — reusable carousel markup and controls
- `components/videos.js` — reusable local MP4 and privacy-enhanced YouTube embeds
- `components/skills.js` — skill links and the multi-project selection dialog
- `components/site.js` — navigation, theme and copyright year
- `components/motion.js` — pose generation, point rendering and interaction
- `script.js` — small module entry point
- `projects/` — featured project detail pages
- `styles.css` — shared theme tokens, type, controls and navigation
- `assets/home.css` and `assets/article.css` — page layouts and responsive styles
- `assets/fonts/` — Space Grotesk Bold with its SIL Open Font License
- `assets/images/projects/` — project images grouped by discipline
- `assets/videos/` — locally hosted project videos

## Preview locally

JavaScript modules require a local web server. From the repository directory, run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

For browser checks, use Node.js 22.13 or newer with Playwright and Chromium
installed. With the local server running, execute the following in a second
terminal at the repository root.

```bash
node --input-type=module <<'JS'
import { chromium } from 'playwright';
import { runI18nChecks } from './tests/i18n.browser.js';
import { runTypographyChecks } from './tests/typography.browser.js';
import { runPortfolioChecks } from './tests/portfolio.browser.js';

const browser = await chromium.launch();
try {
  for (const check of [runI18nChecks, runTypographyChecks, runPortfolioChecks]) {
    console.log(await check(browser, 'http://localhost:8000'));
  }
} finally {
  await browser.close();
}
JS
```

The checks exercise the interaction and motion preferences, keyboard and
touch controls, all project links, image decoding, language switching, filter
state and small-screen typography. External video playback and physical devices
need separate testing.

## GitHub Pages

No build step is required. GitHub Pages can continue publishing directly from
the `main` branch and repository root.
