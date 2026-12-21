import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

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
  plugins: [react(), tailwindcss(), maplibreWorkerPlugin()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
});
