import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import styles from './Navigation.module.css';

const Navigation = ({ sections }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
      if (location.pathname !== '/') return;

      const scrollPosition = window.scrollY + 120;
      if (window.scrollY < 60) {
        setActiveSection('home');
        return;
      }

      const reversedSections = [...sections].reverse();
      for (const section of reversedSections) {
        if (section.id === 'home') continue;
        const element = document.getElementById(section.id);
        if (element) {
          const { offsetTop } = element;
          if (scrollPosition >= offsetTop) {
            setActiveSection(section.id);
            return;
          }
        }
      }
      setActiveSection('home');
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections, location.pathname]);

  const scrollToElement = sectionId => {
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 84;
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
            Resume ↗
          </a>

          <button
            className={styles.hamburger}
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            <span className={isOpen ? styles.open : ''}></span>
            <span className={isOpen ? styles.open : ''}></span>
            <span className={isOpen ? styles.open : ''}></span>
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
