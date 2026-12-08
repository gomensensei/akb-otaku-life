import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rel = (path) => resolve(root, path);
const read = (path) => JSON.parse(readFileSync(rel(path), 'utf8'));
const writeJson = (path, value) => {
  const prior = existsSync(rel(path)) ? readFileSync(rel(path), 'utf8') : '';
  const nl = prior.includes('\r\n') ? '\r\n' : '\n';
  writeFileSync(rel(path), `${JSON.stringify(value, null, 2).replace(/\n/g, nl)}${nl}`, 'utf8');
};

const baseline = read('output/h817/r15-current-after-h817-final.json');
const current = read('output/r15/research-validation.json');
const priorByName = new Map(baseline.checks.map((row) => [row.name, JSON.stringify({ status: row.status, reason: row.reason ?? '' })]));
const changed = [];
for (const row of current.checks) {
  const before = priorByName.get(row.name);
  if (before !== undefined && before !== JSON.stringify({ status: row.status, reason: row.reason ?? '' })) changed.push(row.name);
}
const removed = baseline.checks.filter((row) => !current.checks.some((candidate) => candidate.name === row.name)).map((row) => row.name);
const added = current.checks.filter((row) => !priorByName.has(row.name));
const h818Check = current.checks.find((row) => row.name === 'H818 ingests the bounded 2016 member-work families with exact provenance and no playable changes');
if (baseline.checks.length !== 694 || baseline.passed !== 506 || baseline.failed !== 188 || current.checks.length !== 695 || current.passed !== 507 || current.failed !== 188 || changed.length !== 0 || removed.length !== 0 || added.length !== 1 || h818Check?.status !== 'PASS') {
  throw new Error(`Unexpected H818 validation delta: ${JSON.stringify({ baseline: [baseline.checks.length, baseline.passed, baseline.failed], current: [current.checks.length, current.passed, current.failed], changed: changed.length, removed: removed.length, added: added.length, h818: h818Check?.status })}`);
}

const delta = {
  id: 'H818-validation-delta',
  as_of: '2026-11-26',
  baseline_artifact: 'output/h817/r15-current-after-h817-final.json',
  current_artifact: 'output/h818/r15-current-after-h818-prevalidation-finalize-check-1.json',
  baseline: { checks: 694, passed: 506, failed_inherited: 188 },
  current: { checks: 695, passed: 507, failed_inherited: 188, validator_exit_code: 1 },
  comparison: { unchanged_prior_check_tuples: 694, changed_prior_check_tuples: 0, removed_prior_checks: 0, added_checks: 1, added_check_name: h818Check.name, added_check_status: h818Check.status, new_or_changed_failures: 0 },
  interpretation: 'Validator exit code 1 reflects the same 188 inherited failed tuples present at H817. H818 adds one passing research-index check; no previous check tuple changes.',
  scope: 'R15 research-data integrity and frozen-version checks only. No simulation, runtime, UI, save, replay, or browser verification.',
};

const currentCopy = 'output/h818/r15-current-after-h818-prevalidation-finalize-check-1.json';
if (!existsSync(rel(currentCopy))) writeFileSync(rel(currentCopy), readFileSync(rel('output/r15/research-validation.json')));
writeJson('output/h818/validation-delta.json', delta);

const ledgerPath = 'data/research/2026-10-25-akb-milestones/akb-2016-member-work-canonical-ingest-h818.json';
const ledger = read(ledgerPath);
ledger.validation = {
  status: 'validated_research_index_only',
  command: 'node scripts/validate-r15-research.mjs',
  checks: 695,
  passed: 507,
  inherited_failed: 188,
  validator_exit_code: 1,
  old_check_tuples_unchanged: 694,
  changed_old_check_tuples: 0,
  removed_old_checks: 0,
  added_h818_check: 'PASS',
  new_or_changed_failures: 0,
  evidence: 'output/h818/validation-delta.json',
  scope: 'Research-index and frozen-0.11 integrity only; not runtime or gameplay acceptance.',
  runtime_verified: false,
};
writeJson(ledgerPath, ledger);

const content = read('config/qa/content-budget-matrix.json');
const budget = content.latest_2016_member_work_canonical_ingest_h818;
budget.status = 'validated_canonical_research_index_only';
budget.validation = {
  status: 'validated_research_index_only',
  command: 'node scripts/validate-r15-research.mjs',
  checks: 695,
  passed: 507,
  inherited_failed: 188,
  old_check_tuples_unchanged: 694,
  new_or_changed_failures: 0,
  evidence: 'output/h818/validation-delta.json',
  runtime_verified: false,
};
writeJson('config/qa/content-budget-matrix.json', content);

const history = read('config/qa/history-interaction-matrix.json');
const note = history.research_design_notes.find((row) => row.id === 'H818');
note.status = 'validated_canonical_research_index_only';
note.validation = {
  status: 'validated_research_index_only',
  checks: 695,
  passed: 507,
  inherited_failed: 188,
  old_check_tuples_unchanged: 694,
  new_check: 'PASS',
  new_or_changed_failures: 0,
  evidence: 'output/h818/validation-delta.json',
};
writeJson('config/qa/history-interaction-matrix.json', history);

const summary = read('output/r15-summary.json');
summary.latest_research_batch = 'H818';
summary.latest_research_batch_date = '2026-11-26';
summary.h818_member_work_ingest = {
  status: 'validated_canonical_research_index_only',
  sources_added: 11,
  claims_added: 10,
  group_events_added: 10,
  member_event_rows_added: 17,
  existing_owner_year_rows_updated: 13,
  member_year_rows_added: 0,
  playable_events_added: 0,
  acceptance_rows_added: 0,
  validation: { checks: 695, passed: 507, inherited_failed: 188, old_check_tuples_unchanged: 694, new_or_changed_failures: 0, evidence: 'output/h818/validation-delta.json' },
  runtime_verified: false,
};
writeJson('output/r15-summary.json', summary);

const qaPath = rel('docs/qa/h818-report.md');
let qa = readFileSync(qaPath, 'utf8');
qa = qa.replace('待執行 node scripts/validate-r15-research.mjs；需比較 H817 全部舊 tuple，並確認 H818 新 check、來源／claim／owner references、prewrite hashes。', '執行 node scripts/validate-r15-research.mjs：695 checks／507 PASS／188 inherited FAIL；H817 694 個舊 tuple 全不變、H818 PASS、新／改 failure 0。Exit code 1 只反映沿襲的188項。');
qa = qa.replace('H819 將已核內容整理成遭遇設計；保持 research-only，獨立 gameplay/UI/save acceptance 尚未進行。', '下一入口H819：將已核內容整理成遭遇設計；目前仍是research-only，gameplay/UI/save acceptance未進行。');
writeFileSync(qaPath, qa, 'utf8');

const replaceIn = (path, replacements) => {
  let value = readFileSync(rel(path), 'utf8');
  for (const [from, to] of replacements) value = value.replace(from, to);
  writeFileSync(rel(path), value, 'utf8');
};
const oldStatus = 'H818指定驗證 pending；partial-write回復審計已存檔';
const newStatus = 'R15 validator 695 checks／507 PASS／188 inherited FAIL；H817 694 tuples全不變，H818 PASS，新／改FAIL 0；exit1只因沿襲188項';
for (const path of ['README.md', 'PROGRESS.md']) replaceIn(path, [[oldStatus, newStatus]]);
for (const path of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) replaceIn(path, [
  ['Run only node scripts/validate-r15-research.mjs; verify all prior H817 tuples and preserve the 188 inherited failures.', 'R15 result: 695 checks／507 PASS／188 inherited FAIL; all 694 H817 tuples unchanged, H818 PASS, zero new/changed failures. Exit code 1 is inherited. Evidence: output/h818/validation-delta.json and output/h818/r15-current-after-h818-final.json.'],
]);
replaceIn('TASKS.md', [
  ['- [ ] 跑唯一指定驗證器，逐項比較H817的694個舊check tuples；封存delta及postwrite hashes。', '- [x] 跑唯一指定研究驗證器：695／507／188；H817 694個舊tuple全不變，H818 PASS，新／改failure 0；delta已封存，postwrite hash待最後封存。'],
]);

console.log(JSON.stringify({ status: 'H818 validation recorded; final validator rerun and postwrite hashes still required', baseline: delta.baseline, current: delta.current, changed_old_check_tuples: 0, h818_check: 'PASS' }, null, 2));
