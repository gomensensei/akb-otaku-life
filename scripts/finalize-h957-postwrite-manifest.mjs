import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'output', 'h957', 'postwrite-2026-12-01', 'manifest.json');
const FILES = [
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/playable-slice-matrix.json', 'output/h957/prewrite/playable-slice-matrix.json',
  'scripts/audit-h957-v11-choice-reachability.mjs', 'scripts/update-h957-handoffs.mjs', 'scripts/finalize-h957-postwrite-manifest.mjs',
  'docs/research/v11-choice-reason-reachability-h957.md', 'docs/qa/h957-v11-choice-reason-reachability-acceptance.md',
  'output/h957/v11-choice-reason-reachability-h957.json',
  'output/h956/accessor-dependency-versions-h956.json', 'output/h955/resource-reason-fallback-comparison-h955.json',
  'output/h954/save-dispatch-version-coverage-h954-r4.json',
  'src/sim/engine.ts', 'src/sim/engine-v11.ts', 'src/sim/akb-life.ts', 'src/sim/akb-life-v11.ts',
  'src/world/akb-moments-v11.ts', 'src/world/akb-moments-v80.ts', 'src/world/akb-members-v11.ts',
];
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const verify = process.argv.includes('--verify-existing');
try {
  const files = FILES.map((file) => { const data = fs.readFileSync(path.join(ROOT, file)); return { path: file, bytes: data.length, sha256: sha256(data) }; });
  const value = { batch: 'H957', date: '2026-12-01', files };
  if (verify) {
    const existing = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    if (JSON.stringify(existing) !== JSON.stringify(value)) throw new Error('manifest differs from current files');
    process.stdout.write(`H957 postwrite manifest verified: ${files.length} files, 0 mismatch\n`);
  } else {
    fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
    fs.writeFileSync(MANIFEST, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(`H957 postwrite manifest created: ${files.length} files\n`);
  }
} catch (error) {
  process.stderr.write(`H957 postwrite manifest ${verify ? 'verification' : 'creation'} failed: ${error.message}\n`);
  process.exitCode = 1;
}
