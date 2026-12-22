import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react';
import PropTypes from 'prop-types';
import Section from '../../common/Section/Section';
import ProjectSchematic from '../../common/ProjectSchematic/ProjectSchematic';
import styles from './Projects.module.css';

const ORDER_PRIORITY = {
  'reservoir-evergreen-analytics': 0,
  'realtime-voice-cx-agent': 1,
  'autonomous-course-engine': 2,
  'first-principles-slm-compression': 3,
};

const cleanDashes = str => (str ? str.replace(/–|—/g, '-') : '');

const Projects = ({ projects }) => {
  const reduceMotion = useReducedMotion();

  const ordered = [...projects].sort(
    (a, b) => (ORDER_PRIORITY[a.slug] ?? 99) - (ORDER_PRIORITY[b.slug] ?? 99)
  );

  return (
    <Section
      id="work"
      title="Selected work"
      subtitle="Production AI and financial systems shipped with deterministic guardrails."
    >
      <div className={styles.bentoGrid}>
        {ordered.map((project, index) => {
          // 4-cell asymmetric rhythm: Row 1 is [Wide 7-col, Compact 5-col], Row 2 is [Compact 5-col, Wide 7-col]
          const isWide = index === 0 || index === 3;
          const surfaceClass =
            index === 0
              ? styles.tileSeasonal
              : index === 2
                ? styles.tileSubtle
                : styles.tileElevated;

          return (
            <motion.article
              key={project.id}
              className={`${styles.tile} ${
                isWide ? styles.tileWide : styles.tileCompact
              } ${surfaceClass}`}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{
                duration: 0.5,
                delay: (index % 2) * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <Link
                to={`/projects/${project.slug}`}
                className={isWide ? styles.wideInner : styles.compactInner}
              >
                <div className={styles.copyBlock}>
                  <span className={styles.meta}>
                    {cleanDashes(project.plainMeta)}
                  </span>
                  <h3 className={styles.title}>{project.plainTitle}</h3>
                  <p className={styles.summary}>{project.plainSummary}</p>

                  <div className={styles.tileFooter}>
                    {project.keyMetrics?.[0] && (
                      <span className={styles.inlineMetric}>
                        {cleanDashes(project.keyMetrics[0].value)}{' '}
                        {cleanDashes(project.keyMetrics[0].label)}
                      </span>
                    )}
                    <span className={styles.cardAction}>
                      <span>Read case study</span>
                      <ArrowUpRight size={15} weight="regular" />
                    </span>
                  </div>
                </div>

                <div className={styles.visualBlock}>
                  <ProjectSchematic
                    slug={project.slug}
                    className={styles.schematicBox}
                  />
                </div>
              </Link>
            </motion.article>
          );
        })}
      </div>

      <div className={styles.sectionFooter}>
        <Link to="/projects" className={styles.allLink}>
          <span>Explore all work</span>
          <ArrowRight size={15} weight="regular" />
        </Link>
      </div>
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
      keyMetrics: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string.isRequired,
          label: PropTypes.string.isRequired,
        })
      ),
    })
  ).isRequired,
};

export default Projects;
