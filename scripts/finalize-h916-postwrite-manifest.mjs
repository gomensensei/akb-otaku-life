import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const manifestFile = 'output/h916/postwrite-2026-12-01/manifest.json';
const files = [
  'output/h916/annual-inventory-2019-v1.json',
  'output/h916/content-budget-matrix-h916.json',
  'scripts/audit-h916-2019-annual-inventory.mjs',
  'scripts/finalize-h916-postwrite-manifest.mjs',
  'docs/research/akb-2019-full-year-inventory-h916.md',
  'docs/qa/h916-2019-full-year-static-acceptance.md',
];
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const snapshot = {
  schema: 1,
  batch: 'H916',
  created_at: '2026-12-01',
  status: 'write_time_snapshot_do_not_overwrite',
  file_count: files.length,
  files: files.map((file) => ({ file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) })),
};

if (process.argv.includes('--verify-existing')) {
  const saved = JSON.parse(fs.readFileSync(path.join(root, manifestFile), 'utf8'));
  const mismatches = saved.files.filter((entry) => !fs.existsSync(path.join(root, entry.file)) ||
    fs.statSync(path.join(root, entry.file)).size !== entry.bytes || sha(entry.file) !== entry.sha256);
  if (saved.batch !== 'H916' || saved.file_count !== saved.files.length || mismatches.length) {
    throw new Error('H916 snapshot mismatch: ' + JSON.stringify({ expected: saved.file_count, listed: saved.files.length, mismatches: mismatches.map((row) => row.file) }));
  }
  console.log(JSON.stringify({ status: 'H916_manifest_matches', files: saved.file_count, sha256_mismatches: 0, manifest: manifestFile }, null, 2));
  process.exit(0);
}

if (!process.argv.includes('--write-once')) throw new Error('Use --write-once to create the H916 snapshot once, or --verify-existing for read-only verification.');
if (fs.existsSync(path.join(root, manifestFile))) throw new Error('Refusing to overwrite existing H916 manifest: ' + manifestFile);
fs.mkdirSync(path.dirname(path.join(root, manifestFile)), { recursive: true });
fs.writeFileSync(path.join(root, manifestFile), JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H916_manifest_written_once', files: snapshot.file_count, manifest: manifestFile }, null, 2));
