import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Copies maplibre-gl v6 prebuilt ESM worker and shared chunk untouched
 * (avoids maplibre-gl package.json `sideEffects` tree-shaking bug in bundlers).
 */
function maplibreWorkerPlugin(): Plugin {
  const distDir = path.resolve(process.cwd(), 'node_modules/maplibre-gl/dist');
  const files = ['maplibre-gl-worker.mjs', 'maplibre-gl-shared.mjs'];

  return {
    name: 'maplibre-worker-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url || '').split('?')[0];
        for (const file of files) {
          if (cleanUrl.endsWith(`/maplibre/${file}`)) {
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
            res.end(fs.readFileSync(path.join(distDir, file)));
            return;
          }
        }
        next();
      });
    },
    writeBundle(options) {
      const outDir = options.dir || path.resolve(process.cwd(), 'dist');
      const targetDir = path.join(outDir, 'maplibre');
      fs.mkdirSync(targetDir, { recursive: true });
      for (const file of files) {
        fs.copyFileSync(path.join(distDir, file), path.join(targetDir, file));
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    maplibreWorkerPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'icons.svg', 'style.json'],
      manifest: {
        id: './',
        name: 'Generator Plakatów Schronowych — Ochrona Ludności A4',
        short_name: 'Plakaty Schronowe',
        description:
          'Offline generator plakatów A4 z najbliższymi schronami i miejscami ukrycia (Ochrona Ludności).',
        lang: 'pl',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        icons: [
          {
            src: './pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: './pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: './pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: './favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,png,json,mjs,woff,woff2}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            urlPattern:
              /^https:\/\/(tile\.openstreetmap\.org|tiles\.openfreemap\.org|api\.maptiler\.com|klokantech\.github\.io|maputnik\.github\.io|orangemug\.github\.io)\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'map-tiles-and-styles',
              expiration: {
                maxEntries: 800,
                maxAgeSeconds: 30 * 24 * 60 * 60,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
});
