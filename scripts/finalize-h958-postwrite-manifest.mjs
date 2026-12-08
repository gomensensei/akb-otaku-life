import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const MANIFEST=path.join(ROOT,'output','h958','postwrite-2026-12-01','manifest.json');
const BASE=[
  'README.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md',
  'config/qa/playable-slice-matrix.json','output/h958/prewrite/playable-slice-matrix.json',
  'scripts/audit-h958-v11-member-focus-event-scope-join.mjs','scripts/update-h958-handoffs.mjs','scripts/finalize-h958-postwrite-manifest.mjs',
  'docs/research/v11-member-focus-event-scope-join-h958.md','docs/qa/h958-v11-member-focus-event-scope-acceptance.md',
  'output/h958/v11-member-focus-event-scope-join-h958.json','output/h957/v11-choice-reason-reachability-h957.json',
  'output/h956/accessor-dependency-versions-h956.json','output/h954/save-dispatch-version-coverage-h954-r4.json',
  'src/sim/akb-life.ts','src/sim/akb-life-v11.ts','src/sim/engine.ts','src/sim/engine-v11.ts',
  'src/world/akb-moments-v11.ts','src/world/akb-moments-v14.ts','src/world/akb-moments-v107.ts',
  'src/world/akb-members-v11.ts','src/world/akb-members-v15.ts','src/world/akb-members-v52.ts',
  'output/h957/postwrite-2026-12-01/manifest.json','output/h956/postwrite-2026-12-01/manifest.json',
];
const sha256=(data)=>crypto.createHash('sha256').update(data).digest('hex');
const verify=process.argv.includes('--verify-existing');
try{
  const report=JSON.parse(fs.readFileSync(path.join(ROOT,'output','h958','v11-member-focus-event-scope-join-h958.json'),'utf8'));
  const linked=[...(report.activeMemberSourceChain??[]),...(report.activeMomentSourceChain??[])].map(name=>'src/world/'+name+'.ts');
  const FILES=[...new Set([...BASE,...linked])].sort();
  const files=FILES.map(file=>{const data=fs.readFileSync(path.join(ROOT,file));return {path:file,bytes:data.length,sha256:sha256(data)};});
  const value={batch:'H958',date:'2026-12-01',files};
  if(verify){
    const existing=JSON.parse(fs.readFileSync(MANIFEST,'utf8'));
    if(JSON.stringify(existing)!==JSON.stringify(value))throw new Error('manifest differs from current files');
    process.stdout.write('H958 postwrite manifest verified: '+files.length+' files, 0 mismatch\n');
  }else{
    fs.mkdirSync(path.dirname(MANIFEST),{recursive:true});
    fs.writeFileSync(MANIFEST,JSON.stringify(value,null,2)+'\n',{flag:'wx'});
    process.stdout.write('H958 postwrite manifest created: '+files.length+' files\n');
  }
}catch(error){process.stderr.write('H958 postwrite manifest '+(verify?'verification':'creation')+' failed: '+error.message+'\n');process.exitCode=1;}
