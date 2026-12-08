import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = 'data/research/2026-10-25-member-chronology/';
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => {
  const target = path.join(root, p);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};
const writeText = (p, value) => fs.writeFileSync(path.join(root, p), value, 'utf8');
const replaceBlock = (text, id, body) => {
  const start = `<!-- ${id}-BEGIN -->`, end = `<!-- ${id}-END -->`;
  const a = text.indexOf(start), b = text.indexOf(end);
  if (a < 0 || b < a) return `${start}\n${body.trim()}\n${end}\n\n${text.replace(/^\r?\n+/, '')}`;
  return `${text.slice(0, a)}${start}\n${body.trim()}\n${end}\n\n${text.slice(b + end.length).replace(/^\r?\n+/, '')}`;
};

const baselinePath='output/h774/r15-current-after-h774.json';
const current=read('output/r15/research-validation.json'),baseline=read(baselinePath);
const previous=new Map(baseline.checks.map((x)=>[x.name,x])),latest=new Map(current.checks.map((x)=>[x.name,x]));
const added=[...latest.keys()].filter((x)=>!previous.has(x));
const removed=[...previous.keys()].filter((x)=>!latest.has(x));
const changed=[...latest.keys()].filter((x)=>previous.has(x)&&(previous.get(x).status!==latest.get(x).status||(previous.get(x).reason??'')!==(latest.get(x).reason??'')));
const statusChanged=changed.filter((x)=>previous.get(x).status!==latest.get(x).status);
const reasonChanged=changed.filter((x)=>previous.get(x).status===latest.get(x).status&&(previous.get(x).reason??'')!==(latest.get(x).reason??''));
const h775Check='H775 2009 first-election rank table extends the shared topic without changing H49 top-nine scope';
if(baseline.checks.length!==657||baseline.passed!==469||baseline.failed!==188||current.checks.length!==658||current.passed!==470||current.failed!==188||added.length!==1||added[0]!==h775Check||removed.length||changed.length||latest.get(h775Check)?.status!=='PASS'){
  throw new Error(JSON.stringify({baseline:[baseline.passed,baseline.checks.length,baseline.failed],current:[current.passed,current.checks.length,current.failed],added,removed,changed,statusChanged,reasonChanged,h775:latest.get(h775Check)?.status}));
}
if(current.counts.sources!==2196||current.counts.claims!==2321||current.counts.group_events!==1651||current.counts.known_verified_member_year_records!==1332||current.counts.verified_member_year_denominator!==null)throw new Error('H775 corpus totals or unknown denominator changed.');
const rebasePath='data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h775.json';
const censusPath='data/research/2026-10-25-member-chronology/member-year-priority-census-h775.json';
const rebase=read(rebasePath),census=read(censusPath);
if(rebase.links.length!==17||rebase.totals.delta.canonical_owner_links_added!==17||rebase.totals.delta.minimum_slots!==-10||rebase.totals.delta.preferred_slots!==-10||census.known_lower_bound.known_rows!==1332||census.known_lower_bound.minimum.slots!==1379||census.known_lower_bound.preferred.slots!==2751||census.full_member_year_denominator!==null||census.overall_completion_percent!==null)throw new Error('H775 aggregate overlay/census drifted.');
const year=census.year_buckets_descending_by_minimum_assignment_slots.find((x)=>x.year===2009);
if(year?.minimum.slots!==109||year?.preferred.slots!==111||year?.minimum.meet!==22||year?.minimum.below!==37)throw new Error('H775 2009 priority census totals drifted.');

const out='output/h775/';fs.mkdirSync(path.join(root,out),{recursive:true});
write(out+'r15-current-after-h775.json',current);
const diff={baseline:baselinePath,current:out+'r15-current-after-h775.json',added_checks:added,removed_checks:removed,changed_checks:statusChanged,changed_check_reasons:reasonChanged.map((name)=>({name,before:previous.get(name).reason??'',after:latest.get(name).reason??''})),new_or_changed_failures:0,cleared_failures:0,baseline_passed:baseline.passed,baseline_failed:baseline.failed,current_passed:current.passed,current_failed:current.failed,check_count_delta:current.checks.length-baseline.checks.length,validator_exit_code:1,scope:'R15 research-data integrity and frozen-version checks only; not game or browser acceptance'};
write(out+'r15-diff-2026-11-26.json',diff);
const result='R15 research validator: 470/658 PASS, 188 inherited FAIL, exit code 1. Versus H774, all 657 prior check statuses and reasons are unchanged; H775 is the sole added PASS check. New/changed failures 0; no runtime or browser acceptance.';
const validation={status:'validated_research_only_zero_status_regressions_vs_h774',command:'node scripts/validate-r15-research.mjs',baseline:baselinePath,current:out+'r15-current-after-h775.json',diff:out+'r15-diff-2026-11-26.json',passed:current.passed,failed:current.failed,exit_code:1,new_or_changed_failures:0,cleared_failures:0,existing_failure_reason_text_changes:reasonChanged.length,added_check_names:added.length,reason_changed_check_names:reasonChanged,removed_check_names:removed.length,runtime_verified:false};
rebase.status=validation.status;rebase.validation=validation;write(rebasePath,rebase);
census.status='bounded_rank_table_crosswalk_research_only_validated';census.validation=validation;write(censusPath,census);

const matrix=read('config/qa/history-interaction-matrix.json'),matrixRow=matrix.rows.find((x)=>x.id==='H775');
if(!matrixRow)throw new Error('H775 history matrix row missing.');
matrixRow.evidence=[...new Set([...matrixRow.evidence,validation.current,validation.diff])];matrixRow.validation_result=result;matrixRow.validation_diff=validation.diff;matrixRow.validation_status=validation.status;write('config/qa/history-interaction-matrix.json',matrix);
const budget=read('config/qa/content-budget-matrix.json'),budgetRow=budget.latest_2009_first_election_rank_table_crosswalk_h775;
if(!budgetRow)throw new Error('H775 content-budget row missing.');
budgetRow.status=validation.status;budgetRow.validation_result=result;budgetRow.validation=validation;budgetRow.validation_archive=validation.current;budgetRow.validation_diff=validation.diff;write('config/qa/content-budget-matrix.json',budget);

const summary=read('output/r15-summary.json');
summary.research_validation={command:validation.command,result:'FAIL',passed:current.passed,failed:current.failed,artifact:validation.current};
summary.research_validation_passed=current.passed;summary.research_validation_failed=current.failed;summary.research_validation_note=result;
summary.latest_research_batch_note='H775 source-bounded extension of the existing 2009 first-election rank-progression topic: 17 canonical owner rows, ten minimum and preferred deficit slots reduced, no new source/claim/group event, research-only.';
summary.h775.validation=validation.status;summary.h775.validation_result=result;summary.h775.validation_archive=validation.current;summary.h775.validation_diff=validation.diff;summary.h775.validation_details=validation;write('output/r15-summary.json',summary);

const status=`# H775｜2009年第1回總選舉排名表跨表核對

- **基線 → 本輪新增：**H774已知人年1,332列；minimum欠1,389、preferred欠2,761，2009分別欠119／121 → 重用已登錄的日刊體育回顧表，新增17 canonical owner、補30名crosswalk、同topic enrichment +2；無新source／claim／group event。
- **候選封頂：**比較1–30名回顧表、同期top-nine報道及官方日期索引。7位新增成員link原已達最低門檻；只有10格實際差額下降，其中3位過門檻。全庫minimum／preferred各減10，至1,379／2,751；2009至109／111。
- **史實界線：**28名AKB48、2名SKE48；渡辺麻友與増田有華candidate、松井玲奈unmapped，全部不硬配canonical AKB owner。速報／中間／開票共用一個選舉topic。
- **實際驗證：**${result} 新增H775檢查通過，H774舊657項狀態與原因不變；完整分母null。未驗runtime／實玩。
- **下一入口：**2013年仍以minimum欠121居優先；最多比較三個來源family，從單曲、完成演出、媒體或選舉題材中選一個高實際收益候選，無槽位收益便封帳轉下一年。
- [H775 QA](docs/qa/h775-report.md) · [研究筆記](docs/research/akb-2009-first-election-rank-table-crosswalk-h775.md) · [rank audit](${C}member-year-h775-first-election-rank-audit.json) · [overlay](${rebasePath}) · [census](${censusPath}) · [驗證封存](${validation.current}) · [逐項差異](${validation.diff})

---`;
for(const file of ['README.md','RESEARCH_REPORT.md','PROGRESS.md'])writeText(file,replaceBlock(fs.readFileSync(path.join(root,file),'utf8'),'H775-STATUS',status));
const qaPath='docs/qa/h775-report.md';let qa=fs.readFileSync(path.join(root,qaPath),'utf8');
qa=qa.replace('- Research validator pending.',`- ${result} H775 custom check PASS; archive ${validation.current}; diff ${validation.diff}. Research-only; no runtime, browser, gameplay, save/load or replay acceptance.`);writeText(qaPath,qa);
const researchPath='docs/research/akb-2009-first-election-rank-table-crosswalk-h775.md';let research=fs.readFileSync(path.join(root,researchPath),'utf8');
research+=`\n\n## H775驗證紀錄\n\n${result} H775 custom check PASS. Research integrity only; no runtime, browser, gameplay, save/load or replay acceptance.\n`;writeText(researchPath,research);
let tasks=fs.readFileSync(path.join(root,'TASKS.md'),'utf8');
tasks=tasks.replace('- [ ] 執行唯一允許的R15研究驗證器，與H774逐項比對並封存結果。',`- [x] 執行唯一允許的R15研究驗證器，與H774逐項比對：${result}`);
tasks=tasks.replace('- [ ] 驗證後沿2013年最高優先缺口做最多三個來源family的核心題材crosswalk。','- [ ] 沿2013年最高優先缺口做最多三個來源family的核心題材crosswalk；不重複舊topic，並把實際差額收益和身份缺口寫入交接。');
writeText('TASKS.md',tasks);

const handoff=`# 最新交接 H775｜2009年第1回選拔總選舉排名表補齊至30位

- Baseline H774: 1,332 known member-year rows; global minimum 1,389, preferred 2,761; full denominator null. 2009 minimum 119, preferred 121.
- Reused existing AKB15-S2329 / C2326 after directly reopening the Nikkansports retrospective 1–30 result table. No vote totals copied; contemporaneous 2009 report independently supports the structure and top nine only.
- Kept H49's top-nine event arrays and nine contemporaneous final-result rows unchanged. Stored all thirty names/ranks/teams in a separate ranked crosswalk; added 17 canonical AKB48 rows to the same election-progression topic; enriched two existing same-topic rows (松井珠理奈, 米沢瑠美).
- 28 AKB48 + 2 SKE48 names. 渡辺麻友 and 増田有華 remain candidate identities; Jurina is SKE48 and excluded from AKB year ownership; 松井玲奈 remains unmapped. No vote totals or universal fan response inferred.
- Actual gap reduction: 10 minimum and 10 preferred slots; three members crossed the five-topic floor. Global minimum 1,379 / preferred 2,751; 2009 minimum 109 / preferred 111; 1,332 known rows and unknown full denominator unchanged.
- ${result} H775 check PASS; H774's prior 657 checks keep their status and reasons. No build/browser/gameplay/unit/save-load/replay acceptance. Research-only; runtime/save/replay/schema/engine/RNG/member roster unchanged.
- Artifacts: ${rebasePath}; ${censusPath}; data/research/2026-10-25-member-chronology/member-year-h775-first-election-rank-audit.json; docs/qa/h775-report.md; docs/research/akb-2009-first-election-rank-table-crosswalk-h775.md; ${validation.current}; ${validation.diff}; output/h775/prewrite-2026-11-26/manifest.json.
- Next: 2013 ranks highest measured year at minimum deficit 121. Compare at most three source families; prefer guaranteed group/milestone work with named, in-year member links; stop when source families are exhausted or new links no longer reduce a measured gap.
`;
for(const [file,marker] of [['CODEX_HANDOFF.md','H775-CODEX'],['DEBUG_HANDOFF.md','H775-DEBUG']])writeText(file,replaceBlock(fs.readFileSync(path.join(root,file),'utf8'),marker,handoff));

console.log(JSON.stringify({validation,result,totals:{sources:current.counts.sources,claims:current.counts.claims,groupEvents:current.counts.group_events,knownMemberYearRows:current.counts.known_verified_member_year_records},year2009:{minimumSlots:109,preferredSlots:111},added,changed},null,2));
