import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, EnvelopeSimple } from '@phosphor-icons/react';
import PropTypes from 'prop-types';
import RiverCanvas from '../../common/RiverCanvas/RiverCanvas';
import styles from './Hero.module.css';

const Hero = ({ profile }) => {
  const reduceMotion = useReducedMotion();

  return (
    <section className={styles.hero} id="home" aria-label="Introduction">
      {/* Full-Viewport Live WebGL "Reverse Flow" Ocean Surge & Parting Foam Shader */}
      <RiverCanvas variant="hero" className={styles.shaderStage} />

      {/* Subtle Darkroom Readability Veil */}
      <div className={styles.vignette} aria-hidden="true" />

      {/* High-Contrast Platinum-White Typography in the Abyssal Upper-Left */}
      <div className={styles.container}>
        <motion.div
          className={styles.copyBlock}
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className={styles.eyebrow}>{profile.title}</p>

          <h1 className={styles.headline}>
            Ambiguous problems, turned into production AI.
          </h1>

          <p className={styles.subtext}>
            From first client call to production: sub-second voice agents,
            hybrid search, and bitemporal financial engines where every number
            reconciles.
          </p>

          <div className={styles.actions}>
            <a href={`mailto:${profile.email}`} className={styles.primaryBtn}>
              <EnvelopeSimple size={17} weight="regular" />
              <span>Email me</span>
            </a>
            <Link to="/projects" className={styles.secondaryBtn}>
              <span>Explore all work</span>
              <ArrowRight size={16} weight="regular" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

Hero.propTypes = {
  profile: PropTypes.shape({
    title: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
  }).isRequired,
};

export default Hero;
