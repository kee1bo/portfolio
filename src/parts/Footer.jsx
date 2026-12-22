import { Link } from 'react-router-dom';
import profile from '../data/profile.json';

const Footer = () => (
  <footer className="footer">
    <p className="footer-ask">What are you working on?</p>
    <a className="act" href={`mailto:${profile.email}`}>{profile.email}</a>
    <ul className="footer-links">
      <li><Link to="/projects">Projects</Link></li>
      <li><a href="/assets/resume.pdf">Resume</a></li>
      <li><a href={profile.social.linkedin}>LinkedIn</a></li>
      <li><a href={profile.social.github}>GitHub</a></li>
      <li><a href={profile.social.medium}>Medium</a></li>
    </ul>
    <p className="footer-name">Neerudi Sai Vikas, Hyderabad</p>
  </footer>
);

export default Footer;
