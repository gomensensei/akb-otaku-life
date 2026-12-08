import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(root, 'output/h927/postwrite-2026-12-01/manifest.json');
const files = [
  'scripts/build-h927-h877-compat-matrix.mjs',
  'scripts/finalize-h927-postwrite-manifest.mjs',
  'docs/research/akb-2005-h877-runtime-compatibility-review-h927.md',
  'docs/qa/h927-h877-runtime-compatibility-static-acceptance.md',
  'output/h927/prewrite-2026-12-01/playable-slice-matrix-before-h927.json',
  'output/h927/playable-slice-matrix-h927.json',
];

const digest = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const current = () => files.map((relative) => {
  const buffer = fs.readFileSync(path.join(root, relative));
  return { path: relative, sha256: digest(buffer), bytes: buffer.length };
});
const mode = process.argv[2] ?? '--write';

if (mode === '--write') {
  if (fs.existsSync(manifestPath)) throw new Error('H927 manifest already exists; refusing to overwrite.');
  const fileRows = current();
  const manifest = { batch: 'H927', created_at: '2026-12-01', purpose: 'Write-once manifest for static H877 compatibility review and versioned matrix snapshot', files: fileRows };
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ mode, files: fileRows.length, mismatches: 0, manifestPath }, null, 2));
} else if (mode === '--verify-existing') {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const actual = current();
  const mismatches = actual.filter((row, index) => row.path !== manifest.files[index]?.path || row.sha256 !== manifest.files[index]?.sha256 || row.bytes !== manifest.files[index]?.bytes);
  if (actual.length !== manifest.files.length || mismatches.length) throw new Error(`H927 manifest mismatch: ${mismatches.length}`);
  console.log(JSON.stringify({ mode, files: actual.length, mismatches: 0, verified: true }, null, 2));
} else {
  throw new Error(`Unknown mode: ${mode}`);
}
