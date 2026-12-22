import { Link, useParams } from 'react-router-dom';
import NotFound from './NotFound';
import Next from '../parts/Next';
import { projects, essays } from '../data/moments';
import { getDeploymentByProject } from '../config/deployments';
import { usePicture } from '../gap/stage';
import { DEMOS } from '../demos';

// A bare profile URL (github.com/user) is not a project repo.
const isRepo = url => /github\.com\/[^/]+\/[^/]+/.test(url || '');

const Part = ({ title, children }) => (
  <section className="part">
    <h2>{title}</h2>
    <div>{children}</div>
  </section>
);

const Story = ({ project, next }) => {
  usePicture(project.form, project.ms, next);
  const links = getDeploymentByProject(project.slug), essay = essays.find(e => e.project === project.slug), Demo = DEMOS[project.slug];
  return (
    <article key={project.slug}>
      <header className="hero">
        <div>
          <h1>{project.plainTitle}</h1>
          <p className="lead">{project.line}</p>
          <p className="meta">{project.plainMeta.replace(' · ', ', ').replace(' - ', ' to ')}</p>
          {(links?.liveDemoUrl || isRepo(links?.githubUrl)) && (
            <p className="ways">
              {links.liveDemoUrl && (
                <a className="go" href={links.liveDemoUrl}>
                  Try it live
                </a>
              )}
              {isRepo(links.githubUrl) && (
                <a className="go quiet" href={links.githubUrl}>
                  Read the code
                </a>
              )}
            </p>
          )}
        </div>
      </header>
      <div className="read">
        <Part title="Why it exists">
          {project.why.map(p => (
            <p key={p} className="big">
              {p}
            </p>
          ))}
        </Part>
        <Demo />
        <Part title="How it works">
          {project.how.map(([h, p]) => (
            <div key={h} className="idea">
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
        </Part>
        {project.numbers.length > 0 && (
          <Part title="What it measured">
            <dl className="numbers">
              {project.numbers.map(([v, t]) => (
                <div key={v}>
                  <dt>{v}</dt>
                  <dd>{t}</dd>
                </div>
              ))}
            </dl>
          </Part>
        )}
        <Part title="The small print">
          <dl className="facts">
            <dt>My part</dt>
            <dd>{project.who}</dd>
            {project.period && (
              <>
                <dt>When</dt>
                <dd>{project.period.replace(/ – /, ' to ').replace('Present', 'now')}</dd>
              </>
            )}
            <dt>Built with</dt>
            <dd>{project.techStack.join(', ')}</dd>
            {essay && (
              <>
                <dt>I wrote about it</dt>
                <dd>
                  <Link to={`/blog/${essay.slug}`}>{essay.title}</Link>
                </dd>
              </>
            )}
            {project.citations?.length > 0 && (
              <>
                <dt>Papers behind it</dt>
                <dd>
                  <ul>
                    {project.citations.map(c => (
                      <li key={c.url}>
                        <a href={c.url}>{c.title}</a>, {c.authors}
                      </li>
                    ))}
                  </ul>
                </dd>
              </>
            )}
          </dl>
        </Part>
      </div>
      <Next to={`/projects/${next.slug}`} ms={next.ms} title={next.plainTitle} line={next.line} label="Next project" />
    </article>
  );
};

const ProjectPage = () => {
  const { slug } = useParams(), i = projects.findIndex(p => p.slug === slug);
  if (i < 0) return <NotFound />;
  return <Story key={slug} project={projects[i]} next={projects[(i + 1) % projects.length]} />;
};

export default ProjectPage;
