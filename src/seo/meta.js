import profile from '../data/profile.json';
import config from '../data/config.json';
import projectsData from '../data/projects.json';
import blogData from '../data/blog.json';

export const SITE_URL = 'https://saivikas.work';
export const OG_IMAGE = `${SITE_URL}/assets/og-image.png`;
const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export const allProjects = [
  ...(projectsData.featured || []),
  ...(projectsData.tier2Builds || []),
];
export const posts = blogData.posts;

const suffix = title => `${title} · ${profile.name}`;

const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: profile.name,
  alternateName: ['Sai Vikas Neerudi', 'Sai Vikas'],
  url: SITE_URL,
  image: `${SITE_URL}/assets/profile.jpg`,
  jobTitle: profile.title,
  description: profile.bio,
  email: `mailto:${profile.email}`,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Hyderabad',
    addressCountry: 'IN',
  },
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: 'Indian Institute of Technology Indore',
    sameAs: 'https://en.wikipedia.org/wiki/Indian_Institute_of_Technology_Indore',
  },
  worksFor: { '@type': 'Organization', name: 'TechRAQ' },
  knowsAbout: profile.knowsAbout,
  sameAs: [profile.social.linkedin, profile.social.github].filter(Boolean),
};

const personRef = { '@type': 'Person', '@id': PERSON_ID, name: profile.name, url: SITE_URL };

const breadcrumbs = items => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: `${SITE_URL}${path}`,
  })),
});

const graph = nodes => ({ '@context': 'https://schema.org', '@graph': nodes });

/** Every URL that is pre-rendered to static HTML. */
export const listRoutes = () => [
  '/',
  '/projects',
  '/writing',
  '/contact',
  ...allProjects.map(p => `/projects/${p.slug}`),
  ...posts.map(p => `/blog/${p.slug}`),
];

/** Title, description, canonical URL and JSON-LD for a pathname. */
export const getPageMeta = pathname => {
  const path = pathname.replace(/\/+$/, '') || '/';

  if (path === '/') {
    return {
      path,
      title: config.siteName,
      description: config.description,
      type: 'profile',
      jsonLd: graph([
        person,
        {
          '@type': 'WebSite',
          '@id': WEBSITE_ID,
          url: SITE_URL,
          name: profile.name,
          publisher: { '@id': PERSON_ID },
        },
        {
          '@type': 'ProfilePage',
          url: SITE_URL,
          name: config.siteName,
          mainEntity: { '@id': PERSON_ID },
        },
      ]),
    };
  }

  if (path === '/projects') {
    return {
      path,
      title: suffix('Projects'),
      description: 'Thirteen things I’ve built, for clients and on my own: phone agents, tools that read documents, financial systems and a language model.',
      type: 'website',
      jsonLd: graph([
        personRef,
        {
          '@type': 'CollectionPage',
          url: `${SITE_URL}/projects`,
          name: 'Projects',
          author: { '@id': PERSON_ID },
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: allProjects.map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: `${SITE_URL}/projects/${p.slug}`,
              name: p.plainTitle,
            })),
          },
        },
        breadcrumbs([
          ['Home', '/'],
          ['Projects', '/projects'],
        ]),
      ]),
    };
  }

  if (path === '/writing' || path === '/contact') {
    const writing = path === '/writing', name = writing ? 'Writing' : 'Contact';
    return {
      path,
      title: suffix(name),
      description: writing ? 'Essays on AI systems: cheaper small language models, letting code do the math, and phone agents that answer in time.' : 'How to reach Neerudi Sai Vikas about AI systems work. Hyderabad, India, open to remote and relocation.',
      type: 'website',
      jsonLd: graph([personRef, { '@type': writing ? 'CollectionPage' : 'ContactPage', url: `${SITE_URL}${path}`, name, author: { '@id': PERSON_ID } }, breadcrumbs([['Home', '/'], [name, path]])]),
    };
  }

  const projectMatch = path.match(/^\/projects\/([^/]+)$/);
  const project = projectMatch && allProjects.find(p => p.slug === projectMatch[1]);
  if (project) {
    return {
      path,
      title: suffix(project.plainTitle),
      description: project.plainSummary,
      type: 'article',
      jsonLd: graph([
        personRef,
        {
          '@type': 'CreativeWork',
          url: `${SITE_URL}${path}`,
          name: project.plainTitle,
          description: project.plainSummary,
          creator: { '@id': PERSON_ID },
          keywords: (project.techStack || []).join(', '),
          isPartOf: { '@id': WEBSITE_ID },
        },
        breadcrumbs([
          ['Home', '/'],
          ['Projects', '/projects'],
          [project.plainTitle, path],
        ]),
      ]),
    };
  }

  const postMatch = path.match(/^\/blog\/([^/]+)$/);
  const post = postMatch && posts.find(p => p.slug === postMatch[1]);
  if (post) {
    return {
      path,
      title: suffix(post.title),
      description: post.abstract,
      type: 'article',
      jsonLd: graph([
        personRef,
        {
          '@type': 'BlogPosting',
          url: `${SITE_URL}${path}`,
          headline: post.title,
          description: post.abstract,
          datePublished: post.date,
          author: { '@id': PERSON_ID },
          keywords: post.categories.join(', '),
          isPartOf: { '@id': WEBSITE_ID },
        },
        breadcrumbs([
          ['Home', '/'],
          ['Writing', '/writing'],
          [post.title, path],
        ]),
      ]),
    };
  }

  return {
    path,
    title: suffix('Page not found'),
    description: config.description,
    type: 'website',
    noindex: true,
    jsonLd: null,
  };
};

const escapeAttr = value =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/** Static <head> tags for a page; the client keeps them in sync via PageMeta. */
export const renderHeadTags = meta => {
  const url = `${SITE_URL}${meta.path === '/' ? '/' : meta.path}`;
  const tags = [
    `<title>${escapeAttr(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    meta.noindex
      ? '<meta name="robots" content="noindex" />'
      : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${meta.type}" />`,
    `<meta property="og:site_name" content="${escapeAttr(profile.name)}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<meta name="author" content="${escapeAttr(profile.name)}" />`,
    `<link rel="alternate" type="text/plain" title="LLM-readable profile" href="${SITE_URL}/llms.txt" />`,
  ];
  if (meta.jsonLd) {
    const json = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json" id="page-jsonld">${json}</script>`);
  }
  return tags.join('\n    ');
};
