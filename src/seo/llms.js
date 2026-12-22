import profile from '../data/profile.json';
import { SITE_URL, allProjects, posts, listRoutes } from './meta';

const inTheHall = allProjects.filter(p => p.hall);
const others = allProjects.filter(p => !p.hall);

const bodyToText = body =>
  body
    .map(([kind, value]) => {
      if (kind === 'h') return `#### ${value}`;
      if (kind === 'ul') return value.map(([name, text]) => `- ${name} ${text}`).join('\n');
      return kind === 'p' ? value : null;
    })
    .filter(Boolean)
    .join('\n\n');

const keyFacts = () => {
  const [current, ...previous] = profile.experience;
  const school = profile.education[0];
  return [
    `- Name: ${profile.name}`,
    `- Role: ${profile.title}`,
    `- Location: ${profile.location}`,
    `- Current: ${current.role} at ${current.organization} (${current.period})`,
    ...previous.map(job => `- Previously: ${job.role}, ${job.organization} (${job.period})`),
    `- Education: ${school.degree}, ${school.field}, ${school.institution} (${school.period})`,
    `- Looking for: forward-deployed and applied AI engineering roles`,
    `- Email: ${profile.email}`,
    `- LinkedIn: ${profile.social.linkedin}`,
    `- GitHub: ${profile.social.github}`,
    `- Resume: ${SITE_URL}/assets/resume.pdf`,
  ].join('\n');
};

const intro = () => `# ${profile.name}

> ${profile.title} in Hyderabad, India. ${profile.headline} ${profile.tagline}`;

const projectLine = p => `- [${p.title}](${SITE_URL}/projects/${p.slug}): ${p.summary}`;

/** llms.txt: a short, link-rich map of the site for AI agents (llmstxt.org). */
export const buildLlmsTxt = () => `${intro()}

${keyFacts()}

## Selected projects

${inTheHall.map(projectLine).join('\n')}

## Writing

${posts.map(p => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.line}`).join('\n')}

## Optional

${others.map(projectLine).join('\n')}
- [Full profile in one file](${SITE_URL}/llms-full.txt): experience, every project in detail, and all writing
`;

const projectDetail = p =>
  [
    `### ${p.title}`,
    `URL: ${SITE_URL}/projects/${p.slug}\nContext: ${[p.context, p.period].filter(Boolean).join(', ')}\nBuilt with: ${p.tools.join(', ')}`,
    p.summary,
    ...p.lead,
    ...p.sections.map(section => `#### ${section.h}\n\n${section.p.join('\n\n')}`),
    p.numbers.length ? p.numbers.map(([value, label]) => `- ${value}: ${label}`).join('\n') : null,
  ]
    .filter(Boolean)
    .join('\n\n');

/** llms-full.txt: the whole profile as plain text, so an agent needs one fetch. */
export const buildLlmsFullTxt = () => `${intro()}

${keyFacts()}

## Experience

${profile.experience
  .map(job => `### ${job.role}, ${job.organization} (${job.period})\n\n${job.summary}\n\n${job.highlights.map(h => `- ${h}`).join('\n')}`)
  .join('\n\n')}

## Education

${profile.education.map(e => `- ${e.degree}, ${e.field}, ${e.institution} (${e.period})`).join('\n')}

## Projects

${allProjects.map(projectDetail).join('\n\n')}

## Writing

${posts
  .map(p => `### ${p.title}\n\nURL: ${SITE_URL}/blog/${p.slug}\nPublished: ${p.date}\n\n${bodyToText(p.body)}`)
  .join('\n\n')}
`;

export const buildSitemap = lastmod => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listRoutes()
  .map(route => {
    const post = posts.find(p => route === `/blog/${p.slug}`);
    return `  <url>\n    <loc>${SITE_URL}${route}</loc>\n    <lastmod>${post ? post.date : lastmod}</lastmod>\n  </url>`;
  })
  .join('\n')}
</urlset>
`;
