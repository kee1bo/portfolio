import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ProjectSchematic from '../common/ProjectSchematic/ProjectSchematic';
import Button from '../common/Button/Button';
import NotFound from './NotFound';
import projectsData from '../../data/projects.json';
import { getDeploymentByProject } from '../../config/deployments';
import styles from './ProjectCaseStudyPage.module.css';

const allProjects = [
  ...(projectsData.featured || []),
  ...(projectsData.tier2Builds || []),
];

// A bare profile URL (github.com/user) is not a project repo.
const isRepoUrl = url => /github\.com\/[^/]+\/[^/]+/.test(url || '');

const Block = ({ title, children }) => (
  <section className={styles.block}>
    <h2 className={styles.label}>{title}</h2>
    {children}
  </section>
);

const ProjectCaseStudyPage = () => {
  const { slug } = useParams();
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setActiveStep(0);
  }, [slug]);

  const index = allProjects.findIndex(p => p.slug === slug || p.id === slug);
  if (index === -1) {
    return <NotFound />;
  }

  const project = allProjects[index];
  const next = allProjects[(index + 1) % allProjects.length];
  const deployment = getDeploymentByProject(project.slug);
  const liveUrl = deployment?.liveDemoUrl;
  const repoUrl = isRepoUrl(deployment?.githubUrl) ? deployment.githubUrl : '';

  const results = project.keyMetrics?.length
    ? project.keyMetrics
    : (project.metrics || '')
        .split('•')
        .map(item => item.trim())
        .filter(Boolean)
        .map(item => ({ label: item }));

  return (
    <div className={styles.page}>
      <article className={styles.container}>
        <Link to="/projects" className={styles.back}>
          ← All projects
        </Link>

        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.meta}>{project.plainMeta}</span>
            <h1 className={styles.title}>{project.plainTitle}</h1>
            <p className={styles.lead}>{project.plainSummary}</p>

            <dl className={styles.facts}>
              {project.role && (
                <>
                  <dt>Role</dt>
                  <dd>{project.role}</dd>
                </>
              )}
              {project.techStack?.length > 0 && (
                <>
                  <dt>Built with</dt>
                  <dd>{project.techStack.join(', ')}</dd>
                </>
              )}
            </dl>

            {(liveUrl || repoUrl) && (
              <div className={styles.actions}>
                {liveUrl && (
                  <Button
                    variant="primary"
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live demo ↗
                  </Button>
                )}
                {repoUrl && (
                  <Button
                    variant="secondary"
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Code ↗
                  </Button>
                )}
              </div>
            )}
          </div>

          <ProjectSchematic
            slug={project.slug}
            variant="large"
            className={styles.figure}
          />
        </header>

        {results.length > 0 && (
          <Block title="Results">
            <ul className={styles.results}>
              {results.map(result => (
                <li key={result.label} className={styles.result}>
                  {result.value && (
                    <span className={styles.resultValue}>{result.value}</span>
                  )}
                  <span className={styles.resultLabel}>{result.label}</span>
                  {result.detail && (
                    <span className={styles.resultDetail}>{result.detail}</span>
                  )}
                </li>
              ))}
            </ul>
            {project.unitEconomics && (
              <p className={styles.note}>{project.unitEconomics}</p>
            )}
          </Block>
        )}

        {project.baselineProblem && (
          <Block title="The problem">
            <p className={styles.prose}>{project.baselineProblem}</p>
          </Block>
        )}

        <Block title="In more detail">
          <p className={styles.prose}>{project.description}</p>
        </Block>

        {project.architectureDiagram && (
          <Block title="How it works">
            <div className={styles.diagram}>
              <pre>
                <code>{project.architectureDiagram}</code>
              </pre>
            </div>
          </Block>
        )}

        {project.architecturePillars?.length > 0 && (
          <Block title="Key decisions">
            <ol className={styles.decisions}>
              {project.architecturePillars.map(pillar => (
                <li key={pillar.title} className={styles.decision}>
                  <h3 className={styles.decisionTitle}>{pillar.title}</h3>
                  <p className={styles.decisionDetail}>{pillar.detail}</p>
                </li>
              ))}
            </ol>
          </Block>
        )}

        {project.sandboxTrace?.length > 0 && (
          <Block title="One request, step by step">
            <ol className={styles.trace}>
              {project.sandboxTrace.map((step, idx) => (
                <li key={step.step}>
                  <button
                    type="button"
                    className={`${styles.traceStep} ${
                      idx === activeStep ? styles.traceStepActive : ''
                    }`}
                    onClick={() => setActiveStep(idx)}
                    aria-pressed={idx === activeStep}
                  >
                    <span className={styles.traceHead}>
                      <span className={styles.traceNum}>{step.step}</span>
                      <span className={styles.traceStage}>{step.stage}</span>
                      <span className={styles.traceTime}>{step.latency}</span>
                      <span className={styles.traceStatus}>{step.status}</span>
                    </span>
                    {idx === activeStep && (
                      <span className={styles.traceLog}>{step.log}</span>
                    )}
                  </button>
                </li>
              ))}
            </ol>
          </Block>
        )}

        {project.citations?.length > 0 && (
          <Block title="Further reading">
            <ul className={styles.citations}>
              {project.citations.map(citation => (
                <li key={citation.url}>
                  <a
                    href={citation.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.citation}
                  >
                    <span className={styles.citationTitle}>
                      {citation.title} ↗
                    </span>
                    <span className={styles.citationMeta}>
                      {citation.authors} · {citation.venue}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Block>
        )}

        <nav className={styles.footerNav} aria-label="Project navigation">
          <Link to="/projects" className={styles.back}>
            ← All projects
          </Link>
          <Link to={`/projects/${next.slug}`} className={styles.next}>
            <span className={styles.nextLabel}>Next project</span>
            <span className={styles.nextTitle}>{next.plainTitle} →</span>
          </Link>
        </nav>
      </article>
    </div>
  );
};

export default ProjectCaseStudyPage;
