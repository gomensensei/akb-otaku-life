import fs from 'node:fs';
import crypto from 'node:crypto';

const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase();
const checks=[];
const check=(id,condition,detail)=>checks.push({id,status:condition?'PASS':'FAIL',detail});

const pre='output/h729/prewrite-2026-11-23/';
const frozen=read(pre+'frozen-v78-sha256.json');
for(const row of frozen)check('frozen-'+row.path,fs.existsSync(row.path)&&hash(row.path)===row.sha256,`expected ${row.sha256}`);
const prewrite=read(pre+'manifest.json');
const entries=Array.isArray(prewrite)?prewrite:(prewrite.files??prewrite.entries??[]);
let backed=0;
for(const row of entries){const target=row.path??row.relative_path??row.file,expected=row.sha256;if(!target||!expected)continue;const backup=pre+target;if(fs.existsSync(backup)&&hash(backup)===expected)backed++;}
check('prewrite-backup-manifest',backed===26,`${backed}/26 source copies hash-verified`);

const engine=fs.readFileSync('src/sim/engine.ts','utf8'),save=fs.readFileSync('src/sim/save.ts','utf8'),life=fs.readFileSync('src/sim/akb-life.ts','utf8');
const aliases=[...engine.matchAll(/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g)].map(x=>x[1]);
check('active-engine-version',engine.includes("ENGINE_VERSION = 'growth-0.79.0'")&&engine.includes("PREVIOUS_ENGINE_VERSION = 'growth-0.78.0'"),'growth-0.79.0 / growth-0.78.0');
check('engine-alias-count',aliases.length===66&&new Set(aliases).size===66,`${aliases.length} unique previous-version constants`);
check('frozen-v78-import',engine.includes("import * as v78 from './engine-v78';"),'v78 dispatcher module imported');
check('dispatcher-create',engine.includes('if(version===PREVIOUS_ENGINE_VERSION)return v78.create(config);')&&engine.includes('if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v77.create(config);'),'current and prior create routes preserved');
check('dispatcher-resources',engine.includes('if(s.version===PREVIOUS_ENGINE_VERSION)return v78.resources(s as v78.State);')&&engine.includes('if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v77.resources(s as v77.State);'),'resource routes preserved');
check('dispatcher-choice-reason',engine.includes('if(s.version===PREVIOUS_ENGINE_VERSION)return v78.choiceReason(s as v78.State,c as v78.Choice);')&&engine.includes('if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v77.choiceReason(s as v77.State,c as v77.Choice);'),'choice-reason routes preserved');
check('dispatcher-command',engine.includes('if(session.state.version===PREVIOUS_ENGINE_VERSION)return v78.command(session as v78.Session,input as v78.Command);')&&engine.includes('if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v77.command(session as v77.Session,input as v77.Command);'),'command routes preserved');
check('save-schema-v79-v78',save.includes('ENGINE_VERSION, PREVIOUS_ENGINE_VERSION')&&save.includes('PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION'),'schema 1 allowlist contains current and .78');
check('package-versions',read('package.json').version==='0.79.0'&&read('package-lock.json').version==='0.79.0','package versions agree at 0.79.0');

const moments=fs.readFileSync('src/world/akb-moments-v69.ts','utf8');
const momentIds=['akb-2012-team-b-waiting-system-announcement-2012-10-07','akb-2012-team-b-waiting-starting-lineup-2012-10-21','akb-2012-team-b-waiting-opening-date-2012-11-03','akb-2012-team-b-umeda-name-retrospective-2012-11-19'];
check('active-moment-catalogue',life.includes("from '../world/akb-moments-v69'")&&momentIds.every(id=>moments.includes(id)),`v69 catalogue contains ${momentIds.length} Team B encounters`);
check('source-links',['AKB15-S668','AKB15-S2319','AKB15-S2320'].every(id=>moments.includes(id)),'all moment source IDs are linked');
const responseIds=['team-b-waiting-system-read','team-b-waiting-system-compare','team-b-waiting-system-save','team-b-waiting-lineup-read','team-b-waiting-lineup-compare','team-b-waiting-lineup-save','team-b-waiting-opening-recheck','team-b-waiting-opening-reflect','team-b-waiting-opening-save','team-b-waiting-name-read','team-b-waiting-name-compare','team-b-waiting-name-save'];
check('responses-defined',responseIds.every(id=>life.includes(id)),`${responseIds.length} response IDs appear in active code`);
check('resource-cue',life.includes('teamBWaitingLifeCue')&&life.includes('workplace?.schedule===\'rotating\'')&&life.includes("household(s).resources==='severe'"),'school/work/shift/household/residence cues are present');
check('nonattendance-boundary',moments.includes('完演報告')&&life.includes('沒有門票、旅程、准假或私人互動紀錄'),'scheduled-only and no-attendance boundaries are explicit');

const roster=fs.readFileSync('src/world/akb-members-v41.ts','utf8');
const rosterBlock=roster.match(/TEAM_B_WAITING_MEMBER_IDS\s*\)\s*\{[\s\S]*?\n\}/)?.[0]??'';
const rosterIds=[...moments.matchAll(/'akb-person:[a-f0-9]{12}'/g)].map(x=>x[0]);
check('roster-16-config',roster.includes('groupSize:16')&&rosterIds.length>=16,'event config requires 16 canonical member identities');
check('roster-16-scopes',roster.includes('identityStatus:\'resolved\'')&&roster.includes("evidenceFrom:'2012-10-21'"),'event-scoped IDs carry official roster evidence');

const data='data/research/2026-10-25-akb-milestones/';
const sources=read(data+'sources.json'),claims=read(data+'claims.json'),events=read(data+'events.json'),memberEvents=read(data+'member-events.json');
const sid=new Set(sources.map(x=>x.id)),cid=new Set(claims.map(x=>x.id));
const h729Sources=sources.filter(x=>['AKB15-S2319','AKB15-S2320'].includes(x.id));
check('source-claim-provenance',h729Sources.length===2&&['AKB15-C2313','AKB15-C2314','AKB15-C2315'].every(id=>cid.has(id))&&h729Sources.every(x=>x.claims.every(y=>cid.has(y))),'2 new official source rows and 3 claims are connected');
const newClaims=claims.filter(x=>['AKB15-C2313','AKB15-C2314','AKB15-C2315'].includes(x.id));
check('claim-source-provenance',newClaims.length===3&&newClaims.every(x=>x.source_ids.every(y=>sid.has(y))),'3 new claims point to existing sources');
const scheduled=events.find(x=>x.id==='akb-2012-team-b-waiting-opening-scheduled');
check('scheduled-event-preserved',!!scheduled&&scheduled.actual_attendance==='Not established by this source set.'&&scheduled.playability.includes('runtime_code_wired_unverified'),'event remains scheduled-only and statically wired');
const memberRows=memberEvents.filter(x=>x.related_event_id==='akb-2012-team-b-waiting-opening-scheduled');
check('member-row-reuse',memberRows.length===16&&memberRows.every(x=>x.member_year_counted===false),'16 existing rows remain uncounted; no new attendance credit');
check('no-new-member-rows',memberEvents.length===5694,'central member-event denominator unchanged at 5694');

const playable=read('config/qa/playable-slice-matrix.json'),history=read('config/qa/history-interaction-matrix.json');
const feature=playable.features.find(x=>x.id==='H729-2012-team-b-waiting-stage-plan-and-lineup'),historyRow=history.rows.find(x=>x.id==='H729');
check('playable-matrix',playable.features.length===146&&!!feature&&feature.acceptance.length===18&&feature.runtime_verified===false,`features ${playable.features.length}; H729 criteria ${feature?.acceptance?.length}; runtime false`);
check('history-matrix',history.rows.length===584&&history.counts.checks===584&&history.counts.partial_mechanism===60&&history.counts.gap===521&&history.counts.reference_study_only===2&&history.counts.runtime_verified_contracts===0&&!!historyRow,JSON.stringify(history.counts));
check('candidate-reconciliation',read('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json').remaining_candidate_pool_after_h729.distinct_event_families===19&&read('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json').remaining_candidate_pool_after_h729.candidate_member_year_assignment_leads===52,'reserve 19 families / 52 leads');
const reserve=read('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json').remaining_candidate_pool_after_h729;
check('known-member-year-baseline',reserve.known_member_year_rows===1330&&reserve.rows_meeting_owner_floor_known_lower_bound===526&&reserve.remaining_topic_assignment_slots===1688&&reserve.full_member_year_denominator===null,'1,330 known / 526 floor / 1,688 indexed slots; full denominator null');
check('documentation-files',fs.existsSync('docs/research/akb-2012-team-b-waiting-stage-runtime-h729.md')&&fs.existsSync('docs/qa/h729-team-b-waiting-report.md'),'research and QA documents exist');

const result={id:'H729',created_at:'2026-11-23',scope:'static source/data/runtime-wiring audit only',runtime_verified:false,checks,passed:checks.filter(x=>x.status==='PASS').length,failed:checks.filter(x=>x.status==='FAIL').length};
fs.mkdirSync('output/h729',{recursive:true});
fs.writeFileSync('output/h729/static-audit-2026-11-23.json',JSON.stringify(result,null,2)+'\n','utf8');
console.log(`H729 static audit ${result.passed}/${checks.length} PASS, ${result.failed} FAIL; output/h729/static-audit-2026-11-23.json`);
if(result.failed)process.exitCode=1;
