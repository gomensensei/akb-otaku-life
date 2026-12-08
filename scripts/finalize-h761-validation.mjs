import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const write = (relative, value) => fs.writeFileSync(path.join(root, relative), JSON.stringify(value, null, 2) + '\n', 'utf8');
const text = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const putText = (relative, value) => fs.writeFileSync(path.join(root, relative), value, 'utf8');
const baselinePath = 'output/h760/r15-current-after-h760.json';
const currentPath = 'output/h761/r15-current-after-h761.json';
const diffPath = 'output/h761/r15-diff-2026-11-26.json';
const current = read('output/r15/research-validation.json');
const baseline = read(baselinePath);
write(currentPath, current);
const before = new Map(baseline.checks.map(row => [row.name, row]));
const after = new Map(current.checks.map(row => [row.name, row]));
const added = [...after.keys()].filter(name => !before.has(name));
const removed = [...before.keys()].filter(name => !after.has(name));
const changed = [...before.keys()].filter(name => after.has(name) && JSON.stringify(before.get(name)) !== JSON.stringify(after.get(name)));
const newFailures = [...after].filter(([name, row]) => row.status === 'FAIL' && (!before.has(name) || before.get(name).status !== 'FAIL' || JSON.stringify(before.get(name)) !== JSON.stringify(row))).map(([name]) => name);
const clearedFailures = [...before].filter(([name, row]) => row.status === 'FAIL' && (!after.has(name) || after.get(name).status !== 'FAIL')).map(([name]) => name);
const exitCode = current.failed === 0 ? 0 : 1;
const summary = `R15 ${current.passed}/${current.checks.length} PASS, ${current.failed} FAIL, exit code ${exitCode}; versus H760 current: new/changed failure details ${newFailures.length}, cleared failures ${clearedFailures.length}, check names added/removed ${added.length}/${removed.length}.`;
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
  validator_exit_code: exitCode,
  scope: 'R15 research-data/frozen-version validator only; not runtime, save/replay, compatibility, browser or gameplay acceptance',
};
write(diffPath, diff);

const validation = { status: 'validated_research_only', command: 'node scripts/validate-r15-research.mjs', result: summary, baseline: baselinePath, current: currentPath, diff: diffPath, added_checks: added, removed_checks: removed, changed_checks: changed, new_or_changed_failures: newFailures.length, cleared_failures: clearedFailures.length, runtime_verified: false };
for (const relative of [
  'data/research/2026-10-25-member-chronology/member-year-owner-target-reconciliation-h761.json',
  'data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h761.json',
]) {
  const item = read(relative);
  item.status = 'validated_research_only';
  item.validation = validation;
  write(relative, item);
}

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const historyRow = matrix.rows.find(row => row.id === 'H761');
if (!historyRow) throw new Error('H761 history row is missing.');
historyRow.validation_result = summary;
write(matrixPath, matrix);
const budgetPath = 'config/qa/content-budget-matrix.json';
const budget = read(budgetPath);
budget.latest_2007_naeba_member_year_overlay_h761.validation_result = summary;
write(budgetPath, budget);

const qaPath = 'docs/qa/h761-report.md';
let qa = text(qaPath);
qa = qa.replace('- Research validation pending; after run record the R15 current/diff paths here.', `- R15 research validator: **${summary}**\n- Output: \`${currentPath}\`; diff: \`${diffPath}\`.`);
putText(qaPath, qa);

const progressPath = 'PROGRESS.md';
let progress = text(progressPath);
progress = progress.replace('- 待跑唯一允許的research validator；不得跑TS/build/tests/browser/gameplay/save/load/replay。', `- R15研究validator \`node scripts/validate-r15-research.mjs\`：${summary}\n- current/diff：\`${currentPath}\`、\`${diffPath}\`。研究驗證不等於runtime或實玩。`);
putText(progressPath, progress);

const taskPath = 'TASKS.md';
let tasks = text(taskPath);
tasks = tasks.replace('- [ ] 執行唯一允許的研究驗證器，記錄baseline/current差異並更新交接。', `- [x] 執行唯一允許的研究驗證器：${summary}；current/diff及交接已更新。`);
putText(taskPath, tasks);

for (const relative of ['README.md', 'RESEARCH_REPORT.md']) {
  let body = text(relative);
  const anchor = '\n\n---\n\n';
  const idx = body.indexOf(anchor);
  if (idx >= 0 && !body.slice(0, idx).includes('H761研究驗證：')) {
    body = body.slice(0, idx) + `\n\nH761研究驗證：${summary} 驗證只涵蓋研究資料與凍結版本檢查，不是遊戲實玩。\n` + body.slice(idx);
    putText(relative, body);
  }
}

for (const relative of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let body = text(relative);
  const anchor = '- 唯一允許驗證：`node scripts/validate-r15-research.mjs`。';
  if (body.startsWith('# 最新交接 H761') || body.startsWith('# 最新Debug交接 H761')) {
    body = body.replace(anchor, anchor + ` H761結果：${summary} current/diff見\`${currentPath}\`、\`${diffPath}\`。`);
    putText(relative, body);
  }
}

console.log(JSON.stringify({ summary, diff }, null, 2));
