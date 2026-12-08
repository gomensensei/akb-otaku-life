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

const baseline = readJson('output/h805/r15-current-after-h805.json');
const current = readJson('output/r15/research-validation.json');
const tuple = (row) => JSON.stringify([row.name, row.status, row.reason ?? null]);
const baselineByName = new Map(baseline.checks.map((row) => [row.name, tuple(row)]));
const currentByName = new Map(current.checks.map((row) => [row.name, tuple(row)]));
const oldChecksMissing = [...baselineByName.keys()].filter((name) => !currentByName.has(name));
const oldStatusOrReasonChanges = [...baselineByName.keys()].filter((name) => currentByName.has(name) && baselineByName.get(name) !== currentByName.get(name)).map((name) => ({
  name,
  before: baseline.checks.find((row) => row.name === name),
  after: current.checks.find((row) => row.name === name),
}));
const newChecks = current.checks.filter((row) => !baselineByName.has(row.name));
const newOrChangedFailures = newChecks.filter((row) => row.status === 'FAIL').length + oldStatusOrReasonChanges.filter((entry) => entry.after.status === 'FAIL').length;
const h806 = current.checks.find((row) => row.name === 'H806 keeps the 2006 Nippon Seinenkan encounter source-bounded and non-playable');
if (oldChecksMissing.length || oldStatusOrReasonChanges.length || newChecks.length !== 1 || h806?.status !== 'PASS' || newOrChangedFailures !== 0 || current.checks.length !== 683 || current.passed !== 495 || current.failed !== 188) {
  throw new Error('H806 validation comparison did not match the expected unchanged 682-check baseline plus one PASS.');
}

const delta = {
  id: 'H806-R15-validation-delta',
  created_at: '2026-11-26',
  before: { checks: baseline.checks.length, passed: baseline.passed, failed: baseline.failed },
  after: { checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  old_checks_missing: oldChecksMissing,
  old_status_or_reason_changes: oldStatusOrReasonChanges,
  new_checks: newChecks,
  new_or_changed_failures: newOrChangedFailures,
  conclusion: 'All 682 H805 status/reason tuples are unchanged. H806 adds one PASS. The 188 inherited failures remain and cause exit code 1.',
};
writeJson('output/h806/r15-current-after-h806.json', current);
writeJson('output/h806/validation-delta.json', delta);

replaceOnce('docs/research/akb-2006-seinenkan-concert-encounter-design-h806.md', 'R15驗收待本草案新增check後執行。', 'R15已執行：683 checks／495 PASS／188 inherited FAIL／exit 1；H805的682個status/reason tuples全數不變，H806新增檢查PASS，新增或改變FAIL為0。');
replaceOnce('docs/qa/h806-report.md', '- R15：pending，需比對H805基線；不能把設計研究計為可玩。', '- R15：683 checks／495 PASS／188 inherited FAIL／exit 1。H805原有682個status/reason tuples全數不變；H806新增檢查PASS，new/changed FAIL為0。設計研究不計為可玩。');
replaceOnce('PROGRESS.md', 'R15待驗證；matrix acceptance', 'R15 495/683 PASS、188個既有FAIL、exit 1；H805原有682 tuples全不變、H806新check PASS、新／改FAIL 0；matrix acceptance');
replaceOnce('TASKS.md', '- [ ] R15 H806 check尚待加入並重跑；完成後逐項比對H805。', '- [x] R15 683 checks：495 PASS／188 inherited FAIL／exit 1；H805原有682 tuples全不變，H806新check PASS，新／改FAIL 0。');
replaceOnce('CODEX_HANDOFF.md', '- Need add H806 design-integrity check to R15 validator; run only node scripts/validate-r15-research.mjs, compare all H805 tuples, then archive final delta and postwrite manifest. Do not run build/game/browser/save/replay tests.', '- Ran only node scripts/validate-r15-research.mjs. H806: 683 checks / 495 PASS / 188 inherited FAIL / exit 1. All 682 H805 tuples unchanged; H806 adds one PASS and zero new/changed FAIL. Evidence: output/h806/r15-current-after-h806.json and output/h806/validation-delta.json. Do not run build/game/browser/save/replay tests.');
replaceOnce('CODEX_HANDOFF.md', '- After validation update H806 status in PROGRESS/TASKS/SOURCE_INVENTORY and preserve unknown ticket rules, end time, player access, and overseas DVD availability. Next bounded entrance: one sourced non-venue media contact scenario. The graph is not playable.', '- H806 final status is mirrored in PROGRESS/TASKS/SOURCE_INVENTORY. Preserve unknown ticket rules, end time, player access, and overseas DVD availability. Next bounded entrance: one sourced non-venue media contact scenario. The graph is not playable.');
replaceOnce('DEBUG_HANDOFF.md', '- H806 is research-design-only; no runtime, save/replay, UI, member-year or playable-event change. Only the AGENTS-prescribed R15 research validator may be run.', '- R15 validator: 683 checks / 495 PASS / 188 inherited FAIL / exit 1. All 682 H805 tuples unchanged; H806 adds one PASS, zero new/changed FAIL. H806 is research-design-only; no runtime, save/replay, UI, member-year or playable-event change. Only the AGENTS-prescribed R15 research validator may be run.');
replaceOnce('README.md', '矩陣完成項不增加。見[H806研究稿]', '矩陣完成項不增加。R15 H806檢查PASS；總數683 checks／495 PASS／188既有FAIL，原682 tuples全不變。見[H806研究稿]');

const summary = readJson('output/r15-summary.json');
summary.h806_design = {
  ...summary.h806_design,
  r15_validation: {
    checks: current.checks.length,
    passed: current.passed,
    inherited_failed: current.failed,
    exit_code: 1,
    h806_check: 'PASS',
    old_h805_tuples_unchanged: baseline.checks.length,
    new_or_changed_failures: 0,
    evidence: 'output/h806/validation-delta.json',
  },
};
writeJson('output/r15-summary.json', summary);

const paths = [
  'scripts/research-h806-seinenkan-encounter-design.mjs',
  'scripts/finalize-h806-research.mjs',
  'scripts/validate-r15-research.mjs',
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-akb-milestones/akb-2006-seinenkan-concert-encounter-design-h806.json',
  'config/qa/history-interaction-matrix.json',
  'docs/research/akb-2006-seinenkan-concert-encounter-design-h806.md',
  'docs/qa/h806-report.md',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md',
  'output/r15-summary.json', 'output/r15/research-validation.json',
  'output/h805/r15-current-after-h805.json', 'output/h806/r15-current-after-h806.json', 'output/h806/validation-delta.json',
];
const files = paths.map((path) => {
  const target = resolve(root, path);
  if (!existsSync(target)) throw new Error(`Manifest input missing: ${path}`);
  const bytes = readFileSync(target);
  return { path, bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
writeJson('output/h806/postwrite-2026-11-26/manifest.json', { id: 'H806-postwrite-manifest', created_at: '2026-11-26', file_count: files.length, files });

console.log(JSON.stringify({ id: 'H806', status: 'finalized_research_design_not_playable', checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, h806_check: h806.status, old_tuples_unchanged: baseline.checks.length, new_or_changed_failures: newOrChangedFailures, acceptance_counts_unchanged: true, manifest_files: files.length }, null, 2));
