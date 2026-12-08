import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => fs.writeFileSync(path.join(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const replaceBlock = (text, id, body) => {
  const start = `<!-- ${id}-BEGIN -->`;
  const end = `<!-- ${id}-END -->`;
  const a = text.indexOf(start);
  const b = text.indexOf(end);
  if (a < 0 || b < a) throw new Error(`Missing marker block: ${id}`);
  return `${text.slice(0, a)}${start}\n${body.trim()}\n${end}\n\n${text.slice(b + end.length).replace(/^\r?\n+/, '')}`;
};

const current = read('output/r15/research-validation.json');
const baselinePath = 'output/h771/r15-current-after-h771.json';
const baseline = read(baselinePath);
const previous = new Map(baseline.checks.map((check) => [check.name, check]));
const latest = new Map(current.checks.map((check) => [check.name, check]));
const added = [...latest.keys()].filter((name) => !previous.has(name));
const removed = [...previous.keys()].filter((name) => !latest.has(name));
const changed = [...latest.keys()].filter((name) => previous.has(name) && (
  previous.get(name).status !== latest.get(name).status ||
  (previous.get(name).reason ?? '') !== (latest.get(name).reason ?? '')
));
const statusChanged = changed.filter((name) => previous.get(name).status !== latest.get(name).status);
const reasonChanged = changed.filter((name) => previous.get(name).status === latest.get(name).status &&
  (previous.get(name).reason ?? '') !== (latest.get(name).reason ?? ''));
const h772Check = 'H772 2013 UZA Fukuoka pair attendance crosswalk remains source-bounded';
if (baseline.checks.length !== 654 || baseline.passed !== 466 || baseline.failed !== 188 ||
    current.checks.length !== 655 || current.passed !== 467 || current.failed !== 188 ||
    added.length !== 1 || added[0] !== h772Check || removed.length || statusChanged.length ||
    reasonChanged.length !== 7 || reasonChanged.some((name) => previous.get(name).status !== 'FAIL' || latest.get(name).status !== 'FAIL') ||
    latest.get(h772Check)?.status !== 'PASS') {
  throw new Error(JSON.stringify({
    baseline: [baseline.passed, baseline.checks.length, baseline.failed],
    current: [current.passed, current.checks.length, current.failed],
    added, removed, statusChanged, reasonChanged,
    h772: latest.get(h772Check)?.status,
  }));
}

const dataRoot = 'data/research/2026-10-25-akb-milestones/';
const sources = read(dataRoot + 'sources.json');
const claims = read(dataRoot + 'claims.json');
const events = read(dataRoot + 'events.json');
if (current.counts.sources !== 2194 || current.counts.claims !== 2319 || current.counts.group_events !== 1650 ||
    current.counts.known_verified_member_year_records !== 1332 || current.counts.verified_member_year_denominator !== null) {
  throw new Error('H772 R15 validator counts or unknown-denominator boundary drifted.');
}
const rebasePath = 'data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h772.json';
const censusPath = 'data/research/2026-10-25-member-chronology/member-year-priority-census-h772.json';
const rebase = read(rebasePath);
const census = read(censusPath);
if (rebase.totals.delta.owner_links_added !== 2 || rebase.totals.delta.runtime_moments_added !== 0 ||
    census.known_lower_bound.known_rows !== 1332 || census.full_member_year_denominator !== null || census.overall_completion_percent !== null) {
  throw new Error('H772 overlay/census totals do not match the source-bounded batch.');
}

const out = 'output/h772/';
fs.mkdirSync(path.join(root, out), { recursive: true });
write(out + 'r15-current-after-h772.json', current);
const diff = {
  baseline: baselinePath,
  current: out + 'r15-current-after-h772.json',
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

const result = 'R15 research validator: 467/655 PASS, 188 inherited FAIL, exit code 1. Versus H771, all 654 prior check statuses are unchanged; H772 is the sole added PASS check. Seven existing FAIL entries now point to an earlier assertion under the H772 historical snapshot view; none changed status. No gameplay or browser acceptance.';
const validation = {
  status: 'validated_research_only_zero_status_regressions_vs_h771',
  command: 'node scripts/validate-r15-research.mjs',
  baseline: baselinePath,
  current: out + 'r15-current-after-h772.json',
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
write(rebasePath, rebase);
census.status = 'bounded_source_inventory_reconciled_research_only_validated';
census.validation = validation;
write(censusPath, census);

const budget = read('config/qa/content-budget-matrix.json');
const budgetRow = budget.latest_2013_uza_fukuoka_attendance_h772;
if (!budgetRow) throw new Error('H772 content-budget row missing.');
budgetRow.status = validation.status;
budgetRow.validation_result = result;
budgetRow.validation = validation;
budgetRow.validation_archive = validation.current;
budgetRow.validation_diff = validation.diff;
write('config/qa/content-budget-matrix.json', budget);

const matrix = read('config/qa/history-interaction-matrix.json');
const matrixRow = matrix.rows.find((row) => row.id === 'H772');
if (!matrixRow) throw new Error('H772 history-matrix row missing.');
matrixRow.evidence = [...new Set([...matrixRow.evidence, validation.current, validation.diff])];
matrixRow.validation_result = result;
matrixRow.validation_diff = validation.diff;
write('config/qa/history-interaction-matrix.json', matrix);

const summary = read('output/r15-summary.json');
summary.research_validation = { command: validation.command, result: 'FAIL', passed: current.passed, failed: current.failed, artifact: validation.current };
summary.research_validation_passed = current.passed;
summary.research_validation_failed = current.failed;
summary.research_validation_note = result;
summary.h772.validation = validation.status;
write('output/r15-summary.json', summary);

const censusYear = census.year_buckets_descending_by_minimum_assignment_slots.find((row) => row.year === 2013);
if (!censusYear) throw new Error('H772 census 2013 row missing.');
const status = `# H772｜2013福岡《UZA》握手會小組出席證據\n\n- **基線 → 本輪新增：**已知人年列 1332；minimum 641/691/1394、preferred 348/984/2766 → 新增1來源／1主張，核實板野友美與藤江れいな同lane的活動後出席證據，owner links +2；2013 minimum欠 ${censusYear.minimum.slots}、preferred欠 ${censusYear.preferred.slots}。\n- **去重：**「誰かのために」60姓名有59個既存ID，59/59同一題材已入帳；松井玲奈仍未映射。AKB劇場28名仍只作預定出演，不計作完演。\n- **實際驗證：**${result} H772檢查通過；H771舊654項狀態全數不變，7個既有失敗項的首要失敗原因文字改變。檔案：${validation.current}、${validation.diff}。研究資料驗收不等於遊戲實玩；完整人年分母及總完成率仍為null。\n- **下一入口：**有限檢視2013必納單曲與大型團體工作，按同一題材去重並優先補實際公開活動；不重開十地點名單，不把預告名單計作完成。\n- [H772 QA](docs/qa/h772-report.md) · [來源研究](docs/research/akb-2013-uza-fukuoka-attendance-crosswalk-h772.md) · [overlay](${rebasePath}) · [census](${censusPath})\n\n---`;
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  const pathText = path.join(root, file);
  writeText(pathText, replaceBlock(fs.readFileSync(pathText, 'utf8'), 'H772-STATUS', status));
}

const reportPath = path.join(root, 'docs/qa/h772-report.md');
let report = fs.readFileSync(reportPath, 'utf8');
report = report.replace('研究驗證待執行。', result + ` Current/diff: ${validation.current}; ${validation.diff}.`);
report = report.replace('Pending the sole allowed R15 research validator; no runtime/gameplay or save/replay acceptance claimed.', result + ' No runtime/gameplay or save/replay acceptance claimed.');
fs.writeFileSync(reportPath, report, 'utf8');

const researchNotePath = path.join(root, 'docs/research/akb-2013-uza-fukuoka-attendance-crosswalk-h772.md');
let researchNote = fs.readFileSync(researchNotePath, 'utf8');
researchNote = researchNote.replace('研究資料驗證不代表runtime、UI、存檔、replay或實玩。', `${result} H772研究資料驗證不代表runtime、UI、存檔、replay或實玩。`);
fs.writeFileSync(researchNotePath, researchNote, 'utf8');

const taskPath = path.join(root, 'TASKS.md');
let tasks = fs.readFileSync(taskPath, 'utf8');
tasks = tasks.replace('- [ ] 執行唯一允許研究驗證器，與H771封存比較並更新矩陣與handoff。', `- [x] 執行唯一允許研究驗證器，與H771封存比較：${result}`);
fs.writeFileSync(taskPath, replaceBlock(tasks, 'H772-TASKS', tasks.slice(tasks.indexOf('<!-- H772-TASKS-BEGIN -->') + '<!-- H772-TASKS-BEGIN -->'.length, tasks.indexOf('<!-- H772-TASKS-END -->'))), 'utf8');

const debugPath = path.join(root, 'DEBUG_HANDOFF.md');
let debug = fs.readFileSync(debugPath, 'utf8');
debug = debug.replace('- H772 is pending the sole allowed validator.', `- ${result} H772 check PASS; H771 baseline preserved.`);
debug = debug.replace('H772 is pending the sole allowed validator.', `${result} H772 check PASS; H771 baseline preserved.`);
debug = replaceBlock(debug, 'H772-DEBUG', debug.slice(debug.indexOf('<!-- H772-DEBUG-BEGIN -->') + '<!-- H772-DEBUG-BEGIN -->'.length, debug.indexOf('<!-- H772-DEBUG-END -->'))
  .replace(/H772 is pending the sole allowed validator\./g, `${result} H772 check PASS; H771 baseline preserved.`)
  .replace(/H772 validation is pending\./g, `${result} H772 check PASS; H771 baseline preserved.`));
fs.writeFileSync(debugPath, debug, 'utf8');

const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').toUpperCase();
console.log(JSON.stringify({
  validation,
  result,
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, knownMemberYearRows: census.known_lower_bound.known_rows },
  year2013: { minimumSlots: censusYear.minimum.slots, preferredSlots: censusYear.preferred.slots },
  hashes: { archivedValidation: sha256(validation.current), diff: sha256(validation.diff) },
}, null, 2));

function writeText(file, text) {
  fs.writeFileSync(file, text, 'utf8');
}
