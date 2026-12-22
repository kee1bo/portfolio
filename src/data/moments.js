import projectsData from './projects.json';
import blogData from './blog.json';
import { STORIES, ESSAYS } from './stories';

/** Every project, in the order you meet it in the gap. */
export const projects = [...projectsData.featured, ...projectsData.tier2Builds]
  .map(p => ({ ...p, ...STORIES[p.slug] }))
  .sort((a, b) => a.ms - b.ms);

/** Essays, newest first. */
export const essays = [...blogData.posts].sort((a, b) => b.date.localeCompare(a.date)).map(p => ({ ...p, ...ESSAYS[p.slug] }));

export const monthYear = date =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
