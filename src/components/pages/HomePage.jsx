import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../sections/Hero/Hero';
import Projects from '../sections/Projects/Projects';
import About from '../sections/About/About';
import Blog from '../sections/Blog/Blog';
import Contact from '../sections/Contact/Contact';
import RiverCanvas from '../common/RiverCanvas/RiverCanvas';
import profileData from '../../data/profile.json';
import projectsData from '../../data/projects.json';
import blogData from '../../data/blog.json';
import styles from './HomePage.module.css';

const homeProjects = projectsData.featured.filter(project => project.pinned);

const HomePage = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, [hash]);

  return (
    <div className={styles.pageStage}>
      <Hero profile={profileData} />

      <div className={styles.riverRealm}>
        {/* Subtle physical WebGL dark-water specular caustics across the dark realm */}
        <div className={styles.ambientCanvasWrap} aria-hidden="true">
          <RiverCanvas variant="ambient" />
        </div>

        <div className={styles.realmContent}>
          <Projects projects={homeProjects} />
          <About profile={profileData} />
          <Blog posts={blogData.posts} />
          <Contact profile={profileData} />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
