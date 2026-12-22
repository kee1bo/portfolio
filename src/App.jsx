import { Routes, Route, useLocation } from 'react-router-dom';
import HallProvider from './hall/HallProvider';
import Arrive from './parts/Arrive';
import Footer from './parts/Footer';
import Nav from './parts/Nav';
import PageMeta from './parts/PageMeta';
import ArticlePage from './pages/ArticlePage';
import GoPage from './pages/GoPage';
import Landing from './pages/Landing';
import NotFound from './pages/NotFound';
import ProjectPage from './pages/ProjectPage';
import ProjectsPage from './pages/ProjectsPage';

const App = () => {
  const { pathname } = useLocation();

  return (
    <HallProvider>
      <PageMeta />
      <Nav />
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectPage />} />
          <Route path="/go/:redirectSlug" element={<GoPage />} />
          <Route path="/blog/:slug" element={<ArticlePage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {pathname !== '/' && <Footer />}
      <Arrive />
    </HallProvider>
  );
};

export default App;
