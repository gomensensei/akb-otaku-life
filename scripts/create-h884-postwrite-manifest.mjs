import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const rel = (value) => value.replaceAll('\\', '/');
const baselinePath = 'output/h884/prewrite-2026-11-30/manifest.json';
const baseline = JSON.parse(fs.readFileSync(path.join(root, baselinePath), 'utf8'));
const baselineByPath = new Map(baseline.map((item) => [rel(item.source), item]));
const added = [
  'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h884.json',
  'scripts/reconcile-h884-takahashi-official-video-release-owners.mjs',
  'scripts/update-h884-history-matrix.mjs',
  'scripts/create-h884-postwrite-manifest.mjs',
  'docs/research/akb-2016-takahashi-video-release-five-owner-crosswalk-h884.md',
  'docs/qa/h884-takahashi-video-release-owner-static-acceptance.md',
  'output/h884/h865-opportunity-scan.json',
];
const files = [...new Set([...baselineByPath.keys(), ...added])].sort().map((file) => {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) return { path: file, status: 'missing' };
  const bytes = fs.readFileSync(absolute);
  const sha256 = crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
  const old = baselineByPath.get(file);
  return { path: file, status: !old ? 'new' : old.sha256 === sha256 && old.bytes === bytes.length ? 'unchanged' : 'modified', sha256, bytes: bytes.length, ...(old ? { prewrite_sha256: old.sha256, prewrite_bytes: old.bytes } : {}) };
});
const backupMismatches = baseline.filter((item) => {
  const backup = path.join(root, item.backup);
  return !fs.existsSync(backup) || crypto.createHash('sha256').update(fs.readFileSync(backup)).digest('hex').toUpperCase() !== item.sha256;
}).map((item) => item.source);
const counts = Object.fromEntries(['unchanged', 'modified', 'new', 'missing'].map((status) => [status, files.filter((item) => item.status === status).length]));
const manifest = { batch: 'H884', generated_at: new Date().toISOString(), baseline_manifest: baselinePath, file_count: files.length, counts, backup_mismatches: backupMismatches, unexpected_missing: files.filter((item) => item.status === 'missing').map((item) => item.path), files };
const out = path.join(root, 'output/h884/postwrite-2026-11-30');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ file_count: files.length, counts, backup_mismatches: backupMismatches, missing: manifest.unexpected_missing }, null, 2));
if (backupMismatches.length || manifest.unexpected_missing.length) process.exitCode = 1;
