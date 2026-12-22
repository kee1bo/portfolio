import { ArrowUpRight, EnvelopeSimple } from '@phosphor-icons/react';
import PropTypes from 'prop-types';
import Button from '../../common/Button/Button';
import RiverCanvas from '../../common/RiverCanvas/RiverCanvas';
import styles from './Contact.module.css';

const Contact = ({ profile }) => {
  return (
    <section
      id="contact"
      className={styles.section}
      aria-labelledby="contact-title"
    >
      {/* Full-Bleed Live Reverse-Flow Shoreline Surf Closing the Page */}
      <RiverCanvas variant="horizon" className={styles.horizonShader} />

      <div className={styles.container}>
        <div className={styles.content}>
          <h2 id="contact-title" className={styles.title}>
            Building an AI system where latency or accuracy cannot slip?
          </h2>
          <p className={styles.lead}>
            Open to forward-deployed and applied AI engineering roles. Direct
            email reaches me fastest.
          </p>
          <div className={styles.actions}>
            <Button variant="primary" href={`mailto:${profile.email}`}>
              <EnvelopeSimple size={17} weight="regular" />
              <span>Email me</span>
            </Button>
            {profile.social.linkedin && (
              <Button
                variant="secondary"
                href={profile.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>LinkedIn</span>
                <ArrowUpRight size={15} weight="regular" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

Contact.propTypes = {
  profile: PropTypes.shape({
    email: PropTypes.string.isRequired,
    social: PropTypes.shape({
      linkedin: PropTypes.string,
    }).isRequired,
  }).isRequired,
};

export default Contact;
