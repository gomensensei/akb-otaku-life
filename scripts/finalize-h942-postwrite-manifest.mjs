import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'output', 'h942', 'postwrite-2026-12-01', 'manifest.json');
const FILES = [
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/playable-slice-matrix.json', 'output/h942/prewrite/playable-slice-matrix.json',
  'scripts/audit-h942-save-forward-compat.mjs', 'scripts/update-h942-handoffs.mjs', 'scripts/finalize-h942-postwrite-manifest.mjs',
  'docs/research/akb-h877-save-forward-compat-h942.md', 'docs/qa/h942-h877-save-forward-compat-static-acceptance.md',
  'output/h942/save-forward-compat-h942.json', 'output/h941/h877-choice-timeline-h941.json',
  'src/sim/save.ts', 'src/sim/engine.ts', 'src/sim/engine-v120.ts', 'src/sim/akb-life.ts',
];
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const verify = process.argv.includes('--verify-existing');

try {
  const files = FILES.map((file) => {
    const data = fs.readFileSync(path.join(ROOT, file));
    return { path: file, bytes: data.length, sha256: sha256(data) };
  });
  const value = { batch: 'H942', date: '2026-12-01', files };
  const serialized = JSON.stringify(value, null, 2) + '\n';
  if (!verify) {
    fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
    fs.writeFileSync(MANIFEST, serialized, { flag: 'wx' });
    process.stdout.write(`H942 postwrite manifest created: ${files.length} files\n`);
  } else {
    const existing = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    if (JSON.stringify(existing) !== JSON.stringify(value)) throw new Error('manifest differs from current files');
    process.stdout.write(`H942 postwrite manifest verified: ${files.length} files, 0 mismatch\n`);
  }
} catch (error) {
  process.stderr.write(`H942 postwrite manifest ${verify ? 'verification' : 'creation'} failed: ${error.message}\n`);
  process.exitCode = 1;
}
