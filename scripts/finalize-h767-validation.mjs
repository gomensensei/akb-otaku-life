import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => fs.writeFileSync(path.join(root, p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const replaceBlock = (source, id, body) => {
  const start = `<!-- ${id}-BEGIN -->`, end = `<!-- ${id}-END -->`;
  const i = source.indexOf(start), j = source.indexOf(end);
  if (i < 0 || j < i) throw new Error(`Missing block ${id}`);
  return `${source.slice(0, i)}${start}\n${body.trim()}\n${end}\n\n${source.slice(j + end.length).replace(/^\r?\n+/, '')}`;
};

const current = read('output/r15/research-validation.json');
const baseline = read('output/h766/r15-current-after-h766.json');
const oldChecks = new Map(baseline.checks.map((x) => [x.name, x]));
const newChecks = new Map(current.checks.map((x) => [x.name, x]));
const added = [...newChecks.keys()].filter((x) => !oldChecks.has(x));
const removed = [...oldChecks.keys()].filter((x) => !newChecks.has(x));
const changed = [...newChecks.keys()].filter((x) => oldChecks.has(x) &&
  (oldChecks.get(x).status !== newChecks.get(x).status || (oldChecks.get(x).reason || '') !== (newChecks.get(x).reason || '')));
const failureKey = (x) => `${x.name}\0${x.reason || ''}`;
const oldFailures = new Set(baseline.checks.filter((x) => x.status === 'FAIL').map(failureKey));
const newFailures = new Set(current.checks.filter((x) => x.status === 'FAIL').map(failureKey));
const newOrChangedFailures = current.checks.filter((x) => x.status === 'FAIL' && !oldFailures.has(failureKey(x))).length;
const clearedFailures = baseline.checks.filter((x) => x.status === 'FAIL' && !newFailures.has(failureKey(x))).length;
if (current.checks.length !== 654 || current.passed !== 466 || current.failed !== 188 || added.length || removed.length || changed.length || newOrChangedFailures || clearedFailures) {
  throw new Error(JSON.stringify({ passed: current.passed, failed: current.failed, added: added.length, removed: removed.length, changed: changed.length, newOrChangedFailures, clearedFailures }));
}

const batch = 'output/h767/';
fs.mkdirSync(path.join(root, batch), { recursive: true });
write(`${batch}r15-current-after-h767.json`, current);
const diff = {
  baseline: 'output/h766/r15-current-after-h766.json', current: `${batch}r15-current-after-h767.json`,
  added_checks: added, removed_checks: removed, changed_checks: changed,
  new_or_changed_failures: newOrChangedFailures, cleared_failures: clearedFailures,
  baseline_passed: baseline.passed, baseline_failed: baseline.failed,
  current_passed: current.passed, current_failed: current.failed,
  check_count_delta: current.checks.length - baseline.checks.length, validator_exit_code: 1,
  scope: 'R15 research-data integrity and frozen-version check only; not runtime, save/replay, compatibility, browser, or gameplay acceptance'
};
write(`${batch}r15-diff-2026-11-26.json`, diff);

const result = 'R15 466/654 PASS, 188 FAIL, exit code 1; versus H766: new/changed failure details 0, cleared failures 0, check names added/removed 0/0. Research integrity only; not runtime or gameplay acceptance.';
const validation = {
  status: 'validated_research_only_no_regressions_vs_h766', command: 'node scripts/validate-r15-research.mjs',
  baseline: diff.baseline, current: diff.current, diff: `${batch}r15-diff-2026-11-26.json`,
  passed: current.passed, failed: current.failed, exit_code: 1,
  new_or_changed_failures: newOrChangedFailures, cleared_failures: clearedFailures,
  added_check_names: added.length, removed_check_names: removed.length, runtime_verified: false
};
const chronology = 'data/research/2026-10-25-member-chronology/';
for (const p of [`${chronology}member-year-overlay-rebase-h767.json`, `${chronology}member-year-priority-census-h767.json`]) {
  const item = read(p); item.validation = validation;
  if (p.includes('overlay-rebase')) item.status = validation.status;
  write(p, item);
}
const budget = read('config/qa/content-budget-matrix.json');
budget.latest_member_year_overlay_rebase_h767.validation_result = result;
budget.latest_member_year_overlay_rebase_h767.validation = validation;
write('config/qa/content-budget-matrix.json', budget);
const matrix = read('config/qa/history-interaction-matrix.json');
const row = matrix.rows.find((x) => x.id === 'H767');
if (!row) throw new Error('H767 matrix row missing');
row.claim_ids = [];
row.claim_source = null;
row.evidence.push(`${batch}r15-current-after-h767.json`, `${batch}r15-diff-2026-11-26.json`);
row.evidence = [...new Set(row.evidence)]; row.validation_result = result; row.validation_diff = validation.diff;
write('config/qa/history-interaction-matrix.json', matrix);

const census = read(`${chronology}member-year-priority-census-h767.json`);
const year2013 = census.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2013);
const next = census.year_buckets_descending_by_minimum_assignment_slots[0];
const status = `# H767｜2013年第五屆總選最終64名人年交叉索引\n\n- H766基線known 1,332人年；minimum 629/703/1437，preferred 333/999/2818；完整分母unknown。\n- ORICON同期2013-06-08最終名次表列64人；35個canonical人年、1個候補identity、28個無唯一AKB人年列。5筆相同final-result topic已在raw計數不重加；本輪新增30 links。AKB官方舊結果URL本輪回傳404；完整名單依可直接開啟的同期ORICON清單交叉。\n- H767 selected overlay：minimum 633/699/1421，preferred 340/992/2793；2013最低欠槽${year2013.minimum.slots}、偏好欠槽${year2013.preferred.slots}；下一優先年${next.year}（${next.minimum.slots}）。整體分母及百分比null。\n- 驗證：${result} Current/diff：\`${batch}r15-current-after-h767.json\`、\`${batch}r15-diff-2026-11-26.json\`。runtime／存檔／replay／UI／playthrough未驗。\n- [H767報告](docs/qa/h767-report.md)、[rebase](data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h767.json)、[census](data/research/2026-10-25-member-chronology/member-year-priority-census-h767.json)。\n\n---\n`;
for (const p of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  const text = fs.readFileSync(path.join(root, p), 'utf8');
  fs.writeFileSync(path.join(root, p), replaceBlock(text, 'H767-STATUS', status), 'utf8');
}
const qa = 'docs/qa/h767-report.md';
let qaText = fs.readFileSync(path.join(root, qa), 'utf8');
qaText = qaText.replace('- research-only，未驗runtime、存檔、replay、UI、玩家實玩。', `- 指定R15研究驗證器：${result} current/diff：\`${batch}r15-current-after-h767.json\`、\`${batch}r15-diff-2026-11-26.json\`。runtime、存檔、replay、UI、玩家實玩未驗。`);
fs.writeFileSync(path.join(root, qa), qaText, 'utf8');

const tasks = `# 最新任務 H767｜2013年第五屆總選最終64名crosswalk\n\n- [x] 核對可直接開啟的ORICON同期1–64名及開票日期；檢查官方archive fetch狀態，保留404限制。\n- [x] 對接2013人年並與速報／既有final topic去重：30新連結、5 raw既有、1候補、28缺列。\n- [x] rank-only保存；避開第56名票數顯示衝突，未擴張既有claim。\n- [x] 重算H766→H767與2013年度gap；更新來源註記、研究文件、驗收矩陣、備份及交接。\n- [x] 唯一允許R15研究驗證：${result}\n- [ ] 依最高已知欠槽年2009直接核下一個有界來源題材。\n\n---\n`;
fs.writeFileSync(path.join(root, 'TASKS.md'), replaceBlock(fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8'), 'H767-TASKS', tasks), 'utf8');
const handoff = `# 最新交接 H767｜2013年第五屆總選最終名次rebase\n\n- H766 baseline reproduced. ORICON S71 directly lists ranks 1–64 for 2013-06-08; add 30 canonical 2013 member-year links. Five same-topic raw credits excluded; 渡辺麻友 candidate and 28 names without unique known AKB 2013 rows withheld. Rank/name only; disputed rank-56 vote total not materialized.\n- AKB official S70 archive URL returned 404 on current direct fetch; do not say its complete roster was freshly verified.\n- H767 known 1,332; min 633/699/1,421; preferred 340/992/2,793; denominator null. 2013 minimum gap ${year2013.minimum.slots}; next year ${next.year} (${next.minimum.slots}).\n- ${result} Current/diff: \`${batch}r15-current-after-h767.json\`, \`${batch}r15-diff-2026-11-26.json\`. Research-only, not gameplay.\n- Artifacts: ${chronology}member-year-overlay-rebase-h767.json; ${chronology}member-year-priority-census-h767.json; docs/qa/h767-report.md. Prewrite output/h767/prewrite-2026-11-26/manifest.json. Frozen runtime growth-0.90.0 / moments v79 / members v43 / schema1. Sole validator remains node scripts/validate-r15-research.mjs; do not run build/tests/browser/gameplay/save/load/replay.\n`;
for (const [p, id] of [['CODEX_HANDOFF.md', 'H767-CODEX'], ['DEBUG_HANDOFF.md', 'H767-DEBUG']]) {
  const text = fs.readFileSync(path.join(root, p), 'utf8');
  fs.writeFileSync(path.join(root, p), replaceBlock(text, id, handoff), 'utf8');
}
console.log(JSON.stringify({ ...validation, changed_checks: changed.length, h767: census.known_lower_bound, year2013, next_year: next.year }, null, 2));
