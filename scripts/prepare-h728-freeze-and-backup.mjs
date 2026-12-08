import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root=process.cwd();
const freeze={'src/sim/engine.ts':'src/sim/engine-v77.ts','src/sim/akb-life.ts':'src/sim/akb-life-v77.ts'};
const active=fs.readFileSync('src/sim/engine.ts','utf8');
if(!active.includes("ENGINE_VERSION = 'growth-0.77.0'"))throw new Error('Expected active .77 before H728 freeze');
for(const destination of Object.values(freeze))if(fs.existsSync(destination))throw new Error(`Refusing to overwrite frozen snapshot ${destination}`);
const backupRoot='output/h728/prewrite-2026-11-23';
if(fs.existsSync(backupRoot))throw new Error(`Refusing to overwrite ${backupRoot}`);
for(const [source,destination] of Object.entries(freeze))fs.copyFileSync(source,destination);
const files=[
  ...Object.keys(freeze),'src/sim/save.ts','src/world/akb-moments-v67.ts','src/world/akb-members-v39.ts','package.json','package-lock.json',
  'data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h726.json','config/qa/playable-slice-matrix.json','config/qa/history-interaction-matrix.json','output/r15-summary.json','output/r15/research-validation.json',
  'README.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','docs/research/akb-2007-bingo-shibuya-runtime-h727.md','docs/qa/h727-bingo-shibuya-report.md',
];
fs.mkdirSync(backupRoot,{recursive:true});
const manifest=[];
for(const rel of files){const source=path.join(root,rel);if(!fs.existsSync(source))throw new Error(`Missing prewrite file ${rel}`);const target=path.join(root,backupRoot,rel);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(source,target);manifest.push({path:rel,sha256:crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex').toUpperCase()});}
fs.writeFileSync(path.join(root,backupRoot,'manifest.json'),JSON.stringify(manifest,null,2)+'\n','utf8');
const frozen=Object.entries(freeze).map(([source,destination])=>({path:destination,source,sha256:crypto.createHash('sha256').update(fs.readFileSync(destination)).digest('hex').toUpperCase()}));
fs.writeFileSync(path.join(root,backupRoot,'frozen-v77-sha256.json'),JSON.stringify(frozen,null,2)+'\n','utf8');
console.log(`H728 prewrite backup ${manifest.length}/${files.length}; frozen .77 snapshots ${frozen.length}/2.`);
