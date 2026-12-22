import Silence from './Silence';
import Trace from './Trace';
import Surprise from './Surprise';
import Fan from './Fan';
import Retry from './Retry';
import Regime from './Regime';

const TOYS = { silence: Silence, trace: Trace, surprise: Surprise, fan: Fan, retry: Retry, regime: Regime };

const Toy = ({ name }) => {
  const Piece = TOYS[name];
  return Piece ? <Piece /> : null;
};

export default Toy;
