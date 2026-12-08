import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const rel = (value) => value.replaceAll('\\', '/');
const baselinePath = 'output/h881/prewrite-2026-11-30/manifest.json';
const baseline = JSON.parse(fs.readFileSync(path.join(root, baselinePath), 'utf8'));
const baselineByPath = new Map(baseline.map((item) => [rel(item.source), item]));
const added = [
  'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h881.json',
  'scripts/reconcile-h881-oshima-farewell-cast-underfloor.mjs',
  'scripts/update-h881-history-matrix.mjs',
  'scripts/create-h881-postwrite-manifest.mjs',
  'docs/research/akb-2014-oshima-graduation-final-theater-group-owner-crosswalk-h881.md',
  'docs/qa/h881-oshima-final-theater-owner-static-acceptance.md',
  'output/h881/h865-opportunity-scan.json',
];
const files = [...new Set([...baselineByPath.keys(), ...added])].sort().map((file) => {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) return { path: file, status: 'missing' };
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(absolute)).digest('hex').toUpperCase();
  const bytes = fs.statSync(absolute).size;
  const old = baselineByPath.get(file);
  return {
    path: file,
    status: !old ? 'new' : old.sha256 === sha256 && old.bytes === bytes ? 'unchanged' : 'modified',
    sha256,
    bytes,
    ...(old ? { prewrite_sha256: old.sha256, prewrite_bytes: old.bytes } : {}),
  };
});
const backupMismatches = baseline.filter((item) => {
  const backup = path.join(root, item.backup);
  return !fs.existsSync(backup) || crypto.createHash('sha256').update(fs.readFileSync(backup)).digest('hex').toUpperCase() !== item.sha256;
}).map((item) => item.source);
const counts = Object.fromEntries(['unchanged', 'modified', 'new', 'missing'].map((status) => [status, files.filter((item) => item.status === status).length]));
const manifest = {
  batch: 'H881',
  generated_at: new Date().toISOString(),
  baseline_manifest: baselinePath,
  file_count: files.length,
  counts,
  backup_mismatches: backupMismatches,
  unexpected_missing: files.filter((item) => item.status === 'missing').map((item) => item.path),
  files,
};
const out = path.join(root, 'output/h881/postwrite-2026-11-30');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ file_count: files.length, counts, backup_mismatches: backupMismatches, missing: manifest.unexpected_missing }, null, 2));
if (backupMismatches.length || manifest.unexpected_missing.length) process.exitCode = 1;
