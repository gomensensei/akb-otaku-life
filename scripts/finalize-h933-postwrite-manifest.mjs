import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'output', 'h933', 'postwrite-2026-12-01', 'manifest.json');
const FILES = [
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/playable-slice-matrix.json', 'output/h933/prewrite/playable-slice-matrix.json',
  'scripts/preview-h933-shadow-sources.mjs', 'scripts/verify-h933-shadow-sources.mjs',
  'scripts/update-h933-handoffs.mjs', 'scripts/finalize-h933-postwrite-manifest.mjs',
  'docs/research/akb-h877-shadow-source-preview-h933.md', 'docs/qa/h933-shadow-source-preview-static-acceptance.md',
  'output/h933/shadow-source-preview-h933.json',
  'output/h933/shadow/src/sim/akb-life-v119.shadow.ts',
  'output/h933/shadow/src/sim/akb-life-v120.shadow.ts',
  'output/h933/shadow/src/sim/akb-life-active-0.124.shadow.ts',
];
const mode = process.argv.includes('--verify-existing') ? 'verify' : 'write';
const digest = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');

try {
  const records = FILES.map((file) => {
    const bytes = fs.readFileSync(path.join(ROOT, file));
    return { path: file, bytes: bytes.length, sha256: digest(bytes) };
  });
  const contents = JSON.stringify({ batch: 'H933', created: '2026-12-01', files: records }, null, 2) + '\n';
  if (mode === 'write') {
    fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
    fs.writeFileSync(MANIFEST, contents, { flag: 'wx' });
    process.stdout.write(`H933 postwrite manifest created: ${records.length} files\n`);
  } else {
    const existing = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    if (JSON.stringify(existing) !== JSON.stringify(JSON.parse(contents))) throw new Error('postwrite manifest differs from current files');
    process.stdout.write(`H933 postwrite manifest verified: ${records.length} files, 0 mismatch\n`);
  }
} catch (error) {
  process.stderr.write(`H933 manifest ${mode} failed: ${error.message}\n`);
  process.exitCode = 1;
}
