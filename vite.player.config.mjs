import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, normalizePath } from 'vite';
import { prepareHistoricalSources } from './scripts/prepare-historical-sources.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ isPreview }) => {
  let legacyModules;
  return {
    root,
    base: './',
    optimizeDeps: { noDiscovery: true, include: ['zod'] },
    build: { outDir: 'dist-player' },
    test: { include: ['tests/**/*.test.ts'] },
    server: { host: '127.0.0.1', port: 4173, strictPort: true },
    preview: { host: '127.0.0.1', port: 4174, strictPort: true },
    plugins: isPreview ? [] : [{
      name: 'restore-historical-game-modules',
      enforce: 'pre',
      async configResolved() {
        const { repairedSources } = await prepareHistoricalSources(root);
        legacyModules = repairedSources;
      },
      load(id) {
        return legacyModules.get(normalizePath(path.relative(root, id))) ?? null;
      },
    }],
  };
});
