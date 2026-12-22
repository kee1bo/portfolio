import PropTypes from 'prop-types';

/** The frame around every hands-on piece: what to try, the thing, and what is made up. */
const Hand = ({ title, how, note, children }) => (
  <section className="hand">
    <h2>{title}</h2>
    <p className="hand-how">{how}</p>
    <div className="hand-body">{children}</div>
    <p className="hand-note">{note}</p>
    <noscript><p className="hand-note">This part needs JavaScript. The text around it says the same thing.</p></noscript>
  </section>
);

Hand.propTypes = {
  title: PropTypes.string.isRequired,
  how: PropTypes.node.isRequired,
  note: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default Hand;
