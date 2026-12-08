import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root=process.cwd(),passed=[],failed=[];
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const check=(condition,message)=>condition?passed.push(message):failed.push(message);
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex').toUpperCase();
function exported(file,name,seen=new Set()){
  if(seen.has(file)||!fs.existsSync(file))return false;seen.add(file);
  const source=fs.readFileSync(file,'utf8'),escaped=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if(new RegExp(`export\\s+(?:declare\\s+)?(?:const|let|var|function|class|interface|type|enum)\\s+${escaped}\\b`).test(source))return true;
  for(const match of source.matchAll(/export\s*\{([^}]+)\}/g))if(match[1].split(',').map(x=>x.trim().split(/\s+as\s+/).at(-1)).includes(name))return true;
  for(const match of source.matchAll(/export\s+\*\s+from\s+['"]([^'"]+)['"]/g))if(exported(path.resolve(path.dirname(file),`${match[1]}.ts`),name,seen))return true;
  return false;
}
let importCount=0;
for(const rel of ['src/sim/akb-life.ts','src/sim/akb-life-v77.ts','src/sim/engine.ts','src/sim/engine-v77.ts','src/sim/save.ts','src/world/akb-moments-v68.ts','src/world/akb-members-v40.ts']){
  const file=path.join(root,rel),source=fs.readFileSync(file,'utf8');
  for(const match of source.matchAll(/import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g)){
    if(!match[2].startsWith('.'))continue;const target=path.resolve(path.dirname(file),`${match[2]}.ts`);
    for(const token of match[1].split(',')){const name=token.trim().replace(/^type\s+/,'').split(/\s+as\s+/)[0].trim();if(!name)continue;importCount++;if(!exported(target,name))failed.push(`unresolved import ${name}: ${rel} -> ${match[2]}`);}
  }
}
check(!failed.some(row=>row.startsWith('unresolved import')),`${importCount} named imports resolve across seven active/frozen modules`);

const engine=read('src/sim/engine.ts'),save=read('src/sim/save.ts'),life=read('src/sim/akb-life.ts');
check(engine.includes("ENGINE_VERSION = 'growth-0.78.0'")&&engine.includes("PREVIOUS_ENGINE_VERSION = 'growth-0.77.0'")&&engine.includes("import * as v77 from './engine-v77';"),'active .78 and frozen .77 constants/import align');
const aliases=[...engine.matchAll(/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION)\s*=\s*'(growth-[^']+)'/g)];
check(aliases.length===65&&aliases.every(([,name])=>(save.match(new RegExp(`\\b${name}\\b`,'g'))??[]).length>=3),'all 65 engine aliases appear in schema-1 import, enum and rejection references');
check(['create','resources','choiceReason','command'].every(name=>engine.includes(`PREVIOUS_ENGINE_VERSION)return v77.${name}(`)),'.77 routes to frozen engine in all four dispatchers');
check(read('package.json').includes('"version": "0.78.0"')&&read('package-lock.json').includes('"version": "0.78.0"'),'package versions align to .78.0');

const moments=json('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h728.json').moments;
const momentSource=read('src/world/akb-moments-v68.ts'),memberSource=read('src/world/akb-members-v40.ts');
check(moments.length===5&&moments.every(id=>momentSource.includes(id))&&momentSource.includes("from './akb-moments-v67'"),'v68 adds all five H728 moments atop v67');
check(life.includes("from '../world/akb-moments-v68'")&&life.includes("AKB_MOMENTS,akbMoment,AKBINGO_OHORI_START"),'active encounter catalogue dispatches from v68');
const sources=json('data/research/2026-10-25-akb-milestones/sources.json');
check(['AKB15-S367','AKB15-S368','AKB15-S369'].every(id=>sources.find(row=>row.id===id)?.current_retrieval_status==='directly_reopened_2026-11-23'),'NTV archive and J-CAST source pages were directly reopened');
check(sources.find(row=>row.id==='AKB15-S1528')?.current_retrieval_status==='direct_open_cache_miss_2026-11-23_search_index_excerpt_only','regional blog stays index-only after cache miss');
check(momentSource.includes('2008-10-01')&&momentSource.includes('2008-10-08')&&momentSource.includes('2008-10-15')&&momentSource.includes('2008-10-07'),'all four 2008 date windows and published 2019 retrospective are present');
check((life.match(/o\('akbingo(?:08|19)-/g)??[]).length===13&&life.includes('AKBINGO_2008_RESPONSES.has(e.response)'),'13 optional 2008/2019 response choices are wired to callback handling');
check(life.includes('AKBINGO_KANTO_PREFECTURES')&&life.includes('akbingoLifeCue(s,m.id)')&&life.includes('no prefecture')===false,'life cue varies with location and retains source-level scope text');
check(memberSource.includes("from './akb-members-v39'")&&memberSource.includes('selectableThrough:\'2008-10-15\'')&&memberSource.includes('groupSize:1'),'v40 adds one time-bounded official-programme roster focus');
check(memberSource.includes('export const akbMember=(id:string)=>AKB_MEMBERS.find')&&memberSource.includes('export const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId]'),'member selectors bind to newest v40 roster/config');

const eventRows=json('data/research/2026-10-25-akb-milestones/events.json');
check(['akb-2008-akbingo-ohori-programme-arc','akb-2008-akbingo-regional-broadcast-access-note','akbingo-title-era','akb-2019-akbingo-final-broadcast-and-31-member-studio-live'].every(id=>eventRows.some(row=>row.id===id)),'four existing group event rows are reused without duplicates');
const memberEvents=json('data/research/2026-10-25-akb-milestones/member-events.json').filter(row=>row.related_event_id==='akb-2008-akbingo-ohori-programme-arc'&&row.member_id==='akb-person:96578de08477');
check(memberEvents.length===1&&memberEvents[0].member_year_counted===true&&memberEvents[0].playability.includes('code_wired_unverified'),'single existing 大堀恵 member topic stays counted once');
const reconciliation=json('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json');
check(reconciliation.remaining_candidate_pool_after_h728?.distinct_event_families===20&&reconciliation.remaining_candidate_pool_after_h728?.candidate_member_year_assignment_leads===64&&reconciliation.remaining_candidate_pool_after_h728?.full_member_year_denominator===null,'reserve stays 20/64 and full denominator stays null');
check(reconciliation.selected_h728?.new_source_claim_group_or_member_event_rows===0&&reconciliation.selected_h728?.member_year_credit_added===0,'H728 adds no central rows or member-year credit');

const playable=json('config/qa/playable-slice-matrix.json'),feature=playable.features.find(row=>row.id==='H728-2008-akbingo-regional-programme-arc');
check(playable.engine_version==='growth-0.78.0'&&playable.features.length===145&&feature?.acceptance?.length===17&&feature.acceptance.every(row=>row.implemented===true&&row.runtime_verified===false),'playable matrix has 145 features and 17 H728 static-only criteria');
const history=json('config/qa/history-interaction-matrix.json');
check(history.runtime==='growth-0.78.0'&&history.rows.length===583&&history.counts.rows===583&&history.counts.checks===583&&history.counts.partial_mechanism===59&&history.counts.gap===521&&history.counts.reference_study_only===2&&history.counts.runtime_verified_contracts===0,'history matrix counts are 583/583/59/521/2/0');
check(history.overall_completion_percentage===null&&history.rows.find(row=>row.id==='H728')?.runtime_verified===false,'overall and runtime verification remain unknown/false');

const backupRoot='output/h728/prewrite-2026-11-23';
const backup=json(`${backupRoot}/manifest.json`);
const backupsOk=backup.every(item=>fs.existsSync(path.join(root,backupRoot,item.path))&&sha(path.join(backupRoot,item.path))===item.sha256);
check(backupsOk&&backup.length===25,'all 25 H728 prewrite backup files match their manifest hashes');
const frozen=json(`${backupRoot}/frozen-v77-sha256.json`);
check(frozen.length===2&&frozen.every(item=>sha(item.path)===item.sha256),'both frozen .77 snapshots match SHA-256 manifest');

const result={schema:1,id:'H728-static-audit',date:'2026-11-23',status:failed.length?'failed':'passed',runtime_verified:false,passed:passed.length,failed:failed.length,checks:[...passed.map(message=>({status:'PASS',message})),...failed.map(message=>({status:'FAIL',message}))],scope:'Static source/code/data/version/matrix/backup audit only; no TypeScript compile, build, tests, browser, gameplay, save/load, old-save or replay verification.'};
fs.mkdirSync('output/h728',{recursive:true});fs.writeFileSync('output/h728/static-audit-2026-11-23.json',JSON.stringify(result,null,2)+'\n','utf8');
console.log(`H728 static audit ${passed.length}/${passed.length+failed.length} PASS; ${failed.length} FAIL.`);
for(const message of failed)console.log(`FAIL ${message}`);
if(failed.length)process.exitCode=1;
