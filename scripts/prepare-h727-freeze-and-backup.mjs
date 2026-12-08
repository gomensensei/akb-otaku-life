import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root=process.cwd();
const freeze={
  'src/sim/engine.ts':'src/sim/engine-v76.ts',
  'src/sim/akb-life.ts':'src/sim/akb-life-v76.ts',
};
const version=fs.readFileSync(path.join(root,'src/sim/engine.ts'),'utf8');
if(!version.includes("ENGINE_VERSION = 'growth-0.76.0'"))throw new Error('Expected active .76 before H727 freeze');
for(const destination of Object.values(freeze))if(fs.existsSync(path.join(root,destination)))throw new Error(`Refusing to overwrite frozen snapshot ${destination}`);
for(const [source,destination] of Object.entries(freeze))fs.copyFileSync(path.join(root,source),path.join(root,destination));

const files=[
  'src/sim/engine.ts','src/sim/akb-life.ts','src/sim/save.ts','src/world/akb-moments-v66.ts','src/world/akb-members-v38.ts',
  'package.json','package-lock.json',
  'data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-candidate-budget-rebase-h675.json','data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h726.json',
  'config/qa/playable-slice-matrix.json','config/qa/history-interaction-matrix.json','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md','docs/qa/h726-dareka-theater-report.md',
];
const backupRoot='output/h727/prewrite-2026-11-23';
if(fs.existsSync(path.join(root,backupRoot)))throw new Error(`Refusing to overwrite existing backup ${backupRoot}`);
fs.mkdirSync(path.join(root,backupRoot),{recursive:true});
const manifest=[];
for(const rel of files){
  const source=path.join(root,rel),backup=path.join(root,backupRoot,rel);
  if(!fs.existsSync(source))throw new Error(`Missing prewrite file ${rel}`);
  fs.mkdirSync(path.dirname(backup),{recursive:true});
  fs.copyFileSync(source,backup);
  const sha256=crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex').toUpperCase();
  manifest.push({path:rel,sha256});
}
fs.writeFileSync(path.join(root,backupRoot,'manifest.json'),JSON.stringify(manifest,null,2)+'\n','utf8');
const frozen=Object.entries(freeze).map(([source,destination])=>({path:destination,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,destination))).digest('hex').toUpperCase(),source}));
fs.writeFileSync(path.join(root,backupRoot,'frozen-v76-sha256.json'),JSON.stringify(frozen,null,2)+'\n','utf8');
console.log(`H727 prewrite backup: ${manifest.length}/${files.length}; frozen .76 snapshots: ${frozen.length}/2`);
