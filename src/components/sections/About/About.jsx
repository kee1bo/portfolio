import { motion, useReducedMotion } from 'framer-motion';
import PropTypes from 'prop-types';
import Section from '../../common/Section/Section';
import styles from './About.module.css';

const CAPABILITY_CLUSTERS = [
  {
    title: 'Foundational LLMs & Compression',
    items: 'PyTorch from-scratch Transformers, RoPE, Shannon entropy patching, CSA2 KV-cache sharing',
  },
  {
    title: 'Real-Time Voice & Hybrid RAG',
    items: 'Twilio / Deepgram sub-350ms streaming, Qdrant HNSW + BM25 RRF, out-of-prompt AuthZ',
  },
  {
    title: 'Bitemporal & Quantitative Engines',
    items: '28-digit Decimal bridges, as_known_at lineage cutoffs, HMM + PPO regime policies',
  },
  {
    title: 'Async Multi-Tenant Infrastructure',
    items: 'FastAPI, PostgreSQL, TimescaleDB, Redis context pruning, lease-fenced worker pools',
  },
];

const About = ({ profile }) => {
  const reduceMotion = useReducedMotion();

  return (
    <Section
      id="experience"
      title="Experience & capabilities"
      subtitle="Four years shipping applied AI systems end to end, from client architecture to inference internals."
    >
      <div className={styles.layout}>
        {/* Left Column: Specular Liquid-Mercury Light Filament Timeline */}
        <div className={styles.spineCol}>
          <div className={styles.mercuryFilament} aria-hidden="true" />

          <ol className={styles.timeline}>
            {profile.experience.map((job, idx) => (
              <motion.li
                key={job.id}
                className={styles.timelineItem}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <span
                  className={idx === 0 ? styles.pearlActive : styles.pearl}
                  aria-hidden="true"
                />
                <span className={styles.period}>
                  {job.period.replace(/–|—/g, '-')}
                </span>
                <h3 className={styles.role}>{job.role}</h3>
                <p className={styles.org}>{job.organization}</p>
                <p className={styles.summary}>{job.summary}</p>
              </motion.li>
            ))}

            {profile.education.map(school => (
              <motion.li
                key={school.institution}
                className={styles.timelineItem}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.5,
                  delay: 0.16,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <span className={styles.pearl} aria-hidden="true" />
                <span className={styles.period}>
                  {school.period.replace(/–|—/g, '-')}
                </span>
                <h3 className={styles.role}>
                  {school.degree}, {school.field}
                </h3>
                <p className={styles.org}>{school.institution}</p>
              </motion.li>
            ))}
          </ol>
        </div>

        {/* Right Column: Staggered Smoked-Obsidian Glass Monoliths */}
        <div className={styles.domainGrid}>
          {CAPABILITY_CLUSTERS.map((cluster, idx) => (
            <motion.div
              key={cluster.title}
              className={`${styles.domainMonolith} ${
                idx % 2 === 1 ? styles.monolithOffset : ''
              }`}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <h3 className={styles.domainTitle}>{cluster.title}</h3>
              <p className={styles.domainBody}>{cluster.items}</p>
            </motion.div>
          ))}
        </div>
      </div>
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
