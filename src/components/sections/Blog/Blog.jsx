import { Link } from 'react-router-dom';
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

  return (
    <Section id="writing" title="Writing">
      <ul className={styles.list}>
        {sorted.map(post => (
          <li key={post.id}>
            <Link to={`/blog/${post.slug}`} className={styles.post}>
              <span className={styles.title}>{post.title}</span>
              <span className={styles.abstract}>{post.abstract}</span>
              <span className={styles.meta}>
                {formatDate(post.date)} · {post.readTime} min read
              </span>
            </Link>
          </li>
        ))}
      </ul>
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
