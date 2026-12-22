import Toy from '../toys/Toy';

/** Body text shared by project pages and articles. */
const Sections = ({ sections, toy }) =>
  sections.map((s, i) => (
    <div key={s.title || i} className="chunk">
      <section className="prose">
        {s.title && <h2>{s.title}</h2>}
        {s.body.map(p => <p key={p.slice(0, 40)}>{p}</p>)}
      </section>
      {s.toyAfter && toy && <Toy name={toy} />}
    </div>
  ));

export default Sections;
