import Button from '../common/Button/Button';
import styles from './NotFound.module.css';

const NotFound = () => {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>This page doesn&apos;t exist.</h1>
        <p className={styles.text}>
          It may have moved. The homepage and the project list are good places
          to start.
        </p>
        <div className={styles.actions}>
          <Button variant="primary" href="/">
            Home
          </Button>
          <Button variant="secondary" href="/projects">
            Projects
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
