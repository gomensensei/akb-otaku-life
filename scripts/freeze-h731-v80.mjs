import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const files = [
  'src/sim/engine.ts', 'src/sim/akb-life.ts', 'src/sim/save.ts',
  'src/world/akb-moments-v70.ts', 'src/world/akb-members-v42.ts',
  'package.json', 'package-lock.json', 'config/qa/playable-slice-matrix.json',
  'config/qa/history-interaction-matrix.json',
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'output/r15-summary.json', 'output/r15/research-validation.json',
];
const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const backupRoot = 'output/h731/prewrite-2026-11-23';
fs.mkdirSync(backupRoot, { recursive: true });
const backup = [];
for (const file of files) {
  const destination = path.join(backupRoot, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(file, destination);
  backup.push({ path: file, sha256: hash(file), backup_sha256: hash(destination) });
}
fs.writeFileSync(path.join(backupRoot, 'manifest.json'), `${JSON.stringify(backup, null, 2)}\n`, 'utf8');

if (!fs.readFileSync('src/sim/engine.ts', 'utf8').includes("ENGINE_VERSION = 'growth-0.80.0'")) throw new Error('Expected active .80 engine');
fs.copyFileSync('src/sim/engine.ts', 'src/sim/engine-v80.ts');
const engine80 = fs.readFileSync('src/sim/engine-v80.ts', 'utf8');
if (!engine80.includes("from './akb-life';")) throw new Error('Missing engine/life import in .80 snapshot');
fs.writeFileSync('src/sim/akb-life-v80.ts', fs.readFileSync('src/sim/akb-life.ts', 'utf8'), 'utf8');
fs.writeFileSync('src/sim/engine-v80.ts', engine80.replace("from './akb-life';", "from './akb-life-v80';"), 'utf8');
const frozen = ['src/sim/engine-v80.ts', 'src/sim/akb-life-v80.ts'].map((file) => ({ path: file, sha256: hash(file) }));
fs.writeFileSync('output/h731/frozen-v80-sha256.json', `${JSON.stringify(frozen, null, 2)}\n`, 'utf8');
console.log(`Backed up ${backup.length} inputs and pinned the .80 engine/life snapshot.`);
