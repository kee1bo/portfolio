import { Link } from 'react-router-dom';
import profile from '../data/profile.json';
import { projects, essays } from '../data/moments';

const Footer = () => (
  <footer className="foot">
    <div>
      <h2>Projects</h2>
      <ul className="two">
        {projects.map(p => (
          <li key={p.slug}>
            <Link to={`/projects/${p.slug}`}>{p.short}</Link>
          </li>
        ))}
      </ul>
    </div>
    <div>
      <h2>Writing</h2>
      <ul>
        {essays.map(p => (
          <li key={p.slug}>
            <Link to={`/blog/${p.slug}`}>{p.title}</Link>
          </li>
        ))}
      </ul>
    </div>
    <div>
      <h2>Find me</h2>
      <ul>
        <li>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </li>
        <li>
          <a href={profile.social.linkedin}>LinkedIn</a>
        </li>
        <li>
          <a href={profile.social.github}>GitHub</a>
        </li>
        <li>
          <a href="/assets/resume.pdf">Resume (PDF)</a>
        </li>
      </ul>
      <p>Hyderabad, India. Open to remote and relocation.</p>
    </div>
  </footer>
);

export default Footer;
