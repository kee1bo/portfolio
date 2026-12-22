import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { headerProgress, useScene } from '../hall/HallContext';
import { findPost, findProject, projects } from '../data/words';
import { HANDS } from '../hands';
import Through from '../parts/Through';
import NotFound from './NotFound';

const Project = ({ project }) => {
  const Hand = HANDS[project.key];
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const essay = project.essay && findPost(project.essay);
  const scene = useMemo(() => ({ type: 'page', key: project.key, progress: headerProgress }), [project.key]);
  useScene(scene);

  return (
    <article className="page" id="content">
      <header className="page-head">
        <h1 tabIndex={-1}>{project.title}</h1>
        <p className="page-line">{project.line}</p>
        <p className="page-meta">{[project.context, project.period?.replace('–', 'to').replace('Present', 'now')].filter(Boolean).join(', ')}</p>
      </header>

      <div className="reading">
        <div className="lead">{project.lead.map(text => <p key={text}>{text}</p>)}</div>
      </div>

      <Hand />

      <div className="reading">
        {project.sections.map(section => (
          <section key={section.h}>
            <h2>{section.h}</h2>
            {section.p.map(text => <p key={text}>{text}</p>)}
          </section>
        ))}

        {project.numbers.length > 0 && (
          <dl className="numbers">
            {project.numbers.map(([value, label]) => (
              <div key={label}><dt>{value}</dt><dd>{label}</dd></div>
            ))}
          </dl>
        )}

        <section className="small">
          <h2>Built with</h2>
          <p>{project.tools.join(', ')}.</p>
        </section>
        {project.reading && (
          <section className="small">
            <h2>Papers I leaned on</h2>
            <ul>{project.reading.map(([title, url]) => <li key={url}><a href={url}>{title}</a></li>)}</ul>
          </section>
        )}
        {essay && (
          <section className="small">
            <h2>I wrote more about this</h2>
            <p><Link to={`/blog/${essay.slug}`}>{essay.title}</Link></p>
          </section>
        )}
      </div>

      <nav className="onward" aria-label="Next project">
        <p>The next mirror</p>
        <Through to={`/projects/${next.slug}`}>
          <span className="onward-title">{next.title}</span>
          <span className="onward-line">{next.line}</span>
        </Through>
      </nav>
    </article>
  );
};

const ProjectPage = () => {
  const { slug } = useParams();
  const project = findProject(slug);
  return project ? <Project key={slug} project={project} /> : <NotFound />;
};

export default ProjectPage;
