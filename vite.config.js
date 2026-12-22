import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

// `vite preview` normally answers unknown addresses with the home page. Do what
// netlify.toml does instead: /go/* gets the empty shell, the rest a real 404.
const likeNetlify = () => ({
  name: 'like-netlify',
  configurePreviewServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [path, query] = req.url.split('?');
      const file = join(server.config.root, 'dist', decodeURIComponent(path));
      if (path.startsWith('/go/')) req.url = `/app.html${query ? `?${query}` : ''}`;
      else if (path !== '/' && !existsSync(file) && !existsSync(`${file}.html`)) req.url = '/404.html';
      next();
    });
  },
});

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), likeNetlify()],
  // node_modules may be shared between worktrees, so keep Vite's cache local.
  cacheDir: '.cache/vite',
  css: {
    modules: {
      localsConvention: 'camelCase',
      generateScopedName: '[name]__[local]__[hash:base64:5]',
    },
  },
  build: {
    // Hashed bundles live under /static (cached forever); /assets holds the
    // resume and images, which change without a new filename.
    assetsDir: 'static',
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            manualChunks: {
              vendor: ['react', 'react-dom'],
              router: ['react-router-dom'],
            },
          },
        },
    chunkSizeWarningLimit: 1000,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
}));
