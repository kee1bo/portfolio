import { createContext, useContext, useEffect } from 'react';

export const HallContext = createContext(null);
export const useHall = () => useContext(HallContext);

/** Tell the one shared canvas what to show while this page is open. */
export const useScene = scene => {
  const { show } = useHall();
  useEffect(() => {
    show(scene);
  }, [show, scene]);
};

/** 0 at the top of the page, 1 once the first screen has gone by. */
export const headerProgress = () => window.scrollY / window.innerHeight;
