import { prepareHistoricalSources } from './prepare-historical-sources.mjs';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, 'output', 'playable-candidate-2026-12-02');

await mkdir(path.dirname(target), { recursive: true });
try {
  await readFile(path.join(target, 'index.html'));
  throw new Error(`Refusing to overwrite existing candidate: ${target}`);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

await mkdir(target, { recursive: true });
for (const entry of ['src', 'assets', 'index.html', 'package.json', 'vite.config.ts']) {
  await cp(path.join(root, entry), path.join(target, entry), { recursive: true });
}
// All historical repairs are materialized below for this standalone copy.
const packageFile = path.join(target, 'package.json');
const candidatePackage = JSON.parse(await readFile(packageFile, 'utf8'));
candidatePackage.scripts = {
  dev: 'vite --host 127.0.0.1',
  build: 'vite build',
  preview: 'vite preview --host 127.0.0.1',
};
await writeFile(packageFile, JSON.stringify(candidatePackage, null, 2) + '\n', 'utf8');
for (const entry of ['verified', path.join('research', '2026-10-23')]) {
  const destination = path.join(target, 'data', entry);
  await mkdir(path.dirname(destination), { recursive: true });
  await cp(path.join(root, 'data', entry), destination, { recursive: true });
}
await mkdir(path.join(target, 'config'), { recursive: true });
await cp(path.join(root, 'config', 'geo-weights.json'), path.join(target, 'config', 'geo-weights.json'));

const { repairedSources, changes } = await prepareHistoricalSources(target);
for (const [relativePath, source] of repairedSources) {
  await writeFile(path.join(target, relativePath), source, 'utf8');
}

await writeFile(path.join(target, 'tsconfig.playable.json'), JSON.stringify({
  compilerOptions: {
    target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', strict: true,
    lib: ['ES2022', 'DOM', 'DOM.Iterable'], resolveJsonModule: true,
    noEmit: true, skipLibCheck: true, types: ['node'], noUnusedLocals: true,
  },
  include: ['src', 'vite.config.ts'],
}, null, 2) + '\n', 'utf8');

await writeFile(path.join(target, 'repair-manifest.json'), JSON.stringify({
  purpose: 'isolated full-route build candidate; frozen source files in the project root remain unchanged',
  generatedAt: new Date().toISOString(),
  preservesLegacyEngineImports: true,
  preservesLegacyDispatchRoutes: true,
  changes,
}, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({ target, changedFiles: changes.length, targetedRepairs: changes.reduce((sum, item) => sum + item.count, 0), preservedLegacyEngineImports: true, preservedLegacyDispatchRoutes: true }, null, 2));
