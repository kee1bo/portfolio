import PropTypes from 'prop-types';
import styles from './Footer.module.css';

const Footer = ({ social }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <p className={styles.copyright}>
          © {currentYear} Neerudi Sai Vikas
        </p>
        <div className={styles.social}>
          <a href="/assets/resume.pdf" target="_blank" rel="noopener noreferrer">
            Resume
          </a>
          {social.github && (
            <a href={social.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          )}
          {social.linkedin && (
            <a href={social.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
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
