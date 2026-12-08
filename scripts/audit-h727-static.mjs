import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root=process.cwd(),failures=[],passed=[];
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const check=(ok,message)=>ok?passed.push(message):failures.push(message);
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex').toUpperCase();
function exported(file,name,seen=new Set()){
  if(seen.has(file)||!fs.existsSync(file))return false;seen.add(file);
  const text=fs.readFileSync(file,'utf8'),escaped=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if(new RegExp(`export\\s+(?:declare\\s+)?(?:const|let|var|function|class|interface|type|enum)\\s+${escaped}\\b`).test(text))return true;
  for(const match of text.matchAll(/export\s*\{([^}]+)\}/g))if(match[1].split(',').map(x=>x.trim().split(/\s+as\s+/).at(-1)).includes(name))return true;
  for(const match of text.matchAll(/export\s+\*\s+from\s+['"]([^'"]+)['"]/g))if(exported(path.resolve(path.dirname(file),`${match[1]}.ts`),name,seen))return true;
  return false;
}
let importCount=0;
const importFiles=['src/sim/akb-life.ts','src/sim/akb-life-v76.ts','src/sim/engine.ts','src/sim/engine-v76.ts','src/sim/save.ts','src/world/akb-moments-v67.ts','src/world/akb-members-v39.ts'];
for(const rel of importFiles){const file=path.join(root,rel),text=fs.readFileSync(file,'utf8');for(const match of text.matchAll(/import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g)){if(!match[2].startsWith('.'))continue;const target=path.resolve(path.dirname(file),`${match[2]}.ts`);for(const entry of match[1].split(',')){const name=entry.trim().replace(/^type\s+/,'').split(/\s+as\s+/)[0].trim();if(!name)continue;importCount++;if(!exported(target,name))failures.push(`unresolved named import ${name}: ${rel} -> ${match[2]}`);}}}
check(!failures.some(x=>x.startsWith('unresolved named import')),`${importCount} named imports resolve in seven active/frozen modules`);

const engine=read('src/sim/engine.ts'),save=read('src/sim/save.ts');
const aliases=[...engine.matchAll(/export const (\w*ENGINE_VERSION)\s*=\s*'(growth-[^']+)'/g)];
check(engine.includes("ENGINE_VERSION = 'growth-0.77.0'")&&engine.includes("PREVIOUS_ENGINE_VERSION = 'growth-0.76.0'")&&engine.includes("import * as v76 from './engine-v76';"),'active .77, previous .76 and frozen v76 import align');
const allowlisted=aliases.every(([,symbol])=>(save.match(new RegExp(`\\b${symbol}\\b`,'g'))??[]).length>=3);
check(allowlisted&&aliases.length===65,`schema 1 text retains all ${aliases.length} engine-version symbols`);
const routeNames=['create','resources','choiceReason','command'];
check(routeNames.every(name=>engine.includes(`PREVIOUS_ENGINE_VERSION)return v76.${name}(`)),'.76 route is present in all four engine dispatchers');
check(read('package.json').includes('"version": "0.77.0"')&&read('package-lock.json').includes('"version": "0.77.0"'),'package and lock versions match .77.0');

const momentsText=read('src/world/akb-moments-v67.ts'),membersText=read('src/world/akb-members-v39.ts'),life=read('src/sim/akb-life.ts');
const source=json('data/research/2026-10-25-akb-milestones/sources.json').find(x=>x.id==='AKB15-S42');
check(Boolean(source&&source.retrieved_at==='2026-11-23'&&source.url==='https://ameblo.jp/akihabara48/entry-10039920992.html'),'S42 is the reopened official notice with current retrieval provenance');
const momentIds=['akb-bingo-single-tower-shibuya-lottery-event-2007-07-20','akb-2007-bingo-shibuya-winner-number-check-window-2007-07-19','akb-2007-bingo-shibuya-separate-entry-draw-2007-07-20'];
check(momentIds.every(id=>momentsText.includes(id))&&momentsText.includes("from './akb-moments-v66'")&&momentsText.includes("'AKB15-S42'"),'v67 adds exactly the three H727 moments atop v66 and cites S42');
check(life.includes("AKB_MOMENTS,akbMoment,BINGO_SHIBUYA_NOTICE")&&life.includes("from '../world/akb-moments-v67'"),'active moment dispatch loads the v67 catalogue containing H727');
check(momentsText.includes('groupSize:14')&&momentsText.includes("'akb-candidate:2ki-masuda-yuka'")&&membersText.includes("groupSize:14")&&membersText.includes("'AKB15-S42'"),'v39 reuses the 14-name planned roster and marks the unresolved candidate crosswalk');
check((life.match(/o\('akb-bingo-/g)??[]).length===8&&life.includes('BINGO_SHIBUYA_RESPONSES.has(e.response)')&&life.includes('bingoShibuyaLifeCue(s)'),'eight event responses and life-context wording are wired');
check(life.includes('bingo-eventday-compare')&&life.includes('沒有模擬消費、抽選或個人握手')&&life.includes('不虛構價格、抽選率、名額'),'event choices and callback preserve no-purchase/no-odds limits');

const data=json('data/research/2026-10-25-akb-milestones/events.json');
const event=data.find(x=>x.id===momentIds[0]);
const memberEvents=json('data/research/2026-10-25-akb-milestones/member-events.json').filter(x=>x.related_event_id===momentIds[0]);
check(Boolean(event&&event.source_ids.includes('AKB15-S42')&&event.actual_attendance.includes('no as-run')),'one existing group event remains announcement-only');
check(memberEvents.length===14&&memberEvents.filter(x=>x.member_year_counted===true).length===3&&memberEvents.every(x=>x.playability.includes('code_wired_unverified')),'14 existing member rows reused and three prior counted flags preserved');
const candidate=json('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h726.json');
check(candidate.remaining_candidate_pool_after_h727?.distinct_event_families===20&&candidate.remaining_candidate_pool_after_h727?.candidate_member_year_assignment_leads===64&&candidate.remaining_candidate_pool_after_h727?.full_member_year_denominator===null,'reserve moves 21/65 to 20/64 and denominator stays null');
check(candidate.selected_h727?.new_group_event_rows===0&&candidate.selected_h727?.new_member_event_rows===0&&candidate.selected_h727?.member_year_credit_added===0,'H727 adds no central roster/event rows or member-year credits');

const playable=json('config/qa/playable-slice-matrix.json'),feature=playable.features.find(x=>x.id==='H727-2007-bingo-shibuya-store-lottery');
check(playable.engine_version==='growth-0.77.0'&&playable.features.length===144&&feature?.acceptance?.length===17&&feature.acceptance.every(x=>x.implemented===true&&x.runtime_verified===false),'playable matrix has 144 slices and 17 H727 static-only criteria');
const history=json('config/qa/history-interaction-matrix.json');
check(history.runtime==='growth-0.77.0'&&history.rows.length===582&&history.counts.rows===582&&history.counts.checks===582&&history.counts.partial_mechanism===58&&history.counts.gap===521&&history.counts.reference_study_only===2&&history.counts.runtime_verified_contracts===0,'history matrix counts recomputed from 582 documented contracts; runtime remains unverified');
check(history.overall_completion_percentage===null&&history.rows.find(x=>x.id==='H727')?.runtime_verified===false,'overall denominator stays null and H727 gameplay is not marked verified');

const backup='output/h727/prewrite-2026-11-23/manifest.json',manifest=json(backup);
const backupsOk=manifest.every(item=>fs.existsSync(path.join(root,'output/h727/prewrite-2026-11-23',item.path))&&sha(path.join('output/h727/prewrite-2026-11-23',item.path))===item.sha256);
check(backupsOk&&manifest.length===23,'all 23 listed H727 prewrite backup hashes verify');
const frozen=json('output/h727/prewrite-2026-11-23/frozen-v76-sha256.json');
check(frozen.length===2&&frozen.every(item=>sha(item.path)===item.sha256),'both .76 frozen snapshots match their SHA-256 manifest');

const result={schema:1,id:'H727-static-audit',date:'2026-11-23',status:failures.length?'failed':'passed',runtime_verified:false,passed:passed.length,failed:failures.length,checks:[...passed.map(message=>({status:'PASS',message})),...failures.map(message=>({status:'FAIL',message}))],scope:'Static source/code/data/version/matrix/backup audit only; no TypeScript compile, build, test, browser, gameplay, save/load, old-save or replay verification.'};
fs.mkdirSync('output/h727',{recursive:true});
fs.writeFileSync('output/h727/static-audit-2026-11-23.json',JSON.stringify(result,null,2)+'\n','utf8');
console.log(`H727 static audit ${passed.length}/${passed.length+failures.length} PASS; ${failures.length} FAIL.`);
for(const message of failures)console.log(`FAIL ${message}`);
if(failures.length)process.exitCode=1;
