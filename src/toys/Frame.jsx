/** Shared shell: what to do, the piece itself, what just happened, and a note on the data. */
const Frame = ({ title, hint, note, result, children, controls }) => (
  <section className="toy" aria-label={title}>
    <div className="toy-text">
      <h3>{title}</h3>
      {hint && <p>{hint}</p>}
    </div>
    {children}
    {controls && <div className="toy-controls">{controls}</div>}
    <p className="toy-result" aria-live="polite">{result}</p>
    <p className="toy-note">{note}</p>
  </section>
);

export default Frame;
