import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import Section from '../../common/Section/Section';
import styles from './Projects.module.css';

const Projects = ({ projects }) => {
  return (
    <Section id="work" title="Selected work">
      <ul className={styles.list}>
        {projects.map(project => (
          <li key={project.id} className={styles.item}>
            <div className={styles.head}>
              <h3 className={styles.title}>{project.plainTitle}</h3>
              <span className={styles.meta}>{project.plainMeta}</span>
            </div>
            <p className={styles.summary}>{project.plainSummary}</p>
            <Link to={`/projects/${project.slug}`} className={styles.link}>
              How it works →
            </Link>
          </li>
        ))}
      </ul>

      <Link to="/projects" className={styles.allLink}>
        See all projects →
      </Link>
    </Section>
  );
};

Projects.propTypes = {
  projects: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      slug: PropTypes.string.isRequired,
      plainTitle: PropTypes.string.isRequired,
      plainMeta: PropTypes.string,
      plainSummary: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default Projects;
