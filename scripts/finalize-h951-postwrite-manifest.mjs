import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'output', 'h951', 'postwrite-2026-12-01', 'manifest.json');
const FILES = [
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/playable-slice-matrix.json', 'output/h951/prewrite/playable-slice-matrix.json',
  'scripts/audit-h951-legacy-source-manifest-owners.mjs', 'scripts/update-h951-handoffs.mjs', 'scripts/finalize-h951-postwrite-manifest.mjs',
  'docs/research/akb-h877-legacy-source-manifest-owners-h951.md', 'docs/qa/h951-legacy-source-manifest-ownership-static-acceptance.md',
  'output/h951/legacy-source-manifest-owners-h951.json', 'output/h949/v124-backreference-owners-h949.json',
  'output/h950/legacy-life-call-sites-h950.json', 'output/h946/freeze-pair-h946.json', 'output/h948/v124-projected-closure-h948.json',
  'src/sim/engine.ts', 'src/sim/akb-life.ts', 'src/sim/engine-v76.ts', 'src/sim/engine-v77.ts', 'src/sim/engine-v78.ts', 'src/sim/engine-v113.ts',
];
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const verify = process.argv.includes('--verify-existing');
try {
  const files = FILES.map((file) => {
    const data = fs.readFileSync(path.join(ROOT, file));
    return { path: file, bytes: data.length, sha256: sha256(data) };
  });
  const value = { batch: 'H951', date: '2026-12-01', files };
  const serialized = JSON.stringify(value, null, 2) + '\n';
  if (verify) {
    const existing = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    if (JSON.stringify(existing) !== JSON.stringify(value)) throw new Error('manifest differs from current files');
    process.stdout.write(`H951 postwrite manifest verified: ${files.length} files, 0 mismatch\n`);
  } else {
    fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
    fs.writeFileSync(MANIFEST, serialized, { flag: 'wx' });
    process.stdout.write(`H951 postwrite manifest created: ${files.length} files\n`);
  }
} catch (error) {
  process.stderr.write(`H951 postwrite manifest ${verify ? 'verification' : 'creation'} failed: ${error.message}\n`);
  process.exitCode = 1;
}
