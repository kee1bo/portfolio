import { createContext, useContext } from 'react';
import PropTypes from 'prop-types';

const SeasonContext = createContext({
  season: 'noir',
});

export const SeasonProvider = ({ children }) => {
  return (
    <SeasonContext.Provider value={{ season: 'noir' }}>
      {children}
    </SeasonContext.Provider>
  );
};

SeasonProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSeason = () => useContext(SeasonContext);
