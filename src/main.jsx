import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/geist';
import './styles/site.css';
import './styles/demos.css';
import App from './App.jsx';

const container = document.getElementById('root');
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Production pages are pre-rendered (scripts/prerender.mjs); dev starts empty, and
// a host that answers an unknown address with some other page gets a fresh render.
const { route } = container.dataset, here = location.pathname.replace(/\/+$/, '') || '/';
if (route && route !== here && route !== '/404') container.replaceChildren();
if (container.hasChildNodes()) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
