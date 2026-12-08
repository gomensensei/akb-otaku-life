import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=(p)=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const source=(p)=>fs.readFileSync(path.join(root,p),'utf8');
const sha=(p)=>createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase();
const rel=(...p)=>path.join(root,...p);
const results=[];
function check(id,fn){try{const detail=fn();results.push({id,status:'PASS',detail:detail??''});}catch(error){results.push({id,status:'FAIL',detail:String(error?.message??error)});}}
function need(ok,message){if(!ok)throw new Error(message);}

const frozen=read('output/h733/frozen-v82-sha256.json');
const backupDir='output/h733/prewrite-2026-11-23';
const manifest=read(`${backupDir}/manifest.json`);
const pkg=read('package.json');
const lock=read('package-lock.json');
const engine=source('src/sim/engine.ts');
const save=source('src/sim/save.ts');
const life=source('src/sim/akb-life.ts');
const life82=source('src/sim/akb-life-v82.ts');
const momentFile=source('src/world/akb-moments-v72.ts');
const base='data/research/2026-10-25-akb-milestones/';
const sources=read(`${base}sources.json`);
const claims=read(`${base}claims.json`);
const events=read(`${base}events.json`);
const memberEvents=read(`${base}member-events.json`);
const playable=read('config/qa/playable-slice-matrix.json');
const history=read('config/qa/history-interaction-matrix.json');
const h733=read(`${base}runtime-vertical-slice-h733.json`);
const summary=read('output/r15-summary.json');
const reconciliation=read('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json');
const qa=source('docs/qa/h733-oricon-annual-report.md');
const research=source('docs/research/akb-2010-oricon-annual-chart-runtime-h733.md');

check('H733-01 frozen .82 files match recorded hashes',()=>{
  need(frozen.length===2,'Expected engine and AKB life snapshots.');
  for(const row of frozen)need(sha(rel(row.path))===row.sha256,`${row.path} hash differs.`);
  return '2/2 snapshot hashes match';
});
check('H733-02 all prewrite copies match source hashes',()=>{
  need(manifest.length===29,`Expected 29 backed-up files, got ${manifest.length}.`);
  for(const row of manifest){
    need(sha(rel(backupDir,row.path))===row.backup_sha256,`Backup copy differs for ${row.path}.`);
  }
  for(const p of ['src/world/akb-moments-v72.ts','src/world/akb-members-v42.ts',`${base}claims.json`,`${base}events.json`,`${base}member-events.json`,`${base}runtime-vertical-slice-h732.json`]){
    const row=manifest.find(x=>x.path===p);
    need(row&&sha(rel(p))===row.sha256,`Unexpected modification to preserved input ${p}.`);
  }
  return `${manifest.length} backup copies verified; six frozen research inputs remain unchanged`;
});
check('H733-03 package and engine are .83 with .82 previous',()=>{
  need(pkg.version==='0.83.0'&&lock.version==='0.83.0'&&lock.packages?.['']?.version==='0.83.0','Package version mismatch.');
  need(engine.includes("export const ENGINE_VERSION = 'growth-0.83.0';")&&engine.includes("export const PREVIOUS_ENGINE_VERSION = 'growth-0.82.0';"),'Engine version constants mismatch.');
  return 'package, lockfile and active engine agree';
});
check('H733-04 frozen .82 snapshot routes remain explicit',()=>{
  need(engine.includes("import * as v82 from './engine-v82';"),'Missing frozen .82 import.');
  for(const text of [
    'if(version===PREVIOUS_ENGINE_VERSION)return v82.create(config);',
    'if(s.version===PREVIOUS_ENGINE_VERSION)return v82.resources(s as v82.State);',
    'if(s.version===PREVIOUS_ENGINE_VERSION)return v82.choiceReason(s as v82.State,c as v82.Choice);',
    'if(session.state.version===PREVIOUS_ENGINE_VERSION)return v82.command(session as v82.Session,input as v82.Command);',
  ])need(engine.includes(text),`Missing .82 route: ${text}`);
  need(life82.includes("from '../world/akb-moments-v72'"),'Frozen .82 life snapshot imports changed moments.');
  return 'create/resources/choiceReason/command preserve .82';
});
check('H733-05 save version allowlist adds .82 without pruning old aliases',()=>{
  need(save.includes('ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION'),'Save schema does not include current and previous versions.');
  need(save.includes('growth-0.83.0')||engine.includes("ENGINE_VERSION = 'growth-0.83.0'"),'No current version in schema references.');
  const aliases=[...engine.matchAll(/export const PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION = 'growth-0\.\d+\.0';/g)];
  need(aliases.length===70,`Expected 70 previous aliases, got ${aliases.length}.`);
  return `70 historical aliases retained; .82 is first previous version`;
});
check('H733-06 existing 2010 moment is present without a new moment',()=>{
  const momentSources=fs.readdirSync(rel('src/world')).filter(x=>/^akb-moments-v\d+\.ts$/.test(x));
  const existing=momentSources.map(p=>source(`src/world/${p}`)).find(text=>text.includes("id:'akb-2010-oricon-annual-single-chart'"));
  need(existing,'Existing ORICON moment missing from moment history.');
  need(existing.includes("audienceCountries:['JP']"),'Inherited moment eligibility changed; cross-border exposure must not be inferred.');
  need(life.includes("from '../world/akb-moments-v72'"),'Active .83 life points at unexpected moment catalogue.');
  need(h733.new_runtime_moments===0&&h733.existing_moment_id==='akb-2010-oricon-annual-single-chart','H733 adds a moment or changes its anchor.');
  return 'uses existing moment; adds zero cards';
});
check('H733-07 three responses are typed, exposed and handled',()=>{
  for(const id of ['oricon-annual-read','oricon-annual-compare','oricon-annual-save']){
    need(life.includes(`'${id}'`),`Missing typed/handled response ${id}.`);
  }
  need(life.includes('...oriconAnnualChoices'),'Choice list is not wired.');
  need(life.includes('ORICON_ANNUAL_RESPONSES.has(e.response)'),'Response handler missing.');
  need(life.includes("response:'oricon-annual-read'")&&life.includes("response:'oricon-annual-compare'")&&life.includes("response:'oricon-annual-save'"),'Choice actions are not linked to all responses.');
  return '3 responses declared, offered and processed';
});
check('H733-08 choices are free and time-limited',()=>{
  const block=life.match(/const oriconAnnualChoices=m\.id===ORICON_2010_ANNUAL_CHART\?\[([\s\S]*?)\]:\[\];/);
  need(block,'Could not isolate annual chart choices.');
  const rows=[...block[1].matchAll(/o\('akb-oricon-annual-[^\n]+\},0,(\d+)\)/g)];
  need(rows.length===3,`Expected 3 free choices, found ${rows.length}.`);
  need(rows.every(x=>Number(x[1])>=1&&Number(x[1])<=2),'Expected each choice to cost only 1–2 hours.');
  need(!/akb-buy|ticket|purchase/i.test(block[1]),'Chart choices unexpectedly include a purchase.');
  return '3 free choices, each costs 1–2 hours';
});
check('H733-09 life cue varies by schedule and place without assuming reach',()=>{
  const cue=life.match(/const oriconAnnualLifeCue=\(s:State\)=>\{([\s\S]*?)\n\};/);
  need(cue,'Missing life-context function.');
  for(const text of ['age(s)<18','schedule===\'rotating\'','s.job','household(s).resources','careLoad','prefecture===\'JP-13\'','prefecture===\'JP-27\''])need(cue[1].includes(text),`Missing life cue ${text}.`);
  return 'school/work/family and residence cues found; access is not assumed';
});
check('H733-10 sales categories and chart scope are stated distinctly',()=>{
  for(const text of ['2009年12月28日付至2010年12月20日付','作品別売上枚数ランキング','作品別売上金額ランキング','アーティスト別トータルセールス','歌手總銷售','嵐','買家或粉絲人數'])need(life.includes(text),`Missing distinction ${text}.`);
  return 'period and category boundaries remain in choice and memory text';
});
check('H733-11 secondary rounded figures are attributed to MANTANWEB',()=>{
  need(life.includes('約95.4萬枚與71.3萬枚是MANTANWEB歸因'),'Rounded figures not attributed.');
  need(life.includes('95.4萬')&&life.includes('71.3萬'),'Rounded reported figures absent.');
  return 'figures are explicitly secondary-source-attributed';
});
check('H733-12 annual chart responses record personal memory and interest only',()=>{
  need(life.includes('ORICON_ANNUAL_RESPONSES.has(e.response)'),'Interest accounting does not include H733 responses.');
  need(life.includes('oriconAnnualMemoryText'),'No delayed memory text.');
  need(life.includes('不表示購買、收聽或當時已是粉絲'),'Memory does not guard against inferred purchase/listening/fandom.');
  return 'memory callback carries player-only scope';
});
check('H733-13 same-year and 2011 callbacks are optional and non-causal',()=>{
  need(life.includes('priorOriconAnnual'),'Missing 2010-12-30 condition.');
  need(life.includes('ORICON_2010_ANNUAL_CHART&&ORICON_ANNUAL_RESPONSES.has(memory.response)'),'Annual chart is not in next-year callback gate.');
  need(life.includes('榜單與獎項不互相造成')&&life.includes('不是所有粉絲的共同記憶'),'Callback does not distinguish causation/universality.');
  return 'callbacks require prior recorded response and preserve independent outcomes';
});
check('H733-14 sources and claims remain linked, retrieved and categorized',()=>{
  const ss=sources.filter(x=>['AKB15-S1450','AKB15-S1451'].includes(x.id));
  const cc=claims.filter(x=>['AKB15-C1456','AKB15-C1457'].includes(x.id));
  need(ss.length===2&&cc.length===2,'Missing source or claim rows.');
  need(ss.every(x=>x.retrieved_at==='2026-11-23'&&x.observed_via.startsWith(`Directly reopened ${x.id} on 2026-11-23; `)),'Source reopen metadata incomplete.');
  need(ss[0].source_level.startsWith('A_')&&ss[1].source_level.startsWith('B_'),'Source levels are not differentiated.');
  need(cc[0].scope.includes('unique purchasers')&&cc[1].scope.includes('buyers'),'Claim metric limitations missing.');
  need(ss[0].url==='https://www.oricon.jp/files/news/20101220.pdf'&&ss[1].url==='https://mantan-web.jp/article/20101219dog00m200034000c.html','Source URLs changed.');
  return '2 opened sources, 2 existing claims, no new research rows';
});
check('H733-15 central event stays research-only and no event rows were added',()=>{
  const before=JSON.parse(fs.readFileSync(rel(backupDir,`${base}events.json`),'utf8'));
  const beforeSources=JSON.parse(fs.readFileSync(rel(backupDir,`${base}sources.json`),'utf8'));
  const beforeClaims=JSON.parse(fs.readFileSync(rel(backupDir,`${base}claims.json`),'utf8'));
  const beforeMembers=JSON.parse(fs.readFileSync(rel(backupDir,`${base}member-events.json`),'utf8'));
  const ev=events.find(x=>x.id==='akb-2010-oricon-year-end-singles-ranking-beginner-and-heavy-rotation');
  need(ev?.playability?.startsWith('research_only'),'Central event not research_only.');
  need(events.length===before.length&&claims.length===beforeClaims.length&&memberEvents.length===beforeMembers.length,'Central event/claim/member-event row count changed.');
  need(sources.length===beforeSources.length,'Source row count changed.');
  need(JSON.stringify(events)===JSON.stringify(before),'Central event data changed from its prewrite baseline.');
  need(JSON.stringify(claims)===JSON.stringify(beforeClaims),'Existing claim data changed from its prewrite baseline.');
  need(JSON.stringify(memberEvents)===JSON.stringify(beforeMembers),'Existing member-event rows changed from their prewrite baseline.');
  const normalized=sources.map(x=>({...x}));
  for(const id of ['AKB15-S1450','AKB15-S1451']){
    const old=beforeSources.find(x=>x.id===id),row=normalized.find(x=>x.id===id);
    need(old&&row,`Missing source ${id} for metadata comparison.`);
    row.retrieved_at=old.retrieved_at;row.observed_via=old.observed_via;
  }
  need(JSON.stringify(normalized)===JSON.stringify(beforeSources),'Source facts changed beyond the recorded retrieval metadata.');
  return 'research row totals unchanged; runtime suitability was not inferred';
});
check('H733-16 history and playable matrices reconcile',()=>{
  const row=history.rows.find(x=>x.id==='H733'),h347row=history.rows.find(x=>x.id==='H347'),h732row=history.rows.find(x=>x.id==='H732');
  const feature=playable.features.find(x=>x.id==='H733-2010-oricon-annual-chart-and-award-memory');
  need(playable.features.length===150&&feature?.runtime_verified===false,'Playable matrix H733/count mismatch.');
  need(history.counts.rows===588&&history.counts.checks===588&&history.counts.partial_mechanism===64&&history.counts.gap===521&&history.counts.reference_study_only===2&&history.counts.runtime_verified_contracts===0,'History matrix count mismatch.');
  need(row?.runtime_status==='partial_mechanism'&&row.runtime_verified===false,'H733 history status incorrect.');
  need(h347row?.runtime_status==='gap'&&h732row?.runtime_status==='partial_mechanism','H347/H732 boundaries changed.');
  need(h733.criteria.length===16&&h733.criteria.every(x=>x.implemented&&x.runtime_verified===false),'H733 criteria status/count mismatch.');
  return 'Playable 150; History 588/588, 64 partial, 521 gap, 2 reference, 0 runtime';
});
check('H733-17 candidate reserve and member-year denominator remain unchanged',()=>{
  const prior=reconciliation.remaining_candidate_pool_after_h732;
  const after=reconciliation.remaining_candidate_pool_after_h733;
  need(prior.distinct_event_families===18&&prior.candidate_member_year_assignment_leads===50,'H732 reserve baseline unexpected.');
  need(after.distinct_event_families===18&&after.candidate_member_year_assignment_leads===50,'H733 reserve was consumed.');
  need(reconciliation.selected_h733.new_member_year_rows===0&&reconciliation.selected_h733.member_year_credit_added===0,'H733 credited member-year coverage.');
  need(h733.candidate_pool.full_member_year_denominator===null&&h733.runtime_verified===false,'Denominator/runtime flag invalid.');
  return 'reserve 18/50; full member-year denominator remains unknown';
});
check('H733-18 progress and QA records retain runtime boundary',()=>{
  need(qa.includes('18/18 PASS')&&qa.includes('runtime_verified=false'),'QA report does not match the static audit or runtime boundary.');
  need(research.includes('尚未實玩')&&research.includes('runtime_verified=false'),'Research report omits runtime boundary.');
  return 'draft status documents do not claim playable acceptance';
});

const passed=results.filter(x=>x.status==='PASS').length;
const report={id:'H733',date:'2026-11-23',scope:'static source/data/version/choice/memory/matrix audit only',status:passed===results.length?'PASS':'FAIL',passed,total:results.length,results,limitations:['No TypeScript compile, build, test suite, browser, gameplay, save/load, old-save or replay was run.','Static source wiring does not establish runtime behavior.']};
const out=rel('output/h733/static-audit-2026-11-23.json');
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n','utf8');
console.log(`H733 static audit: ${passed}/${results.length} ${report.status}; wrote output/h733/static-audit-2026-11-23.json`);
if(passed!==results.length)process.exitCode=1;
