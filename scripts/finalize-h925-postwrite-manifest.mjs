import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const manifestFile = 'output/h925/postwrite-2026-12-01/manifest.json';
const files = [
  'output/h925/annual-inventory-2026-scheduled-through-2026-12-31-v1.json',
  'data/research/h925-2026-calendar-closeout-projection/annual-supplement.json',
  'config/qa/content-budget-matrix.json',
  'output/h925/content-budget-matrix-h925.json',
  'output/h925/prewrite-2026-12-01/content-budget-matrix.json',
  'scripts/build-h925-2026-ytd-inventory.mjs',
  'scripts/finalize-h925-postwrite-manifest.mjs',
  'docs/research/akb-2026-scheduled-calendar-projection-h925.md',
];

const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const snapshot = {
  schema: 1,
  batch: 'H925',
  created_at: '2026-12-01',
  evidence_as_of: '2026-12-01T04:50:51+08:00',
  simulation_period_end: '2026-12-31',
  status: 'write_time_snapshot_do_not_overwrite',
  file_count: files.length,
  files: files.map((file) => ({ file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) })),
};

if (process.argv.includes('--verify-existing')) {
  const saved = JSON.parse(fs.readFileSync(path.join(root, manifestFile), 'utf8'));
  const expectedPaths = [...files].sort();
  const savedPaths = saved.files.map((entry) => entry.file).sort();
  const mismatches = saved.files.filter((entry) => !fs.existsSync(path.join(root, entry.file)) ||
    fs.statSync(path.join(root, entry.file)).size !== entry.bytes || sha(entry.file) !== entry.sha256);
  if (saved.batch !== 'H925' || saved.file_count !== saved.files.length ||
      JSON.stringify(expectedPaths) !== JSON.stringify(savedPaths) || mismatches.length) {
    throw new Error('H925 snapshot mismatch: ' + JSON.stringify({ expected: files.length, listed: saved.files.length, mismatches: mismatches.map((row) => row.file) }));
  }
  console.log(JSON.stringify({ status: 'H925_manifest_matches', files: saved.file_count, sha256_mismatches: 0, manifest: manifestFile }, null, 2));
  process.exit(0);
}

if (!process.argv.includes('--write-once')) throw new Error('Use --write-once to create the H925 snapshot once, or --verify-existing for read-only verification.');
if (fs.existsSync(path.join(root, manifestFile))) throw new Error('Refusing to overwrite existing H925 manifest: ' + manifestFile);
for (const file of files) if (!fs.existsSync(path.join(root, file))) throw new Error('Manifest input missing: ' + file);
fs.mkdirSync(path.dirname(path.join(root, manifestFile)), { recursive: true });
fs.writeFileSync(path.join(root, manifestFile), JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H925_manifest_written_once', files: snapshot.file_count, manifest: manifestFile }, null, 2));
