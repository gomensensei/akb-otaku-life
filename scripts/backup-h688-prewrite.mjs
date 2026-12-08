import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const p=(...parts)=>path.join(root,...parts);
const target=p('output/r15/backups/H688-2026-11-22-prewrite');
if(fs.existsSync(target))throw new Error(`Backup already exists; refusing to overwrite: ${target}`);
const files=[
  'package.json','package-lock.json','src/sim/engine.ts','src/sim/akb-life.ts','src/sim/save.ts','src/ui/main.ts',
  'src/world/akb-moments-v28.ts','src/world/akb-members-v27.ts',
  'data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/events.json',
  'config/qa/playable-slice-matrix.json','README.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','QA_REPORT.md'
];
fs.mkdirSync(target,{recursive:false});
const manifest=[];
for(const relative of files){
  const source=p(relative);
  if(!fs.existsSync(source))throw new Error(`Pre-write source missing: ${relative}`);
  const destination=path.join(target,relative);
  fs.mkdirSync(path.dirname(destination),{recursive:true});
  fs.copyFileSync(source,destination);
  manifest.push({path:relative,sha256:crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex')});
}
fs.writeFileSync(path.join(target,'manifest.json'),`${JSON.stringify(manifest,null,2)}\n`,'utf8');
console.log(JSON.stringify({backup:target,files:manifest.length,manifest:'manifest.json'},null,2));
