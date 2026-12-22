import projectsData from './projects.json';
import blogData from './blog.json';
import { STORIES, ESSAYS } from './stories';
import { EYES, HALL } from './eyes';

const place = p => (HALL.includes(p.slug) ? HALL.indexOf(p.slug) : 9);
/** Every project with its eye: the four from the hall first, then the rest. */
export const projects = [...projectsData.featured, ...projectsData.tier2Builds]
  .map(p => ({ ...p, ...STORIES[p.slug], form: EYES[p.slug] }))
  .sort((a, b) => place(a) - place(b));

/** Essays, newest first. Each looks through the eye of the project it came from. */
export const essays = [...blogData.posts]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map(p => ({ ...p, ...ESSAYS[p.slug], form: EYES[ESSAYS[p.slug].project] }));

export const monthYear = date =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
