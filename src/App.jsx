import { Routes, Route } from 'react-router-dom';
import Nav from './components/Nav';
import LineCanvas from './components/LineCanvas';
import PageMeta from './components/PageMeta';
import ScrollManager from './components/ScrollManager';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Project from './pages/Project';
import Article from './pages/Article';
import Go from './pages/Go';
import NotFound from './pages/NotFound';

const App = () => (
  <>
    <a className="skip" href="#content">Skip to content</a>
    <PageMeta />
    <ScrollManager />
    <LineCanvas />
    <Nav />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/projects/:slug" element={<Project />} />
      <Route path="/blog/:slug" element={<Article />} />
      <Route path="/go/:redirectSlug" element={<Go />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </>
);

export default App;
