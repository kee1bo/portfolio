import PropTypes from 'prop-types';
import Section from '../../common/Section/Section';
import styles from './About.module.css';

const About = ({ profile }) => {
  return (
    <Section id="experience" title="Experience">
      <ul className={styles.list}>
        {profile.experience.map(job => (
          <li key={job.id} className={styles.item}>
            <span className={styles.period}>{job.period}</span>
            <div>
              <h3 className={styles.role}>
                {job.role}
                <span className={styles.org}> · {job.organization}</span>
              </h3>
              <p className={styles.summary}>{job.summary}</p>
            </div>
          </li>
        ))}
        {profile.education.map(school => (
          <li key={school.institution} className={styles.item}>
            <span className={styles.period}>{school.period}</span>
            <div>
              <h3 className={styles.role}>
                {school.degree}, {school.field}
                <span className={styles.org}> · {school.institution}</span>
              </h3>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
};

About.propTypes = {
  profile: PropTypes.shape({
    experience: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        period: PropTypes.string.isRequired,
        role: PropTypes.string.isRequired,
        organization: PropTypes.string.isRequired,
        summary: PropTypes.string.isRequired,
      })
    ).isRequired,
    education: PropTypes.arrayOf(
      PropTypes.shape({
        degree: PropTypes.string.isRequired,
        field: PropTypes.string.isRequired,
        institution: PropTypes.string.isRequired,
        period: PropTypes.string.isRequired,
      })
    ).isRequired,
  }).isRequired,
};

export default About;
