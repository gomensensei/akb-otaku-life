import fs from 'node:fs';
import crypto from 'node:crypto';

const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase();
const checks=[];
const check=(id,ok,detail)=>checks.push({id,status:ok?'PASS':'FAIL',detail});

const backupDir='output/h732/prewrite-2026-11-23/';
const backup=read(backupDir+'manifest.json');
const backed=backup.filter(x=>fs.existsSync(backupDir+x.path)&&hash(backupDir+x.path)===x.backup_sha256).length;
check('prewrite-backups',backed===24,`${backed}/24 source copies match their recorded hashes`);
const frozen=read('output/h732/frozen-v81-sha256.json');
check('frozen-engine-v81',frozen.some(x=>x.path==='src/sim/engine-v81.ts'&&fs.existsSync(x.path)&&hash(x.path)===x.sha256),'pinned .81 engine hash matches');
check('frozen-life-v81',frozen.some(x=>x.path==='src/sim/akb-life-v81.ts'&&fs.existsSync(x.path)&&hash(x.path)===x.sha256),'pinned .81 life hash matches');

const engine=fs.readFileSync('src/sim/engine.ts','utf8');
const save=fs.readFileSync('src/sim/save.ts','utf8');
const life=fs.readFileSync('src/sim/akb-life.ts','utf8');
const moments=fs.readFileSync('src/world/akb-moments-v72.ts','utf8');
const pkg=read('package.json'),lock=read('package-lock.json');
check('active-version-package',engine.includes("ENGINE_VERSION = 'growth-0.82.0'")&&engine.includes("PREVIOUS_ENGINE_VERSION = 'growth-0.81.0'")&&pkg.version==='0.82.0'&&lock.version==='0.82.0'&&lock.packages[''].version==='0.82.0','active engine and package versions are .82; .81 is immediate previous');
check('dispatcher-v81',engine.includes("import * as v81 from './engine-v81';")&&['v81.create','v81.resources','v81.choiceReason','v81.command'].every(x=>engine.includes(x)),'all four .81 dispatcher routes exist');
check('older-dispatchers',engine.includes("import * as v80 from './engine-v80';")&&engine.includes("import * as v79 from './engine-v79';")&&engine.includes("import * as v78 from './engine-v78';"),'older .80/.79/.78 engine routes remain');

const aliases=[...engine.matchAll(/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g)].map(x=>x[1]);
const imported=save.slice(save.indexOf("import {"),save.indexOf(" from './engine';"));
const enumText=save.slice(save.indexOf('engine:z.enum(['),save.indexOf(']),world:'));
const enumNames=[...enumText.matchAll(/\b(?:ENGINE_VERSION|PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION)\b/g)].map(x=>x[0]);
check('save-version-aliases',aliases.length===69&&new Set(enumNames).size===70&&['ENGINE_VERSION',...aliases].every(x=>imported.includes(x)&&enumNames.includes(x)),'schema 1 imports and accepts all active plus 69 prior version symbols exactly once');
check('save-error-versions',save.includes('${ENGINE_VERSION}、${PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION}'),'schema error describes current .82, .81 and .80');

check('moment-catalogue-chain',life.includes("from '../world/akb-moments-v72'")&&moments.includes("from './akb-moments-v71'"),'active life loads v72; v72 extends v71');
const ids=['akb-2010-beginner-record-award-nomination','akb-2010-beginner-record-award-result','akb-2011-flying-get-record-award-result'];
check('award-moments',ids.every(x=>moments.includes(x))&&moments.includes('available.localeCompare'),'two existing 2010 dates and one 2011 date are present in chronological catalogue');
check('official-source-link',moments.includes("id:'AKB15-S972'")&&moments.includes("sources:['AKB15-S972']"),'new 2011 result links the existing official source S972');
const sources=read('data/research/2026-10-25-akb-milestones/sources.json');
check('retrieval-metadata',['AKB15-S1444','AKB15-S1445','AKB15-S1446','AKB15-S972'].every(id=>sources.find(x=>x.id===id)?.retrieved_at==='2026-11-23'),'four reopened records carry current retrieval date');
const claims=read('data/research/2026-10-25-akb-milestones/claims.json');
check('claim-reuse',['AKB15-C1451','AKB15-C1452','AKB15-C968'].every(id=>claims.some(x=>x.id===id)),'all three existing claims resolve');
const events=read('data/research/2026-10-25-akb-milestones/events.json');
const award=events.find(x=>x.id==='akb-2010-beginner-japan-record-award-excellence-and-2011-callback');
const flying=events.find(x=>x.id==='akb-2011-flying-get-japan-record-award-2011-12-30');
check('central-history-boundary',award?.playability.startsWith('research_only')&&flying?.playability.startsWith('research_only'),'2010 and 2011 central facts remain research_only');

const responses=['record-award-nomination-note','record-award-nomination-track','record-award-nomination-defer','record-award-result-read','record-award-result-reflect','record-award-result-save','record-award-flying-get-compare','record-award-flying-get-read','record-award-flying-get-save'];
check('typed-responses',responses.every(x=>life.includes(`'${x}'`)),'all nine response IDs are in the typed action and response set');
check('choice-wiring',life.includes('const recordAwardChoices=')&&responses.every(x=>life.includes(`response:'${x}'`))&&life.includes('...recordAwardChoices'),'nine free choice responses are mapped to the three dates');
check('interest-and-handler',life.includes('RECORD_AWARD_RESPONSES.has(e.response)')&&life.includes('note(s,text+callback+recordAwardLifeCue(s)'),'responses update interest and route through the specific event handler');
check('memory-gated-callback',life.includes('recordAwardCallback=m.id===FLYING_GET_RECORD_AWARD_RESULT&&s.akb!.memories.some')&&life.includes('const prior=a.memories.some(memory=>memory.id!==e.id&&RECORD_AWARD_MOMENTS.includes'),'2011 callback is gated by a prior player memory');
check('delayed-memory',life.includes('const recordAwardMemoryText=')&&life.includes('recordAwardMemoryText??'),'event choices persist as personal memory for later recall');
check('life-context',life.includes('const recordAwardLifeCue=')&&life.includes("age(s)<18")&&life.includes("schedule==='rotating'")&&life.includes("prefecture==='JP-13'")&&life.includes("prefecture==='JP-27'")&&life.includes("country==='JP'"),'student, work, shift, Tokyo/Osaka and overseas context cues exist');
check('free-skip-boundary',!life.includes("response:'record-award-buy'")&&!life.includes("response:'record-award-vote'")&&life.includes('不會因略過而失去粉絲資格或紀念章'),'choices do not buy, vote, alter results or punish skipping');

const playable=read('config/qa/playable-slice-matrix.json');
const feature=playable.features.find(x=>x.id==='H732-2010-beginner-record-award-and-2011-callback');
check('playable-matrix',playable.features.length===149&&playable.engine_version==='growth-0.82.0'&&feature?.runtime_verified===false,'149 features and H732 remains unverified');
check('acceptance-count',feature?.acceptance.length===20&&feature.acceptance.every(x=>x.implemented&&x.runtime_verified===false),'20 H732 static criteria, runtime false');
const history=read('config/qa/history-interaction-matrix.json');
const h347=history.rows.find(x=>x.id==='H347');
const h732=history.rows.find(x=>x.id==='H732');
check('history-matrix-counts',history.rows.length===587&&history.counts.checks===587&&history.counts.partial_mechanism===63&&history.counts.gap===521&&history.counts.reference_study_only===2&&history.counts.runtime_verified_contracts===0,'587/587/63/521/2/0');
check('h347-h732-boundary',h347?.runtime_status==='gap'&&h347.runtime_verified===false&&h347.partial_mechanism_verified===false&&h732?.runtime_status==='partial_mechanism'&&h732.runtime_verified===false&&h732.partial_mechanism_verified===false,'H347 remains research-only gap; separate H732 is partial mechanism only, neither runtime verified');
const r15Summary=read('output/r15-summary.json');
const catalogDelta=r15Summary.h732_runtime_catalog_delta;
check('runtime-catalog-delta',catalogDelta?.baseline_runtime_moment_count===343&&catalogDelta?.added_runtime_moments===1&&catalogDelta?.runtime_moment_count_after_code_change===344&&catalogDelta?.added_available_year===2011&&catalogDelta?.year_2011_count_after_code_change===19&&catalogDelta?.active_engine_version==='growth-0.82.0'&&catalogDelta?.runtime_verified===false,'H731 343 + H732 one static addition = 344; separate from R15 locked 343 research baseline');
const reconciliation=read('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json');
check('reserve-unchanged',reconciliation.remaining_candidate_pool_after_h731.distinct_event_families===18&&reconciliation.remaining_candidate_pool_after_h732.distinct_event_families===18&&reconciliation.remaining_candidate_pool_after_h732.candidate_member_year_assignment_leads===50,'18 event families / 50 leads');
check('member-year-counts',history.rows.length===587&&reconciliation.remaining_candidate_pool_after_h732.known_member_year_rows===1330&&reconciliation.remaining_candidate_pool_after_h732.rows_meeting_owner_floor_known_lower_bound===526&&reconciliation.remaining_candidate_pool_after_h732.remaining_topic_assignment_slots===1688&&reconciliation.remaining_candidate_pool_after_h732.full_member_year_denominator===null,'1,330 known / 526 floor / 1,688 slots / denominator unknown');
const manifest=read('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h732.json');
check('runtime-manifest',manifest.runtime_verified===false&&manifest.criteria.length===20&&manifest.new_source_rows===0&&manifest.new_claim_rows===0&&manifest.new_group_event_rows===0&&manifest.new_member_event_rows===0&&manifest.new_member_year_rows===0&&manifest.member_year_credit_added===0,'20 criteria; no new history or member-year data; runtime false');
check('member-roster-scope',!moments.includes('memberIds:')&&!moments.includes('memberIds:[')&&manifest.new_member_event_rows===0,'H732 introduces no member roster scope or individual attendance');
check('docs-and-handoff',fs.existsSync('docs/research/akb-2010-record-award-runtime-h732.md')&&fs.existsSync('docs/qa/h732-record-award-report.md')&&fs.readFileSync('README.md','utf8').startsWith('# 最新版本｜H732')&&fs.readFileSync('CODEX_HANDOFF.md','utf8').startsWith('# 最新交接 H732'),'research, QA, README and handoff updated');

const result={id:'H732',created_at:'2026-11-23',scope:'source/data/version/runtime wiring static audit only',runtime_verified:false,checks,passed:checks.filter(x=>x.status==='PASS').length,failed:checks.filter(x=>x.status==='FAIL').length};
fs.mkdirSync('output/h732',{recursive:true});
fs.writeFileSync('output/h732/static-audit-2026-11-23.json',`${JSON.stringify(result,null,2)}\n`,'utf8');
console.log(`H732 static audit ${result.passed}/${checks.length} PASS, ${result.failed} FAIL; output/h732/static-audit-2026-11-23.json`);
if(result.failed)process.exitCode=1;
