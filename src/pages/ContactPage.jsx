import { Link } from 'react-router-dom';
import profile from '../data/profile.json';
import { HOOKS } from '../data/eyes';
import { usePicture } from '../gen/stage';

const ContactPage = () => {
  usePicture(HOOKS, undefined, true);
  return (
    <div className="hero contact">
      <div>
        <h1>I am listening.</h1>
        <p className="lead">Tell me what you are building, or what keeps going wrong with it.</p>
        <p className="mail">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
        <p className="ways">
          <a className="go" href={profile.social.linkedin}>
            LinkedIn
          </a>
          <a className="go" href={profile.social.github}>
            GitHub
          </a>
          <a className="go" href="/assets/resume.pdf">
            Resume (PDF)
          </a>
        </p>
        <p className="meta">
          Hyderabad, India. Open to remote and relocation. Or look through <Link to="/projects">the projects</Link> first.
        </p>
      </div>
    </div>
  );
};

export default ContactPage;
