import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rel = (p) => resolve(root, p);
const read = (p) => JSON.parse(readFileSync(rel(p), 'utf8'));
const writeJson = (p, value) => writeFileSync(rel(p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex').toUpperCase();
const baselinePath = 'output/h818/r15-current-after-h818-final.json';
const currentPath = 'output/r15/research-validation.json';
const baseline = read(baselinePath);
const currentBytes = readFileSync(rel(currentPath));
const current = JSON.parse(currentBytes.toString('utf8'));
const tuple = (row) => JSON.stringify({ name: row.name, status: row.status, reason: row.reason ?? '' });
const byName = new Map(baseline.checks.map((row) => [row.name, tuple(row)]));
const changed = current.checks.filter((row) => byName.has(row.name) && byName.get(row.name) !== tuple(row));
const removed = baseline.checks.filter((row) => !current.checks.some((candidate) => candidate.name === row.name));
const added = current.checks.filter((row) => !byName.has(row.name));
const h819 = added.find((row) => row.name === 'H819 keeps the 2016 Yukirin tour encounter source-backed, reachable, and research-only');
if (baseline.checks.length !== 695 || baseline.passed !== 507 || baseline.failed !== 188 || current.checks.length !== 696 || current.passed !== 508 || current.failed !== 188 || changed.length !== 0 || removed.length !== 0 || added.length !== 1 || h819?.status !== 'PASS') throw new Error('Final H819 verification does not match 696/508/188 with the prior 695 tuples unchanged.');

const finalDir = 'output/h819/postwrite-2026-11-26';
const finalOutputPath = 'output/h819/r15-current-after-h819-final.json';
if (existsSync(rel(finalDir)) || existsSync(rel(finalOutputPath))) throw new Error('Refusing to overwrite existing H819 final evidence.');
writeFileSync(rel(finalOutputPath), currentBytes);
const delta = {
  id: 'H819-validation-delta',
  as_of: '2026-11-26',
  baseline_artifact: baselinePath,
  current_artifact: finalOutputPath,
  baseline: { checks: 695, passed: 507, failed_inherited: 188 },
  current: { checks: 696, passed: 508, failed_inherited: 188, validator_exit_code: 1 },
  comparison: { unchanged_prior_check_tuples: 695, changed_prior_check_tuples: 0, removed_prior_checks: 0, added_checks: 1, added_check_name: h819.name, added_check_status: 'PASS', new_or_changed_failures: 0 },
  interpretation: 'Validator exit code 1 reflects the same 188 inherited failed tuples. H819 adds one passing research-design check and all 695 H818 name/status/reason tuples remain unchanged.',
  scope: 'R15 research-index and frozen-version integrity only. No simulation, runtime, UI, save, replay, or browser verification.'
};
writeJson('output/h819/validation-delta.json', delta);

const researchPath = 'docs/research/akb-2016-yukirin-tour-encounter-design-h819.md';
let research = readFileSync(rel(researchPath), 'utf8');
research = research.replace('最終run與postwrite封存待補；仍不宣稱已接入或實玩', 'final run同為696／508 PASS／188 inherited FAIL，並封存驗證輸出、delta和postwrite SHA-256 manifest；仍不宣稱已接入或實玩');
research = research.replace('final run與postwrite SHA-256 manifest待再次執行指定validator後封存。', 'Final R15 output、delta和postwrite SHA-256 manifest見 output/h819/r15-current-after-h819-final.json、output/h819/validation-delta.json及output/h819/postwrite-2026-11-26/manifest.json。');
writeFileSync(rel(researchPath), research, 'utf8');

const qaPath = 'docs/qa/h819-report.md';
let qa = readFileSync(rel(qaPath), 'utf8');
qa = qa.replace('final run與postwrite SHA-256 manifest待再次執行指定validator後封存。', 'Final run仍為696／508 PASS／188 inherited FAIL；final output、delta及postwrite SHA-256 manifest已封存於 output/h819/。');
qa = qa.replace('R15 research-index and frozen-version integrity only. No simulation, runtime, UI, save, replay, or browser verification.', 'R15 research-index and frozen-version integrity only. No simulation, runtime, UI, save, replay, or browser verification.');
writeFileSync(rel(qaPath), qa, 'utf8');

const finalSummaryLine = 'final run 696 checks／508 PASS／188 inherited FAIL；H818 695舊tuples全不變，H819 PASS，新／改FAIL 0；final delta及postwrite hashes已封存。';
for (const file of ['README.md', 'PROGRESS.md']) {
  let content = readFileSync(rel(file), 'utf8');
  content = content.replace('最終run與postwrite封存待補；仍不宣稱已接入或實玩', `${finalSummaryLine} 仍不宣稱已接入或實玩`);
  writeFileSync(rel(file), content, 'utf8');
}
const taskPath = 'TASKS.md';
let tasks = readFileSync(rel(taskPath), 'utf8');
tasks = tasks.replace('- [ ] 再跑最終指定R15 validator並封存final raw output、delta與postwrite hashes。', '- [x] 再跑最終指定R15 validator並封存final raw output、delta與postwrite hashes；final run為696／508／188、H818 695 tuples不變、H819 PASS。');
writeFileSync(rel(taskPath), tasks, 'utf8');
for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let content = readFileSync(rel(file), 'utf8');
  content = content.replace('Final rerun and postwrite archive pending.', 'Final rerun remains 696／508 PASS／188 inherited FAIL; old 695 tuples unchanged, H819 PASS, zero new/changed failures. Evidence: output/h819/validation-delta.json, output/h819/r15-current-after-h819-final.json, output/h819/postwrite-2026-11-26/manifest.json.');
  content = content.replace('R15 validation and final evidence are pending.', 'R15 final: 696／508 PASS／188 inherited FAIL; H818 old 695 tuples unchanged, H819 PASS, zero new/changed failures. Final evidence is under output/h819/.');
  writeFileSync(rel(file), content, 'utf8');
}

const files = [
  'data/research/2026-10-25-akb-milestones/akb-2016-yukirin-tour-encounter-design-h819.json',
  'docs/research/akb-2016-yukirin-tour-encounter-design-h819.md', 'docs/qa/h819-report.md', 'docs/design/historical-encounters.md',
  'config/qa/history-interaction-matrix.json', 'config/qa/content-budget-matrix.json', 'output/r15-summary.json', 'output/r15/research-validation.json',
  'output/h818/r15-current-after-h818-final.json', 'output/h818/validation-delta.json', 'output/h818/postwrite-2026-11-26/manifest.json',
  'output/h819/prewrite-2026-11-26/manifest.json', 'output/h819/validation-attempt-1/r15-research-validation.json', 'output/h819/validation-attempt-1/delta.json',
  'output/h819/validation-delta.json', finalOutputPath,
  'scripts/archive-h819-prewrite.mjs', 'scripts/register-h819-encounter-design.mjs', 'scripts/record-h819-validation.mjs', 'scripts/finalize-h819-evidence.mjs', 'scripts/validate-r15-research.mjs',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md',
];
const archiveDir = `${finalDir}/archive`;
mkdirSync(rel(archiveDir), { recursive: true });
const entries = [];
for (const file of files) {
  const bytes = readFileSync(rel(file));
  const archiveName = 'archive/' + file.replaceAll('/', '__');
  writeFileSync(rel(`${finalDir}/${archiveName}`), bytes);
  entries.push({ path: file, archive_name: archiveName, size: bytes.length, sha256: sha(bytes) });
}
const manifest = {
  id: 'H819-postwrite',
  created_at: '2026-11-26',
  status: 'validated_research_design_only_runtime_frozen_0_11',
  scope: 'H819 柏木由紀 2016 tour encounter design and H818-to-H819 research-verifier delta; not playable or runtime-verified.',
  validation: { checks: 696, passed: 508, failed_inherited: 188, unchanged_previous_check_tuples: 695, added_h819_check: 'PASS', new_or_changed_failures: 0, exit_code: 1 },
  files: entries,
};
writeJson(`${finalDir}/manifest.json`, manifest);
console.log(JSON.stringify({ status: manifest.status, validation: manifest.validation, files_archived: entries.length, final_validator_output: finalOutputPath, delta: 'output/h819/validation-delta.json', manifest: `${finalDir}/manifest.json` }, null, 2));
