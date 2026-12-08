import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const manifestFile = 'output/h920/postwrite-2026-12-01/manifest.json';
const files = [
  'output/h920/annual-inventory-2023-v1.json',
  'output/h920/content-budget-matrix-h920.json',
  'scripts/audit-h920-2023-annual-inventory.mjs',
  'scripts/build-h920-provenance-reconciliation.mjs',
  'scripts/finalize-h920-postwrite-manifest.mjs',
  'docs/research/akb-2023-full-year-inventory-h920.md',
  'docs/qa/h920-2023-full-year-static-acceptance.md',
  'data/research/2026-10-25-member-chronology/member-event-provenance-reconciliation-h920.json',
];
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const snapshot = {
  schema: 1,
  batch: 'H920',
  created_at: '2026-12-01',
  status: 'write_time_snapshot_do_not_overwrite',
  file_count: files.length,
  files: files.map((file) => ({ file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) })),
};

if (process.argv.includes('--verify-existing')) {
  const saved = JSON.parse(fs.readFileSync(path.join(root, manifestFile), 'utf8'));
  const mismatches = saved.files.filter((entry) => !fs.existsSync(path.join(root, entry.file)) ||
    fs.statSync(path.join(root, entry.file)).size !== entry.bytes || sha(entry.file) !== entry.sha256);
  if (saved.batch !== 'H920' || saved.file_count !== saved.files.length || mismatches.length) {
    throw new Error('H920 snapshot mismatch: ' + JSON.stringify({ expected: saved.file_count, listed: saved.files.length, mismatches: mismatches.map((row) => row.file) }));
  }
  console.log(JSON.stringify({ status: 'H920_manifest_matches', files: saved.file_count, sha256_mismatches: 0, manifest: manifestFile }, null, 2));
  process.exit(0);
}

if (!process.argv.includes('--write-once')) throw new Error('Use --write-once to create the H920 snapshot once, or --verify-existing for read-only verification.');
if (fs.existsSync(path.join(root, manifestFile))) throw new Error('Refusing to overwrite existing H920 manifest: ' + manifestFile);
fs.mkdirSync(path.dirname(path.join(root, manifestFile)), { recursive: true });
fs.writeFileSync(path.join(root, manifestFile), JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H920_manifest_written_once', files: snapshot.file_count, manifest: manifestFile }, null, 2));
