import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const baselinePath = 'output/h885/prewrite-2026-11-30/manifest.json';
const baseline = JSON.parse(fs.readFileSync(path.join(root, baselinePath), 'utf8'));
const baselineFiles = baseline.files;
const baselineByPath = new Map(baselineFiles.map((item) => [item.source.replaceAll('\\', '/'), item]));
const added = [
  'src/sim/engine-v121.ts',
  'src/sim/akb-life-v121.ts',
  'src/world/akb-moments-v105.ts',
  'scripts/create-h885-prewrite-manifest.mjs',
  'scripts/create-h885-frozen-v121-manifest.mjs',
  'scripts/update-h885-interaction-matrices.mjs',
  'scripts/reconcile-h885-static-wiring.mjs',
  'scripts/create-h885-postwrite-manifest.mjs',
  'data/research/2026-10-25-member-chronology/player-route-h885.json',
  'docs/research/akb-2016-takahashi-video-release-player-route-h885.md',
  'docs/qa/h885-takahashi-video-release-route-static-acceptance.md',
  'output/h885/frozen-v121-sha256.json',
  'output/h885/static-reconciliation-2026-11-30.json',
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
  return !fs.existsSync(backup) || crypto.createHash('sha256').update(fs.readFileSync(backup)).digest('hex').toUpperCase() !== item.sha256;
}).map((item) => item.source);
const counts = Object.fromEntries(['unchanged', 'modified', 'new', 'missing'].map((status) => [status, files.filter((item) => item.status === status).length]));
const manifest = { batch: 'H885', generated_at: new Date().toISOString(), baseline_manifest: baselinePath, file_count: files.length, counts, backup_mismatches: backupMismatches, unexpected_missing: files.filter((item) => item.status === 'missing').map((item) => item.path), files };
const folder = path.join(root, 'output/h885/postwrite-2026-11-30');
fs.mkdirSync(folder, { recursive: true });
fs.writeFileSync(path.join(folder, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ file_count: manifest.file_count, counts, backup_mismatches: backupMismatches, missing: manifest.unexpected_missing }, null, 2));
if (backupMismatches.length || manifest.unexpected_missing.length) process.exitCode = 1;
