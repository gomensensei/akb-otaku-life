import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const REPORT=path.join(ROOT,'output','h959','v116-action-accessor-dependencies-h959.json');
const MANIFEST=path.join(ROOT,'output','h959','postwrite-2026-12-01','manifest.json');
const BASE=[
  'README.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md',
  'config/qa/playable-slice-matrix.json','output/h959/prewrite/playable-slice-matrix.json',
  'scripts/audit-h959-v116-action-accessor-dependencies.mjs','scripts/update-h959-handoffs.mjs','scripts/finalize-h959-postwrite-manifest.mjs',
  'docs/research/h959-v116-action-accessor-dependencies.md','docs/qa/h959-v116-action-accessor-dependencies.md',
  'output/h959/v116-action-accessor-dependencies-h959.json',
  'output/h954/save-dispatch-version-coverage-h954-r4.json','output/h956/accessor-dependency-versions-h956.json',
  'output/h958/v11-member-focus-event-scope-join-h958.json','output/h958/postwrite-2026-12-01/manifest.json',
  'src/sim/engine.ts','src/sim/engine-v116.ts','src/sim/engine-v124.ts',
  'src/sim/akb-life-v116.ts','src/sim/akb-life-v124.ts','src/sim/jobs.ts',
  'src/world/akb-members-v52.ts','src/world/akb-moments-v99.ts',
];
const sha256=(data)=>crypto.createHash('sha256').update(data).digest('hex');
const verify=process.argv.includes('--verify-existing');
try{
  const report=JSON.parse(fs.readFileSync(REPORT,'utf8'));
  const chain=(report.momentSource?.chain??[]).map(name=>'src/world/'+name+'.ts');
  const files=[...new Set([...BASE,...chain])].sort().map(file=>{
    const data=fs.readFileSync(path.join(ROOT,file));
    return {path:file,bytes:data.length,sha256:sha256(data)};
  });
  const value={batch:'H959',date:'2026-12-01',files};
  if(verify){
    const existing=JSON.parse(fs.readFileSync(MANIFEST,'utf8'));
    if(JSON.stringify(existing)!==JSON.stringify(value))throw new Error('manifest differs from current files');
    process.stdout.write('H959 postwrite manifest verified: '+files.length+' files, 0 mismatch\n');
  }else{
    fs.mkdirSync(path.dirname(MANIFEST),{recursive:true});
    fs.writeFileSync(MANIFEST,JSON.stringify(value,null,2)+'\n',{flag:'wx'});
    process.stdout.write('H959 postwrite manifest created: '+files.length+' files\n');
  }
}catch(error){process.stderr.write('H959 postwrite manifest '+(verify?'verification':'creation')+' failed: '+error.message+'\n');process.exitCode=1;}
