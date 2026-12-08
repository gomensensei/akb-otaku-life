import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root=process.cwd();
const freeze={'src/sim/engine.ts':'src/sim/engine-v79.ts','src/sim/akb-life.ts':'src/sim/akb-life-v79.ts'};
if(!fs.readFileSync('src/sim/engine.ts','utf8').includes("ENGINE_VERSION = 'growth-0.79.0'"))throw new Error('Expected active .79 before H730 freeze');
for(const destination of Object.values(freeze))if(fs.existsSync(destination))throw new Error(`Refusing to overwrite frozen snapshot ${destination}`);
const backupRoot='output/h730/prewrite-2026-11-23';
if(fs.existsSync(backupRoot))throw new Error(`Refusing to overwrite ${backupRoot}`);
for(const [source,destination]of Object.entries(freeze))fs.copyFileSync(source,destination);
const files=[...Object.keys(freeze),'src/sim/save.ts','src/world/akb-moments-v69.ts','src/world/akb-members-v41.ts','package.json','package-lock.json',
'data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json',
'data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json','config/qa/playable-slice-matrix.json','config/qa/history-interaction-matrix.json','data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h729.json',
'README.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','docs/qa/h729-team-b-waiting-report.md','output/r15-summary.json','output/r15/research-validation.json','output/research-validation.log','scripts/validate-r15-research.mjs'];
fs.mkdirSync(backupRoot,{recursive:true});const manifest=[];
for(const rel of files){const src=path.join(root,rel);if(!fs.existsSync(src))throw new Error(`Missing prewrite file ${rel}`);const dst=path.join(root,backupRoot,rel);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.copyFileSync(src,dst);manifest.push({path:rel,sha256:crypto.createHash('sha256').update(fs.readFileSync(src)).digest('hex').toUpperCase()});}
fs.writeFileSync(path.join(root,backupRoot,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
const frozen=Object.entries(freeze).map(([source,destination])=>({path:destination,source,sha256:crypto.createHash('sha256').update(fs.readFileSync(destination)).digest('hex').toUpperCase()}));
fs.writeFileSync(path.join(root,backupRoot,'frozen-v79-sha256.json'),JSON.stringify(frozen,null,2)+'\n',{flag:'wx'});
console.log(`H730 prewrite backup ${manifest.length}/${files.length}; frozen .79 snapshots ${frozen.length}/2.`);
