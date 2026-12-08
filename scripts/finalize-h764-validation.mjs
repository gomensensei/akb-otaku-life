import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const write = (relative, value) => fs.writeFileSync(path.join(root, relative), JSON.stringify(value, null, 2) + '\n', 'utf8');
const current = read('output/r15/research-validation.json');
const baseline = read('output/h763/r15-current-after-h763.json');
const compare = (left, right) => {
  const leftByName = new Map(left.checks.map(row => [row.name, row]));
  const rightByName = new Map(right.checks.map(row => [row.name, row]));
  const added = right.checks.filter(row => !leftByName.has(row.name)).map(row => row.name);
  const removed = left.checks.filter(row => !rightByName.has(row.name)).map(row => row.name);
  const changed = right.checks.filter(row => leftByName.has(row.name) && leftByName.get(row.name).status !== row.status).map(row => ({ name: row.name, before: leftByName.get(row.name).status, after: row.status }));
  const failureKey = row => `${row.name}\u0000${row.reason || ''}`;
  const oldFailures = new Set(left.checks.filter(row => row.status === 'FAIL').map(failureKey));
  const newFailures = new Set(right.checks.filter(row => row.status === 'FAIL').map(failureKey));
  return {
    added_checks: added, removed_checks: removed, changed_checks: changed,
    new_or_changed_failures: right.checks.filter(row => row.status === 'FAIL' && !oldFailures.has(failureKey(row))).length,
    cleared_failures: left.checks.filter(row => row.status === 'FAIL' && !newFailures.has(failureKey(row))).length,
    baseline_passed: left.passed, baseline_failed: left.failed, current_passed: right.passed, current_failed: right.failed,
    check_count_delta: right.checks.length - left.checks.length,
  };
};
const compared = compare(baseline, current);
const diff = {
  baseline: 'output/h763/r15-current-after-h763.json', current: 'output/h764/r15-current-after-h764.json',
  ...compared, validator_exit_code: current.failed === 0 ? 0 : 1,
  scope: 'R15 research-data integrity and frozen-version check only; not runtime, save/replay, compatibility, browser or gameplay acceptance',
};
if (current.checks.length !== 654 || current.passed !== 466 || current.failed !== 188 || diff.new_or_changed_failures !== 0 || diff.cleared_failures !== 0 || diff.added_checks.length !== 0 || diff.removed_checks.length !== 0 || diff.changed_checks.length !== 0) {
  throw new Error(`Unexpected H763→H764 validator comparison: ${JSON.stringify(diff)}`);
}
fs.mkdirSync(path.join(root, 'output/h764'), { recursive: true });
write('output/h764/r15-current-after-h764.json', current);
write('output/h764/r15-diff-2026-11-26.json', diff);

const resultText = 'R15 466/654 PASS, 188 FAIL, exit code 1; versus H763: new/changed failure details 0, cleared failures 0, check names added/removed 0/0. Research integrity only; not runtime or gameplay acceptance.';
const resultObject = {
  status: 'validated_research_only_no_regressions_vs_h763', command: 'node scripts/validate-r15-research.mjs',
  baseline: diff.baseline, current: diff.current, diff: 'output/h764/r15-diff-2026-11-26.json',
  passed: current.passed, failed: current.failed, exit_code: diff.validator_exit_code,
  new_or_changed_failures: diff.new_or_changed_failures, cleared_failures: diff.cleared_failures,
  added_check_names: diff.added_checks.length, removed_check_names: diff.removed_checks.length, runtime_verified: false,
};
const chronology = 'data/research/2026-10-25-member-chronology/';
const rebasePath = chronology + 'member-year-overlay-rebase-h764.json';
const censusPath = chronology + 'member-year-priority-census-h764.json';
const rebase = read(rebasePath); rebase.validation = resultObject; write(rebasePath, rebase);
const census = read(censusPath); census.validation = resultObject; write(censusPath, census);
const budget = read('config/qa/content-budget-matrix.json');
budget.latest_member_year_overlay_rebase_h764.validation_result = resultText;
budget.latest_member_year_overlay_rebase_h764.validation = resultObject;
budget.latest_member_year_overlay_rebase_h764.validation_diff = resultObject.diff;
write('config/qa/content-budget-matrix.json', budget);
const matrix = read('config/qa/history-interaction-matrix.json');
const matrixRow = matrix.rows.find(row => row.id === 'H764');
if (!matrixRow) throw new Error('H764 row missing from history-interaction-matrix.json');
matrixRow.evidence.push('output/h764/r15-current-after-h764.json', 'output/h764/r15-diff-2026-11-26.json');
matrixRow.evidence = [...new Set(matrixRow.evidence)];
matrixRow.validation_result = resultText;
matrixRow.validation_diff = resultObject.diff;
write('config/qa/history-interaction-matrix.json', matrix);

const reportPaths = ['docs/qa/h764-report.md', 'docs/research/akb-2012-existing-topic-roster-rebase-h764.md'];
for (const relative of reportPaths) {
  let text = fs.readFileSync(path.join(root, relative), 'utf8');
  text = text.replace('- 指定研究驗證器結果待執行：`node scripts/validate-r15-research.mjs`。', `- 指定研究驗證器：${resultText} Current/diff：\`output/h764/r15-current-after-h764.json\`、\`output/h764/r15-diff-2026-11-26.json\`。`);
  text = text.replace('指定研究驗證器結果待執行：`node scripts/validate-r15-research.mjs`。', `指定研究驗證器：${resultText} Current/diff：\`output/h764/r15-current-after-h764.json\`、\`output/h764/r15-diff-2026-11-26.json\`。`);
  fs.writeFileSync(path.join(root, relative), text, 'utf8');
}
const progressBlock = `# H764｜已存在的2012名單歸併與年度優先序更新\n\n- 基線H763：1,332已知人年；minimum 573/759/1574；preferred 293/1039/3013。\n- 本輪只將既有H636（115）及H624（48）source-backed links併入，共163筆；未新增史實、raw row、runtime moment或可玩事件。\n- H764 selected-overlay census：minimum 606/726/1484；preferred 316/1016/2899；完整人年分母unknown，整體完成率null。\n- 2012由minimum欠槽162修正到72；現行最高欠槽年2013（157）。這是已選overlay範圍，不是完整全局缺口。\n- 證據：[H764報告](docs/qa/h764-report.md)、[逐年census](data/research/2026-10-25-member-chronology/member-year-priority-census-h764.json)、[rebase links](data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h764.json)。\n- 驗證：${resultText} 無runtime／save／replay／gameplay驗收。\n\n---\n\n`;
for (const relative of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  const text = fs.readFileSync(path.join(root, relative), 'utf8');
  const start = '<!-- H764-STATUS-BEGIN -->'; const end = '<!-- H764-STATUS-END -->';
  const a = text.indexOf(start); const b = text.indexOf(end);
  if (a < 0 || b < a) throw new Error(`Missing H764 status block in ${relative}`);
  fs.writeFileSync(path.join(root, relative), `${start}\n${progressBlock.trim()}\n${end}\n\n${text.slice(b + end.length).replace(/^\r?\n+/, '')}`, 'utf8');
}
const taskPath = path.join(root, 'TASKS.md');
let tasks = fs.readFileSync(taskPath, 'utf8');
tasks = tasks.replace('- [ ] 執行唯一允許的研究驗證器，保存H763→H764 current/diff及精確結果。', `- [x] 執行唯一允許的研究驗證器，保存H763→H764 current/diff；${resultText}`);
fs.writeFileSync(taskPath, tasks, 'utf8');
for (const relative of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let text = fs.readFileSync(path.join(root, relative), 'utf8');
  text = text.replace('Current R15 diff pending.', `R15 ${current.passed}/654 PASS, ${current.failed} FAIL, exit code 1; versus H763: 0 new/changed failures, 0 cleared, check names +0/-0; current/diff ${diff.current}, output/h764/r15-diff-2026-11-26.json. Research-only, not gameplay.`);
  fs.writeFileSync(path.join(root, relative), text, 'utf8');
}
console.log(JSON.stringify({ ...resultObject, changed_checks: diff.changed_checks.length }, null, 2));
