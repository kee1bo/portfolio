import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, List, X } from '@phosphor-icons/react';
import PropTypes from 'prop-types';
import styles from './Navigation.module.css';

const Navigation = ({ sections }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const sentinel = document.getElementById('scroll-sentinel');
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;

    const sentinelObserver = new IntersectionObserver(
      ([entry]) => {
        setScrolled(!entry.isIntersecting);
      },
      { threshold: 0 }
    );

    sentinelObserver.observe(sentinel);
    return () => sentinelObserver.disconnect();
  }, []);

  useEffect(() => {
    if (location.pathname !== '/' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const targets = ['home', ...sections.map(s => s.id)]
      .map(id => document.getElementById(id))
      .filter(Boolean);

    if (targets.length === 0) return;

    const sectionObserver = new IntersectionObserver(
      entries => {
        if (window.scrollY < 80) {
          setActiveSection('home');
          return;
        }
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    );

    targets.forEach(el => sectionObserver.observe(el));
    return () => sectionObserver.disconnect();
  }, [sections, location.pathname]);

  const scrollToElement = sectionId => {
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 80;
      const elementPosition = element.offsetTop - offset;
      window.scrollTo({ top: elementPosition, behavior: 'smooth' });
    }
  };

  const handleNavClick = (e, sectionId) => {
    e.preventDefault();
    setIsOpen(false);

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        scrollToElement(sectionId);
      }, 100);
      return;
    }

    scrollToElement(sectionId);
  };

  return (
    <header className={`${styles.nav} ${scrolled ? styles.navScrolled : ''}`}>
      <div className={styles.container}>
        <a
          href="/"
          className={styles.brand}
          onClick={e => handleNavClick(e, 'home')}
        >
          <span className={styles.brandName}>Neerudi Sai Vikas</span>
        </a>

        <ul className={`${styles.menu} ${isOpen ? styles.menuOpen : ''}`}>
          {sections.map(section => (
            <li key={section.id}>
              <a
                href={section.path}
                className={
                  location.pathname === '/' && activeSection === section.id
                    ? styles.active
                    : ''
                }
                onClick={e => handleNavClick(e, section.id)}
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          <a
            href="/assets/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.resumeLink}
          >
            <span>Resume</span>
            <ArrowUpRight size={14} weight="regular" />
          </a>

          <button
            type="button"
            className={styles.hamburger}
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <X size={20} weight="regular" />
            ) : (
              <List size={20} weight="regular" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

Navigation.propTypes = {
  sections: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      path: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default Navigation;
