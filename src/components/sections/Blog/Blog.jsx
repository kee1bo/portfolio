import { Link } from 'react-router-dom';
import { ArrowUpRight } from '@phosphor-icons/react';
import PropTypes from 'prop-types';
import Section from '../../common/Section/Section';
import styles from './Blog.module.css';

const formatDate = date =>
  new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

const Blog = ({ posts }) => {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const [featuredPost, ...secondaryPosts] = sorted;

  return (
    <Section
      id="writing"
      title="Technical writing"
      subtitle="Notes on inference compression, neuro-symbolic financial engines, and voice latency."
    >
      <div className={styles.ledger}>
        {featuredPost && (
          <Link
            to={`/blog/${featuredPost.slug}`}
            className={styles.featuredEntry}
          >
            <span className={styles.meta}>
              {formatDate(featuredPost.date)} · {featuredPost.readTime} min read
            </span>
            <h3 className={styles.featuredTitle}>{featuredPost.title}</h3>
            <p className={styles.featuredAbstract}>{featuredPost.abstract}</p>
            <span className={styles.readAction}>
              <span>Read article</span>
              <ArrowUpRight size={15} weight="regular" />
            </span>
          </Link>
        )}

        <div className={styles.sideList}>
          {secondaryPosts.map(post => (
            <Link
              key={post.id}
              to={`/blog/${post.slug}`}
              className={styles.sideEntry}
            >
              <span className={styles.meta}>
                {formatDate(post.date)} · {post.readTime} min read
              </span>
              <h3 className={styles.sideTitle}>{post.title}</h3>
              <p className={styles.sideAbstract}>{post.abstract}</p>
              <span className={styles.readAction}>
                <span>Read article</span>
                <ArrowUpRight size={14} weight="regular" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </Section>
  );
};

Blog.propTypes = {
  posts: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      slug: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      abstract: PropTypes.string.isRequired,
      date: PropTypes.string.isRequired,
      readTime: PropTypes.number,
    })
  ).isRequired,
};

export default Blog;
