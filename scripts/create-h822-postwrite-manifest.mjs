import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const files = [
  'src/sim/engine.ts',
  'src/sim/akb-life.ts',
  'src/sim/engine-v92.ts',
  'src/sim/akb-life-v92.ts',
  'src/sim/save.ts',
  'src/world/akb-moments-v80.ts',
  'src/world/akb-concert-schedules-v04.ts',
  'src/world/akb-concert-schedules-v05.ts',
  'package.json',
  'package-lock.json',
  'config/qa/history-interaction-matrix.json',
  'config/qa/content-budget-matrix.json',
  'scripts/register-h822-dated-waitlist.mjs',
  'scripts/register-h822-calendar-window-fix.mjs',
  'scripts/create-h822-postwrite-manifest.mjs',
  'scripts/validate-r15-research.mjs',
  'README.md',
  'PROGRESS.md',
  'TASKS.md',
  'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md',
  'QA_REPORT.md',
  'docs/qa/h822-dated-waitlist-report.md',
];

const entries = [];
for (const path of files) {
  const bytes = await readFile(resolve(path));
  const info = await stat(resolve(path));
  entries.push({ path, sha256: createHash('sha256').update(bytes).digest('hex'), size: info.size });
}

const target = resolve('output/h822/postwrite-2026-11-26/manifest.json');
await mkdir(dirname(target), { recursive: true });
await writeFile(target, `${JSON.stringify({
  purpose: 'postwrite integrity inventory for H822 dated waitlist and preserved month window',
  batch: 'H822',
  prewrite_manifest: 'output/h822/prewrite-2026-11-26/manifest.json',
  created_utc: new Date().toISOString(),
  verification: 'SHA-256 and byte inventory only; no build, test, browser, gameplay, save or replay verification',
  files: entries,
}, null, 2)}\n`, 'utf8');
console.log(`Wrote H822 postwrite manifest for ${entries.length} files.`);
