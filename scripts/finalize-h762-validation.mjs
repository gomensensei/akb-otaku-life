import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const write = (relative, value) => fs.writeFileSync(path.join(root, relative), JSON.stringify(value, null, 2) + '\n', 'utf8');
const getText = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const putText = (relative, body) => fs.writeFileSync(path.join(root, relative), body, 'utf8');
const baselinePath = 'output/h761/r15-current-after-h761.json';
const currentPath = 'output/h762/r15-current-after-h762.json';
const diffPath = 'output/h762/r15-diff-2026-11-26.json';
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
const summary = `R15 ${current.passed}/${current.checks.length} PASS, ${current.failed} FAIL, exit code ${exitCode}; versus H761 current: new/changed failure details ${newFailures.length}, cleared failures ${clearedFailures.length}, check names added/removed ${added.length}/${removed.length}.`;
const diff = { baseline: baselinePath, current: currentPath, added_checks: added, removed_checks: removed, changed_checks: changed, new_or_changed_failures: newFailures.length, cleared_failures: clearedFailures.length, baseline_passed: baseline.passed, baseline_failed: baseline.failed, current_passed: current.passed, current_failed: current.failed, check_count_delta: current.checks.length - baseline.checks.length, validator_exit_code: exitCode, scope: 'R15 research-data/frozen-version validator only; not runtime, save/replay, compatibility, browser or gameplay acceptance' };
write(diffPath, diff);

const validation = { status: 'validated_research_only', command: 'node scripts/validate-r15-research.mjs', result: summary, baseline: baselinePath, current: currentPath, diff: diffPath, added_checks: added, removed_checks: removed, changed_checks: changed, new_or_changed_failures: newFailures.length, cleared_failures: clearedFailures.length, runtime_verified: false };
for (const relative of ['data/research/2026-10-25-member-chronology/member-year-owner-target-reconciliation-h762.json', 'data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h762.json']) {
  const item = read(relative); item.status = 'validated_research_only'; item.validation = validation; write(relative, item);
}
const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const row = matrix.rows.find(item => item.id === 'H762');
if (!row) throw new Error('H762 matrix row missing.');
row.validation_result = summary;
write(matrixPath, matrix);
const budgetPath = 'config/qa/content-budget-matrix.json';
const budget = read(budgetPath);
budget.latest_2007_ashimoto_radio_overlay_h762.validation_result = summary;
write(budgetPath, budget);

const qaPath = 'docs/qa/h762-report.md';
let qa = getText(qaPath);
qa = qa.replace('R15 validation pending. Only `node scripts/validate-r15-research.mjs` is permitted; no build/test/browser/gameplay/save/replay verification.', `R15 research validator: **${summary}**\n\nCurrent: \`${currentPath}\`; diff: \`${diffPath}\`. Research validation is not runtime or gameplay acceptance.`);
putText(qaPath, qa);

const progressPath = 'PROGRESS.md';
let progress = getText(progressPath);
const progressMarker = '## 未完成\n- 個別as-run';
progress = progress.replace(progressMarker, `- R15研究validator：${summary} Current/diff：\`${currentPath}\`、\`${diffPath}\`。\n\n## 未完成\n- 個別as-run`);
putText(progressPath, progress);

const taskPath = 'TASKS.md';
let tasks = getText(taskPath);
tasks = tasks.replace('- [ ] 執行唯一研究validator，記錄與H761之差異並同步handoff。', `- [x] 執行唯一研究validator：${summary}；current/diff及交接已同步。`);
putText(taskPath, tasks);

for (const relative of ['README.md', 'RESEARCH_REPORT.md']) {
  let body = getText(relative);
  const anchor = '\n\n---\n\n';
  const at = body.indexOf(anchor);
  if (at >= 0 && !body.slice(0, at).includes('H762研究驗證：')) {
    body = body.slice(0, at) + `\n\nH762研究驗證：${summary}；這只驗證研究資料／凍結版本，不是實玩。\n` + body.slice(at);
    putText(relative, body);
  }
}
for (const relative of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let body = getText(relative);
  const marker = relative === 'CODEX_HANDOFF.md' ? '# 最新交接 H762' : '# 最新Debug交接 H762';
  if (body.startsWith(marker)) {
    body = body.replace('`node scripts/validate-r15-research.mjs`', `\`node scripts/validate-r15-research.mjs\` → ${summary}; current/diff \`${currentPath}\`, \`${diffPath}\``);
    putText(relative, body);
  }
}
console.log(JSON.stringify({ summary, diff }, null, 2));
