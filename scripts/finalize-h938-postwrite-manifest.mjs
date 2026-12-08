import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'output', 'h938', 'postwrite-2026-12-01', 'manifest.json');
const FILES = [
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/playable-slice-matrix.json', 'output/h938/prewrite/playable-slice-matrix.json',
  'scripts/audit-h938-h877-action-save-trace.mjs', 'scripts/update-h938-handoffs.mjs', 'scripts/finalize-h938-postwrite-manifest.mjs',
  'docs/research/akb-h877-action-save-trace-h938.md', 'docs/qa/h938-h877-action-save-trace-static-acceptance.md',
  'output/h938/h877-action-save-trace-h938.json',
  'src/world/akb-moments-v103.ts', 'src/world/akb-moments-v104.ts', 'src/world/akb-moments-v105.ts', 'src/world/akb-moments-v106.ts', 'src/world/akb-moments-v107.ts',
  'src/sim/akb-life-v120.ts', 'src/sim/akb-life.ts', 'src/sim/engine-v120.ts', 'src/sim/engine.ts', 'src/sim/save.ts',
];
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const verify = process.argv.includes('--verify-existing');

try {
  const files = FILES.map((file) => {
    const data = fs.readFileSync(path.join(ROOT, file));
    return { path: file, bytes: data.length, sha256: sha256(data) };
  });
  const value = { batch: 'H938', date: '2026-12-01', files };
  const serialized = JSON.stringify(value, null, 2) + '\n';
  if (!verify) {
    fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
    fs.writeFileSync(MANIFEST, serialized, { flag: 'wx' });
    process.stdout.write(`H938 postwrite manifest created: ${files.length} files\n`);
  } else {
    const existing = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    if (JSON.stringify(existing) !== JSON.stringify(value)) throw new Error('manifest differs from current files');
    process.stdout.write(`H938 postwrite manifest verified: ${files.length} files, 0 mismatch\n`);
  }
} catch (error) {
  process.stderr.write(`H938 postwrite manifest ${verify ? 'verification' : 'creation'} failed: ${error.message}\n`);
  process.exitCode = 1;
}
