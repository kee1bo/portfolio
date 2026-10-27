import Hero from '../sections/Hero/Hero';
import Projects from '../sections/Projects/Projects';
import About from '../sections/About/About';
import Blog from '../sections/Blog/Blog';
import Contact from '../sections/Contact/Contact';
import profileData from '../../data/profile.json';
import projectsData from '../../data/projects.json';
import blogData from '../../data/blog.json';

const homeProjects = projectsData.featured.filter(project => project.pinned);

const HomePage = () => {
  return (
    <>
      <Hero profile={profileData} />
      <Projects projects={homeProjects} />
      <About profile={profileData} />
      <Blog posts={blogData.posts} />
      <Contact profile={profileData} />
    </>
  );
};

export default HomePage;
