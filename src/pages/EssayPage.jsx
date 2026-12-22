import { Link, useParams } from 'react-router-dom';
import NotFound from './NotFound';
import Next from '../parts/Next';
import { essays, projects, monthYear } from '../data/moments';
import { usePicture } from '../gap/stage';

const Essay = ({ essay, next }) => {
  usePicture(essay.form, essay.ms, next);
  const project = projects.find(p => p.slug === essay.project);
  return (
    <article>
      <header className="hero">
        <div>
          <h1>{essay.title}</h1>
          <p className="lead">{essay.abstract}</p>
          <p className="meta">
            <time dateTime={essay.date}>{monthYear(essay.date)}</time>
          </p>
        </div>
      </header>
      <div className="essay">
        <div dangerouslySetInnerHTML={{ __html: essay.content }} />
        <p className="from">
          This came out of <Link to={`/projects/${project.slug}`}>{project.plainTitle}</Link>.
        </p>
      </div>
      <Next to={`/blog/${next.slug}`} ms={next.ms} title={next.title} line={next.abstract} label="Next essay" />
    </article>
  );
};

const EssayPage = () => {
  const { slug } = useParams(), i = essays.findIndex(e => e.slug === slug);
  if (i < 0) return <NotFound />;
  return <Essay key={slug} essay={essays[i]} next={essays[(i + 1) % essays.length]} />;
};

export default EssayPage;
