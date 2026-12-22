import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import { useLine } from '../line';
import { findProject, postPath, posts, profile, projectPath, projects, shortDate } from '../content';

const Station = ({ id, label, className = '', children }) => (
  <section id={id} data-station={id} className="station" aria-label={label}>
    <div className={`caption ${className}`}>{children}</div>
  </section>
);

const ProjectStation = ({ slug }) => {
  const p = findProject(slug);
  return (
    <Station id={p.station} label={p.name}>
      <h2><Link to={projectPath(p)}>{p.name}</Link></h2>
      <p>{p.caption}</p>
      <Link className="go" to={projectPath(p)} aria-label={`Read about ${p.name}`}>Read how it works</Link>
    </Station>
  );
};

/** Captions appear while their drawing is held still. */
const useCaptions = () => {
  useEffect(() => {
    const items = [...document.querySelectorAll('[data-station]')];
    let queued = 0;
    const update = () => {
      queued = 0;
      const h = window.innerHeight;
      for (const el of items) {
        const r = el.getBoundingClientRect();
        el.classList.toggle('on', r.top < h * 0.16 && r.bottom > h * 0.90);
      }
    };
    const ask = () => { queued ||= requestAnimationFrame(update); };
    // reaching a caption by keyboard brings its drawing to rest as well
    const focus = e => {
      const el = e.target.closest?.('[data-station]');
      if (el && !el.classList.contains('on')) window.scrollTo(0, el.offsetTop + window.innerHeight * 0.12);
    };
    document.addEventListener('focusin', focus);
    update();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(queued);
      document.removeEventListener('focusin', focus);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
    };
  }, []);
};

const Home = () => {
  useLine('landing');
  useCaptions();
  const [now, ...before] = profile.experience;
  const school = profile.education[0];

  return (
    <main id="content" tabIndex={-1} className="journey">
      <Station id="top" label="Introduction" className="intro">
        <h1>{profile.name}</h1>
        <p className="say">I build AI systems that have to be right: voice agents, document tools and financial software.</p>
        <p className="shortcuts">
          Follow the line, or go straight to{' '}
          {projects.map((p, i) => (
            <span key={p.slug}>
              {i === projects.length - 1 && 'or '}
              <Link to={projectPath(p)}>{p.short}</Link>
              {i < projects.length - 1 ? ', ' : '.'}
            </span>
          ))}
        </p>
      </Station>

      <ProjectStation slug="first-principles-slm-compression" />
      <ProjectStation slug="autonomous-course-engine" />
      <ProjectStation slug="reservoir-evergreen-analytics" />

      <Station id="about" label="About me">
        <h2>A model only knows what it was trained on. So what was I trained on?</h2>
        <dl className="life">
          {[now, ...before].map(job => (
            <div key={job.id}>
              <dt>{job.organization}</dt>
              <dd>{job.role}, {job.period.replace(' - Present', ' to now').replace(' - ', ' to ')}</dd>
            </div>
          ))}
          <div>
            <dt>IIT Indore</dt>
            <dd>{school.degree}, {school.field}, {school.period.replace(/^Graduated \w+ /, '')}</dd>
          </div>
        </dl>
        <a className="go" href="/assets/resume.pdf">Resume (PDF)</a>
      </Station>

      <ProjectStation slug="realtime-voice-cx-agent" />

      <Station id="writing" label="Writing">
        <h2>Things I wrote down</h2>
        <ul className="notes">
          {posts.map(p => (
            <li key={p.slug}>
              <Link to={postPath(p)}>{p.title}</Link>
              <span>{shortDate(p.date)}</span>
            </li>
          ))}
        </ul>
      </Station>

      <Station id="contact" label="Contact" className="end">
        <h2>What are you working on?</h2>
        <p>I am in Hyderabad, and open to working remotely or moving. The best way to reach me is email.</p>
        <a className="go big" href={`mailto:${profile.email}`}>{profile.email}</a>
        <p className="also">
          <a href={profile.social.linkedin}>LinkedIn</a>
          <a href={profile.social.github}>GitHub</a>
          <a href={profile.topmateUrl}>Book a call</a>
          <Link to="/projects">All projects</Link>
        </p>
      </Station>
      <noscript><Footer /></noscript>
    </main>
  );
};

export default Home;
