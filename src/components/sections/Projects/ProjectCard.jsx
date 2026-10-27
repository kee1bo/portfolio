import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import ProjectSchematic from '../../common/ProjectSchematic/ProjectSchematic';
import styles from './ProjectCard.module.css';

const ProjectCard = ({ project }) => {
  return (
    <Link to={`/projects/${project.slug}`} className={styles.card}>
      <ProjectSchematic slug={project.slug} className={styles.figure} />
      <div className={styles.body}>
        <span className={styles.meta}>{project.plainMeta}</span>
        <h3 className={styles.title}>{project.plainTitle}</h3>
        <p className={styles.summary}>{project.plainSummary}</p>
        <span className={styles.link}>How it works →</span>
      </div>
    </Link>
  );
};

ProjectCard.propTypes = {
  project: PropTypes.shape({
    slug: PropTypes.string.isRequired,
    plainTitle: PropTypes.string.isRequired,
    plainMeta: PropTypes.string,
    plainSummary: PropTypes.string.isRequired,
  }).isRequired,
};

export default ProjectCard;
