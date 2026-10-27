import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../common/Button/Button';
import styles from './NotFound.module.css';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.notFound}>
      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className={styles.codeTag}>HTTP 404 // ROUTE_NOT_RESOLVED</span>
        <h1 className={styles.title}>404</h1>
        <h2 className={styles.subtitle}>Endpoint or Case Study Not Found</h2>
        <p className={styles.description}>
          The requested route or deployment slug does not exist in <code>src/config/deployments.ts</code>.
        </p>
        <div className={styles.actions}>
          <Button variant="primary" size="large" onClick={() => navigate('/')}>
            ← Return to Portfolio Overview
          </Button>
          <Button
            variant="secondary"
            size="large"
            onClick={() => navigate('/projects')}
          >
            Open Deployment Registry
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
