import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root=process.cwd();
const failures=[];
const passed=[];
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const check=(condition,message)=>{if(condition)passed.push(message);else failures.push(message);};

function exported(file,name,seen=new Set()){
  if(seen.has(file)||!fs.existsSync(file))return false;
  seen.add(file);
  const text=fs.readFileSync(file,'utf8');
  const escaped=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if(new RegExp(`export\\s+(?:declare\\s+)?(?:const|let|var|function|class|interface|type|enum)\\s+${escaped}\\b`).test(text))return true;
  for(const block of text.matchAll(/export\s*\{([^}]+)\}/g)){
    const names=block[1].split(',').map(item=>item.trim().split(/\s+as\s+/).at(-1));
    if(names.includes(name))return true;
  }
  for(const star of text.matchAll(/export\s+\*\s+from\s+['"]([^'"]+)['"]/g)){
    if(exported(path.resolve(path.dirname(file),`${star[1]}.ts`),name,seen))return true;
  }
  return false;
}

const importFiles=['src/sim/akb-life.ts','src/sim/akb-life-v75.ts','src/sim/engine.ts','src/sim/engine-v75.ts','src/sim/save.ts','src/world/akb-moments-v66.ts','src/world/akb-members-v38.ts'];
let importCount=0;
for(const rel of importFiles){
  const file=path.join(root,rel),source=fs.readFileSync(file,'utf8');
  for(const match of source.matchAll(/import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g)){
    if(!match[2].startsWith('.'))continue;
    const target=path.resolve(path.dirname(file),`${match[2]}.ts`);
    for(const entry of match[1].split(',')){
      const name=entry.trim().replace(/^type\s+/,'').split(/\s+as\s+/)[0].trim();
      if(!name)continue;
      importCount++;
      if(!exported(target,name))failures.push(`unresolved named import ${name}: ${rel} -> ${match[2]}`);
    }
  }
}
if(!failures.some(item=>item.startsWith('unresolved named import')))passed.push(`${importCount} named imports resolve in 7 active/frozen modules`);

const engine=read('src/sim/engine.ts');
const save=read('src/sim/save.ts');
const versions=[...engine.matchAll(/export const (\w*ENGINE_VERSION)\s*=\s*'(growth-[^']+)'/g)];
let saveAligned=versions.length>0;
for(const [,symbol] of versions){
  const escaped=symbol.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if((save.match(new RegExp(`\\b${escaped}\\b`,'g'))||[]).length<3)saveAligned=false;
}
check(saveAligned,`schema text includes all ${versions.length} engine-version symbols in import, enum and rejection text`);
const routeNames=['create','resources','choiceReason','command'];
const routeCount=routeNames.filter(name=>new RegExp(`export function ${name}\\b[\\s\\S]*?PREVIOUS_ENGINE_VERSION\\)?return v75\\.${name}\\(`).test(engine)).length;
check(routeCount===4,`.75 previous-version route appears in ${routeCount}/4 engine dispatchers`);
check(engine.includes("ENGINE_VERSION = 'growth-0.76.0'")&&engine.includes("PREVIOUS_ENGINE_VERSION = 'growth-0.75.0'"),'active .76 and frozen .75 version constants match');
check(read('package.json').includes('"version": "0.76.0"')&&read('package-lock.json').includes('"version": "0.76.0"'),'package and lock root versions match .76.0');

const playable=json('config/qa/playable-slice-matrix.json');
const feature=playable.features.find(row=>row.id==='H726-2013-dareka-theater-charity-and-free-stream');
check(playable.engine_version==='growth-0.76.0'&&playable.features.length===143,'playable matrix has 143 features on .76');
check(feature?.acceptance?.length===18&&feature.acceptance.every(row=>row.implemented===true&&row.runtime_verified===false),'H726 has 18 statically wired and runtime-unverified criteria');
const history=json('config/qa/history-interaction-matrix.json');
check(history.runtime==='growth-0.76.0','history matrix runtime points to active .76');
check(history.counts.rows===581&&history.counts.checks===580&&history.counts.partial_mechanism===57&&history.counts.gap===521&&history.counts.reference_study_only===2&&history.counts.runtime_verified_contracts===0&&history.overall_completion_percentage===null,'history matrix counts and unknown denominator are consistent');
const h726=history.rows.find(row=>row.id==='H726');
check(h726?.runtime_verified===false&&h726?.runtime_status==='partial_mechanism','H726 history row remains explicitly runtime-unverified');

const moments=read('src/world/akb-moments-v66.ts');
const members=read('src/world/akb-members-v38.ts');
const life=read('src/sim/akb-life.ts');
const rosterIds=[...moments.matchAll(/'((?:akb-person|akb-candidate):[^']+)'/g)].map(match=>match[1]);
const distinctRoster=new Set(rosterIds);
check(moments.includes("from './akb-moments-v65'")&&moments.includes("from './akb-moments-v12'"),'v66 extends v65 and uses the canonical AkbMoment declaration');
check(distinctRoster.size===27&&members.includes('groupSize:27')&&members.includes('官方公布28名'),'H726 interactive roster exposes 27 linked identities from a 28-name notice');
check(members.includes('高島祐利奈')&&members.includes('字形／身份交叉核對缺口'),'unresolved 高島祐利奈 crosswalk is visible and not guessed');
check(moments.includes('DAREKA_NOTICE')&&moments.includes('DAREKA_THEATER_REPORT')&&life.includes('DAREKA_RESPONSES'),'two moments and response handler are present in source');
check(!life.includes('personAffinity')&&!life.includes('memberAffection'),'no obvious member-affection state is added by H726');

const sources=json('data/research/2026-10-25-akb-milestones/sources.json');
const claims=json('data/research/2026-10-25-akb-milestones/claims.json');
const events=json('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents=json('data/research/2026-10-25-akb-milestones/member-events.json');
const eventId='akb-2013-akb-theater-planned-cast-and-shirt-route-2013-03-11';
const sourceIds=['AKB15-S987','AKB15-S988'];
const claimIds=['AKB15-C991','AKB15-C996'];
const scopedMemberEvents=memberEvents.filter(row=>row.related_event_id===eventId);
check(sourceIds.every(id=>sources.some(row=>row.id===id))&&claimIds.every(id=>claims.some(row=>row.id===id)),'both H726 source and claim IDs exist in central research files');
check(events.filter(row=>sourceIds.some(id=>row.source_ids?.includes(id))).length>=1,'official source IDs are referenced by central event data');
check(scopedMemberEvents.length===27&&scopedMemberEvents.every(row=>row.member_year_counted===false),'27 reused planned-roster rows have no member-year credit');
const manifest=json('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h726.json');
check(manifest.status==='runtime_code_wired_unverified'&&manifest.criteria.length===18&&manifest.criteria.every(row=>row.implemented===true&&row.runtime_verified===false),'machine manifest preserves static-only status for all 18 criteria');
const reconciliation=json('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h726.json');
check(reconciliation.selected_h726?.candidate_assignment_rows_in_h675===15&&reconciliation.selected_h726?.member_year_or_topic_credit_added===0&&reconciliation.remaining_candidate_pool_after_h726?.distinct_event_families===21&&reconciliation.remaining_candidate_pool_after_h726?.candidate_member_year_assignment_leads===65,'candidate pool after H726 records 21 families / 65 leads and zero accepted credit');

const jsonFiles=['data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json','data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h726.json','data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h726.json','config/qa/playable-slice-matrix.json','config/qa/history-interaction-matrix.json','package.json','package-lock.json'];
for(const file of jsonFiles)JSON.parse(read(file));
passed.push(`${jsonFiles.length}/${jsonFiles.length} scoped JSON files parse`);

const backup=json('output/h726/prewrite-2026-11-23/manifest.json');
let backupMatches=0;
for(const item of backup){
  const relative=item.path.replaceAll('\\','/');
  const target=path.join(root,'output/h726/prewrite-2026-11-23',relative);
  if(!fs.existsSync(target))continue;
  const sha=crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex').toUpperCase();
  if(sha===item.sha256.toUpperCase())backupMatches++;
}
check(backup.length===20&&backupMatches===20,`H726 prewrite backup SHA-256 entries match ${backupMatches}/${backup.length}`);

const report={id:'H726-static-audit',date:'2026-11-23',status:failures.length?'failed':'passed',scope:'Static source/import, version-route, matrix, data-reference and backup audit only; no compilation, runtime, UI, gameplay, save-load, old-save or replay validation.',passed,failed:failures,counts:{engine_version_symbols:versions.length,named_imports_checked:importCount,playable_features:playable.features.length,h726_criteria:feature?.acceptance?.length,history_rows:history.counts.rows,history_checks:history.counts.checks,member_event_rows:scopedMemberEvents.length,prewrite_hashes:`${backupMatches}/${backup.length}`,runtime_verified:0}};
fs.mkdirSync(path.join(root,'output/h726'),{recursive:true});
fs.writeFileSync(path.join(root,'output/h726/static-audit-2026-11-23.json'),JSON.stringify(report,null,2)+'\n','utf8');
for(const item of passed)console.log(`PASS ${item}`);
for(const item of failures)console.error(`FAIL ${item}`);
if(failures.length)process.exitCode=1;
