import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import Button from '../../common/Button/Button';
import styles from './Hero.module.css';

const Hero = ({ profile }) => {
  return (
    <section className={styles.hero} id="home" aria-label="Introduction">
      <motion.div
        className={styles.inner}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className={styles.eyebrow}>
          {profile.name} · {profile.title}
        </p>

        <h1 className={styles.headline}>{profile.headline}</h1>

        <p className={styles.intro}>{profile.tagline}</p>

        <p className={styles.meta}>
          {profile.credential} · {profile.location}
        </p>

        <div className={styles.actions}>
          <Button variant="primary" href={`mailto:${profile.email}`}>
            Email me
          </Button>
          <Button
            variant="secondary"
            href="/assets/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            Resume
          </Button>
          {profile.social.github && (
            <a
              href={profile.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.textLink}
            >
              GitHub
            </a>
          )}
          {profile.social.linkedin && (
            <a
              href={profile.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.textLink}
            >
              LinkedIn
            </a>
          )}
        </div>
      </motion.div>
    </section>
  );
};

Hero.propTypes = {
  profile: PropTypes.shape({
    name: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    headline: PropTypes.string.isRequired,
    tagline: PropTypes.string.isRequired,
    credential: PropTypes.string,
    location: PropTypes.string,
    email: PropTypes.string.isRequired,
    social: PropTypes.shape({
      github: PropTypes.string,
      linkedin: PropTypes.string,
    }).isRequired,
  }).isRequired,
};

export default Hero;
