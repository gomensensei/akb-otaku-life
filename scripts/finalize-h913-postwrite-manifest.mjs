import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const manifestFile = 'output/h913/postwrite-2026-12-01/manifest.json';
const files = [
  'output/h913/annual-inventory-2016-v1.json',
  'scripts/audit-h913-2016-annual-inventory.mjs',
  'scripts/finalize-h913-postwrite-manifest.mjs',
  'docs/research/akb-2016-full-year-inventory-h913.md',
  'docs/qa/h913-2016-full-year-static-acceptance.md',
  'config/qa/content-budget-matrix.json',
];
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const snapshot = {
  schema: 1,
  batch: 'H913',
  created_at: '2026-12-01',
  status: 'write_time_snapshot_do_not_overwrite',
  file_count: files.length,
  files: files.map((file) => ({ file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) })),
};

if (process.argv.includes('--verify-existing')) {
  const saved = JSON.parse(fs.readFileSync(path.join(root, manifestFile), 'utf8'));
  const mismatches = saved.files.filter((entry) => !fs.existsSync(path.join(root, entry.file)) ||
    fs.statSync(path.join(root, entry.file)).size !== entry.bytes || sha(entry.file) !== entry.sha256);
  if (saved.batch !== 'H913' || saved.file_count !== saved.files.length || mismatches.length) {
    throw new Error('H913 snapshot mismatch: ' + JSON.stringify({ expected: saved.file_count, listed: saved.files.length, mismatches: mismatches.map((row) => row.file) }));
  }
  console.log(JSON.stringify({ status: 'H913_manifest_matches', files: saved.file_count, sha256_mismatches: 0, manifest: manifestFile }, null, 2));
  process.exit(0);
}

if (!process.argv.includes('--write-once')) throw new Error('Use --write-once to create H913 snapshot once or --verify-existing to check it read-only.');
if (fs.existsSync(path.join(root, manifestFile))) throw new Error('Refusing to overwrite existing H913 manifest: ' + manifestFile);
fs.mkdirSync(path.dirname(path.join(root, manifestFile)), { recursive: true });
fs.writeFileSync(path.join(root, manifestFile), JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H913_manifest_written_once', files: snapshot.file_count, manifest: manifestFile }, null, 2));
