import profile from '../data/profile.json';
import { STORIES } from '../data/stories';
import { FLOWS } from '../data/flows';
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

const name = (slug, id) => FLOWS[slug].nodes[id][3];

const projectDetail = p => {
  const story = STORIES[p.slug];
  return [
    `### ${p.plainTitle}`,
    '',
    `URL: ${SITE_URL}/projects/${p.slug}`,
    p.role && `Role: ${p.role}`,
    p.period && `When: ${p.period}`,
    p.plainMeta && `Context: ${p.plainMeta}`,
    p.techStack?.length && `Built with: ${p.techStack.join(', ')}`,
    '',
    p.plainSummary,
    '',
    ...story.why.flatMap(t => [t, '']),
    'How it works:',
    ...story.how.map(([h, t]) => `- ${h}: ${t}`),
    ...(story.inside ? ['', 'What is in it:', ...story.inside.map(([h, t]) => `- ${h}: ${t}`)] : []),
    '',
    `How it is put together: ${FLOWS[p.slug].edges.map(([a, b, , , idea]) => [a, b, idea]).filter(([a, b]) => name(p.slug, a) && name(p.slug, b)).map(([a, b, idea]) => `${name(p.slug, a)} → ${name(p.slug, b)}${idea ? ' (being tested)' : ''}`).join('; ')}`,
    ...(story.standing ? ['', 'Where it stands:', ...story.standing.map(([s, w, t]) => `- ${s}: ${w}. ${t}`)] : []),
    ...(story.numbers.length ? ['', 'Results:', ...story.numbers.map(([v, t]) => `- ${v}: ${t}`)] : []),
  ]
    .filter(line => line !== undefined && line !== false && line !== null)
    .join('\n');
};

/** llms-full.txt: the whole profile as plain text, so an agent needs one fetch. */
export const buildLlmsFullTxt = () => `${intro()}

${keyFacts()}

## Experience

${profile.experience
  .map(job => `### ${job.role}, ${job.organization} (${job.period})\n\n${job.summary}`)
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
