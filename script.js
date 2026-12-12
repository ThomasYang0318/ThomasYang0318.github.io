import { projectLookup } from './data/projects.js?v=motion1';
import { skillGroups } from './data/skills.js?v=20261008-4';
import { initCarousels } from './components/carousel.js?v=motion1';
import { renderFeatureTours } from './components/feature-tour.js?v=20260827-12';
import { renderGenericProjectDetail } from './components/project-detail.js?v=motion1';
import { renderProjectStories } from './components/project-story.js?v=20260827-12';
import { renderProjectGalleries, renderCollection, linkNextProject } from './components/projects.js?v=motion1';
import { initNavigation, initThemeToggle, updateCopyrightYear } from './components/site.js?v=motion1';
import { initSkillProjectChooser, renderSkillGroups } from './components/skills.js?v=20260827-12';
import { renderProjectVideos, renderVideoEmbeds } from './components/videos.js?v=motion1';
import { initLanguageSwitcher } from './components/i18n.js?v=motion1';

const pathPrefix = document.body.classList.contains('project-page') ? '../' : '';

initThemeToggle();
renderCollection(projectLookup);
renderGenericProjectDetail(projectLookup);
renderProjectGalleries(projectLookup, { pathPrefix });
renderProjectStories(projectLookup, { pathPrefix });
renderFeatureTours(projectLookup, { pathPrefix });
renderProjectVideos(projectLookup, { pathPrefix });
renderVideoEmbeds();
renderSkillGroups(skillGroups);
initSkillProjectChooser(projectLookup);
linkNextProject(projectLookup);
initNavigation();
initCarousels();
updateCopyrightYear();
initLanguageSwitcher();

// Keep navigation, copy, and project links independent of the visual experiment.
const lab = document.querySelector('[data-lab]');
if (lab) {
  import('./components/motion.js?v=motion1')
    .then(({ startMotionLab }) => startMotionLab(lab))
    .catch(() => lab.classList.remove('interactive'));
}
