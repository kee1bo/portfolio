import { useEffect, useRef } from 'react';
import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import PageMeta from './parts/PageMeta';
import Header from './parts/Header';
import Footer from './parts/Footer';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectPage from './pages/ProjectPage';
import EssayPage from './pages/EssayPage';
import WritingPage from './pages/WritingPage';
import ContactPage from './pages/ContactPage';
import GoPage from './pages/GoPage';
import NotFound from './pages/NotFound';
import { startStage } from './gen/stage';

const seen = new Map();

/** New pages open at the top; going back returns to where you were. The landing page looks after itself. */
const Scroll = () => {
  const { key, pathname, hash } = useLocation(), type = useNavigationType(), last = useRef(null);
  useEffect(() => {
    history.scrollRestoration = 'manual';
    const save = () => seen.set(key, scrollY);
    if (pathname !== '/' && !hash) scrollTo(0, type === 'POP' ? seen.get(key) || 0 : 0);
    if (last.current && last.current !== pathname) document.getElementById('main')?.focus({ preventScroll: true });
    last.current = pathname;
    addEventListener('scroll', save, { passive: true });
    return () => removeEventListener('scroll', save);
  }, [key, pathname, hash, type]);
  return null;
};

const App = () => {
  const canvas = useRef(null);
  useEffect(() => {
    startStage(canvas.current);
  }, []);
  return (
    <>
      <PageMeta />
      <Scroll />
      <a className="skip" href="#main">
        Skip to the page
      </a>
      <canvas ref={canvas} className="stage" aria-hidden="true" />
      <Header />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectPage />} />
          <Route path="/go/:redirectSlug" element={<GoPage />} />
          <Route path="/blog/:slug" element={<EssayPage />} />
          <Route path="/writing" element={<WritingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
};

export default App;
