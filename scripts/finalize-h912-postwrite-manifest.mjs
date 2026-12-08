import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const manifestFile = 'output/h912/postwrite-2026-12-01/manifest.json';
const files = [
  'output/h912/annual-inventory-2015-v1.json',
  'scripts/audit-h912-2015-annual-inventory.mjs',
  'scripts/finalize-h912-postwrite-manifest.mjs',
  'data/research/h912-2015-year-supplement/README.md',
  'data/research/h912-2015-year-supplement/sources.json',
  'data/research/h912-2015-year-supplement/claims.json',
  'data/research/h912-2015-year-supplement/events.json',
  'data/research/h912-2015-year-supplement/member-events.json',
  'docs/research/akb-2015-full-year-inventory-h912.md',
  'docs/qa/h912-2015-full-year-static-acceptance.md',
  'config/qa/content-budget-matrix.json',
];
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const snapshot = {
  schema: 1,
  batch: 'H912',
  created_at: '2026-12-01',
  status: 'write_time_snapshot_do_not_overwrite',
  file_count: files.length,
  files: files.map((file) => ({ file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) })),
};

if (process.argv.includes('--verify-existing')) {
  const saved = JSON.parse(fs.readFileSync(path.join(root, manifestFile), 'utf8'));
  const mismatches = saved.files.filter((entry) => !fs.existsSync(path.join(root, entry.file)) ||
    fs.statSync(path.join(root, entry.file)).size !== entry.bytes || sha(entry.file) !== entry.sha256);
  if (saved.batch !== 'H912' || saved.file_count !== saved.files.length || mismatches.length) {
    throw new Error('H912 snapshot mismatch: ' + JSON.stringify({ expected: saved.file_count, listed: saved.files.length, mismatches: mismatches.map((row) => row.file) }));
  }
  console.log(JSON.stringify({ status: 'H912_manifest_matches', files: saved.file_count, sha256_mismatches: 0, manifest: manifestFile }, null, 2));
  process.exit(0);
}

if (!process.argv.includes('--write-once')) throw new Error('Use --write-once to create H912 snapshot once or --verify-existing to check it read-only.');
if (fs.existsSync(path.join(root, manifestFile))) throw new Error('Refusing to overwrite existing H912 manifest: ' + manifestFile);
fs.mkdirSync(path.dirname(path.join(root, manifestFile)), { recursive: true });
fs.writeFileSync(path.join(root, manifestFile), JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H912_manifest_written_once', files: snapshot.file_count, manifest: manifestFile }, null, 2));
