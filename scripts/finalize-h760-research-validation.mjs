import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const writeJson = (relative, value) => fs.writeFileSync(path.join(root, relative), JSON.stringify(value, null, 2) + '\n', 'utf8');
const readText = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const writeText = (relative, value) => fs.writeFileSync(path.join(root, relative), value, 'utf8');
const baselinePath = 'output/h760/r15-baseline-before-h760.json';
const currentPath = 'output/h760/r15-current-after-h760.json';
const diffPath = 'output/h760/r15-diff-2026-11-26.json';
const baseline = readJson(baselinePath);
const current = readJson(currentPath);
const before = new Map(baseline.checks.map(check => [check.name, check]));
const after = new Map(current.checks.map(check => [check.name, check]));
const added = [...after.keys()].filter(name => !before.has(name));
const removed = [...before.keys()].filter(name => !after.has(name));
const changed = [...before.keys()].filter(name => after.has(name) && JSON.stringify(before.get(name)) !== JSON.stringify(after.get(name)));
const newFailures = [...after].filter(([name, check]) => check.status === 'FAIL' && (!before.has(name) || before.get(name).status !== 'FAIL' || JSON.stringify(before.get(name)) !== JSON.stringify(check))).map(([name]) => name);
const clearedFailures = [...before].filter(([name, check]) => check.status === 'FAIL' && (!after.has(name) || after.get(name).status !== 'FAIL')).map(([name]) => name);
const diff = {
  baseline: baselinePath,
  current: currentPath,
  added_checks: added,
  removed_checks: removed,
  changed_checks: changed,
  new_or_changed_failures: newFailures.length,
  cleared_failures: clearedFailures.length,
  baseline_passed: baseline.passed,
  baseline_failed: baseline.failed,
  current_passed: current.passed,
  current_failed: current.failed,
  check_count_delta: current.checks.length - baseline.checks.length,
  validator_exit_code: current.failed === 0 ? 0 : 1,
  scope: 'R15 research-data/frozen-version validator only; not runtime, save/replay, compatibility, browser or gameplay acceptance',
};
writeJson(diffPath, diff);

const summary = `R15 ${current.passed}/${current.checks.length} PASS, ${current.failed} FAIL, exit code ${diff.validator_exit_code}; versus H759 current: new/changed failure details ${diff.new_or_changed_failures}, cleared failures ${diff.cleared_failures}, check names added/removed ${added.length}/${removed.length}.`;
const validation = {
  status: 'validated_research_only',
  command: 'node scripts/validate-r15-research.mjs',
  result: summary,
  baseline: baselinePath,
  current: currentPath,
  diff: diffPath,
  added_checks: added,
  removed_checks: removed,
  changed_checks: changed,
  new_or_changed_failures: newFailures.length,
  cleared_failures: clearedFailures.length,
  runtime_verified: false,
};
for (const relative of [
  'data/research/2026-10-25-member-chronology/member-year-owner-target-reconciliation-h760.json',
  'data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h760.json',
]) {
  const item = readJson(relative);
  item.status = 'validated_research_only';
  item.validation = validation;
  writeJson(relative, item);
}

const historyPath = 'config/qa/history-interaction-matrix.json';
const history = readJson(historyPath);
const row = history.rows.find(item => item.id === 'H760');
if (row) row.validation_result = summary;
writeJson(historyPath, history);
const budgetPath = 'config/qa/content-budget-matrix.json';
const budget = readJson(budgetPath);
if (budget.latest_2013_uza_fukuoka_member_year_overlay_h760) budget.latest_2013_uza_fukuoka_member_year_overlay_h760.validation_result = summary;
writeJson(budgetPath, budget);

const qaPath = 'docs/qa/h760-report.md';
let qa = readText(qaPath);
qa = qa.replace('- R15 research validator: **pending**。填入輸出檔與相對H759差異後才算完成資料驗證。', `- R15 research validator：${summary}\n- 輸出：\`${currentPath}\`；差異：\`${diffPath}\`。`);
writeText(qaPath, qa);

const progressPath = 'PROGRESS.md';
let progress = readText(progressPath);
progress = progress.replace('- R15研究validator `node scripts/validate-r15-research.mjs`：待本輪文件與矩陣同步後執行；尚未把R15檢查結果當成本批通過證據。', `- R15研究validator \`node scripts/validate-r15-research.mjs\`：${summary}\n- 結果與對H759 diff存於 \`${currentPath}\`、\`${diffPath}\`。188 FAIL為既存失敗，研究驗證不代表遊戲已實玩。`);
writeText(progressPath, progress);

const taskPath = 'TASKS.md';
let tasks = readText(taskPath);
tasks = tasks.replace('- [ ] 執行唯一允許的 `node scripts/validate-r15-research.mjs`，保存current/diff並同步驗收證據。', `- [x] 執行唯一允許的 \`node scripts/validate-r15-research.mjs\`：${summary} 輸出及diff已存並同步驗收證據。`);
writeText(taskPath, tasks);

const codexPath = 'CODEX_HANDOFF.md';
let codex = readText(codexPath);
codex = codex.replace('H760 current/diff仍待本輪完整文件同步後執行與寫回', `H760 current/diff已完成：${summary}`);
writeText(codexPath, codex);

const debugPath = 'DEBUG_HANDOFF.md';
let debug = readText(debugPath);
debug = debug.replace('H760 current/diff仍待本輪完整文件同步後執行；', `H760 current/diff已完成：${summary}；`);
writeText(debugPath, debug);

for (const file of ['README.md', 'RESEARCH_REPORT.md']) {
  let text = readText(file);
  const anchor = '---\n\n# 最新進度 H759';
  const addition = `R15研究驗證：${summary} 研究驗證範圍不包含遊戲運行或實玩。\n\n`;
  if (text.includes(anchor) && !text.slice(0, text.indexOf(anchor)).includes('R15研究驗證：')) {
    text = text.replace(anchor, addition + anchor);
    writeText(file, text);
  }
}

console.log(JSON.stringify({ summary, diff }, null, 2));
