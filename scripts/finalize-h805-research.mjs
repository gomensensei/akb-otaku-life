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

const baseline = readJson('output/h804/r15-current-after-h804.json');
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
const h805 = current.checks.find((row) => row.name === 'H805 keeps the 2007 BINGO encounter source-bound and non-playable');
if (oldChecksMissing.length || oldStatusOrReasonChanges.length || newChecks.length !== 1 || h805?.status !== 'PASS' || newOrChangedFailures !== 0 || current.checks.length !== 682 || current.passed !== 494 || current.failed !== 188) {
  throw new Error('H805 validation comparison did not match the expected unchanged 681-check baseline plus one PASS.');
}

const delta = {
  id: 'H805-R15-validation-delta',
  created_at: '2026-11-26',
  before: { checks: baseline.checks.length, passed: baseline.passed, failed: baseline.failed },
  after: { checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  old_checks_missing: oldChecksMissing,
  old_status_or_reason_changes: oldStatusOrReasonChanges,
  new_checks: newChecks,
  new_or_changed_failures: newOrChangedFailures,
  conclusion: 'All 681 H804 status/reason tuples are unchanged. H805 adds one PASS. The 188 inherited failures remain and cause exit code 1.',
};
writeJson('output/h805/r15-current-after-h805.json', current);
writeJson('output/h805/validation-delta.json', delta);

replaceOnce('docs/research/akb-2007-bingo-handshake-encounter-design-h805.md', 'R15正式驗收待執行後填入實際結果。', 'R15已執行：682 checks／494 PASS／188 inherited FAIL／exit 1；H804的681個status/reason tuples全數不變，H805新增檢查PASS，新增或改變FAIL為0。');
replaceOnce('docs/research/akb-2007-bingo-handshake-encounter-design-h805.md', '- R15：待正式驗收後補入實際checks、PASS／FAIL及H804 tuple對照。', '- R15：本輪唯一允許的研究驗證器已執行；H805檢查PASS。完整逐項差異見[validation delta](../../output/h805/validation-delta.json)及[驗證快照](../../output/h805/r15-current-after-h805.json)。');
replaceOnce('docs/qa/h805-report.md', '- R15：pending。', '- R15：682 checks／494 PASS／188 inherited FAIL／exit 1。對比H804基線，原有681個status/reason tuples全不變；H805新增檢查PASS，new/changed FAIL為0。');
replaceOnce('PROGRESS.md', 'R15待驗證；矩陣acceptance', 'R15 494/682 PASS、188個既有FAIL、exit 1；H804原有681 tuples全不變、H805新check PASS、新／改FAIL 0；矩陣acceptance');
replaceOnce('TASKS.md', '- [ ] 完成R15唯一允許研究驗證器並更新實際PASS／FAIL結果。', '- [x] R15 682 checks：494 PASS／188 inherited FAIL／exit 1；H804原有681 tuples全不變，H805新check PASS，新／改FAIL 0。');
replaceOnce('TASKS.md', '- [ ] 下一入口：擇一已有實際公開參演名單的作品／活動，完成來源與人年crosswalk。', '- [ ] 下一入口：擇一已有實際公開參演名單的作品／活動，完成來源與人年crosswalk。');
replaceOnce('CODEX_HANDOFF.md', '- Run only node scripts/validate-r15-research.mjs; compare all H804 tuples before updating final evidence. Do not run build/game/browser/save/replay tests. The draft is not playable.', '- Ran only node scripts/validate-r15-research.mjs. H805: 682 checks / 494 PASS / 188 inherited FAIL / exit 1. All 681 H804 tuples unchanged; H805 adds one PASS and zero new/changed FAIL. Evidence: output/h805/r15-current-after-h805.json and output/h805/validation-delta.json. Do not run build/game/browser/save/replay tests. The draft is not playable.');
replaceOnce('DEBUG_HANDOFF.md', '- Only the AGENTS-prescribed R15 research validator may be run; no gameplay, save/replay, browser, build or TypeScript tests.', '- R15 validator result: 682 checks / 494 PASS / 188 inherited FAIL / exit 1. All 681 H804 tuples are identical; H805 adds one PASS, zero new/changed FAIL. Only the AGENTS-prescribed R15 research validator may be run; no gameplay, save/replay, browser, build or TypeScript tests.');
replaceOnce('README.md', '驗收矩陣不增加完成項。見[H805研究稿]', '驗收矩陣不增加完成項。R15 H805檢查PASS；總數682 checks／494 PASS／188既有FAIL，原681 tuples全不變。見[H805研究稿]');

const summary = readJson('output/r15-summary.json');
summary.h805_design = {
  ...summary.h805_design,
  r15_validation: {
    checks: current.checks.length,
    passed: current.passed,
    inherited_failed: current.failed,
    exit_code: 1,
    h805_check: 'PASS',
    old_h804_tuples_unchanged: baseline.checks.length,
    new_or_changed_failures: 0,
    evidence: 'output/h805/validation-delta.json',
  },
};
writeJson('output/r15-summary.json', summary);

const manifestPaths = [
  'scripts/validate-r15-research.mjs',
  'scripts/finalize-h805-research.mjs',
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-akb-milestones/akb-2007-bingo-encounter-design-h805.json',
  'config/qa/history-interaction-matrix.json',
  'docs/research/akb-2007-bingo-handshake-encounter-design-h805.md',
  'docs/qa/h805-report.md',
  'PROGRESS.md',
  'TASKS.md',
  'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md',
  'README.md',
  'SOURCE_INVENTORY.md',
  'output/r15-summary.json',
  'output/r15/research-validation.json',
  'output/h804/r15-current-after-h804.json',
  'output/h805/r15-current-after-h805.json',
  'output/h805/validation-delta.json',
];
const files = manifestPaths.map((path) => {
  const target = resolve(root, path);
  if (!existsSync(target)) throw new Error(`Manifest input missing: ${path}`);
  const bytes = readFileSync(target);
  return { path, bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
writeJson('output/h805/postwrite-2026-11-26/manifest.json', {
  id: 'H805-postwrite-manifest',
  created_at: '2026-11-26',
  file_count: files.length,
  files,
});

console.log(JSON.stringify({ id: 'H805', status: 'finalized_research_design_not_playable', checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, h805_check: h805.status, old_tuples_unchanged: baseline.checks.length, new_or_changed_failures: newOrChangedFailures, acceptance_counts_unchanged: true, manifest_files: files.length }, null, 2));
