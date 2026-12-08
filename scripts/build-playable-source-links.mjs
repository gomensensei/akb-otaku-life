// Regenerate player-facing source metadata from the playable catalogue and project ledgers.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { prepareHistoricalSources } from './prepare-historical-sources.mjs';
import { rolldown } from 'rolldown';

const root = new URL('../', import.meta.url);
const read = async path => (await readFile(new URL(path, root), 'utf8')).replace(/^\uFEFF/, '');
const readJson = async path => JSON.parse(await read(path));
const rootPath = fileURLToPath(root);
const {repairedSources} = await prepareHistoricalSources(rootPath);
const bundle = await rolldown({
  input: 'playable-catalog',
  plugins: [{ name: 'historical-modules',
    resolveId(id) { if (id === 'playable-catalog') return id; },
    load(id) {
    if (id === 'playable-catalog') {
      const location = version => JSON.stringify(path.join(rootPath,'src','world','akb-moments-v' + version + '.ts'));
      return 'export {AKB_MOMENTS,AKB_MOMENT_SOURCES} from ' + location(108) + '; export {AKB_MOMENT_SOURCES as early} from ' + location(14) + ';';
    }
    return repairedSources.get(path.relative(rootPath,id).split(path.sep).join('/')) ?? null;
  }}],
});
const {output} = await bundle.generate({format:'esm'});
await bundle.close();
const code = output.find(file => file.type === 'chunk' && file.isEntry).code;
const {AKB_MOMENTS, AKB_MOMENT_SOURCES, early} = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

const current = new Set(AKB_MOMENTS.flatMap(moment => moment.sources));
const used = new Set(current);
const registry = new Map();
const register = row => {
  const id = row.source_id ?? row.id;
  if (id && row.title && /^https?:\/\//i.test(row.url)) registry.set(id, [row.title, row.url]);
};
for (const row of [...early, ...AKB_MOMENT_SOURCES]) register(row);

const worldDir = new URL('src/world/',root);
for (const file of await readdir(worldDir)) {
  if (!/^akb-moments(?:-v\d+)?\.ts$/.test(file)) continue;
  for (const [id] of (await read('src/world/' + file)).matchAll(/\b(?:AKB\d+-S\d+|H\d+-S\d+)\b/g)) used.add(id);
}
const research = 'data/research/';
for (const directory of await readdir(new URL(research,root))) {
  let rows;
  try { rows = await readJson(research + directory + '/sources.json'); }
  catch (error) { if (error.code === 'ENOENT') continue; throw error; }
  for (const row of rows) {
    register(row);
    if (directory === '2026-10-23' || /^2026-10-25-r1[0123]-/.test(directory)) used.add(row.source_id);
  }
}
const school = await readJson('data/verified/exposure/school-local-news-r12.json');
for (const row of school.sources) { register(row); used.add(row.source_id); }

const index = {};
const missing = [];
for (const id of [...used].sort()) {
  if (registry.has(id)) index[id] = registry.get(id);
  else missing.push(id);
}
const report = {
  playableMoments:AKB_MOMENTS.length,
  publicArchiveCandidates:AKB_MOMENTS.filter(moment => !moment.playerOnly && moment.sources.length).length,
  distinctActiveSourceIds:current.size,
  activeWithoutDocumentedUrl:[...current].filter(id => !index[id]).sort(),
  indexedSourceIds:Object.keys(index).length,
  unresolvedIncludingLegacy:missing,
};
console.log(JSON.stringify(report,null,2));
const target = 'src/ui/playable-source-index.json';
const text = JSON.stringify(index,null,1) + '\n';
if (process.argv.includes('--check')) {
  if (await read(target) !== text) throw new Error('Playable source index needs regeneration.');
} else await writeFile(new URL(target,root),text);
if (report.activeWithoutDocumentedUrl.length) process.exitCode = 1;

