import { Link, useParams } from 'react-router-dom';
import Footer from '../components/Footer';
import Sections from '../components/Sections';
import NotFound from './NotFound';
import { useLine } from '../line';
import { liveUrl } from '../config/deployments';
import { findProject, postPath, posts, projectPath, projects } from '../content';

// Upright drawings stand beside the words; the line comes in over or under them.
const TALL = { stairs: 'under', cairn: 'under', well: 'over', record: 'over', rosette: 'over' };

const Page = ({ project: p }) => {
  useLine('page', p.drawing);
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const article = posts.find(q => q.project === p.slug);
  const demo = liveUrl(p.slug);

  return (
    <>
      <main id="content" tabIndex={-1} className="page" key={p.slug}>
        <article>
          <header className={`open${TALL[p.drawing] ? ' tall' : ''}`}>
            <div className="stage" data-line="stage" data-entry={TALL[p.drawing]} aria-hidden="true" />
            <h1>{p.name}</h1>
            <p className="lead">{p.lead}</p>
          </header>

          <div className="body">
            <aside className="facts" aria-label="At a glance">
              {p.facts.length > 0 && (
                <dl>
                  {p.facts.map(f => (
                    <div key={f.text}>
                      <dt>{f.value}</dt>
                      <dd>{f.text}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <p>{p.when}<br />{p.role}</p>
              <p>Built with {p.stack.slice(0, -1).join(', ')} and {p.stack[p.stack.length - 1]}.</p>
              {demo && <p><a href={demo}>Open the demo</a></p>}
              {article && <p>I also wrote about this: <Link to={postPath(article)}>{article.title}</Link></p>}
            </aside>
            <Sections sections={p.sections} toy={p.toy} />
            {p.citations && (
              <section className="prose papers">
                <h2>Papers this builds on</h2>
                <ul>
                  {p.citations.map(c => (
                    <li key={c.url}><a href={c.url}>{c.title}</a> {c.authors}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </article>
        <nav className="next" aria-label="Next project">
          <p>Next project</p>
          <Link to={projectPath(next)} data-line="next">{next.name}</Link>
        </nav>
      </main>
      <Footer />
    </>
  );
};

const Project = () => {
  const project = findProject(useParams().slug);
  return project ? <Page project={project} /> : <NotFound />;
};

export default Project;
