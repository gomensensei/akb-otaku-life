import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const files = [
  'src/sim/engine.ts','src/sim/akb-life.ts','src/sim/save.ts',
  'src/world/akb-moments-v72.ts','src/world/akb-members-v42.ts',
  'package.json','package-lock.json','config/qa/playable-slice-matrix.json','config/qa/history-interaction-matrix.json',
  'data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h732.json',
  'data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json',
  'output/r15-summary.json','output/r15/research-validation.json',
  'README.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md',
  'docs/research/akb-2010-record-award-runtime-h732.md','docs/qa/h732-record-award-report.md',
  'scripts/audit-h732-static.mjs','output/h732/static-audit-2026-11-23.json','output/h732/r15-diff-2026-11-23.json',
];
const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const backupRoot = 'output/h733/prewrite-2026-11-23';
if (fs.existsSync('src/sim/engine-v82.ts') || fs.existsSync('src/sim/akb-life-v82.ts')) throw new Error('H733 .82 snapshot already exists; inspect before continuing.');
if (!fs.readFileSync('src/sim/engine.ts','utf8').includes("ENGINE_VERSION = 'growth-0.82.0'")) throw new Error('Expected active .82 engine.');
if (fs.existsSync(backupRoot)) throw new Error(`Backup directory already exists: ${backupRoot}`);
fs.mkdirSync(backupRoot,{recursive:true});
const backup=[];
for(const file of files){
  const destination=path.join(backupRoot,file);
  fs.mkdirSync(path.dirname(destination),{recursive:true});
  fs.copyFileSync(file,destination);
  backup.push({path:file,sha256:hash(file),backup_sha256:hash(destination)});
}
fs.writeFileSync(path.join(backupRoot,'manifest.json'),`${JSON.stringify(backup,null,2)}\n`,'utf8');
const engine=fs.readFileSync('src/sim/engine.ts','utf8');
if(!engine.includes("from './akb-life';"))throw new Error('Missing active engine/life import.');
fs.writeFileSync('src/sim/akb-life-v82.ts',fs.readFileSync('src/sim/akb-life.ts','utf8'),'utf8');
fs.writeFileSync('src/sim/engine-v82.ts',engine.replace("from './akb-life';","from './akb-life-v82';"),'utf8');
const frozen=['src/sim/engine-v82.ts','src/sim/akb-life-v82.ts'].map(file=>({path:file,sha256:hash(file)}));
fs.mkdirSync('output/h733',{recursive:true});
fs.writeFileSync('output/h733/frozen-v82-sha256.json',`${JSON.stringify(frozen,null,2)}\n`,'utf8');
console.log(`Backed up ${backup.length} H733 inputs and pinned the .82 engine/life snapshot.`);
