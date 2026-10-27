import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App.jsx';

export { getPageMeta, renderHeadTags, listRoutes } from './seo/meta';
export { buildLlmsTxt, buildLlmsFullTxt, buildSitemap } from './seo/llms';

export const render = url =>
  renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>
  );
