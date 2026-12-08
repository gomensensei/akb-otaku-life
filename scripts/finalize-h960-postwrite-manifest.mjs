import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const REPORT=path.join(ROOT,'output','h960','v116-response-producer-handler-h960-r3.json');
const MANIFEST=path.join(ROOT,'output','h960','postwrite-2026-12-02','manifest.json');
const FILES=['README.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','config/qa/playable-slice-matrix.json','output/h960/prewrite-2026-12-02/playable-slice-matrix.json','scripts/audit-h960-v116-response-producer-handler.mjs','scripts/update-h960-handoffs.mjs','scripts/finalize-h960-postwrite-manifest.mjs','docs/research/h960-v116-response-flow.md','docs/qa/h960-v116-response-flow-acceptance.md','output/h960/v116-response-producer-handler-h960-r3.json','src/sim/akb-life-v116.ts','src/sim/akb-life.ts','src/sim/engine.ts','src/sim/engine-v116.ts','src/sim/engine-v124.ts','src/ui/main.ts','src/ui/akb-life.ts','output/h959/v116-action-accessor-dependencies-h959.json','output/h959/postwrite-2026-12-01/manifest.json'];
const sha256=data=>crypto.createHash('sha256').update(data).digest('hex');
const verify=process.argv.includes('--verify-existing');
try{
  const report=JSON.parse(fs.readFileSync(REPORT,'utf8'));
  const files=[...new Set(FILES)].sort().map(file=>{const data=fs.readFileSync(path.join(ROOT,file));return{path:file,bytes:data.length,sha256:sha256(data)};});
  const value={batch:'H960',date:'2026-12-02',files};
  if(verify){const existing=JSON.parse(fs.readFileSync(MANIFEST,'utf8'));if(JSON.stringify(existing)!==JSON.stringify(value))throw new Error('manifest differs from current files');process.stdout.write('H960 postwrite manifest verified: '+files.length+' files, 0 mismatch\n');}
  else{fs.mkdirSync(path.dirname(MANIFEST),{recursive:true});fs.writeFileSync(MANIFEST,JSON.stringify(value,null,2)+'\n',{flag:'wx'});process.stdout.write('H960 postwrite manifest created: '+files.length+' files; response rows='+report.legacyResponses.length+'\n');}
}catch(error){process.stderr.write('H960 manifest '+(verify?'verification':'creation')+' failed: '+error.message+'\n');process.exitCode=1;}
