import { ArrowUpRight } from '@phosphor-icons/react';
import PropTypes from 'prop-types';
import styles from './Footer.module.css';

const Footer = ({ social }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <p className={styles.copyright}>© {currentYear} Neerudi Sai Vikas</p>

        <div className={styles.social}>
          <a
            href="/assets/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
          >
            <span>Resume</span>
            <ArrowUpRight size={13} weight="regular" />
          </a>
          {social.github && (
            <a
              href={social.github}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.footerLink}
            >
              <span>GitHub</span>
              <ArrowUpRight size={13} weight="regular" />
            </a>
          )}
          {social.linkedin && (
            <a
              href={social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.footerLink}
            >
              <span>LinkedIn</span>
              <ArrowUpRight size={13} weight="regular" />
            </a>
          )}
        </div>
      </div>
    </footer>
  );
};

Footer.propTypes = {
  social: PropTypes.shape({
    github: PropTypes.string,
    linkedin: PropTypes.string,
  }).isRequired,
};

export default Footer;
