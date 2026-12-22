import profile from './data/profile.json';
import config from './data/config.json';
import projectData from './data/projects.json';
import blogData from './data/blog.json';

export { profile, config };
export const projects = projectData.projects;
export const groups = projectData.groups;
export const posts = blogData.posts;
export const findProject = slug => projects.find(p => p.slug === slug);
export const findPost = slug => posts.find(p => p.slug === slug);
export const projectPath = p => `/projects/${p.slug}`;
export const postPath = p => `/blog/${p.slug}`;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const longDate = iso => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
export const shortDate = iso => {
  const [y, m] = iso.split('-').map(Number);
  return `${MONTHS[m - 1].slice(0, 3)} ${y}`;
};
