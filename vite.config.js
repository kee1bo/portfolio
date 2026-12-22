import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

// `vite preview` answers like the Netlify config does: /go/* gets the empty
// client-rendered shell, unknown addresses get the real 404 page.
const likeNetlify = {
  name: 'like-netlify',
  configurePreviewServer(server) {
    const dist = join(server.config.root, server.config.build.outDir);
    server.middlewares.use((req, res, next) => {
      const path = decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '');
      if (path.startsWith('/go/')) req.url = '/app.html';
      else if (path && !path.includes('..') && !existsSync(join(dist, path)) && !existsSync(join(dist, `${path}.html`))) {
        req.url = '/404.html';
        res.statusCode = 404;
        const { writeHead } = res;
        res.writeHead = (status, ...rest) => writeHead.call(res, status === 200 ? 404 : status, ...rest);
      }
      next();
    });
  },
};

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), likeNetlify],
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
