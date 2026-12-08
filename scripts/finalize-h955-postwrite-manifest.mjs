import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'output', 'h955', 'postwrite-2026-12-01', 'manifest.json');
const FILES = [
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/playable-slice-matrix.json', 'output/h955/prewrite/playable-slice-matrix.json',
  'scripts/audit-h955-resource-reason-fallback-comparison.mjs', 'scripts/update-h955-handoffs.mjs', 'scripts/finalize-h955-postwrite-manifest.mjs',
  'docs/research/akb-resource-reason-fallback-equivalence-h955.md', 'docs/qa/h955-resource-reason-fallback-static-acceptance.md',
  'output/h955/resource-reason-fallback-comparison-h955.json',
  'output/h954/save-dispatch-version-coverage-h954-r4.json', 'output/h954/postwrite-2026-12-01/manifest.json',
  'src/sim/engine.ts', 'src/sim/engine-v117.ts', 'src/sim/engine-v116.ts', 'src/sim/engine-v12.ts', 'src/sim/engine-v11.ts',
];
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const verify = process.argv.includes('--verify-existing');
try {
  const files = FILES.map((file) => { const data = fs.readFileSync(path.join(ROOT, file)); return { path: file, bytes: data.length, sha256: sha256(data) }; });
  const value = { batch: 'H955', date: '2026-12-01', files };
  const serialized = JSON.stringify(value, null, 2) + '\n';
  if (verify) {
    const existing = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    if (JSON.stringify(existing) !== JSON.stringify(value)) throw new Error('manifest differs from current files');
    process.stdout.write(`H955 postwrite manifest verified: ${files.length} files, 0 mismatch\n`);
  } else {
    fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
    fs.writeFileSync(MANIFEST, serialized, { flag: 'wx' });
    process.stdout.write(`H955 postwrite manifest created: ${files.length} files\n`);
  }
} catch (error) {
  process.stderr.write(`H955 postwrite manifest ${verify ? 'verification' : 'creation'} failed: ${error.message}\n`);
  process.exitCode = 1;
}
