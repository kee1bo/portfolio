import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import NotFound from './NotFound';
import blogData from '../../data/blog.json';
import styles from './BlogPostPage.module.css';

const formatDate = date =>
  new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

const BlogPostPage = () => {
  const { slug } = useParams();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  const post = blogData.posts.find(p => p.slug === slug);
  if (!post) {
    return <NotFound />;
  }

  return (
    <div className={styles.page}>
      <article className={styles.container}>
        <Link to="/#writing" className={styles.back}>
          ← Writing
        </Link>

        <header className={styles.header}>
          <p className={styles.meta}>
            {formatDate(post.date)} · {post.readTime} min read
          </p>
          <h1 className={styles.title}>{post.title}</h1>
          <p className={styles.lead}>{post.abstract}</p>
          <p className={styles.topics}>{post.categories.join(' · ')}</p>
        </header>

        <div
          className={styles.body}
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        <footer className={styles.footer}>
          <Link to="/#writing" className={styles.back}>
            ← More writing
          </Link>
          <Link to="/#contact" className={styles.contact}>
            Get in touch →
          </Link>
        </footer>
      </article>
    </div>
  );
};

export default BlogPostPage;
