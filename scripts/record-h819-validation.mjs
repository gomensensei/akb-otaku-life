import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rel = (p) => resolve(root, p);
const read = (p) => JSON.parse(readFileSync(rel(p), 'utf8'));
const write = (p, value) => writeFileSync(rel(p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex').toUpperCase();
const baselinePath = 'output/h818/r15-current-after-h818-final.json';
const currentPath = 'output/r15/research-validation.json';
const baseline = read(baselinePath);
const currentBytes = readFileSync(rel(currentPath));
const current = JSON.parse(currentBytes.toString('utf8'));
const key = (row) => JSON.stringify({ name: row.name, status: row.status, reason: row.reason ?? '' });
const oldByName = new Map(baseline.checks.map((row) => [row.name, key(row)]));
const changed = current.checks.filter((row) => oldByName.has(row.name) && oldByName.get(row.name) !== key(row));
const removed = baseline.checks.filter((row) => !current.checks.some((candidate) => candidate.name === row.name));
const added = current.checks.filter((row) => !oldByName.has(row.name));
const h819 = added.find((row) => row.name === 'H819 keeps the 2016 Yukirin tour encounter source-backed, reachable, and research-only');
if (baseline.checks.length !== 695 || baseline.passed !== 507 || baseline.failed !== 188 || current.checks.length !== 696 || current.passed !== 508 || current.failed !== 188 || changed.length !== 0 || removed.length !== 0 || added.length !== 1 || h819?.status !== 'PASS') throw new Error('H819 first validator run does not match 696/508/188 with the H818 695 tuples unchanged.');

const attemptDir = 'output/h819/validation-attempt-1';
if (existsSync(rel(attemptDir))) throw new Error('Refusing to overwrite existing H819 validation attempt.');
mkdirSync(rel(attemptDir), { recursive: true });
writeFileSync(rel(`${attemptDir}/r15-research-validation.json`), currentBytes);
const delta = {
  id: 'H819-validation-delta',
  as_of: '2026-11-26',
  baseline_artifact: baselinePath,
  current_artifact: currentPath,
  baseline: { checks: 695, passed: 507, failed_inherited: 188 },
  current: { checks: 696, passed: 508, failed_inherited: 188, validator_exit_code: 1 },
  comparison: { unchanged_prior_check_tuples: 695, changed_prior_check_tuples: 0, removed_prior_checks: 0, added_checks: 1, added_check_name: h819.name, added_check_status: h819.status, new_or_changed_failures: 0 },
  interpretation: 'The research validator exits 1 because the same 188 inherited failures remain. H819 adds one passing research-only design check; all 695 prior name/status/reason tuples are unchanged.',
  scope: 'R15 research-index and frozen-version integrity only. No simulation, runtime, UI, save, replay, or browser verification.'
};
write(`${attemptDir}/delta.json`, delta);

const designPath = 'data/research/2026-10-25-akb-milestones/akb-2016-yukirin-tour-encounter-design-h819.json';
const design = read(designPath);
design.validation = { status: 'validated_research_design_only', command: 'node scripts/validate-r15-research.mjs', checks: 696, passed: 508, inherited_failed: 188, old_check_tuples_unchanged: 695, changed_old_check_tuples: 0, removed_old_checks: 0, added_h819_check: 'PASS', new_or_changed_failures: 0, exit_code: 1, evidence: 'output/h819/validation-delta.json', runtime_verified: false };
write(designPath, design);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const note = matrix.research_design_notes.find((row) => row.id === 'H819');
if (!note) throw new Error('H819 research design note is missing.');
note.validation = { checks: 696, passed: 508, inherited_failed: 188, old_check_tuples_unchanged: 695, new_or_changed_failures: 0, evidence: 'output/h819/validation-delta.json' };
write(matrixPath, matrix);

const budgetPath = 'config/qa/content-budget-matrix.json';
const budget = read(budgetPath);
budget.latest_2016_yukirin_tour_encounter_h819.validation = { status: 'validated_research_design_only', checks: 696, passed: 508, inherited_failed: 188, old_check_tuples_unchanged: 695, new_or_changed_failures: 0, evidence: 'output/h819/validation-delta.json', runtime_verified: false };
write(budgetPath, budget);

const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
summary.h819_design.r15_validation = { checks: 696, passed: 508, inherited_failed: 188, exit_code: 1, h819_check: 'PASS', old_h818_tuples_unchanged: 695, new_or_changed_failures: 0, evidence: 'output/h819/validation-delta.json' };
write(summaryPath, summary);

const researchPath = 'docs/research/akb-2016-yukirin-tour-encounter-design-h819.md';
let research = readFileSync(rel(researchPath), 'utf8');
research = research.replace('**實際驗證：**尚待本輪唯一指定研究驗證器和最終 delta；本稿目前標示 design-only，沒有宣稱 runtime 或實玩通過。', '**實際驗證：**指定R15 research validator：696 checks／508 PASS／188 inherited FAIL；H818的695個舊name/status/reason tuples全不變，H819 check PASS，新／改failure 0。Exit 1只反映同一批既有188 FAIL。範圍只驗研究索引與凍結版本界線，沒有驗runtime或實玩。');
research = research.replace('詳見 [H819遭遇機讀稿](../../data/research/2026-10-25-akb-milestones/akb-2016-yukirin-tour-encounter-design-h819.json)。', '詳見 [H819遭遇機讀稿](../../data/research/2026-10-25-akb-milestones/akb-2016-yukirin-tour-encounter-design-h819.json)。');
research = research.replace('整體人年分母和完成百分比仍 unknown。', '整體人年分母和完成百分比仍 unknown。驗證差異見 output/h819/validation-delta.json；首次研究驗證原始輸出保留於 output/h819/validation-attempt-1/。');
writeFileSync(rel(researchPath), research, 'utf8');

const qaPath = 'docs/qa/h819-report.md';
let qa = readFileSync(rel(qaPath), 'utf8');
qa = qa.replace('**驗證：**待 `node scripts/validate-r15-research.mjs`；以H818 final run為tuple baseline，比較新增check、既有fail狀態和本圖分支連通性。', '**驗證：**`node scripts/validate-r15-research.mjs`：696／508 PASS／188 inherited FAIL；H818 695個舊tuple全不變、H819 PASS、新／改failure 0。Exit 1只反映沿襲的188項。');
qa = qa.replace('待本輪唯一指定研究驗證器完成後補記summary、tuple delta和封存manifest。若結果包含相同既有188 FAIL，照實報告；不得寫作H819 runtime PASS。', '首次研究驗證與差異已保存於 output/h819/validation-attempt-1/ 及 output/h819/validation-delta.json。final run與postwrite SHA-256 manifest待再次執行指定validator後封存。188項仍是沿襲failure，不得寫作H819 runtime PASS。');
writeFileSync(rel(qaPath), qa, 'utf8');

const validationLine = 'R15驗證696 checks／508 PASS／188 inherited FAIL；H818 695舊tuples全不變，H819 PASS，新／改FAIL 0；exit 1只因沿襲failure。';
for (const file of ['README.md', 'PROGRESS.md']) {
  let content = readFileSync(rel(file), 'utf8');
  content = content.replace('本輪R15驗證待跑；不宣稱已接入或實玩', `${validationLine} 最終run與postwrite封存待補；仍不宣稱已接入或實玩`);
  writeFileSync(rel(file), content, 'utf8');
}
const taskPath = 'TASKS.md';
let tasks = readFileSync(rel(taskPath), 'utf8');
tasks = tasks.replace('- [ ] 執行指定R15 research validator，封存相對H818的tuple delta與postwrite hashes。', '- [x] 執行指定R15 research validator：696／508／188；H818 695個tuple全不變，H819 PASS，新／改failure 0。\n- [ ] 再跑最終指定R15 validator並封存final raw output、delta與postwrite hashes。');
writeFileSync(rel(taskPath), tasks, 'utf8');
for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let content = readFileSync(rel(file), 'utf8');
  content = content.replace('R15 validation and final evidence are pending.', 'R15 first run: 696／508 PASS／188 inherited FAIL; H818 old 695 tuples unchanged, H819 PASS, zero new/changed failures. First output and delta are under output/h819/validation-attempt-1/. Final rerun and postwrite archive pending.');
  writeFileSync(rel(file), content, 'utf8');
}

const finalDeltaPath = 'output/h819/validation-delta.json';
write(finalDeltaPath, delta);
console.log(JSON.stringify({ status: 'recorded_first_validation', checks: 696, passed: 508, inherited_failed: 188, old_tuples_unchanged: 695, h819_check: 'PASS', delta: finalDeltaPath }, null, 2));
