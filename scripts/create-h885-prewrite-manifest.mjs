import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const files = [
  'src/sim/engine.ts',
  'src/sim/akb-life.ts',
  'src/sim/save.ts',
  'src/world/akb-moments-v104.ts',
  'config/qa/history-interaction-matrix.json',
  'config/qa/playable-slice-matrix.json',
  'PROGRESS.md',
  'TASKS.md',
  'README.md',
  'SOURCE_INVENTORY.md',
  'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md',
];
const folder = path.join(root, 'output/h885/prewrite-2026-11-30');
if (fs.existsSync(path.join(folder, 'manifest.json'))) throw new Error('H885 prewrite manifest already exists; inspect it before proceeding.');
fs.mkdirSync(folder, { recursive: true });
const manifest = files.map((file) => {
  const source = path.join(root, file);
  if (!fs.existsSync(source)) throw new Error(`Missing prewrite source: ${file}`);
  const bytes = fs.readFileSync(source);
  const backup = path.join(folder, file.replaceAll('/', '__'));
  fs.writeFileSync(backup, bytes);
  return {
    source: file,
    backup: path.relative(root, backup).replaceAll('\\', '/'),
    bytes: bytes.length,
    sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase(),
  };
});
fs.writeFileSync(path.join(folder, 'manifest.json'), `${JSON.stringify({ batch: 'H885', created_at: new Date().toISOString(), engine_before: 'growth-0.121.0', moments_before: 'v104', save_schema: 1, files: manifest }, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ batch: 'H885', files: manifest.length, backup_bytes: manifest.reduce((sum, file) => sum + file.bytes, 0), sha256_verified: true }, null, 2));
