import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = 'output/h819/prewrite-2026-11-26';
if (existsSync(resolve(root, out))) throw new Error('Refusing to overwrite existing H819 prewrite archive.');
const files = [
  'config/qa/history-interaction-matrix.json',
  'config/qa/content-budget-matrix.json',
  'output/r15-summary.json',
  'docs/design/historical-encounters.md',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'SOURCE_INVENTORY.md', 'scripts/validate-r15-research.mjs',
];
const archive = resolve(root, out, 'archive');
mkdirSync(archive, { recursive: true });
const entries = files.map((path) => {
  const bytes = readFileSync(resolve(root, path));
  const archive_name = 'archive/' + path.replaceAll('/', '__');
  writeFileSync(resolve(root, out, archive_name), bytes);
  return { path, archive_name, size: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
writeFileSync(resolve(root, out, 'manifest.json'), `${JSON.stringify({ id: 'H819-prewrite', as_of: '2026-11-26', scope: 'Before registering the H819柏木由紀 1st Tour encounter design and updating its research acceptance notes.', files: entries }, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ status: 'archived', files: entries.length, manifest: `${out}/manifest.json` }));
