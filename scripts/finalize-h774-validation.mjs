import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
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
  if (a < 0 || b < a) throw new Error(`Missing marker block: ${id}`);
  return `${text.slice(0, a)}${start}\n${body.trim()}\n${end}\n\n${text.slice(b + end.length).replace(/^\r?\n+/, '')}`;
};

const baselinePath = 'output/h773/r15-current-after-h773.json';
const currentPath = 'output/r15/research-validation.json';
const baseline = read(baselinePath), current = read(currentPath);
const previous = new Map(baseline.checks.map((x) => [x.name, x]));
const latest = new Map(current.checks.map((x) => [x.name, x]));
const added = [...latest.keys()].filter((name) => !previous.has(name));
const removed = [...previous.keys()].filter((name) => !latest.has(name));
const changed = [...latest.keys()].filter((name) => previous.has(name) && (
  previous.get(name).status !== latest.get(name).status ||
  (previous.get(name).reason ?? '') !== (latest.get(name).reason ?? '')
));
const statusChanged = changed.filter((name) => previous.get(name).status !== latest.get(name).status);
const reasonChanged = changed.filter((name) => previous.get(name).status === latest.get(name).status &&
  (previous.get(name).reason ?? '') !== (latest.get(name).reason ?? ''));
const h774Check = 'H774 2009 涙サプライズ selection transcript adds only canonical AKB48 rows';
if (baseline.checks.length !== 656 || baseline.passed !== 468 || baseline.failed !== 188 ||
    current.checks.length !== 657 || current.passed !== 469 || current.failed !== 188 ||
    added.length !== 1 || added[0] !== h774Check || removed.length || changed.length ||
    latest.get(h774Check)?.status !== 'PASS') {
  throw new Error(JSON.stringify({ baseline: [baseline.passed, baseline.checks.length, baseline.failed], current: [current.passed, current.checks.length, current.failed], added, removed, changed, statusChanged, reasonChanged, h774: latest.get(h774Check)?.status }));
}
if (current.counts.sources !== 2196 || current.counts.claims !== 2321 || current.counts.group_events !== 1651 ||
    current.counts.known_verified_member_year_records !== 1332 || current.counts.verified_member_year_denominator !== null) {
  throw new Error('H774 current R15 counts or unknown denominator boundary drifted.');
}

const rebasePath = 'data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h774.json';
const censusPath = 'data/research/2026-10-25-member-chronology/member-year-priority-census-h774.json';
const rebase = read(rebasePath), census = read(censusPath);
if (rebase.totals.delta.owner_links_added !== 17 || rebase.totals.delta.minimum_slots !== -3 || rebase.totals.delta.preferred_slots !== -3 ||
    rebase.candidate_comparison[0].minimum_slots_reduced !== 3 || rebase.candidate_comparison[0].preferred_slots_reduced !== 3 ||
    census.known_lower_bound.known_rows !== 1332 || census.known_lower_bound.minimum.slots !== 1389 ||
    census.known_lower_bound.preferred.slots !== 2761 || census.full_member_year_denominator !== null || census.overall_completion_percent !== null ||
    census.year_buckets_descending_by_minimum_assignment_slots.find((row) => row.year === 2009)?.minimum.slots !== 119 ||
    census.year_buckets_descending_by_minimum_assignment_slots.find((row) => row.year === 2009)?.preferred.slots !== 121) {
  throw new Error('H774 overlay/census totals do not match the bounded three-slot-per-band reduction.');
}

const out = 'output/h774/';
fs.mkdirSync(path.join(root, out), { recursive: true });
write(out + 'r15-current-after-h774.json', current);
const diff = {
  baseline: baselinePath,
  current: out + 'r15-current-after-h774.json',
  added_checks: added,
  removed_checks: removed,
  changed_checks: statusChanged,
  changed_check_reasons: reasonChanged.map((name) => ({ name, before: previous.get(name).reason ?? '', after: latest.get(name).reason ?? '' })),
  new_or_changed_failures: 0,
  cleared_failures: 0,
  baseline_passed: baseline.passed,
  baseline_failed: baseline.failed,
  current_passed: current.passed,
  current_failed: current.failed,
  check_count_delta: current.checks.length - baseline.checks.length,
  validator_exit_code: 1,
  scope: 'R15 research-data integrity and frozen-version checks only; not game or browser acceptance',
};
write(out + 'r15-diff-2026-11-26.json', diff);

const result = 'R15 research validator: 469/657 PASS, 188 inherited FAIL, exit code 1. Versus H773, all 656 prior check statuses and reasons are unchanged; H774 is the sole added PASS check. New/changed failures 0; no runtime or browser acceptance.';
const validation = {
  status: 'validated_research_only_zero_status_regressions_vs_h773',
  command: 'node scripts/validate-r15-research.mjs',
  baseline: baselinePath,
  current: out + 'r15-current-after-h774.json',
  diff: out + 'r15-diff-2026-11-26.json',
  passed: current.passed,
  failed: current.failed,
  exit_code: 1,
  new_or_changed_failures: 0,
  cleared_failures: 0,
  existing_failure_reason_text_changes: reasonChanged.length,
  added_check_names: added.length,
  reason_changed_check_names: reasonChanged,
  removed_check_names: removed.length,
  runtime_verified: false,
};

rebase.status = validation.status;
rebase.validation = validation;
census.status = 'bounded_named_member_overlay_research_only_validated';
census.validation = validation;
write(rebasePath, rebase);
write(censusPath, census);

const matrix = read('config/qa/history-interaction-matrix.json');
const matrixRow = matrix.rows.find((row) => row.id === 'H774');
if (!matrixRow) throw new Error('H774 history matrix row missing.');
matrixRow.evidence = [...new Set([...matrixRow.evidence, validation.current, validation.diff])];
matrixRow.validation_result = result;
matrixRow.validation_diff = validation.diff;
matrixRow.validation_status = validation.status;
write('config/qa/history-interaction-matrix.json', matrix);

const budget = read('config/qa/content-budget-matrix.json');
const budgetKey = Object.keys(budget).find((key) => /h774/i.test(key));
if (!budgetKey) throw new Error('H774 content-budget row missing.');
const budgetRow = budget[budgetKey];
budgetRow.status = validation.status;
budgetRow.validation_result = result;
budgetRow.validation = validation;
budgetRow.validation_archive = validation.current;
budgetRow.validation_diff = validation.diff;
write('config/qa/content-budget-matrix.json', budget);

const summary = read('output/r15-summary.json');
summary.research_validation = { command: validation.command, result: 'FAIL', passed: current.passed, failed: current.failed, artifact: validation.current };
summary.research_validation_passed = current.passed;
summary.research_validation_failed = current.failed;
summary.research_validation_note = result;
summary.latest_research_batch = 'H774';
summary.latest_research_batch_note = result;
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_member_event_rows_added = 17;
const latestSummary = summary.h774;
if (!latestSummary) throw new Error('H774 output summary row missing.');
latestSummary.validation = validation.status;
latestSummary.validation_result = result;
latestSummary.validation_archive = validation.current;
latestSummary.validation_diff = validation.diff;
latestSummary.validation_details = validation;
write('output/r15-summary.json', summary);

const status = `# H774｜2009「涙サプライズ！」同期名單與canonical人年索引

- **基線 → 本輪新增：**H773已知人年1,332列；minimum欠1,392、preferred欠2,764 → 新增1來源／1主張／1公布事件，17個canonical AKB48人年共享topic link。14人原已達標，只有3人各減1格，所以minimum欠1,389、preferred欠2,761；候補、SKE成員、unmapped identity不加AKB owner。
- **候選封頂：**只比較同期20名轉錄、官方配信公告與ORICON已完成活動名單。RecoChoku不具名；よみうりランド12位已入帳，新增0。
- **實際驗證：**${result} 新增H774檢查通過，H773舊656項狀態與原因不變；完整人年分母仍null。Note頁顯示2009原始時間戳，現存頁為2025遷移，原Blog於2009年的公開可訪問性未知。未驗runtime／實玩。
- **下一入口：**2009 minimum欠119、preferred欠121；只沿可量化的團體作品／年度核心題材繼續，最多比較三個source family。成員軸已優先封帳的單曲題材如已入帳就不重複，沒有具名來源或差額收益便關閉候選。
- [H774 QA](docs/qa/h774-report.md) · [研究筆記](docs/research/akb-2009-namida-surprise-selection-roster-h774.md) · [roster audit](data/research/2026-10-25-member-chronology/member-year-h774-namida-selection-roster-audit.json) · [overlay](${rebasePath}) · [census](${censusPath}) · [驗證封存](${validation.current}) · [逐項差異](${validation.diff})

---`;
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), 'H774-STATUS', status));
}

const reportPath = 'docs/qa/h774-report.md';
let report = fs.readFileSync(path.join(root, reportPath), 'utf8');
report = report.replace('- 機器驗證待跑。', `- ${result} H774 custom check PASS; archive ${validation.current}; diff ${validation.diff}. Research-only; no runtime, browser, gameplay, save/load, or replay acceptance.`);
writeText(reportPath, report);
const researchPath = 'docs/research/akb-2009-namida-surprise-selection-roster-h774.md';
let research = fs.readFileSync(path.join(root, researchPath), 'utf8');
if (!research.includes('H774驗證紀錄')) research += `\n\n## H774驗證紀錄\n\n${result} H774 custom check PASS. Research integrity only; no runtime, browser, gameplay, save/load, or replay acceptance.\n`;
writeText(researchPath, research);

let tasks = fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8');
tasks = tasks.replace('- [ ] 執行唯一允許的R15研究驗證器，與H773封存逐檢查比較；留存目前及差異結果。', `- [x] 執行唯一允許的R15研究驗證器，與H773封存逐檢查比較：${result}`);
tasks = tasks.replace('- [ ] 驗證完成後按新排名繼續有限2009必納題材盤點；不修改runtime或存檔線。', '- [ ] 下一批有限盤點2009其餘尚未封帳的團體必納題材；先比較既有索引候選，最多三個source family，沒有槽位收益即轉下一個高優先年份；不修改runtime或存檔線。');
writeText('TASKS.md', tasks);

const handoff = `# 最新交接 H774｜2009「涙サプライズ！」選拔公布名單與人年去重

- Baseline H773: 1,332 known member-year rows; minimum 1,392 slots, preferred 2,764; denominator and overall completion null. 2009 minimum 122, preferred 124.
- Added AKB15-S2332 / C2329 and the 2009-04-26 selection-announcement event from one fan transcription now available as a 2025 Note migration. RecoChoku S1243 supports 20-person team composition but not names; ORICON S1248 lists 12 completed Yomiuriland participants already counted under that separate topic.
- The 20-name transcription maps to 18 AKB48 + 2 SKE48. Add 17 canonical AKB48 member-year links; 渡辺麻友 stays a candidate ID, 松井珠理奈 is excluded from AKB48 year accounting, and 松井玲奈 remains unmapped. One shared group topic, not 17 personal stories or universal audience reaction.
- H774 overlay: 1,332 known rows; minimum 1,389 slots, preferred 2,761; 2009 minimum 119 / preferred 121. Seventeen owner links were added, but only three members' deficits fell by one each because fourteen already met both floors. Full denominator remains unknown. Runtime/save/replay/schema/engine/RNG/member roster unchanged.
- ${result} Added H774 check PASS; H773's prior 656 checks retain their status and reason text. No build/browser/gameplay/unit/save-load/replay acceptance. Research-only, not gameplay acceptance.
- Artifacts: ${rebasePath}; ${censusPath}; data/research/2026-10-25-member-chronology/member-year-h774-namida-selection-roster-audit.json; docs/qa/h774-report.md; docs/research/akb-2009-namida-surprise-selection-roster-h774.md; ${validation.current}; ${validation.diff}; output/h774/prewrite-2026-11-26/manifest.json.
- Next: continue capped 2009 mandatory-work crosswalk from existing candidates, at most three families; stop when a roster is already counted, is schedule-only, lacks an attributable source, or adds no deficit reduction. Then rank the next year by measured guaranteed-topic yield.
`;
for (const [file, marker] of [['CODEX_HANDOFF.md','H774-CODEX'],['DEBUG_HANDOFF.md','H774-DEBUG']]) {
  writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, handoff));
}

console.log(JSON.stringify({ validation, result, totals: { sources: current.counts.sources, claims: current.counts.claims, groupEvents: current.counts.group_events, knownMemberYearRows: current.counts.known_verified_member_year_records }, year2009: { minimumSlots: 119, preferredSlots: 121 }, added, changed }, null, 2));
