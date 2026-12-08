import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root=process.cwd();
const failures=[];
const pass=[];
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const ok=(condition,message)=>{if(condition)pass.push(message);else failures.push(message);};

function exported(file,name,seen=new Set()){
  if(seen.has(file))return false;seen.add(file);
  if(!fs.existsSync(file))return false;
  const text=fs.readFileSync(file,'utf8');
  const escaped=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if(new RegExp(`export\\s+(?:declare\\s+)?(?:const|let|var|function|class|interface|type|enum)\\s+${escaped}\\b`).test(text))return true;
  for(const block of text.matchAll(/export\s*\{([^}]+)\}/g)){
    const names=block[1].split(',').map(item=>item.trim().split(/\s+as\s+/).at(-1));
    if(names.includes(name))return true;
  }
  for(const star of text.matchAll(/export\s+\*\s+from\s+['"]([^'"]+)['"]/g)){
    const target=path.resolve(path.dirname(file),`${star[1]}.ts`);
    if(exported(target,name,seen))return true;
  }
  return false;
}

const importFiles=['src/sim/akb-life.ts','src/sim/akb-life-v74.ts','src/sim/engine.ts','src/sim/engine-v74.ts','src/sim/save.ts','src/world/akb-moments-v65.ts','src/world/akb-members-v37.ts'];
let importCount=0;
for(const rel of importFiles){
  const file=path.join(root,rel),text=fs.readFileSync(file,'utf8');
  for(const match of text.matchAll(/import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g)){
    if(!match[2].startsWith('.'))continue;
    const target=path.resolve(path.dirname(file),`${match[2]}.ts`);
    for(const entry of match[1].split(',')){
      const item=entry.trim().replace(/^type\s+/,'').split(/\s+as\s+/)[0].trim();
      if(!item)continue;
      importCount++;
      if(!exported(target,item))failures.push(`unresolved named import ${item}: ${rel} -> ${match[2]}`);
    }
  }
}
if(!failures.some(item=>item.startsWith('unresolved named import')))pass.push(`${importCount} named imports resolve in 7 active/frozen modules`);

const engine=read('src/sim/engine.ts');
const save=read('src/sim/save.ts');
const versions=[...engine.matchAll(/export const (\w*ENGINE_VERSION)\s*=\s*'(growth-[^']+)'/g)];
let saveAligned=versions.length>0;
for(const [,symbol,value] of versions){
  const escaped=symbol.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const occurrences=(save.match(new RegExp(`\\b${escaped}\\b`,'g'))||[]).length;
  if(occurrences<3)saveAligned=false;
}
ok(saveAligned,`save schema 1 text contains all ${versions.length} exported engine-version symbols in import/enum/rejection text`);
const routes=['create','resources','choiceReason','command'];
const routeCount=routes.filter(name=>new RegExp(`export function ${name}\\b[\\s\\S]*?PREVIOUS_ENGINE_VERSION\\)?return v74\\.${name}\\(`).test(engine)).length;
ok(routeCount===4,`growth-0.74.0 route appears in ${routeCount}/4 engine dispatchers`);
ok(engine.includes("ENGINE_VERSION = 'growth-0.75.0'")&&engine.includes("PREVIOUS_ENGINE_VERSION = 'growth-0.74.0'"),'active engine version is .75 with .74 frozen as previous');
ok(read('package.json').includes('"version": "0.75.0"')&&read('package-lock.json').includes('"version": "0.75.0"'),'package and lock versions match 0.75.0');

const playable=json('config/qa/playable-slice-matrix.json');
const feature=playable.features.find(row=>row.id==='H725-2014-team8-nagaoka-festival-two-day-stage');
ok(playable.engine_version==='growth-0.75.0'&&playable.features.length===142,'playable matrix is 142 items on .75');
ok(feature?.acceptance?.length===18&&feature.acceptance.every(row=>row.implemented===true&&row.runtime_verified===false),'H725 playable row has 18 wired/unverified criteria');
const history=json('config/qa/history-interaction-matrix.json');
const h725History=history.rows.find(row=>row.id==='H725');
ok(history.counts.rows===580&&history.counts.checks===579&&history.counts.partial_mechanism===56&&history.counts.gap===521&&history.counts.runtime_verified_contracts===0&&history.overall_completion_percentage===null,'history matrix counters and unknown denominator are consistent');
ok(h725History?.runtime_verified===false&&h725History?.runtime_status==='partial_mechanism','H725 history row is partial mechanism and runtime-unverified');

const moments=read('src/world/akb-moments-v65.ts');
const memberModule=read('src/world/akb-members-v37.ts');
const life=read('src/sim/akb-life.ts');
const scheduled=(moments.match(/'akb-person:[a-f0-9]+'/g)||[]).length;
ok(moments.includes("import type {AkbMoment} from './akb-moments-v12'")&&moments.includes('exact')===false,'v65 imports AkbMoment from its declaration module');
ok(scheduled===22,'v65 declares 22 canonical member IDs across scheduled and reflection arrays');
ok(memberModule.includes("const SELECTABLE_NOTICE_THROUGH='2014-08-03'")&&memberModule.includes("const SELECTABLE_REPORT_THROUGH='2014-08-07'")&&memberModule.includes('groupSize:16')&&memberModule.includes('groupSize:6'),'member register has separate dated 16/6 event scopes');
ok(life.includes('nagaoka-notice-read')&&life.includes('nagaoka-report-compare')&&life.includes('nagaoka-report-save')&&life.includes('NAGAOKA_RESPONSES'),'life handler includes Nagaoka response paths and memory handling');
ok(moments.includes('計4000人')&&!moments.includes('約4,000人'),'runtime card preserves official 「計4000人」 wording');

const source=json('data/research/2026-10-25-akb-milestones/sources.json').find(row=>row.id==='AKB15-S1263');
const claim=json('data/research/2026-10-25-akb-milestones/claims.json').find(row=>row.id==='AKB15-C1252');
const events=json('data/research/2026-10-25-akb-milestones/events.json');
const event=events.find(row=>row.id==='akb-2014-team8-nagaoka-festival-two-day-stage');
const memberEvents=json('data/research/2026-10-25-akb-milestones/member-events.json').filter(row=>row.related_event_id==='akb-2014-team8-nagaoka-festival-two-day-stage');
ok(source?.observed_via?.includes('計4000人')&&claim?.claim?.includes('計4000人')&&event?.actual_attendance?.includes('計4000人'),'source, claim and event use the official attendance wording');
ok(memberEvents.length===22&&memberEvents.filter(row=>row.kind==='scheduled_member_inclusion_in_team8_nagaoka_festival_announcement').length===16&&memberEvents.filter(row=>row.kind==='official_public_member_reflection_after_nagaoka_festival').length===6&&memberEvents.every(row=>row.member_year_counted===false||row.member_year_counted===true),'22 existing member-event scopes are 16 scheduled + 6 public reflections');
ok(memberEvents.filter(row=>row.kind==='scheduled_member_inclusion_in_team8_nagaoka_festival_announcement').every(row=>row.member_year_counted===false),'scheduled-only names receive zero person-year credit');

const reconciliation=json('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h725.json');
ok(reconciliation.selected_h725.scheduled_roster_names===16&&reconciliation.selected_h725.retrospective_named_public_commenters===6&&reconciliation.selected_h725.member_year_or_topic_credit_added===0&&reconciliation.remaining_candidate_pool_after_h725.distinct_event_families===22&&reconciliation.remaining_candidate_pool_after_h725.candidate_member_year_assignment_leads===80,'candidate reconciliation records 16/6 roster, zero new year credit and 22/80 remaining');

const jsonFiles=['data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json','data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h725.json','data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h725.json','config/qa/playable-slice-matrix.json','config/qa/history-interaction-matrix.json','package.json','package-lock.json'];
for(const rel of jsonFiles)JSON.parse(read(rel));
pass.push(`${jsonFiles.length}/${jsonFiles.length} scoped JSON files parse`);

const backup=json('output/h725/prewrite-2026-11-23/manifest.json');
let backupOk=0;
for(const item of backup){
  const relative=item.backup_path.replaceAll('\\','/');
  const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,relative))).digest('hex').toUpperCase();
  if(actual===item.backup_sha256.toUpperCase()&&item.backup_sha256===item.prewrite_sha256)backupOk++;
}
ok(backupOk===backup.length&&backup.length===24,`prewrite backups match: ${backupOk}/${backup.length} SHA-256 entries`);

const report={id:'H725-static-audit',date:'2026-11-23',status:failures.length?'failed':'passed',scope:'Static source, named-import, route, save-version, data, matrix and backup audit only; not a typecheck/build/gameplay/save-load test.',passed:pass,failed:failures,counts:{engine_version_symbols:versions.length,named_imports_checked:importCount,playable_features:playable.features.length,h725_criteria:feature?.acceptance?.length,history_rows:history.counts.rows,history_checks:history.counts.checks,member_event_scopes:memberEvents.length,prewrite_hashes:`${backupOk}/${backup.length}`,runtime_verified:0}};
fs.mkdirSync(path.join(root,'output/h725'),{recursive:true});
fs.writeFileSync(path.join(root,'output/h725/static-audit-2026-11-23.json'),JSON.stringify(report,null,2)+'\n','utf8');
for(const row of pass)console.log(`PASS ${row}`);
for(const row of failures)console.error(`FAIL ${row}`);
if(failures.length)process.exitCode=1;
