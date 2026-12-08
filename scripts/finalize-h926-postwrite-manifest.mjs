import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const manifestPath = 'output/h926/postwrite-2026-12-01/manifest.json';
const files = [
  'output/h926/annual-inventory-2005-v1.json',
  'output/h926/content-budget-matrix-h926.json',
  'output/h926/prewrite-2026-12-01/content-budget-matrix-h925.json',
  'scripts/audit-h926-2005-annual-inventory.mjs',
  'scripts/build-h926-content-budget-matrix.mjs',
  'scripts/finalize-h926-postwrite-manifest.mjs',
  'docs/research/akb-2005-full-year-inventory-h926.md',
  'docs/qa/h926-2005-full-year-static-acceptance.md',
];
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const snapshot = {
  schema: 1,
  batch: 'H926',
  created_at: '2026-12-01',
  status: 'write_time_snapshot_do_not_overwrite',
  file_count: files.length,
  files: files.map((file) => ({ file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) })),
};

if (process.argv.includes('--verify-existing')) {
  const saved = JSON.parse(fs.readFileSync(path.join(root, manifestPath), 'utf8'));
  const mismatches = saved.files.filter((entry) => !fs.existsSync(path.join(root, entry.file)) || fs.statSync(path.join(root, entry.file)).size !== entry.bytes || sha(entry.file) !== entry.sha256);
  const expected = [...files].sort();
  const actual = saved.files.map((row) => row.file).sort();
  if (saved.batch !== 'H926' || saved.file_count !== files.length || saved.files.length !== files.length || JSON.stringify(expected) !== JSON.stringify(actual) || mismatches.length) {
    throw new Error('H926 manifest verification failed: ' + JSON.stringify({ mismatches: mismatches.map((row) => row.file), listed: saved.files.length }));
  }
  console.log(JSON.stringify({ status: 'H926_manifest_matches', file_count: saved.file_count, sha256_mismatches: 0, manifest: manifestPath }, null, 2));
  process.exit(0);
}
const target = path.join(root, manifestPath);
if (fs.existsSync(target)) throw new Error('Write-once manifest already exists: ' + manifestPath);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H926_postwrite_manifest_created', file_count: files.length, manifest: manifestPath }, null, 2));
