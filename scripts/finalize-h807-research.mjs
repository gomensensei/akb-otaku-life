import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => {
  const target = resolve(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};
const replaceOnce = (path, before, after) => {
  const target = resolve(root, path);
  const text = readFileSync(target, 'utf8');
  const matches = text.split(before).length - 1;
  if (matches !== 1) throw new Error(`${path}: expected one anchor, found ${matches}: ${before}`);
  writeFileSync(target, text.replace(before, after), 'utf8');
};

const baseline = readJson('output/h806/r15-current-after-h806.json');
const current = readJson('output/r15/research-validation.json');
const tuple = (row) => JSON.stringify([row.name, row.status, row.reason ?? null]);
const baselineByName = new Map(baseline.checks.map((row) => [row.name, tuple(row)]));
const currentByName = new Map(current.checks.map((row) => [row.name, tuple(row)]));
const oldChecksMissing = [...baselineByName.keys()].filter((name) => !currentByName.has(name));
const oldStatusOrReasonChanges = [...baselineByName.keys()].filter((name) => currentByName.has(name) && baselineByName.get(name) !== currentByName.get(name)).map((name) => ({ name, before: baseline.checks.find((row) => row.name === name), after: current.checks.find((row) => row.name === name) }));
const newChecks = current.checks.filter((row) => !baselineByName.has(row.name));
const newOrChangedFailures = newChecks.filter((row) => row.status === 'FAIL').length + oldStatusOrReasonChanges.filter((entry) => entry.after.status === 'FAIL').length;
const h807 = current.checks.find((row) => row.name === 'H807 keeps the AKB48+10 first-episode viewing design schedule-bounded and non-playable');
if (oldChecksMissing.length || oldStatusOrReasonChanges.length || newChecks.length !== 1 || h807?.status !== 'PASS' || newOrChangedFailures !== 0 || current.checks.length !== 684 || current.passed !== 496 || current.failed !== 188) {
  throw new Error('H807 validation comparison did not match the expected unchanged 683-check baseline plus one PASS.');
}

const delta = {
  id: 'H807-R15-validation-delta',
  created_at: '2026-11-26',
  before: { checks: baseline.checks.length, passed: baseline.passed, failed: baseline.failed },
  after: { checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  old_checks_missing: oldChecksMissing,
  old_status_or_reason_changes: oldStatusOrReasonChanges,
  new_checks: newChecks,
  new_or_changed_failures: newOrChangedFailures,
  conclusion: 'All 683 H806 status/reason tuples are unchanged. H807 adds one PASS. The 188 inherited failures remain and cause exit code 1.',
};
writeJson('output/h807/r15-current-after-h807.json', current);
writeJson('output/h807/validation-delta.json', delta);

replaceOnce('docs/research/akb-2007-plus10-tv-viewing-encounter-design-h807.md', 'R15驗收待本草案新增check後執行。', 'R15已執行：684 checks／496 PASS／188 inherited FAIL／exit 1；H806的683個status/reason tuples全數不變，H807新增檢查PASS，新增或改變FAIL為0。');
replaceOnce('docs/qa/h807-report.md', '- R15：pending；H806基線仍需比對。研究草案不算可玩。', '- R15：684 checks／496 PASS／188 inherited FAIL／exit 1。H806原有683個status/reason tuples全數不變；H807新增檢查PASS，new/changed FAIL為0。研究草案不算可玩。');
replaceOnce('PROGRESS.md', 'R15待驗證；矩陣acceptance', 'R15 496/684 PASS、188個既有FAIL、exit 1；H806原有683 tuples全不變、H807新check PASS、新／改FAIL 0；矩陣acceptance');
replaceOnce('TASKS.md', '- [ ] R15 H807 check尚待加入並重跑；完成後逐項比對H806。', '- [x] R15 684 checks：496 PASS／188 inherited FAIL／exit 1；H806原有683 tuples全不變，H807新check PASS，新／改FAIL 0。');
replaceOnce('CODEX_HANDOFF.md', '- Need add H807 validator check; run only node scripts/validate-r15-research.mjs, compare all H806 tuples, save result delta and postwrite manifest. Do not run build/game/browser/save/replay tests. The design is not playable.', '- Ran only node scripts/validate-r15-research.mjs. H807: 684 checks / 496 PASS / 188 inherited FAIL / exit 1. All 683 H806 tuples unchanged; H807 adds one PASS and zero new/changed FAIL. Evidence: output/h807/r15-current-after-h807.json and output/h807/validation-delta.json. Do not run build/game/browser/save/replay tests.');
replaceOnce('DEBUG_HANDOFF.md', '- H807 remains research-design-only; no runtime/save/replay/UI/member-year/playable-event change. Only the AGENTS-prescribed R15 validator may be run.', '- R15 validator: 684 checks / 496 PASS / 188 inherited FAIL / exit 1. All 683 H806 tuples unchanged; H807 adds one PASS, zero new/changed FAIL. H807 remains research-design-only; no runtime/save/replay/UI/member-year/playable-event change. Only the AGENTS-prescribed R15 validator may be run.');
replaceOnce('README.md', '沒有可玩事件。見[H807研究稿]', '沒有可玩事件。R15 H807檢查PASS；總數684 checks／496 PASS／188既有FAIL，原683 tuples全不變。見[H807研究稿]');

const summary = readJson('output/r15-summary.json');
summary.h807_design = {
  ...summary.h807_design,
  r15_validation: {
    checks: current.checks.length,
    passed: current.passed,
    inherited_failed: current.failed,
    exit_code: 1,
    h807_check: 'PASS',
    old_h806_tuples_unchanged: baseline.checks.length,
    new_or_changed_failures: 0,
    evidence: 'output/h807/validation-delta.json',
  },
};
writeJson('output/r15-summary.json', summary);

const paths = [
  'scripts/research-h807-plus10-tv-encounter-design.mjs', 'scripts/finalize-h807-research.mjs', 'scripts/validate-r15-research.mjs',
  'data/research/2026-10-25-akb-milestones/sources.json', 'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-akb-milestones/akb-2007-plus10-tv-viewing-encounter-design-h807.json', 'config/qa/history-interaction-matrix.json',
  'docs/research/akb-2007-plus10-tv-viewing-encounter-design-h807.md', 'docs/qa/h807-report.md',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md',
  'output/r15-summary.json', 'output/r15/research-validation.json', 'output/h806/r15-current-after-h806.json', 'output/h807/r15-current-after-h807.json', 'output/h807/validation-delta.json',
];
const files = paths.map((path) => {
  const target = resolve(root, path);
  if (!existsSync(target)) throw new Error(`Manifest input missing: ${path}`);
  const bytes = readFileSync(target);
  return { path, bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
writeJson('output/h807/postwrite-2026-11-26/manifest.json', { id: 'H807-postwrite-manifest', created_at: '2026-11-26', file_count: files.length, files });

console.log(JSON.stringify({ id: 'H807', status: 'finalized_research_design_not_playable', checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, h807_check: h807.status, old_tuples_unchanged: baseline.checks.length, new_or_changed_failures: newOrChangedFailures, acceptance_counts_unchanged: true, manifest_files: files.length }, null, 2));
