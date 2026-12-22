import List from '../parts/List';
import { essays, monthYear } from '../data/moments';

const items = essays.map(e => ({ to: `/blog/${e.slug}`, title: e.title, line: e.abstract, when: monthYear(e.date), form: e.form }));
const WritingPage = () => <List title="Writing" lead="Things I worked out, written down so I don’t have to work them out again." items={items} />;
export default WritingPage;
