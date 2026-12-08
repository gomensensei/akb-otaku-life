import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const manifestFile = 'output/h909/postwrite-2026-12-01/manifest.json';
const files = [
  'output/h909/annual-inventory-2012-v1.json',
  'output/h909/h865-opportunity-scan-after-overlay.json',
  'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h909.json',
  'scripts/audit-h909-2012-annual-inventory.mjs',
  'scripts/reconcile-h909-2012-single-context.mjs',
  'scripts/finalize-h909-postwrite-manifest.mjs',
  'docs/research/akb-2012-full-year-inventory-h909.md',
  'docs/qa/h909-2012-full-year-static-acceptance.md',
  'config/qa/content-budget-matrix.json',
  'SOURCE_INVENTORY.md',
  'README.md',
  'PROGRESS.md',
  'TASKS.md',
  'AGENTS.md',
  'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md',
];
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const snapshot = {
  schema: 1,
  batch: 'H909',
  created_at: '2026-12-01',
  status: 'write_time_snapshot_do_not_overwrite',
  file_count: files.length,
  files: files.map((file) => ({ file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) })),
};

if (process.argv.includes('--verify-existing')) {
  const saved = JSON.parse(fs.readFileSync(path.join(root, manifestFile), 'utf8'));
  const mismatches = saved.files.filter((entry) => !fs.existsSync(path.join(root, entry.file)) ||
    fs.statSync(path.join(root, entry.file)).size !== entry.bytes || sha(entry.file) !== entry.sha256);
  if (saved.batch !== 'H909' || saved.file_count !== saved.files.length || mismatches.length) {
    throw new Error('H909 snapshot mismatch: ' + JSON.stringify({ expected: saved.file_count, listed: saved.files.length, mismatches: mismatches.map((row) => row.file) }));
  }
  console.log(JSON.stringify({ status: 'H909_manifest_matches', files: saved.file_count, sha256_mismatches: 0, manifest: manifestFile }, null, 2));
  process.exit(0);
}

if (!process.argv.includes('--write-once')) throw new Error('Use --write-once to create the H909 snapshot once or --verify-existing to check it read-only.');
if (fs.existsSync(path.join(root, manifestFile))) throw new Error('Refusing to overwrite existing H909 manifest: ' + manifestFile);
fs.mkdirSync(path.dirname(path.join(root, manifestFile)), { recursive: true });
fs.writeFileSync(path.join(root, manifestFile), JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H909_manifest_written_once', files: snapshot.file_count, manifest: manifestFile }, null, 2));
