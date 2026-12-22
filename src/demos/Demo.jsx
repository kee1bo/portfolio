/** The frame every hands-on piece sits in. note says what is made up. */
const Demo = ({ title, intro, note, children }) => (
  <section className="demo">
    <div className="demo-head">
      <h2>{title}</h2>
      <p>{intro}</p>
    </div>
    <div className="demo-body">{children}</div>
    <p className="demo-note">{note}</p>
  </section>
);
export default Demo;
