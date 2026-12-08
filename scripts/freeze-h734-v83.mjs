import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const files = [
  'src/sim/engine.ts','src/sim/akb-life.ts','src/sim/save.ts',
  'src/world/akb-moments-v72.ts','src/world/akb-members-v42.ts',
  'package.json','package-lock.json',
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  'config/qa/playable-slice-matrix.json','config/qa/history-interaction-matrix.json','config/qa/content-budget-matrix.json',
  'output/r15-summary.json','output/r15/research-validation.json',
  'README.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md',
  'docs/research/akb-2010-oricon-annual-chart-runtime-h733.md','docs/qa/h733-oricon-annual-report.md',
  'scripts/audit-h733-static.mjs','output/h733/static-audit-2026-11-23.json','output/h733/r15-diff-2026-11-23.json'
];
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const backupRoot = 'output/h734/prewrite-2026-11-24';
const engine = fs.readFileSync('src/sim/engine.ts','utf8');
if (!engine.includes("export const ENGINE_VERSION = 'growth-0.83.0';") || !engine.includes("from './akb-life';")) throw new Error('Expected active growth-0.83 baseline.');
if (fs.existsSync('src/sim/engine-v83.ts') || fs.existsSync('src/sim/akb-life-v83.ts')) throw new Error('A .83 frozen snapshot already exists; inspect before continuing.');
if (fs.existsSync(backupRoot)) throw new Error(`Prewrite backup already exists: ${backupRoot}`);
fs.mkdirSync(backupRoot,{recursive:true});
const manifest=[];
for (const file of files) {
  if (!fs.existsSync(file)) throw new Error(`Missing H734 input: ${file}`);
  const copy=path.join(backupRoot,file);
  fs.mkdirSync(path.dirname(copy),{recursive:true});
  fs.copyFileSync(file,copy);
  manifest.push({path:file,sha256:hash(file),backup_sha256:hash(copy)});
}
fs.writeFileSync(path.join(backupRoot,'manifest.json'),`${JSON.stringify(manifest,null,2)}\n`,'utf8');
const life=fs.readFileSync('src/sim/akb-life.ts','utf8');
fs.writeFileSync('src/sim/akb-life-v83.ts',life,'utf8');
fs.writeFileSync('src/sim/engine-v83.ts',engine.replace("from './akb-life';","from './akb-life-v83';"),'utf8');
const frozen=['src/sim/engine-v83.ts','src/sim/akb-life-v83.ts'].map(file=>({path:file,sha256:hash(file)}));
fs.mkdirSync('output/h734',{recursive:true});
fs.writeFileSync('output/h734/frozen-v83-sha256.json',`${JSON.stringify(frozen,null,2)}\n`,'utf8');
console.log(`Backed up ${manifest.length} H734 inputs and pinned growth-0.83 to engine-v83/akb-life-v83.`);
