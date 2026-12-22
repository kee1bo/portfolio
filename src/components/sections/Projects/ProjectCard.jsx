import { Link } from 'react-router-dom';
import { ArrowUpRight } from '@phosphor-icons/react';
import PropTypes from 'prop-types';
import ProjectSchematic from '../../common/ProjectSchematic/ProjectSchematic';
import styles from './ProjectCard.module.css';

const ProjectCard = ({ project }) => {
  return (
    <Link to={`/projects/${project.slug}`} className={styles.card}>
      <ProjectSchematic slug={project.slug} className={styles.figure} />
      <div className={styles.body}>
        <span className={styles.meta}>
          {project.plainMeta ? project.plainMeta.replace(/–|—/g, '-') : ''}
        </span>
        <h3 className={styles.title}>{project.plainTitle}</h3>
        <p className={styles.summary}>{project.plainSummary}</p>
        <span className={styles.link}>
          <span>Read case study</span>
          <ArrowUpRight size={15} weight="regular" />
        </span>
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
