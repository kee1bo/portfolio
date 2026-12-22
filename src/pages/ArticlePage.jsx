import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { headerProgress, useScene } from '../hall/HallContext';
import { findPost, findProject, longDate, posts } from '../data/words';
import { HANDS } from '../hands';
import NotFound from './NotFound';

const FRAME = { size: 0.5, shift: 0.56, phoneSize: 0.72, phoneRise: 0.44 };

// The body arrives as blocks; text between hands-on pieces shares a column.
const chunks = body =>
  body.reduce((all, block) => {
    if (block[0] === 'hand') return [...all, { hand: block[1] }, { blocks: [] }];
    all[all.length - 1].blocks.push(block);
    return all;
  }, [{ blocks: [] }]);

const Block = ({ block: [kind, value] }) => {
  if (kind === 'h') return <h2>{value}</h2>;
  if (kind === 'ul') return <ul className="points">{value.map(([name, text]) => <li key={name}><b>{name}</b> {text}</li>)}</ul>;
  return <p>{value}</p>;
};

const Article = ({ post }) => {
  const project = findProject(post.project);
  const others = posts.filter(p => p !== post);
  const scene = useMemo(() => ({ type: 'page', key: post.key, progress: headerProgress, frame: FRAME }), [post.key]);
  useScene(scene);

  return (
    <article className="page article" id="content">
      <header className="page-head">
        <h1 tabIndex={-1}>{post.title}</h1>
        <p className="page-line">{post.line}</p>
        <p className="page-meta"><time dateTime={post.date}>{longDate(post.date)}</time></p>
      </header>

      {chunks(post.body).map((chunk, i) => {
        if (chunk.hand) {
          const Hand = HANDS[chunk.hand];
          return <Hand key={i} />;
        }
        return <div className="reading" key={i}>{chunk.blocks.map(block => <Block key={block[1]} block={block} />)}</div>;
      })}

      <nav className="onward" aria-label="More">
        <p>The project behind this</p>
        <Link to={`/projects/${project.slug}`}>
          <span className="onward-title">{project.title}</span>
          <span className="onward-line">{project.line}</span>
        </Link>
        <p>Other things I wrote down</p>
        <ul>{others.map(p => <li key={p.slug}><Link to={`/blog/${p.slug}`}>{p.title}</Link></li>)}</ul>
      </nav>
    </article>
  );
};

const ArticlePage = () => {
  const { slug } = useParams();
  const post = findPost(slug);
  return post ? <Article key={slug} post={post} /> : <NotFound />;
};

export default ArticlePage;
