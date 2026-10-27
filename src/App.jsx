import { Routes, Route } from 'react-router-dom';
import Navigation from './components/common/Navigation/Navigation';
import Footer from './components/common/Footer/Footer';
import HomePage from './components/pages/HomePage';
import AllProjectsPage from './components/pages/AllProjectsPage';
import ProjectCaseStudyPage from './components/pages/ProjectCaseStudyPage';
import DeploymentRedirectPage from './components/pages/DeploymentRedirectPage';
import BlogPostPage from './components/pages/BlogPostPage';
import NotFound from './components/pages/NotFound';
import PageMeta from './components/common/PageMeta/PageMeta';
import configData from './data/config.json';
import profileData from './data/profile.json';

function App() {
  return (
    <>
      <PageMeta />
      <Navigation sections={configData.sections} />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<AllProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectCaseStudyPage />} />
          <Route
            path="/go/:redirectSlug"
            element={<DeploymentRedirectPage />}
          />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer social={profileData.social} />
    </>
  );
}

export default App;
