import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../common/Button/Button';
import ProjectSchematic from '../common/ProjectSchematic/ProjectSchematic';
import NotFound from './NotFound';
import { getDeploymentByProject } from '../../config/deployments';
import projectsData from '../../data/projects.json';
import styles from './DeploymentRedirectPage.module.css';

const DeploymentRedirectPage = () => {
  const { redirectSlug } = useParams();
  const navigate = useNavigate();

  const entry = getDeploymentByProject(redirectSlug);

  const allProjects = [
    ...(projectsData.featured || []),
    ...(projectsData.tier2Builds || []),
  ];
  const project = entry
    ? allProjects.find(p => p.slug === entry.projectSlug || p.id === entry.id)
    : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (entry?.liveDemoUrl && /^https?:\/\//i.test(entry.liveDemoUrl)) {
      const timer = setTimeout(() => {
        window.location.replace(entry.liveDemoUrl);
      }, 450);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [entry]);

  if (!entry) {
    return <NotFound />;
  }

  const isExternalConfigured =
    entry.liveDemoUrl && /^https?:\/\//i.test(entry.liveDemoUrl);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <motion.div
          className={styles.gatewayCard}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className={styles.terminalHeader}>
            <div className={styles.dots}>
              <span />
              <span />
              <span />
            </div>
            <span className={styles.terminalTitle}>
              DEPLOYMENT_GATEWAY // {entry.redirectPath}
            </span>
            <span className={styles.statusChip}>{entry.status}</span>
          </div>

          <div className={styles.body}>
            <div className={styles.gatewaySplit}>
              <div className={styles.gatewayCopy}>
                <span className={styles.badgeLabel}>
                  {entry.badgeLabel}
                  {entry.badgeSubtext ? ` • ${entry.badgeSubtext}` : ''}
                </span>

                <h1 className={styles.title}>{entry.title}</h1>

                <p className={styles.description}>
                  {isExternalConfigured
                    ? `Redirecting to live microservice endpoint (${entry.liveDemoUrl})...`
                    : project?.oneLineHook ||
                      project?.description ||
                      'Centralized deployment routing endpoint managed via src/config/deployments.ts.'}
                </p>

                {/* Telemetry Metadata Table */}
                <div className={styles.telemetryGrid}>
                  <div className={styles.telemetryItem}>
                    <span className={styles.tKey}>INTERNAL REDIRECT SLUG</span>
                    <code className={styles.tVal}>{entry.redirectPath}</code>
                  </div>
                  <div className={styles.telemetryItem}>
                    <span className={styles.tKey}>CONTAINER SERVICE</span>
                    <code className={styles.tVal}>
                      {entry.containerService || 'fastapi-microservice'}:
                      {entry.defaultPort || 8000}
                    </code>
                  </div>
                  <div className={styles.telemetryItem}>
                    <span className={styles.tKey}>REGISTRY SOURCE</span>
                    <code className={styles.tVal}>
                      src/config/deployments.ts
                    </code>
                  </div>
                  <div className={styles.telemetryItem}>
                    <span className={styles.tKey}>LIVE CONTAINER URL</span>
                    <code className={styles.tVal}>
                      {isExternalConfigured
                        ? entry.liveDemoUrl
                        : 'SANDBOX_SPEC_MODE (Internal Case Study Active)'}
                    </code>
                  </div>
                </div>
              </div>

              <div className={styles.gatewaySchematicCol}>
                <ProjectSchematic
                  slug={entry.projectSlug || entry.id}
                  variant="large"
                />
              </div>
            </div>

            {project?.architectureDiagram && (
              <div className={styles.diagramPreview}>
                <span className={styles.diagramLabel}>
                  SYSTEM REQUEST FLOW SCHEMATIC
                </span>
                <pre className={styles.preBlock}>
                  <code>{project.architectureDiagram}</code>
                </pre>
              </div>
            )}

            <div className={styles.actions}>
              {isExternalConfigured ? (
                <Button
                  variant="primary"
                  size="large"
                  href={entry.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Live Container Immediately ↗
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="large"
                  onClick={() => navigate(entry.caseStudyPath)}
                >
                  Open Interactive Case Study &amp; Trace Simulator →
                </Button>
              )}

              {entry.githubUrl && (
                <Button
                  variant="secondary"
                  size="large"
                  href={entry.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View GitHub Checkpoints ↗
                </Button>
              )}

              <Button
                variant="ghost"
                size="large"
                onClick={() => navigate('/projects')}
              >
                ← All Deployments Registry
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DeploymentRedirectPage;
