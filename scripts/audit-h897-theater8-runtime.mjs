import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root=process.cwd();
const read=relative=>fs.readFileSync(path.join(root,relative),'utf8');
const json=relative=>JSON.parse(read(relative));
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const check=(condition,message)=>{if(!condition)throw new Error(message);};
let passed=0;
const ok=message=>{passed++;console.log(`PASS ${message}`);};

const prewrite=json('output/h897/prewrite-2026-11-30/manifest.json');
for(const entry of prewrite.files){
  const saved=fs.readFileSync(path.join(root,'output/h897/prewrite-2026-11-30/files',entry.file));
  check(saved.length===entry.bytes&&sha(saved)===entry.sha256,`prewrite snapshot mismatch: ${entry.file}`);
}
ok(`prewrite snapshot ${prewrite.files.length} files SHA-256`);

const postwrite=json('output/h897/postwrite-2026-11-30/manifest.json');
for(const entry of postwrite.files){const bytes=fs.readFileSync(path.join(root,entry.file));check(bytes.length===entry.bytes&&sha(bytes)===entry.sha256,`postwrite hash mismatch: ${entry.file}`);}
ok(`postwrite manifest ${postwrite.files.length} files SHA-256`);

const frozen=json('output/h897/frozen-v123-sha256.json');
check(frozen.engine==='growth-0.123.0'&&frozen.moments==='v106'&&frozen.saveSchema===1,'frozen version metadata');
for(const entry of frozen.files){const bytes=fs.readFileSync(path.join(root,entry.file));check(bytes.length===entry.bytes&&sha(bytes)===entry.sha256,`frozen hash mismatch: ${entry.file}`);}
const frozenEngine=read('src/sim/engine-v123.ts'),frozenLife=read('src/sim/akb-life-v123.ts');
check(frozenEngine.includes("ENGINE_VERSION = 'growth-0.123.0'")&&frozenEngine.includes("from './akb-life-v123'"),'frozen engine/life binding');
check(frozenLife.includes("from './engine-v123'")&&frozenLife.includes('../world/akb-moments-v106')&&!frozenLife.includes('THEATER8_ANNIVERSARY_REPORT'),'frozen life uses old moment set');
ok('growth-0.123 frozen pair and v106 reference');

const engine=read('src/sim/engine.ts');
check(engine.includes("ENGINE_VERSION = 'growth-0.124.0'")&&engine.includes("PREVIOUS_GROWTH_123_ENGINE_VERSION = 'growth-0.123.0'"),'active engine version and previous constant');
for(const route of ['v123.create(config)','v123.resources(s as v123.State)','v123.choiceReason(s as v123.State,c as v123.Choice)','v123.command(session as v123.Session,input as v123.Command)'])check(engine.includes(route),`missing old-version route: ${route}`);
ok('active .124 routes create/resources/choice/command to frozen .123');

const moments=read('src/world/akb-moments-v107.ts');
for(const token of ['akb-2013-theater-8th-anniversary-report','akb-2021-theater-8th-anniversary-dmm-revival','2013-12-09','2021-11-30','2021-12-12','AKB15-S991','AKB15-S995'])check(moments.includes(token),`missing moment fact/source: ${token}`);
check(moments.includes("export * from './akb-moments-v106'")&&moments.includes('export const akbMoment = (id: string) => AKB_MOMENTS.find'),'v107 inheritance and local lookup');
ok('v107 events, date window, source links and lookup');

const life=read('src/sim/akb-life.ts');
check((life.match(/\.\.\/world\/akb-moments-v107/g)||[]).length===3,'active life moment imports');
for(const token of ['THEATER8_ANNIVERSARY_REPORT','THEATER8_DMM_REVIVAL','theater8-report-read','theater8-report-save','theater8-report-pass','theater8-archive-check','theater8-archive-save','theater8-archive-pass','THEATER8_PASSIVE_RESPONSES.has(e.response)','THEATER8_ACTIVE_RESPONSES.has(e.response)','travelTier(s.residence)'])check(life.includes(token),`missing route wiring: ${token}`);
check(life.includes('s.date>m.closes'),'archive close-window guard');
ok('life-context choices, interest/passive behavior, and window guard');

const save=read('src/sim/save.ts');
check(save.includes('schema:z.literal(1)')&&save.includes('PREVIOUS_GROWTH_123_ENGINE_VERSION'),'schema-1 .123 import/allowlist');
check((save.match(/PREVIOUS_GROWTH_123_ENGINE_VERSION/g)||[]).length>=3,'save schema and compatibility message');
ok('save schema 1 retains .123');

const history=json('config/qa/history-interaction-matrix.json');
const h191=history.rows.find(row=>row.id==='H191');
check(history.runtime==='growth-0.124.0'&&history.current_engine==='growth-0.124.0','history matrix engine');
check(h191?.runtime_status==='runtime_code_wired_unverified'&&h191.runtime_verified===false&&h191.tested_engine.includes('frozen growth-0.123.0'),'H191 status');
check(history.counts.rows===674&&history.counts.checks===672&&history.counts.gap===516&&history.counts.code_wired_unverified===28&&history.counts.runtime_verified_contracts===0,'history matrix counts');
ok('history interaction matrix count/status');

const playable=json('config/qa/playable-slice-matrix.json');
const feature=playable.features.find(row=>row.id==='H897-theater8-anniversary-player-route');
check(playable.engine_version==='growth-0.124.0'&&playable.features.length===187,'playable matrix version/count');
check(playable.features.reduce((n,row)=>n+row.acceptance.length,0)===1766,'playable criteria total');
check(feature?.status==='runtime_code_wired_unverified'&&feature.runtime_verified===false&&feature.acceptance.length===9,'H897 playable feature');
check(feature.acceptance.every(item=>item.implemented===true&&item.runtime_verified===false),'all H897 criteria marked static-only');
ok('playable matrix 187/1766 and runtime remains unverified');

console.log(JSON.stringify({result:'PASS',checks:passed,scope:'static source, snapshot, compatibility and matrix audit only',runtime_verified:false},null,2));
