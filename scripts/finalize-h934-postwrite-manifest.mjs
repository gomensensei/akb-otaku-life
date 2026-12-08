import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'output', 'h934', 'postwrite-2026-12-01', 'manifest.json');
const FILES = [
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/playable-slice-matrix.json', 'output/h934/prewrite/playable-slice-matrix.json',
  'scripts/audit-h934-shadow-owner-links.mjs', 'scripts/update-h934-handoffs.mjs', 'scripts/finalize-h934-postwrite-manifest.mjs',
  'docs/research/akb-h877-shadow-owner-link-audit-h934.md', 'docs/qa/h934-shadow-owner-link-static-acceptance.md',
  'output/h934/shadow-owner-links-h934.json',
  'scripts/preview-h933-shadow-sources.mjs', 'scripts/verify-h933-shadow-sources.mjs',
  'output/h933/shadow-source-preview-h933.json',
  'output/h933/shadow/src/sim/akb-life-v119.shadow.ts',
  'output/h933/shadow/src/sim/akb-life-v120.shadow.ts',
  'output/h933/shadow/src/sim/akb-life-active-0.124.shadow.ts',
];
const mode = process.argv.includes('--verify-existing') ? 'verify' : 'write';
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

try {
  const files = FILES.map((file) => {
    const data = fs.readFileSync(path.join(ROOT, file));
    return { path: file, bytes: data.length, sha256: sha256(data) };
  });
  const value = { batch: 'H934', date: '2026-12-01', files };
  const serialized = JSON.stringify(value, null, 2) + '\n';
  if (mode === 'write') {
    fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
    fs.writeFileSync(MANIFEST, serialized, { flag: 'wx' });
    process.stdout.write(`H934 postwrite manifest created: ${files.length} files\n`);
  } else {
    const existing = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    if (JSON.stringify(existing) !== JSON.stringify(value)) throw new Error('manifest differs from current files');
    process.stdout.write(`H934 postwrite manifest verified: ${files.length} files, 0 mismatch\n`);
  }
} catch (error) {
  process.stderr.write(`H934 manifest ${mode} failed: ${error.message}\n`);
  process.exitCode = 1;
}
