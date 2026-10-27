import PropTypes from 'prop-types';
import Section from '../../common/Section/Section';
import Button from '../../common/Button/Button';
import styles from './Contact.module.css';

const Contact = ({ profile }) => {
  return (
    <Section id="contact" title="Contact">
      <p className={styles.lead}>
        I&apos;m looking for forward-deployed and applied AI roles. Email is the
        fastest way to reach me.
      </p>
      <div className={styles.actions}>
        <Button variant="primary" href={`mailto:${profile.email}`}>
          {profile.email}
        </Button>
        {profile.social.linkedin && (
          <Button
            variant="secondary"
            href={profile.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </Button>
        )}
      </div>
    </Section>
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
