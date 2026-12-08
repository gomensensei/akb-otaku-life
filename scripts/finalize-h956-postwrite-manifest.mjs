import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'output', 'h956', 'postwrite-2026-12-01', 'manifest.json');
const FILES = [
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/playable-slice-matrix.json', 'output/h956/prewrite/playable-slice-matrix.json',
  'scripts/audit-h956-accessor-dependency-versions.mjs', 'scripts/update-h956-handoffs.mjs', 'scripts/finalize-h956-postwrite-manifest.mjs',
  'docs/research/akb-accessor-dependency-version-crosswalk-h956.md', 'docs/qa/h956-accessor-dependency-version-static-acceptance.md',
  'output/h956/accessor-dependency-versions-h956.json',
  'output/h955/resource-reason-fallback-comparison-h955.json', 'output/h955/postwrite-2026-12-01/manifest.json',
  'output/h954/save-dispatch-version-coverage-h954-r4.json',
  'src/sim/engine.ts', 'src/sim/engine-v117.ts', 'src/sim/engine-v116.ts', 'src/sim/engine-v12.ts', 'src/sim/engine-v11.ts',
  'src/sim/jobs.ts', 'src/sim/jobs-v11.ts', 'src/sim/akb-life.ts', 'src/sim/akb-life-v117.ts', 'src/sim/akb-life-v116.ts', 'src/sim/akb-life-v12.ts', 'src/sim/akb-life-v11.ts',
];
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const verify = process.argv.includes('--verify-existing');
try {
  const files = FILES.map((file) => { const data = fs.readFileSync(path.join(ROOT, file)); return { path: file, bytes: data.length, sha256: sha256(data) }; });
  const value = { batch: 'H956', date: '2026-12-01', files };
  const serialized = JSON.stringify(value, null, 2) + '\n';
  if (verify) {
    const existing = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    if (JSON.stringify(existing) !== JSON.stringify(value)) throw new Error('manifest differs from current files');
    process.stdout.write(`H956 postwrite manifest verified: ${files.length} files, 0 mismatch\n`);
  } else {
    fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
    fs.writeFileSync(MANIFEST, serialized, { flag: 'wx' });
    process.stdout.write(`H956 postwrite manifest created: ${files.length} files\n`);
  }
} catch (error) {
  process.stderr.write(`H956 postwrite manifest ${verify ? 'verification' : 'creation'} failed: ${error.message}\n`);
  process.exitCode = 1;
}
