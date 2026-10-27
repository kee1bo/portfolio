import profile from '../data/profile.json';
import { SITE_URL, allProjects, posts, listRoutes } from './meta';

const pinned = allProjects.filter(p => p.pinned);
const others = allProjects.filter(p => !p.pinned);

const htmlToText = html =>
  html
    .replace(/<h2>(.*?)<\/h2>/g, '\n### $1\n\n')
    .replace(/<li>(.*?)<\/li>/g, '- $1\n')
    .replace(/<\/p>/g, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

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

const projectLine = p => `- [${p.plainTitle}](${SITE_URL}/projects/${p.slug}): ${p.plainSummary}`;

/** llms.txt: a short, link-rich map of the site for AI agents (llmstxt.org). */
export const buildLlmsTxt = () => `${intro()}

${keyFacts()}

## Selected projects

${pinned.map(projectLine).join('\n')}

## Writing

${posts.map(p => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.abstract}`).join('\n')}

## Optional

${others.map(projectLine).join('\n')}
- [Full profile in one file](${SITE_URL}/llms-full.txt): experience, every project in detail, and all writing
`;

const projectDetail = p => {
  const results = p.keyMetrics?.length
    ? p.keyMetrics.map(m => `- ${m.value} ${m.label}${m.detail ? `: ${m.detail}` : ''}`)
    : (p.metrics || '').split('•').map(m => m.trim()).filter(Boolean).map(m => `- ${m}`);
  const decisions = (p.architecturePillars || []).map(d => `- ${d.title}: ${d.detail}`);
  return [
    `### ${p.plainTitle}`,
    '',
    `URL: ${SITE_URL}/projects/${p.slug}`,
    `Technical name: ${p.title}`,
    p.role && `Role: ${p.role}`,
    p.plainMeta && `Context: ${p.plainMeta}`,
    p.techStack?.length && `Built with: ${p.techStack.join(', ')}`,
    '',
    p.plainSummary,
    '',
    p.baselineProblem && `Problem: ${p.baselineProblem}`,
    p.baselineProblem && '',
    `Details: ${p.description}`,
    results.length && '',
    results.length && 'Results:',
    ...results,
    decisions.length && '',
    decisions.length && 'Key decisions:',
    ...decisions,
  ]
    .filter(line => line !== undefined && line !== false && line !== 0 && line !== null)
    .join('\n');
};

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
  .map(p => `### ${p.title}\n\nURL: ${SITE_URL}/blog/${p.slug}\nPublished: ${p.date}\n\n${htmlToText(p.content)}`)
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
