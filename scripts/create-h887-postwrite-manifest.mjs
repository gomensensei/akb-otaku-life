import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const baselinePath = 'output/h887/prewrite-2026-11-30/manifest.json';
const baseline = JSON.parse(fs.readFileSync(path.join(root, baselinePath), 'utf8'));
const old = new Map(baseline.files.map((row) => [row.source.replaceAll('\\', '/'), row]));
const added = [
  'scripts/create-h887-prewrite-manifest.mjs',
  'scripts/reconcile-h887-so-long-tv-performance.mjs',
  'scripts/update-h887-history-matrix.mjs',
  'scripts/update-h887-content-budget.mjs',
  'scripts/validate-h887-static-reconciliation.mjs',
  'scripts/finalize-h887-documentation.mjs',
  'scripts/create-h887-postwrite-manifest.mjs',
  'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h887.json',
  'docs/research/akb-2013-so-long-first-televised-performance-h887.md',
  'docs/qa/h887-so-long-television-performance-owner-static-acceptance.md',
  'output/h887/h865-opportunity-scan.json',
  'output/h887/static-reconciliation-2026-11-30.json',
  'output/h887/prewrite-2026-11-30/manifest.json',
  'output/h887/prewrite-2026-11-30/h865-baseline.json',
];
const files = [...new Set([...old.keys(), ...added])].sort().map((file) => {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) return { path: file, status: 'missing' };
  const bytes = fs.readFileSync(absolute);
  const sha256 = crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
  const prior = old.get(file);
  return {
    path: file,
    status: !prior ? 'new' : prior.sha256 === sha256 && prior.bytes === bytes.length ? 'unchanged' : 'modified',
    sha256,
    bytes: bytes.length,
    ...(prior ? { prewrite_sha256: prior.sha256, prewrite_bytes: prior.bytes } : {}),
  };
});
const backupMismatches = baseline.files.filter((row) => {
  const backup = path.join(root, row.backup);
  return !fs.existsSync(backup) || fs.statSync(backup).size !== row.bytes || crypto.createHash('sha256').update(fs.readFileSync(backup)).digest('hex').toUpperCase() !== row.sha256;
}).map((row) => row.source);
const counts = Object.fromEntries(['unchanged', 'modified', 'new', 'missing'].map((status) => [status, files.filter((row) => row.status === status).length]));
const manifest = {
  batch: 'H887',
  generated_at: '2026-11-30',
  baseline_manifest: baselinePath,
  file_count: files.length,
  counts,
  backup_mismatches: backupMismatches,
  unexpected_missing: files.filter((row) => row.status === 'missing').map((row) => row.path),
  files,
};
const folder = path.join(root, 'output/h887/postwrite-2026-11-30');
fs.mkdirSync(folder, { recursive: true });
fs.writeFileSync(path.join(folder, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ file_count: files.length, counts, backup_mismatches: backupMismatches, missing: manifest.unexpected_missing }, null, 2));
if (backupMismatches.length || manifest.unexpected_missing.length) process.exitCode = 1;
