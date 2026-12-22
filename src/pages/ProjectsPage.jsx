import List from '../parts/List';
import { projects } from '../data/moments';

const items = projects.map(p => ({ to: `/projects/${p.slug}`, title: p.plainTitle, line: p.line, form: p.form }));
const ProjectsPage = () => <List title="Projects" lead="Thirteen things I’ve built. Each one sees in its own way." items={items} />;
export default ProjectsPage;
