import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const baselinePath = 'output/h886/prewrite-2026-11-30/manifest.json';
const baseline = JSON.parse(fs.readFileSync(path.join(root, baselinePath), 'utf8'));
const baselineFiles = baseline.files;
const baselineByPath = new Map(baselineFiles.map((item) => [item.source.replaceAll('\\', '/'), item]));
const added = [
  'scripts/create-h886-prewrite-manifest.mjs',
  'scripts/add-h886-sources-prewrite-snapshot.mjs',
  'scripts/add-h886-analyzer-prewrite-snapshot.mjs',
  'scripts/add-h886-h880-analyzer-prewrite-snapshot.mjs',
  'scripts/reconcile-h886-kojima-2014-tour-route-owner.mjs',
  'scripts/update-h886-history-matrix.mjs',
  'scripts/reconcile-h886-static-owner-crosswalk.mjs',
  'scripts/create-h886-postwrite-manifest.mjs',
  'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h886.json',
  'docs/research/akb-2014-tour-remaining-route-kojima-owner-h886.md',
  'docs/qa/h886-2014-tour-route-owner-static-acceptance.md',
  'output/h886/h865-opportunity-scan.json',
  'output/h886/central-roster-opportunity-scan.json',
  'output/h886/static-reconciliation-2026-11-30.json',
  'output/h886/prewrite-2026-11-30/manifest.json',
  'output/h886/prewrite-2026-11-30/h865-baseline.json',
];
const files = [...new Set([...baselineByPath.keys(), ...added])].sort().map((file) => {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) return { path: file, status: 'missing' };
  const bytes = fs.readFileSync(absolute);
  const sha256 = crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
  const old = baselineByPath.get(file);
  return { path: file, status: !old ? 'new' : old.sha256 === sha256 && old.bytes === bytes.length ? 'unchanged' : 'modified', sha256, bytes: bytes.length, ...(old ? { prewrite_sha256: old.sha256, prewrite_bytes: old.bytes } : {}) };
});
const backupMismatches = baselineFiles.filter((item) => {
  const backup = path.join(root, item.backup);
  return !fs.existsSync(backup) || fs.statSync(backup).size !== item.bytes || crypto.createHash('sha256').update(fs.readFileSync(backup)).digest('hex').toUpperCase() !== item.sha256;
}).map((item) => item.source);
const counts = Object.fromEntries(['unchanged', 'modified', 'new', 'missing'].map((status) => [status, files.filter((item) => item.status === status).length]));
const manifest = { batch: 'H886', generated_at: '2026-11-30', baseline_manifest: baselinePath, file_count: files.length, counts, backup_mismatches: backupMismatches, unexpected_missing: files.filter((item) => item.status === 'missing').map((item) => item.path), files };
const folder = path.join(root, 'output/h886/postwrite-2026-11-30');
fs.mkdirSync(folder, { recursive: true });
fs.writeFileSync(path.join(folder, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ file_count: files.length, counts, backup_mismatches: backupMismatches, missing: manifest.unexpected_missing }, null, 2));
if (backupMismatches.length || manifest.unexpected_missing.length) process.exitCode = 1;
