import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'output', 'h935', 'postwrite-2026-12-01', 'manifest.json');
const FILES = [
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/playable-slice-matrix.json', 'output/h935/prewrite/playable-slice-matrix.json',
  'scripts/audit-h935-parser-gate-feasibility.mjs', 'scripts/update-h935-handoffs.mjs', 'scripts/finalize-h935-postwrite-manifest.mjs',
  'docs/research/akb-h877-parser-only-gate-feasibility-h935.md', 'docs/qa/h935-parser-only-gate-feasibility.md',
  'output/h935/parser-gate-feasibility-h935.json',
];
const mode = process.argv.includes('--verify-existing') ? 'verify' : 'write';
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

try {
  const files = FILES.map((file) => {
    const data = fs.readFileSync(path.join(ROOT, file));
    return { path: file, bytes: data.length, sha256: sha256(data) };
  });
  const value = { batch: 'H935', date: '2026-12-01', files };
  const serialized = JSON.stringify(value, null, 2) + '\n';
  if (mode === 'write') {
    fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
    fs.writeFileSync(MANIFEST, serialized, { flag: 'wx' });
    process.stdout.write(`H935 postwrite manifest created: ${files.length} files\n`);
  } else {
    const existing = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    if (JSON.stringify(existing) !== JSON.stringify(value)) throw new Error('manifest differs from current files');
    process.stdout.write(`H935 postwrite manifest verified: ${files.length} files, 0 mismatch\n`);
  }
} catch (error) {
  process.stderr.write(`H935 manifest ${mode} failed: ${error.message}\n`);
  process.exitCode = 1;
}
