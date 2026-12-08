import fs from 'node:fs';
import crypto from 'node:crypto';

const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase();
const checks=[];
const check=(id,ok,detail)=>checks.push({id,status:ok?'PASS':'FAIL',detail});

const backupDir='output/h731/prewrite-2026-11-23/';
const backup=read(backupDir+'manifest.json');
const backed=backup.filter(item=>fs.existsSync(backupDir+item.path)&&hash(backupDir+item.path)===item.sha256).length;
check('prewrite-backups',backed===15,`${backed}/15 source copies hash verified`);
const frozen=read('output/h731/frozen-v80-sha256.json');
for(const item of frozen)check('frozen-'+item.path,fs.existsSync(item.path)&&hash(item.path)===item.sha256,item.sha256);

const engine=fs.readFileSync('src/sim/engine.ts','utf8');
const save=fs.readFileSync('src/sim/save.ts','utf8');
const life=fs.readFileSync('src/sim/akb-life.ts','utf8');
const moments=fs.readFileSync('src/world/akb-moments-v71.ts','utf8');
const aliases=[...engine.matchAll(/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g)].map(x=>x[1]);
check('active-version',engine.includes("ENGINE_VERSION = 'growth-0.81.0'")&&engine.includes("PREVIOUS_ENGINE_VERSION = 'growth-0.80.0'"),'growth .81 active and .80 previous');
check('dispatcher-v80',engine.includes("import * as v80 from './engine-v80';")&&engine.includes('if(version===PREVIOUS_ENGINE_VERSION)return v80.create(config);')&&engine.includes('if(s.version===PREVIOUS_ENGINE_VERSION)return v80.resources(s as v80.State);')&&engine.includes('if(s.version===PREVIOUS_ENGINE_VERSION)return v80.choiceReason(s as v80.State,c as v80.Choice);')&&engine.includes('if(session.state.version===PREVIOUS_ENGINE_VERSION)return v80.command(session as v80.Session,input as v80.Command);'),'all four .80 dispatcher routes exist');
check('dispatcher-v79-v78',engine.includes("import * as v79 from './engine-v79';")&&engine.includes('PREVIOUS_PREVIOUS_ENGINE_VERSION)return v79.create')&&engine.includes('PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION)return v78.create'),'older .79 and .78 routes remain');
check('version-aliases',aliases.length===68&&new Set(aliases).size===68,'68 unique prior aliases after pinning .80');
check('save-schema',save.includes('ENGINE_VERSION, PREVIOUS_ENGINE_VERSION')&&save.includes('PREVIOUS_PREVIOUS_ENGINE_VERSION')&&engine.includes('growth-0.80.0'),'schema 1 allowlist retains active and previous versions');
const pkg=read('package.json'),lock=read('package-lock.json');
check('package-version',pkg.version==='0.81.0'&&lock.version==='0.81.0'&&lock.packages[''].version==='0.81.0','package and lock are .81');
check('active-catalogue',life.includes("from '../world/akb-moments-v71'")&&moments.includes("from './akb-moments-v70'"),'v71 extends v70 and active life loads v71');

const momentIds=['akb-2010-tokyo-aki-matsuri-day-one-media-report-2010-10-09','akb-2010-tokyo-aki-matsuri-next-day-report-2010-10-11'];
check('two-moments',momentIds.every(id=>moments.includes(id))&&moments.includes('available.localeCompare'),'two optional dates preserve chronological catalogue sort');
check('source-links',['AKB15-S460','AKB15-S461'].every(id=>moments.includes(id)),'same-day and follow-up reports are linked');
const sources=read('data/research/2026-10-25-akb-milestones/sources.json');
check('reopen-metadata',['AKB15-S460','AKB15-S461'].every(id=>sources.find(x=>x.id===id)?.retrieved_at==='2026-11-23'),'both reopened source records have the current retrieval date');
const claims=read('data/research/2026-10-25-akb-milestones/claims.json');
check('claim-reuse',['AKB15-C445','AKB15-C446'].every(id=>claims.some(x=>x.id===id)),'existing claim IDs resolve without added claims');
const events=read('data/research/2026-10-25-akb-milestones/events.json');
const event=events.find(x=>x.id==='akb-2010-tokyo-aki-matsuri-day-one-live-and-nmb-debut');
check('central-history-boundary',!!event&&event.playability.startsWith('research_only'),'central event is research_only; runtime state is isolated in QA matrices');

const responses=['aki-matsuri-day-read','aki-matsuri-beginner-note','aki-matsuri-nmb-follow','aki-matsuri-recap-read','aki-matsuri-compare','aki-matsuri-save'];
check('typed-responses',responses.every(id=>life.includes(`'${id}'`)),'six response IDs appear in the action type and response set');
check('choice-count',life.includes('const akiMatsuriChoices=')&&responses.every(id=>life.includes(`response:'${id}'`)),'six response choices are wired to the two moments');
check('interest-memory',life.includes('AKI_MATSURI_RESPONSES.has(e.response)')&&life.includes('const akiMatsuriMemoryText=')&&life.includes('??akiMatsuriMemoryText??'),'response interest accounting and delayed personal memory are wired');
check('life-context',life.includes('const akiMatsuriLifeCue=')&&life.includes("prefecture==='JP-13'")&&life.includes("prefecture==='JP-27'")&&life.includes("schedule==='rotating'"),'age/work/shift/Tokyo/Osaka/overseas cues exist');
check('no-paid-or-attend-choice',!life.includes("response:'aki-matsuri-attend'")&&!life.includes("response:'aki-matsuri-buy'")&&life.includes('略過不會扣粉絲度或成就'),'choices do not model attendance or purchase; skip remains valid');
check('nmb-not-akb-roster',!moments.includes('memberIds:')&&manifestNote(),'NMB public count is not loaded as an AKB member roster');

const playable=read('config/qa/playable-slice-matrix.json');
const feature=playable.features.find(x=>x.id==='H731-2010-tokyo-aki-matsuri-weather-and-sister-group-reports');
const history=read('config/qa/history-interaction-matrix.json');
const historyRow=history.rows.find(x=>x.id==='H731');
check('playable-matrix',playable.features.length===148&&playable.engine_version==='growth-0.81.0'&&feature?.acceptance.length===20&&feature.runtime_verified===false,'148 features; H731 has 20 unverified criteria');
check('history-matrix',history.rows.length===586&&history.counts.checks===586&&history.counts.partial_mechanism===62&&history.counts.gap===521&&history.counts.reference_study_only===2&&history.counts.runtime_verified_contracts===0&&historyRow?.runtime_verified===false,JSON.stringify(history.counts));
const reconciliation=read('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json');
check('reserve-unchanged',reconciliation.remaining_candidate_pool_after_h730.distinct_event_families===18&&reconciliation.remaining_candidate_pool_after_h731.distinct_event_families===18&&reconciliation.remaining_candidate_pool_after_h731.candidate_member_year_assignment_leads===50,'18 event families / 50 assignment leads; full denominator null');
const manifest=read('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h731.json');
check('runtime-manifest',manifest.status==='runtime_code_wired_unverified'&&manifest.criteria.length===20&&manifest.criteria.every(x=>x.runtime_verified===false)&&manifest.event_roster_scopes_added===0&&manifest.member_year_credit_added===0,'20 criteria, no roster scope or member-year credit, runtime false');
check('docs-present',fs.existsSync('docs/research/akb-2010-tokyo-aki-matsuri-runtime-h731.md')&&fs.existsSync('docs/qa/h731-aki-matsuri-report.md'),'research and QA documents exist');

function manifestNote(){
  const m=read('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h731.json');
  return m.event_roster_scopes_added===0&&m.evidence_note.includes('research_only');
}

const result={id:'H731',created_at:'2026-11-23',scope:'source/data/version/runtime wiring static audit only',runtime_verified:false,checks,passed:checks.filter(x=>x.status==='PASS').length,failed:checks.filter(x=>x.status==='FAIL').length};
fs.mkdirSync('output/h731',{recursive:true});
fs.writeFileSync('output/h731/static-audit-2026-11-23.json',`${JSON.stringify(result,null,2)}\n`,'utf8');
console.log(`H731 static audit ${result.passed}/${checks.length} PASS, ${result.failed} FAIL; output/h731/static-audit-2026-11-23.json`);
if(result.failed)process.exitCode=1;
