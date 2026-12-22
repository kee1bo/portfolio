import { Link, useParams } from 'react-router-dom';
import Footer from '../components/Footer';
import Sections from '../components/Sections';
import NotFound from './NotFound';
import { useLine } from '../line';
import { findPost, findProject, longDate, postPath, posts, profile, projectPath } from '../content';

const Page = ({ post }) => {
  useLine('page', post.drawing);
  const next = posts[(posts.indexOf(post) + 1) % posts.length];
  const project = findProject(post.project);

  return (
    <>
      <main id="content" tabIndex={-1} className="page article" key={post.slug}>
        <article>
          <header className="open">
            <div className="stage" data-line="stage" aria-hidden="true" />
            <h1>{post.title}</h1>
            <p className="lead">{post.abstract}</p>
          </header>
          <div className="body">
            <aside className="facts">
              <p>{profile.name}<br /><time dateTime={post.date}>{longDate(post.date)}</time></p>
              <p>The project behind this: <Link to={projectPath(project)}>{project.name}</Link></p>
            </aside>
            <Sections sections={post.sections} toy={post.toy} />
          </div>
        </article>
        <nav className="next" aria-label="Next article">
          <p>Read next</p>
          <Link to={postPath(next)} data-line="next">{next.title}</Link>
        </nav>
      </main>
      <Footer />
    </>
  );
};

const Article = () => {
  const post = findPost(useParams().slug);
  return post ? <Page post={post} /> : <NotFound />;
};

export default Article;
