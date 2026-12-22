import { Link } from 'react-router-dom';
import { profile } from '../content';

const Footer = () => (
  <footer className="foot">
    <p>
      {profile.name}, {profile.location.split(' · ')[0]}
    </p>
    <ul>
      <li><a href={`mailto:${profile.email}`}>Email</a></li>
      <li><a href={profile.social.linkedin}>LinkedIn</a></li>
      <li><a href={profile.social.github}>GitHub</a></li>
      <li><a href={profile.social.medium}>Medium</a></li>
      <li><a href="/assets/resume.pdf">Resume</a></li>
      <li><Link to="/projects">All projects</Link></li>
    </ul>
  </footer>
);

export default Footer;
