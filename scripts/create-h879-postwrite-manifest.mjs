import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const relative = (p) => p.replaceAll('\\', '/');
const baselinePath = 'output/h879/prewrite-2026-11-30/manifest.json';
const baseline = JSON.parse(fs.readFileSync(path.join(root, baselinePath), 'utf8'));
const baselineByPath = new Map(baseline.files.map((item) => [relative(item.path), item]));
const added = [
  'src/sim/engine-v120.ts',
  'src/sim/akb-life-v120.ts',
  'src/world/akb-moments-v104.ts',
  'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h879.json',
  'data/research/2026-10-25-member-chronology/player-route-h879.json',
  'scripts/reconcile-h879-himawari-year-end.mjs',
  'scripts/update-h879-acceptance-matrices.mjs',
  'scripts/create-h879-postwrite-manifest.mjs',
  'docs/research/akb-2007-himawari-year-end-final-show-h879.md',
  'docs/qa/h879-himawari-year-end-route-static-acceptance.md',
  'output/h879/h865-opportunity-scan.json',
  'output/h879/frozen-v120-sha256.json',
];
const frozen = ['src/sim/engine-v120.ts', 'src/sim/akb-life-v120.ts'].map((file) => {
  const absolute = path.join(root, file);
  return { path: file, sha256: crypto.createHash('sha256').update(fs.readFileSync(absolute)).digest('hex').toUpperCase(), bytes: fs.statSync(absolute).size };
});
const frozenManifest = {
  batch: 'H879',
  version: 'growth-0.120.0',
  files: frozen,
  note: 'Static freeze integrity only; no old-save load or replay was executed.',
};
fs.writeFileSync(path.join(root, 'output/h879/frozen-v120-sha256.json'), `${JSON.stringify(frozenManifest, null, 2)}\n`, 'utf8');
const paths = [...new Set([...baselineByPath.keys(), ...added])].sort();
const files = paths.map((file) => {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) return { path: file, status: 'missing' };
  const bytes = fs.statSync(absolute).size;
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(absolute)).digest('hex').toUpperCase();
  const old = baselineByPath.get(file);
  let status = 'new';
  if (old) status = old.sha256 === sha256 && old.bytes === bytes ? 'unchanged' : 'modified';
  return { path: file, status, sha256, bytes, ...(old ? { prewrite_sha256: old.sha256, prewrite_bytes: old.bytes } : {}) };
});
const counts = Object.fromEntries(['unchanged', 'modified', 'new', 'missing'].map((status) => [status, files.filter((item) => item.status === status).length]));
const manifest = {
  batch: 'H879',
  generated_at: new Date().toISOString(),
  baseline_manifest: baselinePath,
  file_count: files.length,
  counts,
  unexpected_missing: files.filter((item) => item.status === 'missing').map((item) => item.path),
  files,
};
const out = path.join(root, 'output/h879/postwrite-2026-11-30');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ file_count: files.length, counts, missing: manifest.unexpected_missing }, null, 2));
