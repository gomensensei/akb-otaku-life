import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const files = [
  'src/sim/engine.ts', 'src/sim/akb-life.ts', 'src/sim/save.ts',
  'src/world/akb-moments-v71.ts', 'src/world/akb-members-v42.ts',
  'package.json', 'package-lock.json', 'config/qa/playable-slice-matrix.json',
  'config/qa/history-interaction-matrix.json',
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h731.json',
  'data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json',
  'output/r15-summary.json', 'output/r15/research-validation.json',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md',
];
const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const backupRoot = 'output/h732/prewrite-2026-11-23';
if (fs.existsSync('src/sim/engine-v81.ts') || fs.existsSync('src/sim/akb-life-v81.ts')) throw new Error('H732 .81 snapshot already exists; inspect before continuing.');
if (!fs.readFileSync('src/sim/engine.ts', 'utf8').includes("ENGINE_VERSION = 'growth-0.81.0'")) throw new Error('Expected active .81 engine.');
fs.mkdirSync(backupRoot, { recursive: true });
const backup = [];
for (const file of files) {
  const destination = path.join(backupRoot, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(file, destination);
  backup.push({ path: file, sha256: hash(file), backup_sha256: hash(destination) });
}
fs.writeFileSync(path.join(backupRoot, 'manifest.json'), `${JSON.stringify(backup, null, 2)}\n`, 'utf8');

const engine = fs.readFileSync('src/sim/engine.ts', 'utf8');
if (!engine.includes("from './akb-life';")) throw new Error('Missing .81 engine/life import.');
fs.writeFileSync('src/sim/akb-life-v81.ts', fs.readFileSync('src/sim/akb-life.ts', 'utf8'), 'utf8');
fs.writeFileSync('src/sim/engine-v81.ts', engine.replace("from './akb-life';", "from './akb-life-v81';"), 'utf8');
const frozen = ['src/sim/engine-v81.ts', 'src/sim/akb-life-v81.ts'].map((file) => ({ path: file, sha256: hash(file) }));
fs.mkdirSync('output/h732', { recursive: true });
fs.writeFileSync('output/h732/frozen-v81-sha256.json', `${JSON.stringify(frozen, null, 2)}\n`, 'utf8');
console.log(`Backed up ${backup.length} H732 inputs and pinned the .81 engine/life snapshot.`);
