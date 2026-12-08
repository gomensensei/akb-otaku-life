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

const current = read('output/r15/research-validation.json');
const baselinePath = 'output/h772/r15-current-after-h772.json';
const baseline = read(baselinePath);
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
const h773Check = 'H773 2009 10年桜 credits only the source-named AKB48 member';
if (baseline.checks.length !== 655 || baseline.passed !== 467 || baseline.failed !== 188 ||
    current.checks.length !== 656 || current.passed !== 468 || current.failed !== 188 ||
    added.length !== 1 || added[0] !== h773Check || removed.length || changed.length ||
    latest.get(h773Check)?.status !== 'PASS') {
  throw new Error(JSON.stringify({ baseline: [baseline.passed, baseline.checks.length, baseline.failed], current: [current.passed, current.checks.length, current.failed], added, removed, changed, statusChanged, reasonChanged, h773: latest.get(h773Check)?.status }));
}
if (current.counts.sources !== 2195 || current.counts.claims !== 2320 || current.counts.group_events !== 1650 ||
    current.counts.known_verified_member_year_records !== 1332 || current.counts.verified_member_year_denominator !== null) {
  throw new Error('H773 current R15 counts or unknown denominator boundary drifted.');
}
const rebasePath = 'data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h773.json';
const censusPath = 'data/research/2026-10-25-member-chronology/member-year-priority-census-h773.json';
const rebase = read(rebasePath), census = read(censusPath);
if (rebase.totals.delta.owner_links_added !== 1 || rebase.totals.delta.runtime_moments_added !== 0 ||
    census.known_lower_bound.known_rows !== 1332 || census.known_lower_bound.minimum.slots !== 1392 ||
    census.known_lower_bound.preferred.slots !== 2764 || census.full_member_year_denominator !== null || census.overall_completion_percent !== null) {
  throw new Error('H773 overlay/census totals do not match its source-bounded member crosswalk.');
}

const out = 'output/h773/';
fs.mkdirSync(path.join(root, out), { recursive: true });
write(out + 'r15-current-after-h773.json', current);
const diff = {
  baseline: baselinePath,
  current: out + 'r15-current-after-h773.json',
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

const result = 'R15 research validator: 468/656 PASS, 188 inherited FAIL, exit code 1. Versus H772, all 655 prior check statuses and reasons are unchanged; H773 is the sole added PASS check. New/changed failures 0; no runtime or browser acceptance.';
const validation = {
  status: 'validated_research_only_zero_status_regressions_vs_h772',
  command: 'node scripts/validate-r15-research.mjs',
  baseline: baselinePath,
  current: out + 'r15-current-after-h773.json',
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

const budget = read('config/qa/content-budget-matrix.json');
const budgetRow = budget.latest_2009_10nen_sakura_member_crosswalk_h773;
if (!budgetRow) throw new Error('H773 content-budget row missing.');
budgetRow.status = validation.status;
budgetRow.validation_result = result;
budgetRow.validation = validation;
budgetRow.validation_archive = validation.current;
budgetRow.validation_diff = validation.diff;
write('config/qa/content-budget-matrix.json', budget);

const matrix = read('config/qa/history-interaction-matrix.json');
const matrixRow = matrix.rows.find((row) => row.id === 'H773');
if (!matrixRow) throw new Error('H773 history matrix row missing.');
matrixRow.evidence = [...new Set([...matrixRow.evidence, validation.current, validation.diff])];
matrixRow.validation_result = result;
matrixRow.validation_diff = validation.diff;
write('config/qa/history-interaction-matrix.json', matrix);

const summary = read('output/r15-summary.json');
summary.research_validation = { command: validation.command, result: 'FAIL', passed: current.passed, failed: current.failed, artifact: validation.current };
summary.research_validation_passed = current.passed;
summary.research_validation_failed = current.failed;
summary.research_validation_note = result;
summary.h773.validation = validation.status;
summary.h773.validator_exit_code = 1;
write('output/r15-summary.json', summary);

const year = census.year_buckets_descending_by_minimum_assignment_slots.find((row) => row.year === 2009);
if (!year) throw new Error('H773 census lacks the 2009 bucket.');
const status = `# H773｜2009「10年桜」具名成員交叉核對

- **基線 → 本輪新增：**H772為1,332個已知人年列；minimum 642/690/1,393、preferred 349/983/2,765 → 新增1來源／1主張，具名核實大島麻衣列入AKB48選拔，member-event +1、owner link +1。
- **封頂去重：**比較「10年桜」具名選拔、「RIVER」已計入的よみうりランド活動，以及未證實實際出席的全國握手會預定表；只收一條。其餘17位AKB選拔名字不由20人總數反推；松井玲奈不硬配ID；「十万櫻」稱呼仍待證。
- **實際驗證：**${result} H773新增檢查通過。完整人年分母unknown、整體百分比null；未驗runtime實玩。檔案：${validation.current}、${validation.diff}。
- **下一入口：**2009 minimum欠${year.minimum.slots}、preferred欠${year.preferred.slots}；沿有限核心作品與名單來源繼續，先查已存候選及同一topic，無來源或無人年增益即關閉候選。不可重複加入RIVER名單。
- [H773 QA](docs/qa/h773-report.md) · [研究筆記](docs/research/akb-2009-10nen-sakura-member-crosswalk-h773.md) · [overlay](${rebasePath}) · [census](${censusPath})

---`;
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), 'H773-STATUS', status));

const reportPath = 'docs/qa/h773-report.md';
let report = fs.readFileSync(path.join(root, reportPath), 'utf8');
report = report.replace('- 機器驗證待跑。', `- ${result} H773 custom check PASS; archive ${validation.current}; diff ${validation.diff}.`);
writeText(reportPath, report);

const researchPath = 'docs/research/akb-2009-10nen-sakura-member-crosswalk-h773.md';
let research = fs.readFileSync(path.join(root, researchPath), 'utf8');
research += `\n\n## 驗證紀錄\n\n${result} H773 custom check PASS. Research integrity only; no runtime, browser, gameplay, save/load or replay acceptance.\n`;
writeText(researchPath, research);

let tasks = fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8');
tasks = tasks.replace('- [ ] 執行唯一允許的R15研究驗證器，與H772封存比較，保存結果並更新交接。', `- [x] 執行唯一允許的R15研究驗證器，與H772封存比較：${result}`);
writeText('TASKS.md', tasks);

const handoff = `# 最新交接 H773｜2009「10年桜」具名選拔的一條AKB人年連結

- Baseline H772: 1,332 known member-year rows; minimum slots 1,393, preferred 2,765; full denominator null. 2009 minimum 123, preferred 125.
- Added AKB15-S2331 / C2328 from directly opened ORICON/Deview 2009-02-24 preview; reuses AKB15-S1232 official King Records catalogue. Updated the existing 10年桜 group event, added one 大島麻衣 member-event and one H773 overlay owner link.
- The article names Oshima Mai within the 18 AKB48 selection and names SKE48 松井珠理奈・松井玲奈 as the additional two of 20. It does not list the other 17 AKB48 members; only Oshima is credited to an AKB 2009 member-year. Jurina receives no AKB 2009 link; Rena remains unmapped.
- RIVER Yomiuriland 12-name roster already counted under its topic; RIVER national handshake evidence is planned-only. H773 owner links +1; minimum/preferred global slots 1,392 / 2,764, and 2009 122 / 124. No target floor crossed; complete denominator and total completion remain null.
- ${result} No build, browser, gameplay, unit, save/load or replay acceptance. Runtime/save/replay/schema/engine/RNG/member roster unchanged; runtime_verified=false.
- Artifacts: ${rebasePath}; ${censusPath}; docs/qa/h773-report.md; docs/research/akb-2009-10nen-sakura-member-crosswalk-h773.md; ${validation.current}; ${validation.diff}; output/h773/prewrite-2026-11-26/manifest.json.
- Next: continue capped 2009 mandatory work crosswalk. Stop an event family when its roster is already counted, is schedule-only, or cannot map to a valid in-year identity.
`;
for (const [file, marker] of [['CODEX_HANDOFF.md','H773-CODEX'],['DEBUG_HANDOFF.md','H773-DEBUG']]) writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, handoff));

console.log(JSON.stringify({ validation, result, totals: { sources: current.counts.sources, claims: current.counts.claims, groupEvents: current.counts.group_events, knownMemberYearRows: current.counts.known_verified_member_year_records }, year2009: { minimumSlots: year.minimum.slots, preferredSlots: year.preferred.slots }, added, changed, outputHashes: { current: out + 'r15-current-after-h773.json', diff: out + 'r15-diff-2026-11-26.json' } }, null, 2));
