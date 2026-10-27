import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProjectCard from '../sections/Projects/ProjectCard';
import projectsData from '../../data/projects.json';
import styles from './AllProjectsPage.module.css';

const AllProjectsPage = () => {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const groups = [
    { title: 'Main projects', projects: projectsData.featured || [] },
    { title: 'Smaller builds', projects: projectsData.tier2Builds || [] },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <Link to="/" className={styles.back}>
          ← Home
        </Link>

        <header className={styles.header}>
          <h1 className={styles.title}>Projects</h1>
          <p className={styles.intro}>
            Things I&apos;ve built for clients and on my own. Client work is
            described at the level of how it works; the code and data stay
            private.
          </p>
        </header>

        {groups.map(group => (
          <section key={group.title} className={styles.group}>
            <h2 className={styles.label}>{group.title}</h2>
            <div className={styles.grid}>
              {group.projects.map(project => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default AllProjectsPage;
